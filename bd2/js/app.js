/* TraceBoard Training – UI. Depends on scenario-walker.js and engine.js. */
(function () {
  'use strict';
  const SC = window.TB_SCENARIOS.walker, E = window.TBEngine;
  E.prep(SC);
  const KEY = 'tb-train-v1';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const PAGE = {}; SC.pages.forEach(p => PAGE[p.id] = p);
  const LOC = {}; SC.locations.forEach(l => LOC[l.id] = l);
  const KEYS = SC.pages.filter(p => p.kind === 'key').map(p => p.id);
  const TRAPS = SC.pages.filter(p => p.kind === 'trap').map(p => p.id);

  /* ---------- storage + sample cohort ---------- */
  function seed(name, score, band, minutes, hints, keys, traps, cps, loc) {
    return { id: uid(), seed: true, name, score, max: E.maxScore(SC), band, minutes, hints, keys, traps, cps, loc, at: '2026-11-20T10:00:00Z' };
  }
  const D = 'discounted', P = 'pursued', H = 'held for corroboration', N = 'not logged';
  const SEEDS = [
    seed('Sample · Trainee A', 912, 'Gold', 64, 0, KEYS.slice(), { council: D, 'harbour-stale': D, hoax: D, busstation: D, angling: D }, { cp1: 'correct', cp2: 'correct', cp3: 'correct' }, 'depot'),
    seed('Sample · Trainee B', 845, 'Gold', 78, 0, ['bus-op', 'retirement', 'thread-update'], { council: D, 'harbour-stale': D, hoax: D, busstation: H, angling: D }, { cp1: 'correct', cp2: 'correct', cp3: 'partial' }, 'depot'),
    seed('Sample · Trainee C', 771, 'Gold', 95, 1, ['bus-op', 'retirement', 'thread-update'], { council: D, 'harbour-stale': D, hoax: D, busstation: N, angling: N }, { cp1: 'correct', cp2: 'partial', cp3: 'correct' }, 'depot'),
    seed('Sample · Trainee D', 690, 'Silver', 110, 1, ['bus-op', 'kiosk', 'thread-update'], { council: D, 'harbour-stale': P, hoax: D, busstation: H, angling: P }, { cp1: 'correct', cp2: 'correct', cp3: 'wrong' }, 'depot'),
    seed('Sample · Trainee E', 604, 'Silver', 132, 2, ['bus-op', 'thread-update'], { council: N, 'harbour-stale': P, hoax: D, busstation: N, angling: P }, { cp1: 'wrong', cp2: 'correct', cp3: 'correct' }, 'quarry'),
    seed('Sample · Trainee F', 520, 'Bronze', 150, 2, ['kiosk', 'thread-update'], { council: P, 'harbour-stale': P, hoax: P, busstation: N, angling: P }, { cp1: 'partial', cp2: 'wrong', cp3: 'correct' }, 'depot'),
    seed('Sample · Trainee G', 388, 'Bronze', 170, 3, ['bus-op'], { council: P, 'harbour-stale': P, hoax: H, busstation: N, angling: P }, { cp1: 'wrong', cp2: 'wrong', cp3: 'partial' }, 'harbour'),
    seed('Sample · Trainee H', 241, 'Keep practising', 180, 3, [], { council: N, 'harbour-stale': P, hoax: P, busstation: N, angling: P }, { cp1: 'wrong', cp2: 'partial', cp3: 'wrong' }, null)
  ];
  function load() {
    try { const r = localStorage.getItem(KEY); if (r) { const p = JSON.parse(r); if (p && p.attempts) return p; } } catch (e) { }
    return { attempts: SEEDS.slice() };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { toast('Storage unavailable: results kept for this session only'); } }
  let store = load();

  let G = null;
  let UI = { view: 'missions', tab: 'search', page: null, query: '', results: null, sel: null, finalizing: false, pendingRec: null, result: null, confirmReset: false, name: 'Trainee' };

  function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2600); }
  function showModal(html) { const m = $('#modal'); m.innerHTML = '<div class="dialog">' + html + '</div>'; m.hidden = false; }
  function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
  const modalOpen = () => !$('#modal').hidden;

  /* ---------- rendering helpers ---------- */
  function body(t) {
    let s = esc(t);
    s = s.replace(/\[\[img:([^|\]]*)\|([^\]]*)\]\]/g, '<div class="photo"><span>$1</span><em>$2</em></div>');
    s = s.replace(/\[\[p:([^|\]]*)\|([^\]]*)\]\]/g, '<a href="#" data-a="spage" data-id="$1">$2</a>');
    s = s.replace(/\[\[s:([^|\]]*)\|([^\]]*)\]\]/g, '<a href="#" data-a="ssearch" data-q="$1">$2</a>');
    return s.split(/\n\n/).map(p => p.indexOf('<div class="photo">') === 0 ? p : '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('');
  }
  const signed = n => (n > 0 ? '+' : '') + n;
  const cls = n => n < 0 ? 'neg' : n > 0 ? 'pos' : '';

  function nav() {
    const items = [['missions', 'Missions'], ['board', 'Leaderboard'], ['instructor', 'Instructor view']];
    const on = v => UI.view === v || (v === 'missions' && (UI.view === 'play' || UI.view === 'debrief'));
    $('#nav').innerHTML = items.map(([k, l]) => '<button data-a="nav" data-v="' + k + '" class="' + (on(k) ? 'on' : '') + '">' + l + '</button>').join('');
  }

  /* ---------- views ---------- */
  function vMissions() {
    const done = store.attempts.filter(a => !a.seed).length;
    return '<div class="hero"><h1>Train on realistic missing-person investigations</h1><p>Work a live case against the clock in a simulated internet. Find the leads that matter, grade your sources, avoid the traps and make the call. Every case is fictional, so nobody real is ever searched.</p></div>' +
      '<div class="card"><div class="mission"><div class="info"><span class="chip">' + esc(SC.category) + '</span><span class="chip">' + esc(SC.difficulty) + '</span><span class="chip">' + esc(SC.duration) + '</span><h2 style="margin-top:8px">' + esc(SC.title) + '</h2><p>' + esc(SC.tagline) + '</p>' +
      '<label>Your callsign</label><input id="callsign" value="' + esc(UI.name) + '" maxlength="24" style="max-width:260px"><div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-a="start">Start mission</button>' + (G && !G.done ? '<button class="btn sec" data-a="resume">Resume mission (' + E.fmtClock(G.clock) + ')</button>' : '') + '</div></div>' +
      '<div style="min-width:240px"><h3>Skills assessed</h3><div class="meta">Search craft · Source evaluation · Critical thinking · Procedure &amp; ethics · Decision-making</div><h3>Your attempts</h3><div class="meta">' + done + ' completed on this device</div></div></div></div>' +
      '<div class="row"><div class="card"><h2>How it works</h2><ol style="margin:0;padding-left:20px"><li>Read the brief. The clock runs on simulated time: every search, page view and log entry costs minutes.</li><li>Search the simulated web and follow pivots between pages.</li><li>Log useful pages as leads with source (A–E) and intelligence (1–5) grades and a disposition.</li><li>Handle procedural checkpoints as they arise.</li><li>Submit one priority search location, with your reasoning, before the deadline.</li></ol></div>' +
      '<div class="card"><h2>How you are scored</h2><ul style="margin:0;padding-left:20px"><li>Key leads found and graded accurately</li><li>False leads and hoaxes correctly discounted</li><li>Procedure and ethics decisions</li><li>Right location, backed by evidence, and how quickly</li><li>Hints cost points and time</li></ul><p class="meta">Out of ' + E.maxScore(SC) + '. Gold, Silver and Bronze bands.</p></div></div>' +
      '<h2>More scenarios</h2><div class="grid3"><div class="card soon"><b>Child in care</b><div class="meta">Repeat missing episode · In development</div></div><div class="card soon"><b>Coercion concern</b><div class="meta">Young adult · In development</div></div><div class="card soon"><b>Cross-force handover</b><div class="meta">Advanced · In development</div></div></div>';
  }

  function vPlay() {
    const left = Math.max(0, G.end - G.clock), total = G.end - G.start, pct = Math.min(100, Math.round((total - left) / total * 100));
    const danger = pct > 66 ? 'bad' : pct > 40 ? 'warn' : '';
    const hud = '<div class="card hud"><div><div class="meta">' + esc(SC.title) + ' · ' + esc(SC.subject.name) + ', ' + SC.subject.age + ' <span class="chip bad">' + esc(SC.subject.risk) + ' risk</span></div><div class="clock">' + E.fmtClock(G.clock) + '</div></div>' +
      '<div style="flex:1;min-width:200px"><div class="meta">Time left ' + E.fmtDur(left) + ' · deadline ' + E.fmtClock(G.end) + '</div><div class="bar ' + danger + '"><i style="width:' + pct + '%"></i></div><div class="meta">' + Object.keys(G.leads).length + ' leads logged · ' + G.hints + ' hint' + (G.hints === 1 ? '' : 's') + ' used</div></div>' +
      '<div class="hudbtns"><button class="btn sec" data-a="hint"' + (G.hints >= SC.hints.length ? ' disabled' : '') + '>💡 Hint (' + SC.points.hint + ' pts)</button><button class="btn" data-a="submit">Submit recommendation</button></div></div>';
    const brief = '<div class="card brief"><h2>Case brief</h2><dl style="margin:0">' + SC.brief.map(b => '<dt>' + esc(b[0]) + '</dt><dd>' + esc(b[1]) + '</dd>').join('') + '</dl></div>';
    const feed = '<div class="card feed"><h2>Control room feed</h2>' + G.events.slice().reverse().map(e => '<div class="ev"><b>' + esc(e.at) + '</b> ' + esc(e.text) + '</div>').join('') + '</div>';
    const tabs = [['search', 'Search'], ['map', 'Map'], ['leads', 'Leads (' + Object.keys(G.leads).length + ')']];
    const main = '<div class="tabs">' + tabs.map(([k, l]) => '<button data-a="tab" data-v="' + k + '" class="' + (UI.tab === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' + (UI.tab === 'search' ? tSearch() : UI.tab === 'map' ? tMap() : tLeads());
    return hud + '<div class="play"><div>' + brief + feed + '</div><div>' + main + '</div></div>';
  }

  function tSearch() {
    let h = '<form class="card" id="f-search"><div class="sr"><input id="q" value="' + esc(UI.query) + '" placeholder="Search the simulated web: names, places, descriptions, usernames…" autocomplete="off"><button class="btn" type="submit">Search (−' + SC.costs.search + ' min)</button></div><div class="meta" style="margin-top:6px">Public sources only. Searches and page views use simulated time. Try names, clothing, places and bus routes.</div></form>';
    if (UI.page) {
      const p = PAGE[UI.page], l = G.leads[p.id];
      h += '<div class="card page"><button class="btn sec sm" data-a="back">← Back to results</button><div class="site" style="margin-top:10px">' + esc(p.site) + ' · ' + esc(p.type) + '</div><div class="site">' + esc(p.url) + '</div><h2>' + esc(p.title) + '</h2><div class="meta">' + esc(p.author) + ' · ' + esc(p.when) + '</div>' + body(p.body) +
        '<div style="margin-top:14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn" data-a="lead" data-id="' + p.id + '">' + (l ? 'Edit lead' : 'Log as lead') + '</button>' + (l ? '<span class="chip ok">Logged ' + esc(l.src) + esc(l.intl) + ' · ' + esc(l.disp) + '</span>' : '') + '</div></div>';
    } else if (UI.results) {
      h += '<div class="card"><div class="meta" style="margin-bottom:6px">' + UI.results.length + ' result' + (UI.results.length === 1 ? '' : 's') + '</div>' + (UI.results.map(r => {
        const p = PAGE[r.id], seen = G.opened[r.id] != null;
        return '<div class="result" data-a="spage" data-id="' + p.id + '"><div class="ru">' + esc(p.url) + '</div><div class="rt">' + esc(p.title) + '</div><div class="meta">' + esc(p.site) + ' · ' + esc(p.when) + (seen ? ' · <span class="chip">viewed</span>' : '') + (p.unlock ? ' <span class="chip warn">new</span>' : '') + '</div><div class="meta">' + esc(r.snippet) + '…</div></div>';
      }).join('') || '<p class="meta">No results. Try different words: names, places, clothing, bus routes.</p>') + '</div>';
    } else {
      h += '<div class="card"><h2>Where to start</h2><ul style="margin:0;padding-left:20px"><li>Search the subject\'s name and what he was wearing.</li><li>Look for first-hand sightings, not reshares.</li><li>Check when and where a post was made before trusting it.</li><li>Follow links between pages: pivots are how cases break.</li></ul></div>';
    }
    return h;
  }

  function tLeads() {
    const ids = Object.keys(G.leads);
    if (!ids.length) return '<div class="card"><p class="meta">No leads logged yet. Open a page and choose “Log as lead”.</p></div>';
    return ids.map(id => {
      const l = G.leads[id], p = PAGE[id];
      const dc = l.disp === 'pursue' ? 'ok' : l.disp === 'discount' ? 'bad' : 'warn';
      return '<div class="lead"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><strong style="flex:1">' + esc(p.title) + '</strong><span class="chip ' + dc + '">' + esc(l.disp) + '</span><span class="chip">' + esc(l.src) + esc(l.intl) + '</span></div><div class="meta">' + esc(p.site) + ' · logged ' + E.fmtClock(l.at) + (l.time ? ' · observed ' + esc(l.time) : '') + (l.loc ? ' · ' + esc(LOC[l.loc] ? LOC[l.loc].name : l.loc) : '') + '</div><p style="margin:6px 0">' + esc(l.summary) + '</p><button class="btn sec sm" data-a="lead" data-id="' + id + '">Edit</button> <button class="btn sec sm" data-a="spage" data-id="' + id + '">Open page</button></div>';
    }).join('');
  }

  function tMap() {
    const roads = [[['home', 'church'], ['church', 'station'], ['station', 'quarry'], ['quarry', 'depot'], ['station', 'harbour'], ['harbour', 'anglers'], ['church', 'park'], ['home', 'milllane'], ['milllane', 'harbour']]];
    const route = G.opened['bus-op'] != null || G.opened.timetable != null;
    const pt = id => LOC[id].x + ',' + LOC[id].y;
    let svg = '<svg viewBox="0 0 600 400" role="img" aria-label="Schematic map of Hartley Vale"><path class="sea" d="M430 320 L600 240 L600 400 L430 400 Z"/>';
    roads[0].forEach(r => { svg += '<polyline class="road" points="' + pt(r[0]) + ' ' + pt(r[1]) + '"/>'; });
    if (route) svg += '<polyline class="route" points="' + pt('church') + ' ' + pt('station') + ' ' + pt('quarry') + '"/><text x="262" y="205" font-size="11" fill="currentColor" style="fill:var(--warn)">Route 14</text>';
    SC.locations.forEach(l => {
      svg += '<g class="node' + (UI.sel === l.id ? ' sel' : '') + '" data-a="loc" data-id="' + l.id + '"><circle cx="' + l.x + '" cy="' + l.y + '" r="9"/><text x="' + (l.x + 13) + '" y="' + (l.y + 4) + '">' + esc(l.name.split(' (')[0]) + (l.patrol ? ' 🚓' : '') + '</text></g>';
    });
    svg += '</svg>';
    let info = '<p class="meta">Select a location. Distances are straight-line from home.</p>';
    if (UI.sel) {
      const l = LOC[UI.sel], h = LOC.home, km = Math.round(Math.hypot(l.x - h.x, l.y - h.y) * 10) / 100;
      info = '<h3>' + esc(l.name) + '</h3><p>' + esc(l.desc) + '</p><div class="meta">' + (l.id === 'home' ? 'Start point' : km.toFixed(1) + ' km from home') + (l.patrol ? ' · patrol already searching' : '') + '</div>';
    }
    return '<div class="card mapwrap">' + svg + '<div style="margin-top:8px">' + info + '</div>' + (route ? '' : '<div class="meta">Tip: the map updates as you discover transport information.</div>') + '</div>';
  }

  function vDebrief() {
    const r = UI.result, sc = SC;
    const row = (label, pts, note) => '<tr><td>' + esc(label) + '</td><td class="' + cls(pts) + '"><b>' + signed(pts) + '</b></td><td class="meta">' + esc(note || '') + '</td></tr>';
    const locName = r.loc.rec ? LOC[r.loc.rec].name : 'None submitted (time ran out)';
    const locMsg = { correct: 'Correct and evidence-backed.', 'correct-unsupported': 'Correct, but no supporting lead logged, so it counts as a lucky guess (half marks, no time bonus).', near: 'Right road, wrong site: you were close.', 'near-unsupported': 'Close, but with no supporting lead logged.', wrong: 'Not the right location.', none: 'No recommendation.' }[r.loc.status];
    let h = '<div class="card"><div class="meta">Debrief · ' + esc(sc.title) + ' · ' + esc(UI.name) + '</div><div class="score">' + r.total + '<span class="meta" style="font-size:20px"> / ' + r.max + '</span></div><div class="band ' + (r.band.split(' ')[0]) + '" style="font-size:20px">' + esc(r.band) + '</div><div class="meta">Time used ' + E.fmtDur(r.minutes) + ' · ' + r.hints + ' hint' + (r.hints === 1 ? '' : 's') + '</div>' +
      '<div style="margin-top:10px">' + (r.badges.map(b => '<span class="badge"><span>' + b.icon + '</span><div><b>' + esc(b.name) + '</b><div class="meta">' + esc(b.desc) + '</div></div></span>').join('') || '<span class="meta">No badges this time. Try again!</span>') + '</div>' +
      '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-a="again">Play again</button><button class="btn sec" data-a="nav" data-v="board">Leaderboard</button><button class="btn sec" data-a="copydebrief">Copy debrief</button></div></div>';
    h += '<div class="card"><h2>Skills</h2>' + Object.keys(r.skills).map(k => '<div class="skill"><span>' + esc(k) + '</span><div class="bar ' + (r.skills[k] < 40 ? 'bad' : r.skills[k] < 70 ? 'warn' : '') + '"><i style="width:' + r.skills[k] + '%"></i></div><span>' + r.skills[k] + '</span></div>').join('') + '</div>';
    h += '<div class="card"><h2>Score breakdown</h2><table><tr><th>Area</th><th>Points</th><th></th></tr>' + row('Key leads', r.parts.key, r.key.filter(k => k.status === 'found').length + ' of ' + r.key.length + ' found') + row('Grading accuracy', r.parts.grade, 'Source and intelligence grades vs expert') + row('False leads', r.parts.trap, 'Discount traps, do not pursue them') + row('Procedure & ethics', r.parts.cp, 'Checkpoint decisions') + row('Location', r.parts.loc, locMsg) + row('Speed', r.parts.time, 'Only with a correct, supported answer') + row('Hints', r.parts.hint, '') + '</table></div>';
    h += '<div class="card"><h2>Final recommendation</h2><p><b>' + esc(locName) + '</b></p><p class="meta">' + esc(locMsg) + ' The answer was <b>' + esc(LOC[r.loc.answer].name) + '</b>.</p>' + (G.rationale ? '<h3>Your reasoning</h3><p>' + esc(G.rationale) + '</p>' : '') + '</div>';
    h += '<div class="card"><h2>Key leads</h2>' + r.key.map(k => '<div class="lead"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><strong style="flex:1">' + esc(k.title) + '</strong><span class="chip ' + (k.status === 'found' ? 'ok' : 'bad') + '">' + esc(k.status) + (k.at != null ? ' at ' + E.fmtClock(k.at) : '') + '</span></div><div class="meta">Expected grade ' + esc(k.expect.src) + esc(k.expect.intl) + (k.lead ? ' · you graded ' + esc(k.lead.src) + esc(k.lead.intl) + ' (' + signed(k.gradePts) + ' pts)' : '') + '</div><p style="margin:6px 0">' + esc(k.why) + '</p></div>').join('') + '</div>';
    h += '<div class="card"><h2>Traps and false leads</h2><table><tr><th>Item</th><th>What you did</th><th>Why it mattered</th></tr>' + r.traps.map(t => '<tr><td>' + esc(t.title) + '</td><td><span class="chip ' + (t.status === 'discounted' ? 'ok' : t.status === 'pursued' ? 'bad' : '') + '">' + esc(t.status) + '</span> <span class="' + cls(t.pts) + '">' + (t.pts ? signed(t.pts) : '') + '</span></td><td class="meta">' + esc(t.why) + '</td></tr>').join('') + '</table></div>';
    h += '<div class="card"><h2>Procedure checkpoints</h2>' + r.cps.map(c => '<div class="lead"><strong>' + esc(c.title) + '</strong> <span class="chip ' + (c.verdict === 'correct' ? 'ok' : c.verdict === 'wrong' ? 'bad' : 'warn') + '">' + esc(c.verdict) + '</span> <span class="' + cls(c.pts) + '">' + signed(c.pts) + '</span><p class="meta" style="margin:6px 0">You chose: ' + esc(c.chosen || 'no answer') + '</p><p style="margin:6px 0">' + esc(c.feedback) + '</p>' + (c.verdict !== 'correct' ? '<p class="meta">Best practice: ' + esc(c.best) + '</p>' : '') + '</div>').join('') + '</div>';
    h += '<div class="card"><h2>Learning points</h2><ul style="margin:0;padding-left:20px">' + sc.learning.map(l => '<li style="margin:6px 0">' + esc(l) + '</li>').join('') + '</ul></div>';
    h += '<div class="card"><h2>Your investigation path</h2><ol class="path" style="margin:0;padding-left:22px">' + G.actions.map(a => '<li><b>' + E.fmtClock(a.t) + '</b> ' + esc(a.label) + '</li>').join('') + '</ol></div>';
    return h;
  }

  function stats() {
    const A = store.attempts, n = A.length || 1;
    const avg = f => Math.round(A.reduce((a, x) => a + f(x), 0) / n);
    return {
      n: A.length, avgScore: avg(x => x.score), avgMin: avg(x => x.minutes),
      key: KEYS.map(id => ({ id, pct: Math.round(A.filter(x => x.keys.indexOf(id) > -1).length / n * 100) })),
      trap: TRAPS.map(id => ({ id, pct: Math.round(A.filter(x => x.traps[id] === 'pursued').length / n * 100) })),
      cp: SC.checkpoints.map(c => ({ id: c.id, title: c.title, pct: Math.round(A.filter(x => x.cps[c.id] === 'correct').length / n * 100) })),
      loc: Math.round(A.filter(x => x.loc === SC.answer).length / n * 100)
    };
  }
  const barRow = (label, pct, goodHigh) => '<div class="skill"><span>' + esc(label) + '</span><div class="bar ' + (goodHigh ? (pct < 40 ? 'bad' : pct < 70 ? 'warn' : '') : (pct > 50 ? 'bad' : pct > 25 ? 'warn' : '')) + '"><i style="width:' + pct + '%"></i></div><span>' + pct + '%</span></div>';

  function vBoard() {
    const A = store.attempts.slice().sort((a, b) => b.score - a.score).slice(0, 15);
    return '<h1>Leaderboard</h1><div class="meta" style="margin-bottom:10px">Local to this device. “Sample” rows are fictional so the board is not empty.</div><div class="card"><table><tr><th>#</th><th>Callsign</th><th>Score</th><th>Band</th><th>Time</th><th>Hints</th></tr>' +
      (A.map((a, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(a.name) + '</td><td><b>' + a.score + '</b></td><td><span class="band ' + a.band.split(' ')[0] + '">' + esc(a.band) + '</span></td><td>' + E.fmtDur(a.minutes) + '</td><td>' + a.hints + '</td></tr>').join('')) + '</table></div>';
  }

  function vInstructor() {
    const s = stats(), A = store.attempts;
    const csv = 'callsign,score,band,minutes,hints,key_leads_found,location\n' + A.map(a => [a.name, a.score, a.band, a.minutes, a.hints, a.keys.length, a.loc || ''].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
    return '<h1>Instructor view</h1><div class="banner">Demo: this view has no login. A real deployment would restrict it to instructors and use force or college accounts.</div>' +
      '<div class="row3"><div class="card"><div class="meta">Attempts</div><div class="score" style="font-size:36px">' + s.n + '</div></div><div class="card"><div class="meta">Average score</div><div class="score" style="font-size:36px">' + s.avgScore + '</div></div><div class="card"><div class="meta">Average time used</div><div class="score" style="font-size:36px">' + E.fmtDur(s.avgMin) + '</div></div></div>' +
      '<div class="row"><div class="card"><h2>Key leads found</h2>' + s.key.map(k => barRow(PAGE[k.id].title.slice(0, 40), k.pct, true)).join('') + '<div class="meta">Low bars show where the cohort needs teaching.</div></div>' +
      '<div class="card"><h2>False leads pursued</h2>' + s.trap.map(k => barRow(PAGE[k.id].title.slice(0, 40), k.pct, false)).join('') + '<div class="meta">High bars mean the cohort is being fooled.</div></div></div>' +
      '<div class="row"><div class="card"><h2>Checkpoints handled correctly</h2>' + s.cp.map(c => barRow(c.title, c.pct, true)).join('') + '</div><div class="card"><h2>Located the right place</h2>' + barRow('Old depot', s.loc, true) + '</div></div>' +
      '<div class="card"><h2>Attempts</h2><table><tr><th>Callsign</th><th>Score</th><th>Band</th><th>Key leads</th><th>Time</th></tr>' + A.map(a => '<tr><td>' + esc(a.name) + '</td><td>' + a.score + '</td><td>' + esc(a.band) + '</td><td>' + a.keys.length + '/' + KEYS.length + '</td><td>' + E.fmtDur(a.minutes) + '</td></tr>').join('') + '</table>' +
      '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sec" data-a="copycsv">Copy results as CSV</button>' + (UI.confirmReset ? '<button class="btn bad" data-a="reset-yes">Confirm: delete my attempts</button><button class="btn sec" data-a="reset-no">Cancel</button>' : '<button class="btn sec" data-a="reset-ask">Delete my attempts…</button>') + '</div><pre id="csv" hidden>' + esc(csv) + '</pre></div>';
  }

  function render() {
    nav();
    const v = UI.view;
    $('#app').innerHTML = v === 'missions' ? vMissions() : v === 'play' ? vPlay() : v === 'debrief' ? vDebrief() : v === 'board' ? vBoard() : vInstructor();
  }

  /* ---------- game flow ---------- */
  function startGame() {
    const el = $('#callsign'); if (el) UI.name = (el.value.trim() || 'Trainee').replace(/[<>]/g, '');
    G = E.newGame(SC, UI.name);
    UI = Object.assign(UI, { view: 'play', tab: 'search', page: null, query: '', results: null, sel: null, finalizing: false, pendingRec: null, result: null });
    render(); window.scrollTo(0, 0);
    showModal('<h2>' + esc(SC.title) + '</h2><p>' + esc(SC.tagline) + '</p><p>You are the open-source researcher on shift. Read the brief on the left, then search for leads. The clock is simulated: every action costs minutes, and the deadline is <b>' + esc(SC.end) + '</b>.</p><p class="meta">Public sources only. Never use deception, personal devices or private accounts.</p><button class="btn" data-a="close">Begin</button>');
  }

  function afterAction(timeout) {
    if (timeout || G.clock >= G.end) { finish(true); return; }
    const cp = E.pendingCheckpoint(G);
    if (cp && !modalOpen()) showCheckpoint(cp);
    render();
  }

  function showCheckpoint(cp) {
    showModal('<div class="meta">Procedural checkpoint</div><h2>' + esc(cp.title) + '</h2><p>' + esc(cp.prompt) + '</p>' + cp.options.map(o => '<button class="opt" data-a="cp-opt" data-cp="' + cp.id + '" data-opt="' + o.id + '">' + esc(o.text) + '</button>').join(''));
  }

  function finish(timeout) {
    G.recommendation = timeout ? null : (UI.pendingRec && UI.pendingRec.loc);
    G.rationale = timeout ? '' : (UI.pendingRec && UI.pendingRec.why) || '';
    G.done = true;
    const r = E.score(G);
    UI.result = r;
    const att = { id: uid(), seed: false, name: UI.name, score: r.total, max: r.max, band: r.band, minutes: r.minutes, hints: r.hints, keys: r.key.filter(k => k.status === 'found').map(k => k.id), traps: {}, cps: {}, loc: r.loc.rec, at: new Date().toISOString() };
    r.traps.forEach(t => att.traps[t.id] = t.status); r.cps.forEach(c => att.cps[c.id] = c.verdict);
    store.attempts.push(att); save();
    closeModal(); UI.view = 'debrief'; UI.finalizing = false; render(); window.scrollTo(0, 0);
    if (timeout) toast('Time is up. No recommendation was submitted.');
  }

  function proceedFinalize() {
    const cp = E.nextUnanswered(G);
    if (cp) { showCheckpoint(cp); return; }
    finish(false);
  }

  function leadModal(id) {
    const p = PAGE[id], l = G.leads[id] || {};
    const opts = (obj, sel) => Object.keys(obj).map(k => '<option value="' + k + '"' + (String(sel) === k ? ' selected' : '') + '>' + esc(k + ' – ' + obj[k]) + '</option>').join('');
    const SRC = { A: 'Always reliable', B: 'Mostly reliable', C: 'Sometimes reliable', D: 'Unreliable', E: 'Untested source' };
    const INT = { 1: 'Known to be true without reservation', 2: 'Known to source, not to officer', 3: 'Not known to source, corroborated', 4: 'Cannot be judged', 5: 'Suspected false or malicious' };
    showModal('<h2>Log lead</h2><div class="meta">' + esc(p.title) + '</div><form id="f-lead" data-id="' + id + '"><label>What does this tell you? *</label><textarea name="summary" required maxlength="400">' + esc(l.summary || '') + '</textarea>' +
      '<div class="row"><div><label>Time observed (if stated)</label><input type="time" name="time" value="' + esc(l.time || '') + '"></div><div><label>Location mentioned</label><select name="loc"><option value="">None / unknown</option>' + SC.locations.map(x => '<option value="' + x.id + '"' + (l.loc === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</select></div></div>' +
      '<div class="row"><div><label>Source evaluation</label><select name="src">' + opts(SRC, l.src || 'E') + '</select></div><div><label>Intelligence evaluation</label><select name="intl">' + opts(INT, l.intl || '4') + '</select></div></div>' +
      '<label>Disposition</label><select name="disp"><option value="pursue"' + (l.disp === 'pursue' ? ' selected' : '') + '>Pursue: act on it now</option><option value="corroborate"' + (!l.disp || l.disp === 'corroborate' ? ' selected' : '') + '>Corroborate: needs checking</option><option value="discount"' + (l.disp === 'discount' ? ' selected' : '') + '>Discount: not relevant or unreliable</option></select>' +
      '<div style="margin-top:14px;display:flex;gap:8px"><button class="btn" type="submit">Save lead' + (G.leads[id] ? '' : ' (−' + SC.costs.log + ' min)') + '</button><button class="btn sec" type="button" data-a="close">Cancel</button></div></form>');
  }

  function submitModal() {
    const none = !Object.keys(G.leads).length;
    showModal('<h2>Submit your recommendation</h2><p>Choose ONE priority search location for the dog unit and explain why. This ends the mission.</p>' + (none ? '<div class="banner">You have not logged any leads. A recommendation without evidence earns half marks at best.</div>' : '') +
      '<form id="f-submit">' + SC.locations.filter(l => l.id !== 'home').map(l => '<label class="radio"><input type="radio" name="loc" value="' + l.id + '"> <span><b>' + esc(l.name) + '</b>' + (l.patrol ? ' <span class="chip">patrolled</span>' : '') + '</span></label>').join('') +
      '<label>Your reasoning * (at least 30 characters)</label><textarea name="why" maxlength="600"></textarea><div class="err" id="sub-err"></div><div style="margin-top:12px;display:flex;gap:8px"><button class="btn" type="submit">Submit and see debrief</button><button class="btn sec" type="button" data-a="close">Keep investigating</button></div></form>');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a;
    if (el.tagName === 'A') e.preventDefault();
    if (a === 'nav') { UI.view = el.dataset.v; UI.confirmReset = false; render(); window.scrollTo(0, 0); }
    else if (a === 'start') startGame();
    else if (a === 'resume') { UI.view = 'play'; render(); }
    else if (a === 'close') { closeModal(); if (UI.view === 'play') afterAction(false); }
    else if (a === 'tab') { UI.tab = el.dataset.v; render(); }
    else if (a === 'back') { UI.page = null; render(); }
    else if (a === 'spage') {
      const id = el.dataset.id; UI.tab = 'search'; UI.page = id;
      const t = E.openPage(G, id).timeout; render(); window.scrollTo(0, 0); afterAction(t);
    }
    else if (a === 'ssearch') { runSearch(el.dataset.q); }
    else if (a === 'loc') { UI.sel = el.dataset.id; render(); }
    else if (a === 'lead') leadModal(el.dataset.id);
    else if (a === 'hint') {
      const h = E.hint(G); if (!h) return;
      showModal('<h2>💡 Hint</h2><p>' + esc(h.text) + '</p><p class="meta">−' + (-SC.points.hint) + ' points and ' + SC.costs.hint + ' minutes.</p><button class="btn" data-a="close">OK</button>');
      render(); if (h.timeout) { closeModal(); finish(true); }
    }
    else if (a === 'submit') submitModal();
    else if (a === 'cp-opt') {
      const o = E.answerCheckpoint(G, el.dataset.cp, el.dataset.opt);
      showModal('<div class="meta">Checkpoint result</div><h2>' + (o.verdict === 'correct' ? '✅ Good call' : o.verdict === 'partial' ? '⚠️ Partly right' : '❌ Not quite') + '</h2><p>' + esc(o.feedback) + '</p><p class="meta">' + signed(o.score) + ' points</p><button class="btn" data-a="cp-next">Continue</button>');
    }
    else if (a === 'cp-next') {
      closeModal();
      if (UI.finalizing) proceedFinalize();
      else { const cp = E.pendingCheckpoint(G); if (cp) showCheckpoint(cp); render(); }
    }
    else if (a === 'again') { UI.view = 'missions'; render(); window.scrollTo(0, 0); }
    else if (a === 'copydebrief') {
      const r = UI.result;
      const t = '# TraceBoard Training debrief\nCallsign: ' + UI.name + '\nScenario: ' + SC.title + '\nScore: ' + r.total + '/' + r.max + ' (' + r.band + ')\nTime used: ' + E.fmtDur(r.minutes) + ', hints: ' + r.hints + '\nSkills: ' + Object.keys(r.skills).map(k => k + ' ' + r.skills[k]).join(', ') + '\nBadges: ' + (r.badges.map(b => b.name).join(', ') || 'none');
      copy(t);
    }
    else if (a === 'copycsv') copy($('#csv').textContent);
    else if (a === 'reset-ask') { UI.confirmReset = true; render(); }
    else if (a === 'reset-no') { UI.confirmReset = false; render(); }
    else if (a === 'reset-yes') { store.attempts = store.attempts.filter(x => x.seed); save(); UI.confirmReset = false; render(); toast('Your attempts were deleted'); }
  });

  function copy(t) {
    try { navigator.clipboard.writeText(t).then(() => toast('Copied'), () => toast('Clipboard blocked: select and copy manually')); }
    catch (x) { toast('Clipboard blocked: select and copy manually'); }
  }

  function runSearch(q) {
    q = String(q || '').trim(); if (!q) return;
    UI.query = q; UI.page = null; UI.tab = 'search';
    const r = E.doSearch(G, q); UI.results = r.results;
    render(); afterAction(r.timeout);
  }

  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, fd = Object.fromEntries(new FormData(f).entries());
    if (f.id === 'f-search') runSearch(fd.q !== undefined ? fd.q : $('#q').value);
    else if (f.id === 'f-lead') {
      const id = f.dataset.id;
      const r = E.logLead(G, id, { summary: fd.summary.trim(), time: fd.time || '', loc: fd.loc || '', src: fd.src, intl: fd.intl, disp: fd.disp });
      closeModal(); toast('Lead saved'); render(); afterAction(r.timeout);
    }
    else if (f.id === 'f-submit') {
      if (!fd.loc) { $('#sub-err').textContent = 'Choose a location.'; return; }
      if ((fd.why || '').trim().length < 30) { $('#sub-err').textContent = 'Please explain your reasoning (at least 30 characters).'; return; }
      UI.pendingRec = { loc: fd.loc, why: fd.why.trim() }; UI.finalizing = true; closeModal(); proceedFinalize();
    }
  });
  document.addEventListener('input', e => { if (e.target.id === 'q') UI.query = e.target.value; });

  render();
})();
