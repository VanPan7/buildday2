/* TraceBoard Training – scenario validator and sanitiser.
   Takes untrusted parsed JSON and returns { ok, errors, warnings, scenario, stats }.
   The returned scenario is REBUILT from a whitelist of known fields, so unknown keys, prototype tricks and
   anything that is not plain data are dropped. Depends on engine.js for the solvability check. */
(function (root) {
  'use strict';
  const E = root.TBEngine;
  const SLUG = /^[a-z0-9][a-z0-9-]{1,39}$/;
  const OPTID = /^[a-z0-9][a-z0-9-]{0,39}$/;
  const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
  const DIFFS = ['Easy', 'Intermediate', 'Hard'];
  const KINDS = ['key', 'support', 'trap', 'noise'];
  const RISKS = ['High', 'Medium', 'Low'];
  const VERDICTS = ['correct', 'partial', 'wrong'];
  const MAX_BYTES = 300000;
  const DEFAULTS = {
    costs: { search: 4, open: 3, log: 2, hint: 5 },
    points: { key: 60, keyDiscount: -20, trapOk: 30, trapBad: -30, grade: 10, gradeNear: 5, answer: 200, near: 80, timeMax: 150, hint: -15 },
    bands: [{ min: 0.75, name: 'Gold' }, { min: 0.55, name: 'Silver' }, { min: 0.35, name: 'Bronze' }, { min: 0, name: 'Keep practising' }]
  };
  const hm = s => { const a = s.split(':'); return (+a[0]) * 60 + (+a[1]); };
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  function check(raw, opts) {
    opts = opts || {};
    const errors = [], warnings = [];
    const err = m => { if (errors.length < 40) errors.push(m); };
    const warn = m => { if (warnings.length < 40) warnings.push(m); };
    const fail = () => ({ ok: false, errors, warnings, scenario: null, stats: null });

    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { err('The file must contain one JSON object.'); return fail(); }
    if (JSON.stringify(raw).length > MAX_BYTES) { err('The file is too large (limit about 300 KB).'); return fail(); }

    /* typed readers: each reports problems against a human-readable path */
    const str = (v, max, path, required) => {
      if (typeof v !== 'string' || !v.trim()) { if (required !== false) err(path + ' is required (text).'); return ''; }
      v = v.trim();
      if (v.length > max) { warn(path + ' is longer than ' + max + ' characters and was shortened.'); v = v.slice(0, max); }
      return v;
    };
    const num = (v, min, max, path) => {
      if (typeof v !== 'number' || !isFinite(v) || v < min || v > max) { err(path + ' must be a number from ' + min + ' to ' + max + '.'); return min; }
      return v;
    };
    const arr = (v, min, max, path) => {
      if (!Array.isArray(v)) { err(path + ' must be a list.'); return []; }
      if (v.length < min) err(path + ' needs at least ' + min + ' item(s) (found ' + v.length + ').');
      if (v.length > max) { err(path + ' can have at most ' + max + ' items (found ' + v.length + ').'); return v.slice(0, max); }
      return v;
    };
    const time = (v, path) => {
      if (typeof v !== 'string' || !TIME.test(v)) { err(path + ' must be a 24-hour time like "18:10".'); return null; }
      return v;
    };
    const slug = (v, path) => {
      if (typeof v !== 'string' || !SLUG.test(v)) { err(path + ' must be 2-40 characters: lowercase letters, digits and hyphens.'); return ''; }
      return v;
    };
    const obj = (v, path) => {
      if (!v || typeof v !== 'object' || Array.isArray(v)) { err(path + ' must be an object.'); return {}; }
      return v;
    };

    if (raw.schemaVersion !== 1) err('schemaVersion must be 1.');
    const sc = {
      schemaVersion: 1,
      id: slug(raw.id, 'id'),
      title: str(raw.title, 80, 'title'),
      tagline: str(raw.tagline, 200, 'tagline'),
      category: str(raw.category, 60, 'category'),
      difficulty: DIFFS.indexOf(raw.difficulty) > -1 ? raw.difficulty : (err('difficulty must be one of: ' + DIFFS.join(', ') + '.'), 'Intermediate'),
      duration: str(raw.duration, 30, 'duration'),
      costs: Object.assign({}, DEFAULTS.costs),
      points: Object.assign({}, DEFAULTS.points),
      bands: DEFAULTS.bands.map(b => Object.assign({}, b))
    };
    if (opts.reservedIds && opts.reservedIds.indexOf(sc.id) > -1) err('id "' + sc.id + '" is already used by a built-in scenario. Choose another.');

    /* time window */
    const start = time(raw.start, 'start'), end = time(raw.end, 'end');
    sc.start = start || '00:00'; sc.end = end || '00:00';
    let t0 = 0, t1 = 0, timesOk = false;
    if (start && end) {
      t0 = hm(start); t1 = hm(end);
      if (t1 - t0 < 60 || t1 - t0 > 360) err('end must be between 60 and 360 minutes after start.'); else timesOk = true;
    }
    const inWindow = t => timesOk && hm(t) >= t0 && hm(t) <= t1;

    /* subject + brief + hints + learning */
    const subj = obj(raw.subject, 'subject');
    sc.subject = { name: str(subj.name, 60, 'subject.name'), age: num(subj.age, 0, 120, 'subject.age'), risk: RISKS.indexOf(subj.risk) > -1 ? subj.risk : (err('subject.risk must be High, Medium or Low.'), 'High') };
    sc.brief = arr(raw.brief, 3, 10, 'brief').map((b, i) => {
      if (!Array.isArray(b) || b.length !== 2) { err('brief item ' + (i + 1) + ' must be a [label, text] pair.'); return ['', '']; }
      return [str(b[0], 40, 'brief ' + (i + 1) + ' label'), str(b[1], 400, 'brief ' + (i + 1) + ' text')];
    });
    sc.hints = arr(raw.hints === undefined ? [] : raw.hints, 0, 5, 'hints').map((h, i) => str(h, 300, 'hint ' + (i + 1)));
    sc.learning = arr(raw.learning, 3, 8, 'learning').map((h, i) => str(h, 400, 'learning point ' + (i + 1)));

    /* locations */
    const locIds = {};
    sc.locations = arr(raw.locations, 6, 14, 'locations').map((l, i) => {
      const p = 'locations[' + (i + 1) + ']'; l = obj(l, p);
      const o = { id: slug(l.id, p + '.id'), name: str(l.name, 60, p + '.name'), x: num(l.x, 10, 590, p + '.x'), y: num(l.y, 10, 390, p + '.y'), desc: str(l.desc, 200, p + '.desc'), patrol: l.patrol === true };
      if (o.id) { if (locIds[o.id]) err('Duplicate location id "' + o.id + '".'); locIds[o.id] = o; }
      return o;
    });
    if (!locIds.home) err('One location must have the id "home" (the subject\'s last known point).');
    sc.answer = typeof raw.answer === 'string' ? raw.answer : ''; sc.near = typeof raw.near === 'string' ? raw.near : '';
    if (!locIds[sc.answer] || sc.answer === 'home') err('answer must be the id of a location other than "home".');
    if (!locIds[sc.near] || sc.near === 'home') err('near must be the id of a location other than "home".');
    if (sc.answer && sc.answer === sc.near) err('answer and near must be different locations.');

    /* events */
    const evIds = {};
    sc.events = arr(raw.events, 3, 12, 'events').map((e, i) => {
      const p = 'events[' + (i + 1) + ']'; e = obj(e, p);
      const o = { id: slug(e.id, p + '.id'), at: time(e.at, p + '.at') || '00:00', text: str(e.text, 300, p + '.text') };
      if (o.id) { if (evIds[o.id]) err('Duplicate event id "' + o.id + '".'); evIds[o.id] = 1; }
      if (timesOk && time(e.at, p + '.at') && !inWindow(o.at)) err(p + '.at (' + o.at + ') is outside the start-end window.');
      return o;
    });
    if (sc.events.length && timesOk && sc.events.every(e => hm(e.at) > t0)) warn('No event is scheduled at the start time. Add an opening message at ' + sc.start + '.');

    /* checkpoints */
    const cpIds = {};
    sc.checkpoints = arr(raw.checkpoints, 2, 5, 'checkpoints').map((c, i) => {
      const p = 'checkpoints[' + (i + 1) + ']'; c = obj(c, p);
      const o = { id: slug(c.id, p + '.id'), at: time(c.at, p + '.at') || '00:00', afterActions: num(c.afterActions, 1, 30, p + '.afterActions'), title: str(c.title, 80, p + '.title'), prompt: str(c.prompt, 500, p + '.prompt') };
      if (o.id) { if (cpIds[o.id]) err('Duplicate checkpoint id "' + o.id + '".'); cpIds[o.id] = 1; }
      if (timesOk && time(c.at, p + '.at') && !inWindow(o.at)) err(p + '.at (' + o.at + ') is outside the start-end window.');
      const optIds = {};
      o.options = arr(c.options, 2, 4, p + '.options').map((q, j) => {
        const pp = p + '.options[' + (j + 1) + ']'; q = obj(q, pp);
        const oo = { id: (typeof q.id === 'string' && OPTID.test(q.id)) ? q.id : (err(pp + '.id must be 1-40 characters: lowercase letters, digits and hyphens.'), 'o' + j), text: str(q.text, 300, pp + '.text'), score: num(q.score, -100, 100, pp + '.score'), verdict: VERDICTS.indexOf(q.verdict) > -1 ? q.verdict : (err(pp + '.verdict must be correct, partial or wrong.'), 'wrong'), feedback: str(q.feedback, 400, pp + '.feedback') };
        if (optIds[oo.id]) err(p + ' has duplicate option id "' + oo.id + '".'); optIds[oo.id] = 1;
        return oo;
      });
      const correct = o.options.filter(q => q.verdict === 'correct');
      if (o.options.length && correct.length !== 1) err(p + ' must have exactly one option with verdict "correct".');
      if (correct.length === 1 && o.options.some(q => q !== correct[0] && q.score >= correct[0].score)) err(p + ': the correct option must have the highest score.');
      return o;
    });

    /* pages */
    const pageIds = {};
    sc.pages = arr(raw.pages, 12, 30, 'pages').map((pg, i) => {
      const p = 'pages[' + (i + 1) + ']'; pg = obj(pg, p);
      const o = {
        id: slug(pg.id, p + '.id'), kind: KINDS.indexOf(pg.kind) > -1 ? pg.kind : (err(p + '.kind must be key, support, trap or noise.'), 'noise'),
        type: str(pg.type, 30, p + '.type'), site: str(pg.site, 80, p + '.site'), url: str(pg.url, 120, p + '.url'), author: str(pg.author, 80, p + '.author'),
        when: str(pg.when, 60, p + '.when'), title: str(pg.title, 140, p + '.title'),
        keywords: arr(pg.keywords, 3, 25, p + '.keywords').map(k => str(k, 40, p + ' keyword')).filter(Boolean),
        body: str(pg.body, 3000, p + '.body')
      };
      if (o.id) { if (pageIds[o.id]) err('Duplicate page id "' + o.id + '".'); pageIds[o.id] = o; }
      if (pg.unlock !== undefined) { const u = time(pg.unlock, p + '.unlock'); if (u) { o.unlock = u; if (timesOk && !inWindow(u)) err(p + '.unlock (' + u + ') is outside the start-end window.'); } }
      if (pg.supports === true) o.supports = true;
      if (pg.lead !== undefined || o.kind === 'key' || o.kind === 'trap') {
        const L = obj(pg.lead, p + '.lead'), lead = { why: str(L.why, 400, p + '.lead.why') };
        if (o.kind === 'key') {
          const ex = obj(L.expect, p + '.lead.expect');
          if (['A', 'B', 'C', 'D', 'E'].indexOf(ex.src) < 0) err(p + '.lead.expect.src must be A, B, C, D or E.');
          if (['1', '2', '3', '4', '5'].indexOf(String(ex.intl)) < 0) err(p + '.lead.expect.intl must be 1 to 5.');
          lead.expect = { src: ex.src, intl: String(ex.intl) };
          lead.observed = typeof L.observed === 'string' && (L.observed === '' || TIME.test(L.observed)) ? L.observed : '';
          lead.location = str(L.location, 60, p + '.lead.location', false);
        }
        o.lead = lead;
      }
      return o;
    });

    /* cross-checks that need the whole structure */
    const keys = sc.pages.filter(p => p.kind === 'key'), traps = sc.pages.filter(p => p.kind === 'trap'), supports = sc.pages.filter(p => p.supports);
    if (keys.length < 3 || keys.length > 6) err('A scenario needs 3 to 6 "key" pages (found ' + keys.length + ').');
    if (traps.length < 2) err('A scenario needs at least 2 "trap" pages (found ' + traps.length + ').');
    if (supports.length < 2) err('At least 2 key pages must have "supports": true (evidence for the answer).');
    if (supports.some(p => p.kind !== 'key')) warn('"supports" is only meaningful on key pages.');
    const ansName = locIds[sc.answer] ? locIds[sc.answer].name : '';
    const locNames = sc.locations.map(l => l.name);
    keys.forEach(k => { if (k.lead && k.lead.location && locNames.indexOf(k.lead.location) < 0) warn('Page "' + k.id + '": lead.location "' + k.lead.location + '" does not match any location name exactly.'); });
    if (ansName && keys.filter(k => k.lead && k.lead.location === ansName).length < 2) warn('Fewer than 2 key pages point to the answer location ("' + ansName + '"). The answer may be hard to justify from evidence.');

    const markupRe = /\[\[(p|s|img):([^|\]]*)\|([^\]]*)\]\]/g;
    sc.pages.forEach(pg => {
      let m, stripped = pg.body;
      while ((m = markupRe.exec(pg.body))) {
        if (m[1] === 'p' && !has(pageIds, m[2])) err('Page "' + pg.id + '" links to a page that does not exist: "' + m[2] + '".');
        if (m[1] === 's' && !m[2].trim()) warn('Page "' + pg.id + '" has an empty search link.');
      }
      stripped = pg.body.replace(markupRe, '');
      if (/\[\[|\]\]/.test(stripped)) warn('Page "' + pg.id + '" contains unrecognised [[ ]] markup. It will show as plain text.');
      if (pg.url && !/\.example|\.test|\.invalid|example\./i.test(pg.url)) warn('Page "' + pg.id + '": url should use a fictional ".example" domain.');
    });

    /* safety heuristics over all text */
    const all = JSON.stringify(sc);
    (all.match(/(?:\+44\s?7|\b07)[\d\s]{8,12}\d/g) || []).forEach(n => {
      if (!/^07700\s?900\d{3}$/.test(n.replace(/^\+44\s?7/, '07').trim())) warn('Possible real phone number "' + n.trim() + '". Use 07700 900000 to 07700 900999.');
    });
    (all.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).forEach(m => { if (!/\.(example|test|invalid)$|@example\./i.test(m)) warn('Possible real email address "' + m + '".'); });
    if (/<\/?[a-z][^>]*>/i.test(all.replace(/\\"/g, ''))) warn('Some text looks like HTML. Tags are shown as plain text, never run.');

    /* balance by difficulty (advisory) */
    const d = sc.difficulty;
    if (d === 'Easy' && (keys.length > 4 || sc.hints.length < 2)) warn('Easy scenarios usually have 3-4 key leads and at least 2 hints.');
    if (d === 'Intermediate' && (keys.length < 4 || traps.length < 3)) warn('Intermediate scenarios usually have 4-5 key leads and at least 3 traps.');
    if (d === 'Hard' && (keys.length < 5 || traps.length < 4)) warn('Hard scenarios usually have 5-6 key leads and at least 4 traps.');

    /* solvability: can each key/support page be reached by searching its own title? */
    if (!errors.length && E) {
      try {
        const g = E.newGame(JSON.parse(JSON.stringify(sc)), 'check');
        sc.pages.filter(p => p.kind === 'key' || p.supports).forEach(p => {
          g.clock = p.unlock ? hm(p.unlock) : g.start;
          if (E.search(g, p.title).map(r => r.id).indexOf(p.id) < 0) warn('Page "' + p.id + '" may be hard to find: searching its own title does not return it. Add better keywords.');
          if (p.unlock && hm(p.unlock) > g.end - 30) warn('Page "' + p.id + '" unlocks less than 30 minutes before the deadline.');
        });
      } catch (x) { warn('Could not run the findability check.'); }
    }

    const stats = { minutes: timesOk ? t1 - t0 : 0, pages: sc.pages.length, key: keys.length, trap: traps.length, support: sc.pages.filter(p => p.kind === 'support').length, noise: sc.pages.filter(p => p.kind === 'noise').length, checkpoints: sc.checkpoints.length, locations: sc.locations.length, events: sc.events.length, hints: sc.hints.length };
    return { ok: errors.length === 0, errors, warnings, scenario: errors.length ? null : sc, stats };
  }

  root.TBValidate = { check, DEFAULTS };
})(typeof window !== 'undefined' ? window : globalThis);
