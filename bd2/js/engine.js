/* TraceBoard Training – engine. Pure logic, no DOM, so it can be unit-tested in Node. */
(function (root) {
  'use strict';

  const hm = s => { const a = String(s).split(':'); return (+a[0]) * 60 + (+a[1]); };
  const fmtClock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const fmtDur = m => { const h = Math.floor(m / 60), r = m % 60; return h ? h + 'h ' + String(r).padStart(2, '0') + 'm' : r + 'm'; };

  const STOP = new Set(['the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'and', 'or', 'is', 'was', 'for', 'by', 'with', 'from', 'it', 'he', 'his', 'who', 'what', 'where', 'are', 'be', 'this', 'that', 'as', 'about', 'any']);
  const stem = t => (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) ? t.slice(0, -1) : t;
  const tok = s => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(t => t && !STOP.has(t)).map(stem);
  const plain = t => String(t || '').replace(/\[\[(?:p|s|img):[^|\]]*\|([^\]]*)\]\]/g, '$1');

  /* Pre-compute search indexes once per scenario. */
  function prep(sc) {
    if (sc._prep) return sc;
    sc.pages.forEach(p => {
      p._k = new Set(tok((p.keywords || []).join(' ')));
      p._t = new Set(tok(p.title));
      p._b = new Set(tok(plain(p.body)));
      p._plain = plain(p.body).toLowerCase();
    });
    sc._prep = true;
    return sc;
  }

  function newGame(sc, name) {
    prep(sc);
    const g = {
      sc, name: name || 'Trainee',
      start: hm(sc.start), end: hm(sc.end), clock: hm(sc.start),
      opened: {}, leads: {}, hints: 0, actions: [], events: [],
      cp: {}, cpActions: 0, recommendation: null, rationale: '', done: false
    };
    processEvents(g);
    return g;
  }

  function processEvents(g) {
    g.sc.events.forEach(e => {
      if (!g.events.some(x => x.id === e.id) && g.clock >= hm(e.at)) g.events.push({ id: e.id, at: e.at, text: e.text });
    });
  }

  /* Advance the simulated clock. Returns true if the deadline has been reached. */
  function tick(g, mins, label, kind) {
    g.actions.push({ t: g.clock, label, kind });
    g.cpActions++;
    g.clock = Math.min(g.end, g.clock + mins);
    processEvents(g);
    return g.clock >= g.end;
  }

  const available = (g, p) => !p.unlock || g.clock >= hm(p.unlock);

  /* Simulated search engine: scores keyword, title and body matches. */
  function search(g, q) {
    const tokens = tok(q);
    if (!tokens.length) return [];
    const raw = String(q).toLowerCase().trim();
    const out = [];
    g.sc.pages.forEach(p => {
      if (!available(g, p)) return;
      let score = 0, matched = 0;
      tokens.forEach(t => {
        if (p._k.has(t)) { score += 3; matched++; }
        else if (p._t.has(t)) { score += 2; matched++; }
        else if (p._b.has(t)) { score += 1; matched++; }
      });
      if (matched < Math.max(1, Math.ceil(tokens.length * 0.5))) return;
      score += (matched / tokens.length) * 5;
      if (raw.length > 3 && p._plain.includes(raw)) score += 4;
      out.push({ page: p, score });
    });
    out.sort((a, b) => b.score - a.score);
    return out.slice(0, 8).map(r => ({ id: r.page.id, snippet: plain(r.page.body).replace(/\s+/g, ' ').slice(0, 150) }));
  }

  function doSearch(g, q) {
    const timeout = tick(g, g.sc.costs.search, 'Search: ' + q, 'search');
    return { results: search(g, q), timeout };
  }

  function openPage(g, id) {
    let timeout = false;
    if (g.opened[id] == null) {
      g.opened[id] = g.clock;
      const p = g.sc.pages.find(x => x.id === id);
      timeout = tick(g, g.sc.costs.open, 'Opened: ' + (p ? p.title : id), 'open');
    }
    return { timeout };
  }

  function logLead(g, pageId, d) {
    const first = !g.leads[pageId];
    const prev = g.leads[pageId];
    g.leads[pageId] = Object.assign({}, d, { pageId, at: prev ? prev.at : g.clock });
    let timeout = false;
    if (first) {
      const p = g.sc.pages.find(x => x.id === pageId);
      timeout = tick(g, g.sc.costs.log, 'Logged lead: ' + (p ? p.title : pageId) + ' [' + d.src + d.intl + ', ' + d.disp + ']', 'log');
    }
    return { timeout };
  }

  function hint(g) {
    if (g.hints >= g.sc.hints.length) return null;
    const text = g.sc.hints[g.hints];
    g.hints++;
    const timeout = tick(g, g.sc.costs.hint, 'Hint requested', 'hint');
    return { text, timeout };
  }

  /* Checkpoints are shown in order, triggered by clock time or number of actions. */
  const nextUnanswered = g => g.sc.checkpoints.find(c => !g.cp[c.id]) || null;
  function pendingCheckpoint(g) {
    const c = nextUnanswered(g);
    if (c && (g.clock >= hm(c.at) || g.cpActions >= c.afterActions)) return c;
    return null;
  }
  function answerCheckpoint(g, cpId, optId) {
    g.cp[cpId] = optId;
    const cp = g.sc.checkpoints.find(c => c.id === cpId);
    return cp.options.find(o => o.id === optId);
  }

  /* ---------- scoring ---------- */
  function gradePts(expect, lead, P) {
    if (!expect || !lead) return 0;
    const d1 = Math.abs('ABCDE'.indexOf(lead.src) - 'ABCDE'.indexOf(expect.src));
    const d2 = Math.abs(Number(lead.intl) - Number(expect.intl));
    const f = d => d === 0 ? P.grade : d === 1 ? P.gradeNear : 0;
    return f(d1) + f(d2);
  }

  function maxScore(sc) {
    const P = sc.points;
    const keys = sc.pages.filter(p => p.kind === 'key').length;
    const traps = sc.pages.filter(p => p.kind === 'trap').length;
    const cps = sc.checkpoints.reduce((a, c) => a + Math.max(...c.options.map(o => o.score)), 0);
    return keys * P.key + keys * 2 * P.grade + traps * P.trapOk + cps + P.answer + P.timeMax;
  }

  function score(g) {
    const sc = g.sc, P = sc.points;
    const parts = { key: 0, grade: 0, trap: 0, cp: 0, loc: 0, time: 0, hint: 0 };
    const key = [], traps = [], cps = [];

    sc.pages.forEach(p => {
      const l = g.leads[p.id];
      if (p.kind === 'key') {
        let pts = 0, gp = 0, status = 'missed';
        if (l) {
          if (l.disp === 'discount') { pts = P.keyDiscount; status = 'discounted'; }
          else { pts = P.key; status = 'found'; }
          gp = gradePts(p.lead.expect, l, P);
        }
        parts.key += pts; parts.grade += gp;
        key.push({ id: p.id, title: p.title, status, pts, gradePts: gp, at: l ? l.at : null, lead: l || null, expect: p.lead.expect, why: p.lead.why, observed: p.lead.observed, location: p.lead.location });
      } else if (p.kind === 'trap') {
        let status = 'not logged', pts = 0;
        if (l) {
          if (l.disp === 'discount') { status = 'discounted'; pts = P.trapOk; }
          else if (l.disp === 'corroborate') { status = 'held for corroboration'; }
          else { status = 'pursued'; pts = P.trapBad; }
        }
        parts.trap += pts;
        traps.push({ id: p.id, title: p.title, status, pts, why: p.lead.why, opened: g.opened[p.id] != null });
      }
    });

    sc.checkpoints.forEach(c => {
      const a = g.cp[c.id];
      const o = a ? c.options.find(x => x.id === a) : null;
      const best = c.options.find(x => x.verdict === 'correct');
      parts.cp += o ? o.score : 0;
      cps.push({ id: c.id, title: c.title, prompt: c.prompt, chosen: o ? o.text : null, verdict: o ? o.verdict : 'unanswered', pts: o ? o.score : 0, feedback: o ? o.feedback : 'Not answered.', best: best.text });
    });

    const supported = sc.pages.some(p => p.supports && g.leads[p.id] && g.leads[p.id].disp !== 'discount');
    let locStatus = g.recommendation ? 'wrong' : 'none';
    if (g.recommendation === sc.answer) { locStatus = supported ? 'correct' : 'correct-unsupported'; parts.loc = supported ? P.answer : Math.round(P.answer / 2); }
    else if (g.recommendation === sc.near) { locStatus = supported ? 'near' : 'near-unsupported'; parts.loc = supported ? P.near : Math.round(P.near / 2); }
    const frac = Math.max(0, (g.end - g.clock) / (g.end - g.start));
    const mult = locStatus === 'correct' ? 1 : locStatus === 'near' ? 0.5 : 0;
    parts.time = Math.round(P.timeMax * frac * mult);
    parts.hint = P.hint * g.hints;

    const total = Math.max(0, parts.key + parts.grade + parts.trap + parts.cp + parts.loc + parts.time + parts.hint);
    const max = maxScore(sc);
    const band = (sc.bands.find(b => total / max >= b.min) || sc.bands[sc.bands.length - 1]).name;

    const keyN = key.length || 1;
    const clamp = v => Math.max(0, Math.min(100, Math.round(v * 100)));
    const skills = {
      'Search craft': clamp(key.filter(k => k.status === 'found').length / keyN),
      'Source evaluation': clamp(parts.grade / (keyN * 2 * P.grade)),
      'Critical thinking': clamp(traps.reduce((a, t) => a + (t.status === 'discounted' ? 1 : t.status === 'pursued' ? 0 : 0.5), 0) / (traps.length || 1)),
      'Procedure & ethics': clamp(cps.reduce((a, c) => a + (c.verdict === 'correct' ? 1 : c.verdict === 'partial' ? 0.5 : 0), 0) / (cps.length || 1)),
      'Decision-making': clamp((parts.loc / P.answer) * 0.6 + (parts.time / P.timeMax) * 0.4)
    };

    const foundKeys = key.filter(k => k.status === 'found');
    const supportFound = foundKeys.filter(k => (sc.pages.find(p => p.id === k.id) || {}).supports).length;
    const badges = [];
    if (locStatus === 'correct' && supportFound >= 2) badges.push({ icon: '🧭', name: 'Pattern Spotter', desc: 'Linked several leads into one supported conclusion.' });
    if (foundKeys.length === key.length && key.length) badges.push({ icon: '🧩', name: 'Full Picture', desc: 'Found every key lead.' });
    if (traps.length && !traps.some(t => t.status === 'pursued') && traps.some(t => t.status === 'discounted')) badges.push({ icon: '🛡️', name: 'Hoax Buster', desc: 'Discounted false leads without chasing any.' });
    if (cps.length && cps.every(c => c.verdict === 'correct')) badges.push({ icon: '📘', name: 'By the Book', desc: 'Handled every procedural check correctly.' });
    if (locStatus === 'correct' && (g.clock - g.start) <= 0.45 * (g.end - g.start)) badges.push({ icon: '⚡', name: 'Speed Runner', desc: 'Right answer in under half the time.' });
    if (g.hints === 0 && !traps.some(t => t.status === 'pursued')) badges.push({ icon: '🧼', name: 'Clean Hands', desc: 'No hints and no false leads pursued.' });

    return { total, max, band, parts, key, traps, cps, skills, badges, hints: g.hints, minutes: g.clock - g.start, loc: { rec: g.recommendation, status: locStatus, answer: sc.answer, near: sc.near, pts: parts.loc } };
  }

  root.TBEngine = { hm, fmtClock, fmtDur, prep, newGame, tick, search, doSearch, openPage, logLead, hint, available, nextUnanswered, pendingCheckpoint, answerCheckpoint, score, maxScore };
})(typeof window !== 'undefined' ? window : globalThis);
