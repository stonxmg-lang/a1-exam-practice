(function () {
'use strict';
var PASS = 60;
var app = document.getElementById('app');

/* ---------- helpers ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(a, n) { return shuffle(a).slice(0, n); }
function norm(s) { return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:]/g, '').replace(/\s+/g, ' ').trim(); }
function slug(w) { return w.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function unitOf(n) { return UNITS.filter(function (u) { return u.n === n; })[0]; }
function toast(m) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); }
function copy(text) {
  function done() { toast('Copied. Now paste it into your AI.'); }
  if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, fallback); } else fallback();
  function fallback() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed. Select the text and copy it.'); } t.remove(); }
}
var cur = null; /* current audio */
function play(src, rate) {
  try { if (cur) cur.pause(); cur = new Audio(src); cur.playbackRate = rate || 1; cur.onerror = function () { toast('Audio file not found.'); }; cur.play().catch(function () {}); } catch (e) {}
}

/* ---------- session state (memory only, nothing is stored) ---------- */
var S = { log: [], status: {}, qs: {}, attempts: [], run: null, last: null };

/* ---------- question banks ---------- */
function unitBank(n) {
  var out = (BANKS[n] || []).map(function (q, i) { var c = Object.assign({}, q); c.id = 'u' + n + '-' + (i + 1); c.label = 'Unit ' + n; return c; });
  LISTEN.filter(function (x) { return x.u === n; }).forEach(function (q) { var c = Object.assign({}, q); c.id = 'u' + n + '-' + q.t + '-' + slug(q.a); c.label = 'Unit ' + n; c.au = 'audio/s/' + slug(q.a) + '.mp3'; out.push(c); });
  return out;
}
function listenBank() {
  return LISTEN.map(function (q) { var c = Object.assign({}, q); c.id = 'u' + q.u + '-' + q.t + '-' + slug(q.a); c.label = 'Listening'; c.au = 'audio/s/' + slug(q.a) + '.mp3'; return c; });
}
function sections() { var s = []; VOCAB.forEach(function (v) { if (s.indexOf(v.s) < 0) s.push(v.s); }); return s; }
function vocabQ(v, pool) {
  var same = pool.filter(function (x) { return x.w !== v.w; });
  var samePos = same.filter(function (x) { return x.p === v.p; });
  var dis = pick(samePos.length >= 3 ? samePos : same, 3).map(function (x) { return x.w; });
  var kinds = ['def'];
  var re = new RegExp('(^|[^A-Za-z])' + reEsc(v.w) + '(?![A-Za-z])', 'i');
  if (re.test(v.x)) kinds.push('gap');
  kinds.push('hear', 'spell');
  var k = kinds[Math.floor(Math.random() * kinds.length)];
  var base = { id: 'v-' + slug(v.w) + '-' + k, label: 'Vocabulary', tp: v.s };
  var au = 'audio/w/' + slug(v.w) + '.mp3';
  if (k === 'def') return Object.assign(base, { t: 'mcq', q: 'Which word means: "' + v.d + '"?', a: v.w, w: dis, e: '"' + v.w + '" (' + v.p + ') = ' + v.d + '. Example: ' + v.x });
  if (k === 'gap') return Object.assign(base, { t: 'mcq', q: v.x.replace(re, function (m, p1) { return p1 + '_____'; }), a: v.w, w: dis, e: 'The word is "' + v.w + '": ' + v.d + '. Example: ' + v.x });
  if (k === 'hear') return Object.assign(base, { t: 'lis', au: au, a: v.w, w: dis, e: 'You heard "' + v.w + '": ' + v.d + '.', word: true });
  return Object.assign(base, { t: 'dict', au: au, a: v.w, e: 'The word is "' + v.w + '": ' + v.d + '. Example: ' + v.x, word: true });
}

/* ---------- run a quiz ---------- */
function prep(q) {
  var c = Object.assign({}, q);
  if (c.t === 'mcq' || c.t === 'lis') c.opts = shuffle([c.a].concat(c.w));
  if (c.t === 'tf') { c.opts = ['True', 'False']; }
  if (c.t === 'ord') { var toks = c.a.split(' ').concat(c.x || []); var s = shuffle(toks), t = 0; while (s.join(' ') === c.a && t++ < 9) s = shuffle(toks); c.toks = s; c.placed = []; }
  c.sel = null; c.done = false;
  return c;
}
function startRun(name, qs, kind) {
  qs.forEach(function (q) { S.qs[q.id] = q; });
  S.run = { name: name, kind: kind || 'quiz', qs: qs.map(prep), i: 0, items: [] };
  location.hash = '#/quiz';
}
function isOK(q) {
  if (q.t === 'mcq' || q.t === 'lis' || q.t === 'tf') return q.sel === q.a;
  if (q.t === 'gap') return q.a.some(function (a) { return norm(a) === norm(q.sel || ''); });
  if (q.t === 'dict') return norm(q.a) === norm(q.sel || '');
  if (q.t === 'ord') return q.placed.map(function (i) { return q.toks[i]; }).join(' ') === q.a;
}
function givenOf(q) {
  if (q.t === 'ord') return q.placed.map(function (i) { return q.toks[i]; }).join(' ');
  return q.sel == null ? '' : q.sel;
}
function correctOf(q) { return q.t === 'gap' ? q.a[0] : q.a; }
function nice(s) { return String(s).replace(/ ([.,?!])/g, '$1'); }

/* ---------- views ---------- */
var views = {};
function route() {
  var h = location.hash.replace(/^#\/?/, '') || '';
  var parts = h.split('/');
  var name = parts[0] || 'home';
  document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-r') === name || (name === 'unit' && a.getAttribute('data-r') === 'home')); });
  window.scrollTo(0, 0);
  var v = views[name] || views.home;
  v(parts.slice(1));
}
window.addEventListener('hashchange', route);

function unitStatus(n) {
  var best = null;
  S.attempts.forEach(function (a) { if (a.unit === n) best = best === null ? a.pct : Math.max(best, a.pct); });
  return best;
}
function badge(p) { return p === null ? '' : '<span class="badge ' + (p >= PASS ? 'pass' : 'fail') + '">' + p + '%</span>'; }
function wrongIds() { return Object.keys(S.status).filter(function (id) { return S.status[id] === false; }); }

views.home = function () {
  var rows = UNITS.map(function (u) {
    var st = unitStatus(u.n);
    return '<a class="row ' + (u.ready ? '' : 'off') + '" href="#/unit/' + u.n + '"><span class="ic">&#128196;</span><span class="gr"><div class="nm">Unit ' + u.n + ' &middot; ' + esc(u.title) + '</div><div class="ds">' + esc(u.grammar.slice(0, 3).join(' · ')) + '</div></span>' + (u.ready ? badge(st) : '<span class="badge soon">Coming soon</span>') + '</a>';
  }).join('');
  var wr = wrongIds().length;
  app.innerHTML =
    '<h1>English A1 practice tests</h1>' +
    '<p class="mu">Grammar, vocabulary and listening for the A1 exam. Pass mark: <b>' + PASS + '%</b>. After each question you see the answer and a short explanation.</p>' +
    '<div class="note">Nothing is saved. When you close or reload this page, everything starts fresh. Your results stay only while this tab is open.</div>' +
    '<div class="box"><div class="hd">Units</div>' + rows + '</div>' +
    '<div class="box"><div class="hd">Skills</div>' +
    '<a class="row" href="#/vocab"><span class="ic">&#128218;</span><span class="gr"><div class="nm">Vocabulary</div><div class="ds">' + VOCAB.length + ' words so far &middot; meaning, gap, listen and spell</div></span></a>' +
    '<a class="row" href="#/listening"><span class="ic">&#127911;</span><span class="gr"><div class="nm">Listening</div><div class="ds">Choose what you hear &middot; type what you hear</div></span></a>' +
    '<a class="row ' + (wr ? '' : 'off') + '" href="#/review"><span class="ic">&#128260;</span><span class="gr"><div class="nm">Review my mistakes</div><div class="ds">Only the questions you got wrong in this session</div></span><span class="badge ' + (wr ? 'fail' : '') + '">' + wr + '</span></a>' +
    '<a class="row off" href="#/"><span class="ic">&#128221;</span><span class="gr"><div class="nm">Mock midterm</div><div class="ds">Full exam-style test</div></span><span class="badge soon">Coming soon</span></a>' +
    '</div>';
};

function teachPrompt(u) {
  return 'You are a friendly, patient English teacher. I am an Arabic-speaking beginner (CEFR A1) preparing for an A1 English exam (Macmillan Language Hub Elementary course).\n\n' +
    'Teach me: UNIT ' + u.n + ' - ' + u.title + '\n\nGrammar:\n' + u.grammar.map(function (g) { return '- ' + g; }).join('\n') +
    '\n\nVocabulary topics: ' + u.vocab.join(', ') + '\n\nRules for you:\n' +
    '1. Use very simple English and short sentences. If I write in Arabic, answer in simple English and add a short Arabic translation of the main rule.\n' +
    '2. Teach ONE small point at a time: the rule, then 3 clear examples, then 2 quick questions for me.\n' +
    '3. Wait for my answer. If I am wrong, show exactly which word is wrong and why, then give me another question.\n' +
    '4. Do not move to the next point until I answer correctly two times.\n' +
    '5. At the end, give me a 10-question mini test and tell me my level in this unit.\n\nStart with the first point now.';
}

views.unit = function (a) {
  var n = parseInt(a[0], 10), u = unitOf(n);
  if (!u || !u.ready) { location.hash = '#/'; return; }
  var p = teachPrompt(u), bank = unitBank(n);
  app.innerHTML =
    '<div class="crumb"><a href="#/">Units</a> / Unit ' + n + '</div>' +
    '<h1>Unit ' + n + ' &middot; ' + esc(u.title) + '</h1>' +
    '<div class="chips">' + u.grammar.map(function (g) { return '<span class="chip">' + esc(g) + '</span>'; }).join('') + '</div>' +
    '<div class="box"><div class="hd">Step 1 &middot; Learn it with an AI teacher</div><div class="bd">' +
    '<p class="mu">Copy this text and paste it into any AI (Claude, ChatGPT, Gemini). It will teach this unit step by step. Come back here when you understand.</p>' +
    '<pre class="prompt" id="pp">' + esc(p) + '</pre><div class="btns"><button class="btn pri" id="cp">Copy teaching prompt</button></div></div></div>' +
    '<div class="box"><div class="hd">Step 2 &middot; Test yourself <span class="badge">' + bank.length + ' questions in the bank</span></div><div class="bd">' +
    '<p class="mu">Each test picks random questions, so it is different every time.</p>' +
    '<label class="mu" style="font-size:14px">Questions: <select id="nq"><option>10</option><option selected>20</option><option>30</option></select></label>' +
    '<div class="btns"><button class="btn pri" id="go">Start test</button><button class="btn" id="gl">Listening only</button></div></div></div>';
  document.getElementById('cp').onclick = function () { copy(p); };
  document.getElementById('go').onclick = function () { var k = parseInt(document.getElementById('nq').value, 10); startRun('Unit ' + n, pick(bank, k), 'unit:' + n); };
  document.getElementById('gl').onclick = function () { var l = bank.filter(function (q) { return q.t === 'lis' || q.t === 'dict'; }); startRun('Unit ' + n + ' listening', pick(l, 10), 'unit:' + n); };
};

views.vocab = function () {
  var secs = sections();
  var rows = secs.map(function (s) {
    var c = VOCAB.filter(function (v) { return v.s === s; }).length;
    return '<a class="row" href="#/vocabq/' + encodeURIComponent(s) + '"><span class="ic">&#128218;</span><span class="gr"><div class="nm">' + esc(s) + '</div><div class="ds">' + c + ' words</div></span></a>';
  }).join('');
  app.innerHTML = '<h1>Vocabulary</h1><p class="mu">' + VOCAB.length + ' words. Each question is one of: choose the meaning, fill the gap, listen and choose, or listen and spell.</p>' +
    '<div class="btns" style="margin:0 0 16px"><button class="btn pri" id="all">Mixed test: all words (20)</button></div>' +
    '<div class="box"><div class="hd">Topics</div>' + rows + '</div>';
  document.getElementById('all').onclick = function () { startRun('Vocabulary (mixed)', pick(VOCAB, 20).map(function (v) { return vocabQ(v, VOCAB); }), 'vocab'); };
};
views.vocabq = function (a) {
  var s = decodeURIComponent(a[0] || ''), pool = VOCAB.filter(function (v) { return v.s === s; });
  if (!pool.length) { location.hash = '#/vocab'; return; }
  startRun('Vocabulary: ' + s, pick(pool, 20).map(function (v) { return vocabQ(v, pool); }), 'vocab');
};
views.listening = function () {
  var bank = listenBank();
  app.innerHTML = '<h1>Listening</h1><p class="mu">Press the speaker button, listen, then answer. You can play it as many times as you want, also slowly.</p>' +
    '<div class="box"><div class="bd"><p>' + bank.length + ' listening questions in the bank.</p><div class="btns"><button class="btn pri" id="go">Start listening test (10)</button></div></div></div>';
  document.getElementById('go').onclick = function () { startRun('Listening', pick(bank, 10), 'listening'); };
};
views.voices = function () {
  var vs = [['bf_emma', 'Emma (British woman) - used now'], ['bf_isabella', 'Isabella (British woman)'], ['af_heart', 'Heart (American woman)'], ['am_michael', 'Michael (American man)'], ['bm_george', 'George (British man)']];
  app.innerHTML = '<h1>Voice test</h1><p class="mu">Same sentence, different voices. Tell us which one you like.</p><div class="box">' +
    vs.map(function (v) { return '<div class="row"><span class="gr"><div class="nm">' + v[1] + '</div></span><button class="btn" data-v="' + v[0] + '">&#128266; Play</button></div>'; }).join('') + '</div>';
  app.querySelectorAll('button[data-v]').forEach(function (b) { b.onclick = function () { play('audio/test/' + b.getAttribute('data-v') + '.mp3', 1); }; });
};
views.review = function () {
  var ids = wrongIds();
  if (!ids.length) { location.hash = '#/'; return; }
  startRun('Review my mistakes', ids.map(function (id) { return S.qs[id]; }), 'review');
};

/* ---------- quiz screen ---------- */
views.quiz = function () {
  var r = S.run;
  if (!r) { location.hash = '#/'; return; }
  if (r.i >= r.qs.length) { finish(); return; }
  var q = r.qs[r.i];
  var head = '<div class="crumb"><a href="#/" id="quit">&larr; Quit</a> &middot; ' + esc(r.name) + '</div>' +
    '<div class="bar"><i style="width:' + Math.round(r.i * 100 / r.qs.length) + '%"></i></div>' +
    '<div class="qhead"><span>Question ' + (r.i + 1) + ' of ' + r.qs.length + '</span><span>' + esc(q.label + ' · ' + q.tp) + '</span></div>';
  var body = '';
  if (q.p) body += '<div class="passage">' + esc(q.p) + '</div>';
  if (q.t === 'lis') {
    body += '<div class="audio"><button class="btn" id="pl">&#128266; Play</button><button class="btn" id="ps">&#128034; Slow</button></div>';
    body += '<div class="q">' + (q.word ? 'Which word do you hear?' : 'What do you hear?') + '</div>';
  } else if (q.t === 'dict') {
    body += '<div class="audio"><button class="btn" id="pl">&#128266; Play</button><button class="btn" id="ps">&#128034; Slow</button></div>';
    body += '<div class="q">' + (q.word ? 'Listen and type the word.' : 'Listen and type the sentence.') + '</div>';
  } else body += '<div class="q">' + esc(q.q) + '</div>';

  if (q.t === 'mcq' || q.t === 'lis' || q.t === 'tf') {
    body += '<div class="opts">' + q.opts.map(function (o, i) {
      var c = 'opt'; if (q.done) { if (o === q.a) c += ' ok'; else if (o === q.sel) c += ' no'; } else if (o === q.sel) c += ' sel';
      return '<button class="' + c + '" data-i="' + i + '"' + (q.done ? ' disabled' : '') + '>' + esc(o) + '</button>';
    }).join('') + '</div>';
  } else if (q.t === 'gap' || q.t === 'dict') {
    body += '<input class="txt" id="tx" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" value="' + esc(q.sel || '') + '"' + (q.done ? ' disabled' : '') + '>';
  } else if (q.t === 'ord') {
    var placedSet = {}; q.placed.forEach(function (i) { placedSet[i] = 1; });
    body += '<div class="tray ans" id="ans">' + (q.placed.length ? q.placed.map(function (i, k) { return '<button class="tok" data-k="' + k + '"' + (q.done ? ' disabled' : '') + '>' + esc(q.toks[i]) + '</button>'; }).join('') : '<span class="mu">Tap the words below</span>') + '</div>';
    body += '<div class="tray">' + q.toks.map(function (t, i) { return '<button class="tok' + (placedSet[i] ? ' used' : '') + '" data-i="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>';
  }
  var fb = '';
  if (q.done) {
    var ok = isOK(q);
    fb = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Correct!' : 'Not correct.') + '</b>' +
      (ok ? '' : 'Correct answer: <b style="display:inline">' + esc(nice(correctOf(q))) + '</b><br>') + esc(q.e || '') + '</div>';
  }
  var canCheck = q.t === 'ord' ? q.placed.length > 0 : (q.sel !== null && String(q.sel).trim() !== '');
  var btn = q.done ? '<button class="btn pri" id="nx">' + (r.i === r.qs.length - 1 ? 'See results' : 'Next') + '</button>' : '<button class="btn pri" id="ck"' + (canCheck ? '' : ' disabled') + '>Check</button>';
  app.innerHTML = head + body + fb + '<div class="btns">' + btn + '</div>';

  var pl = document.getElementById('pl'); if (pl) { pl.onclick = function () { play(q.au, 1); }; document.getElementById('ps').onclick = function () { play(q.au, 0.7); }; }
  app.querySelectorAll('.opt').forEach(function (b) { b.onclick = function () { if (q.done) return; q.sel = q.opts[+b.getAttribute('data-i')]; views.quiz(); }; });
  var tx = document.getElementById('tx');
  if (tx && !q.done) {
    tx.oninput = function () { q.sel = tx.value; var c = document.getElementById('ck'); c.disabled = tx.value.trim() === ''; };
    tx.onkeydown = function (e) { if (e.key === 'Enter' && q.sel && q.sel.trim()) check(); };
    tx.focus();
  }
  if (q.t === 'ord' && !q.done) {
    app.querySelectorAll('.tray:not(.ans) .tok').forEach(function (b) { b.onclick = function () { q.placed.push(+b.getAttribute('data-i')); views.quiz(); }; });
    app.querySelectorAll('.tray.ans .tok').forEach(function (b) { b.onclick = function () { q.placed.splice(+b.getAttribute('data-k'), 1); views.quiz(); }; });
  }
  var ck = document.getElementById('ck'); if (ck) ck.onclick = check;
  var nx = document.getElementById('nx'); if (nx) nx.onclick = function () { r.i++; views.quiz(); };
  function check() {
    if (q.done) return;
    q.done = true;
    var ok = !!isOK(q);
    var item = { id: q.id, label: q.label, tp: q.tp, q: q.t === 'lis' || q.t === 'dict' ? '(listening) ' + q.a : q.q, given: nice(givenOf(q)), correct: nice(correctOf(q)), ok: ok, e: q.e };
    r.items.push(item); S.log.push(item); S.status[q.id] = ok;
    views.quiz();
  }
};

function finish() {
  var r = S.run, right = r.items.filter(function (i) { return i.ok; }).length, p = pct(right, r.items.length);
  var unit = /^unit:/.test(r.kind) ? parseInt(r.kind.split(':')[1], 10) : null;
  var att = { name: r.name, unit: unit, kind: r.kind, total: r.items.length, right: right, pct: p, items: r.items, when: new Date() };
  S.attempts.push(att); S.last = att; S.run = null;
  location.hash = '#/result';
}
function topicStats(items) {
  var m = {}, order = [];
  items.forEach(function (i) { var k = i.label + ' · ' + i.tp; if (!m[k]) { m[k] = { r: 0, t: 0 }; order.push(k); } m[k].t++; if (i.ok) m[k].r++; });
  return order.map(function (k) { return { k: k, r: m[k].r, t: m[k].t, p: pct(m[k].r, m[k].t) }; }).sort(function (a, b) { return a.p - b.p; });
}
function report(title, items, extra) {
  var right = items.filter(function (i) { return i.ok; }).length, p = pct(right, items.length);
  var wrong = items.filter(function (i) { return !i.ok; });
  var t = '# A1 Exam Practice - result report\n' + title + '\nDate: ' + new Date().toLocaleString('en-GB') + '\n' + (extra || '') +
    'Score: ' + right + '/' + items.length + ' (' + p + '%) - ' + (p >= PASS ? 'PASS' : 'NOT YET') + ' (pass mark ' + PASS + '%)\n\n## Results by topic (weakest first)\n';
  topicStats(items).forEach(function (s) { t += '- ' + s.k + ': ' + s.r + '/' + s.t + ' (' + s.p + '%)\n'; });
  t += '\n## My mistakes (' + wrong.length + ')\n';
  if (!wrong.length) t += 'No mistakes.\n';
  wrong.forEach(function (w, i) { t += (i + 1) + '. [' + w.label + ' - ' + w.tp + '] ' + w.q + '\n   My answer: ' + (w.given || '(empty)') + '\n   Correct answer: ' + w.correct + '\n   Note: ' + (w.e || '') + '\n'; });
  t += '\n## Instructions for the AI teacher\n' +
    'I am an Arabic-speaking beginner (CEFR A1) preparing for an A1 English exam. Above is my test report.\n' +
    '1. Find my weak topics and the pattern in my mistakes (for example: wrong verb form, spelling, capital letters, a/an, word order).\n' +
    '2. For each weak topic, explain the rule in very simple English with 2 examples. Add a short Arabic translation of the rule.\n' +
    '3. Then give me 5 practice questions for that topic, ONE at a time. Wait for my answer. Correct me and explain exactly what is wrong.\n' +
    '4. Do not move on until I get two in a row correct.\n' +
    '5. At the end, tell me what to review next and give me a short new test.\n';
  return t;
}
views.result = function () {
  var a = S.last;
  if (!a) { location.hash = '#/'; return; }
  var pass = a.pct >= PASS, wrong = a.items.filter(function (i) { return !i.ok; });
  var rows = topicStats(a.items).map(function (s) { return '<tr><td>' + esc(s.k) + '</td><td class="r">' + s.r + '/' + s.t + '</td><td class="r"><span class="badge ' + (s.p >= PASS ? 'pass' : 'fail') + '">' + s.p + '%</span></td></tr>'; }).join('');
  var mis = wrong.map(function (w) {
    return '<div class="mis"><div class="l">' + esc(w.label + ' · ' + w.tp) + '</div><div>' + esc(w.q) + '</div><div class="no">Your answer: ' + esc(w.given || '(empty)') + '</div><div class="ok">Correct: ' + esc(w.correct) + '</div><div class="mu" style="font-size:14px">' + esc(w.e || '') + '</div></div>';
  }).join('');
  app.innerHTML = '<div class="crumb"><a href="#/">Home</a> / Result</div><h1>' + esc(a.name) + '</h1>' +
    '<div class="score"><span class="n" style="color:' + (pass ? 'var(--gr)' : 'var(--rd)') + '">' + a.pct + '%</span><span>' + a.right + ' of ' + a.total + ' correct</span><span class="badge ' + (pass ? 'pass' : 'fail') + '">' + (pass ? 'PASS' : 'Not yet (pass mark ' + PASS + '%)') + '</span></div>' +
    '<div class="bar big"><i style="width:' + a.pct + '%;background:' + (pass ? 'var(--grb)' : 'var(--rdb)') + '"></i><span class="mark" style="left:' + PASS + '%"></span></div>' +
    '<div class="btns"><button class="btn pri" id="rp">Copy report for my AI teacher</button>' +
    (wrong.length ? '<button class="btn" id="rv">Review my mistakes (' + wrongIds().length + ')</button>' : '') +
    '<button class="btn" id="ag">Try again (new questions)</button></div>' +
    '<div class="box" style="margin-top:20px"><div class="hd">Results by topic</div><table><tr><th>Topic</th><th class="r">Correct</th><th class="r">%</th></tr>' + rows + '</table></div>' +
    (wrong.length ? '<div class="box"><div class="hd">Your mistakes (' + wrong.length + ')</div><div class="bd">' + mis + '</div></div>' : '<p>No mistakes. Excellent!</p>');
  document.getElementById('rp').onclick = function () { copy(report(a.name, a.items)); };
  var rv = document.getElementById('rv'); if (rv) rv.onclick = function () { location.hash = '#/review'; };
  document.getElementById('ag').onclick = function () { rerun(a); };
};
function rerun(a) {
  var k = a.kind;
  if (/^unit:/.test(k)) { var n = parseInt(k.split(':')[1], 10); startRun(a.name, pick(unitBank(n), a.total), k); }
  else if (k === 'listening') startRun('Listening', pick(listenBank(), 10), k);
  else if (k === 'vocab') { var s = a.name.replace('Vocabulary: ', ''); var pool = VOCAB.filter(function (v) { return v.s === s; }); if (!pool.length) pool = VOCAB; startRun(a.name, pick(pool, 20).map(function (v) { return vocabQ(v, pool); }), k); }
  else location.hash = '#/';
}

views.session = function () {
  var rows = S.attempts.map(function (a) { return '<tr><td>' + esc(a.name) + '</td><td class="r">' + a.right + '/' + a.total + '</td><td class="r"><span class="badge ' + (a.pct >= PASS ? 'pass' : 'fail') + '">' + a.pct + '%</span></td></tr>'; }).join('');
  var all = S.log, right = all.filter(function (i) { return i.ok; }).length;
  app.innerHTML = '<h1>This session</h1><p class="mu">Everything you did since you opened this page. It disappears when you close the tab.</p>' +
    (S.attempts.length ?
      '<div class="score"><span class="n">' + pct(right, all.length) + '%</span><span>' + right + ' of ' + all.length + ' answers correct</span></div>' +
      '<div class="btns" style="margin:0 0 16px"><button class="btn pri" id="rp">Copy full session report</button></div>' +
      '<div class="box"><div class="hd">Tests</div><table><tr><th>Test</th><th class="r">Correct</th><th class="r">%</th></tr>' + rows + '</table></div>' +
      '<div class="box"><div class="hd">Weak topics</div><table><tr><th>Topic</th><th class="r">Correct</th><th class="r">%</th></tr>' + topicStats(all).slice(0, 8).map(function (s) { return '<tr><td>' + esc(s.k) + '</td><td class="r">' + s.r + '/' + s.t + '</td><td class="r"><span class="badge ' + (s.p >= PASS ? 'pass' : 'fail') + '">' + s.p + '%</span></td></tr>'; }).join('') + '</table></div>'
      : '<div class="box"><div class="bd">No tests yet. Go to <a href="#/">Home</a> and start one.</div></div>');
  var rp = document.getElementById('rp'); if (rp) rp.onclick = function () { copy(report('Whole session (' + S.attempts.length + ' tests)', all)); };
};

route();
})();
