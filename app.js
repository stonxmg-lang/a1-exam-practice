(function () {
'use strict';
var PASS = 60, EXAM = { unit: 60, vocab: 230, listen: 50 };
var app = document.getElementById('app');

/* ---------- helpers ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(a, n) { return shuffle(a).slice(0, n); }
function norm(s) { return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"]/g, '').replace(/\s+/g, ' ').trim(); }
function slug(w) { return w.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function unitOf(n) { return UNITS.filter(function (u) { return u.n === n; })[0]; }
function nice(s) { return String(s).replace(/ ([.,?!])/g, '$1'); }
function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function toast(m) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); }
function copy(text, msg) {
  function done() { toast(msg || 'Copied. Paste it into your AI.'); }
  function fallback() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed. Select the text and copy it.'); } t.remove(); }
  if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, fallback); } else fallback();
}
var cur = null;
function play(src, rate) {
  try { if (cur) cur.pause(); cur = new Audio(src); cur.playbackRate = rate || 1; cur.onerror = function () { toast('Audio file not found.'); }; cur.play().catch(function () {}); } catch (e) {}
}

/* ---------- session state (memory only) ---------- */
var S = { log: [], status: {}, qs: {}, attempts: [], run: null, last: null };

/* ---------- question banks ---------- */
var BANK_CACHE = {};
function qkey(q) { return [q.t, q.q || '', q.s || '', [].concat(q.a).join('|'), q.p || '', q.pairs ? JSON.stringify(q.pairs) : '', q.o ? q.o.join('|') : ''].join('~'); }
function unitBank(n) {
  if (BANK_CACHE[n]) return BANK_CACHE[n];
  var seen = {}, out = [];
  (BANKS[n] || []).concat(window.GEN ? (GEN[n] || []) : []).forEach(function (q) { var k = qkey(q); if (seen[k]) return; seen[k] = 1; var c = Object.assign({}, q); c.id = 'u' + n + '-' + (out.length + 1); c.label = 'Unit ' + n; out.push(c); });
  LISTEN.filter(function (x) { return x.u === n; }).forEach(function (q) { var c = Object.assign({}, q); c.id = 'u' + n + '-' + q.t + '-' + slug(q.a); c.label = 'Unit ' + n; c.au = 'audio/s/' + slug(q.a) + '.mp3'; out.push(c); });
  BANK_CACHE[n] = out; return out;
}
function listenBank() {
  return LISTEN.map(function (q) { var c = Object.assign({}, q); c.id = 'l' + q.u + '-' + q.t + '-' + slug(q.a); c.label = 'Listening'; c.au = 'audio/s/' + slug(q.a) + '.mp3'; return c; });
}
function sections() { var s = []; VOCAB.forEach(function (v) { if (s.indexOf(v.s) < 0) s.push(v.s); }); return s; }
var SYN = [['sick', 'ill'], ['hate', 'dislike'], ['later', 'in the future', 'future', 'soon'], ['pretty', 'beautiful', 'handsome'], ['busy', 'crowded'], ['clever', 'smart'], ['flat', 'apartment'], ['maths', 'math'], ['tired', 'sleepy'], ['kind', 'friendly', 'polite', 'generous'], ['like', 'love', 'enjoy', 'prefer'], ['stop', 'finish'], ['tomorrow', 'next week', 'next year', 'tonight'], ['pupil', 'student'], ['film', 'show'], ['trip', 'journey', 'holiday'], ['big', 'huge'], ['street', 'road'], ['cup', 'glass'], ['happy', 'excited', 'proud'], ['hurt', 'pain', 'ill'], ['coat', 'jacket', 'sweater'], ['bus', 'metro', 'train'], ['hungry', 'full'], ['sad', 'angry', 'lonely', 'worried', 'nervous'], ['speak', 'say', 'talk', 'tell'], ['make', 'do'], ['study', 'learn'], ['go', 'travel'], ['hot', 'warm'], ['cold', 'cool'], ['shop', 'supermarket', 'market', 'pharmacy', 'bakery', 'shopping centre'], ['price', 'cost', 'pay', 'sale', 'discount'], ['money', 'cash', 'coin', 'credit card', 'change', 'salary'], ['pay', 'buy', 'sell'], ['small', 'thin', 'slim'], ['test', 'exam'], ['class', 'lesson'], ['house', 'apartment', 'flat', 'room'], ['city', 'town', 'village'], ['boat', 'ship'], ['car', 'taxi'], ['bag', 'suitcase', 'luggage', 'basket'], ['job', 'work'], ['hill', 'mountain'], ['sea', 'lake', 'river'], ['look', 'see'], ['rest', 'sleep'], ['begin', 'start'], ['near', 'next to', 'beside'], ['too', 'also', 'very'], ['maybe', 'perhaps', 'probably'], ['sofa', 'chair', 'armchair'], ['pen', 'pencil', 'highlighter'], ['boots', 'shoes', 'sandals'], ['coat', 'jacket', 'raincoat']];
var HYP = {
  clothes: 'shirt T-shirt trousers jeans skirt coat jacket sweater shoes boots sandals socks hat scarf gloves shorts suit tie belt raincoat swimsuit pyjamas uniform',
  animal: 'cat dog horse cow sheep rabbit mouse bird pet fish',
  pet: 'cat dog rabbit bird fish mouse animal',
  furniture: 'table sofa bed shelf wardrobe cupboard chair desk carpet lamp curtains bath television fridge cooker',
  food: 'bread rice pasta pizza cheese butter meat fish fruit vegetable egg cake biscuit chocolate honey jam soup salad sandwich chicken ice cream snack apple banana orange potato tomato carrot onion sugar salt breakfast lunch dinner',
  fruit: 'apple banana orange',
  vegetable: 'potato tomato carrot onion',
  meat: 'chicken fish',
  sport: 'football tennis swimming cycling running basketball volleyball game player team match race',
  game: 'chess football tennis basketball volleyball match sport',
  place: 'country city town village school library hospital bank restaurant cinema theatre museum airport station park garden beach market supermarket shop pharmacy bakery gym hotel office kitchen house room post office police station shopping centre bus stop university classroom garage',
  room: 'kitchen bedroom bathroom living room classroom office garage',
  body: 'head face eye ear nose mouth tooth hair neck arm hand finger leg foot toe back stomach knee shoulder heart',
  country: 'Turkey England Germany France Italy Spain Portugal Greece Russia USA Canada Syria Iran Iraq Egypt Kazakhstan Turkmenistan Uzbekistan Kyrgyzstan Azerbaijan China Japan South Korea India Pakistan Thailand Vietnam Indonesia Philippines',
  subject: 'history maths art science',
  season: 'summer winter spring autumn',
  month: 'January December',
  day: 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday weekend today yesterday tomorrow',
  meal: 'breakfast lunch dinner snack',
  weather: 'rain snow wind sun cloud storm temperature',
  language: 'English Turkish',
  person: 'friend teacher student pupil boss colleague customer tourist guide waiter waitress nurse dentist doctor patient neighbour player',
  thing: 'pen pencil bag phone chair desk computer key wallet watch notebook paper ruler eraser scissors',
  machine: 'computer printer camera phone charger television',
  vehicle: 'bus train plane taxi boat ship metro bicycle car',
  drink: 'coffee tea milk water juice',
  container: 'bottle glass can cup bag basket suitcase',
  tool: 'fork knife spoon scissors stapler ruler',
  time: 'morning afternoon evening night day week month year hour minute',
  music: 'guitar piano singing dancing concert',
  job: 'teacher doctor nurse dentist waiter waitress boss colleague'
};
function banFor(w) {
  var ban = {}; w = w.toLowerCase(); ban[w] = 1;
  SYN.forEach(function (g) { if (g.indexOf(w) >= 0) g.forEach(function (x) { ban[x.toLowerCase()] = 1; }); });
  Object.keys(HYP).forEach(function (h) {
    var mem = HYP[h].split(' ').map(function (x) { return x.toLowerCase(); });
    if (w === h) mem.forEach(function (x) { ban[x] = 1; });
    else if (mem.indexOf(w) >= 0) ban[h] = 1;
  });
  return ban;
}
function defTok(d) { var o = {}; d.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).forEach(function (t) { if (t.length > 3 && !/^(something|someone|person|thing|that|with|from|your|have|when|which|place|where|what|there|their|about|people|food|used|word|made|country|capital|city)$/.test(t)) o[t] = 1; }); return o; }
function simDef(a, b) { var A = defTok(a), B = defTok(b), n = 0, na = 0, nb = 0, k; for (k in A) { na++; if (B[k]) n++; } for (k in B) nb++; return na && nb ? n / (na + nb - n) : 0; }
function vocabQ(v, pool) {
  var ban = banFor(v.w);
  var same = pool.filter(function (x) { return !ban[x.w.toLowerCase()] && simDef(v.d, x.d) < 0.3; });
  var sec = same.filter(function (x) { return x.s === v.s && x.p === v.p; });
  var pos = same.filter(function (x) { return x.p === v.p; });
  var sec2 = same.filter(function (x) { return x.s === v.s; });
  var src = sec.length >= 3 ? sec : (pos.length >= 3 ? pos : (sec2.length >= 3 ? sec2 : same));
  var dis = pick(src, 3).map(function (x) { return x.w; });
  var kinds = ['def'];
  var re = new RegExp('(^|[^A-Za-z])' + reEsc(v.w) + '(?![A-Za-z])', 'i');
  if (re.test(v.x)) kinds.push('gap');
  kinds.push('hear', 'spell');
  var k = kinds[Math.floor(Math.random() * kinds.length)];
  var base = { id: 'v-' + slug(v.w) + '-' + k, label: 'Vocabulary', tp: v.s };
  var au = 'audio/w/' + slug(v.w) + '.mp3';
  if (k === 'def') return Object.assign(base, { t: 'mcq', q: 'Which word means: "' + v.d + '"?', a: v.w, w: dis, e: '"' + v.w + '" (' + v.p + ') = ' + v.d + '. Example: ' + v.x });
  if (k === 'gap') return Object.assign(base, { t: 'mcq', q: 'Meaning: ' + v.d + '. Fill the gap: ' + v.x.replace(re, function (m, p1) { return p1 + '_____'; }), a: v.w, w: dis, e: 'The word is "' + v.w + '": ' + v.d + '. Example: ' + v.x });
  if (k === 'hear') return Object.assign(base, { t: 'lis', au: au, a: v.w, w: dis, e: 'You heard "' + v.w + '": ' + v.d + '.', word: true });
  return Object.assign(base, { t: 'dict', au: au, a: v.w, e: 'The word is "' + v.w + '": ' + v.d + '. Example: ' + v.x, word: true });
}
/* pick n questions spread evenly over the topics of a bank */
function mixPick(bank, n) {
  var g = {}, keys = [];
  shuffle(bank).forEach(function (q) { if (!g[q.tp]) { g[q.tp] = []; keys.push(q.tp); } g[q.tp].push(q); });
  keys = shuffle(keys);
  var out = [], i = 0;
  while (out.length < n && out.length < bank.length) { var k = keys[i % keys.length]; if (g[k].length) out.push(g[k].pop()); i++; if (i > bank.length * 3) break; }
  return shuffle(out);
}
function sampleText(q) {
  if (q.t === 'ord') return nice(q.a);
  if (q.t === 'fix') return q.s + '  ->  ' + q.a[0];
  if (q.t === 'match') return q.pairs[0][0] + ' = ' + q.pairs[0][1];
  if (q.t === 'tf' && q.o) return q.q.replace('Is this sentence correct?  ', '') + '  ->  ' + q.a;
  if (q.t === 'gap') return q.q + '  ->  ' + q.a[0];
  if (q.t === 'lis' || q.t === 'dict') return '(listen) ' + q.a;
  return q.q + '  ->  ' + q.a;
}
var TYPE_NAME = { mcq: 'choose the answer', gap: 'type the missing word', ord: 'build the sentence', tf: 'true / false or correct / wrong', fix: 'find and fix the mistake', match: 'match pairs', lis: 'listen and choose', dict: 'listen and type' };
function topicsOf(bank) {
  var m = {}, order = [];
  bank.forEach(function (q) { if (!m[q.tp]) { m[q.tp] = { tp: q.tp, n: 0, ex: null, types: {} }; order.push(q.tp); } var o = m[q.tp]; o.n++; o.types[q.t] = 1; if (!o.ex && Math.random() < 0.02) o.ex = q; });
  order.forEach(function (k) { var o = m[k]; if (!o.ex) o.ex = bank.filter(function (q) { return q.tp === k; })[0]; });
  return order.map(function (k) { return m[k]; });
}
function typeSummary(bank) { var t = {}; bank.forEach(function (q) { t[q.t] = (t[q.t] || 0) + 1; }); return Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }).map(function (k) { return TYPE_NAME[k]; }).join(', '); }

/* ---------- running a test ---------- */
function prep(q) {
  var c = Object.assign({}, q);
  if (c.t === 'mcq' || c.t === 'lis') c.opts = shuffle([c.a].concat(c.w));
  if (c.t === 'tf') c.opts = c.o || ['True', 'False'];
  if (c.t === 'ord') { var toks = c.a.split(' ').concat(c.x || []); var s = shuffle(toks), t = 0; while (s.join(' ') === c.a && t++ < 9) s = shuffle(toks); c.toks = s; c.placed = []; }
  if (c.t === 'fix') c.sel = c.s;
  if (c.t === 'match') { c.rs = shuffle(c.pairs.map(function (p) { return p[1]; })); c.map = {}; c.pl = null; }
  if (c.t !== 'fix') c.sel = null;
  c.done = false;
  return c;
}
function startRun(name, qs, kind, opts) {
  qs.forEach(function (q) { S.qs[q.id] = q; });
  S.run = { name: name, kind: kind || 'quiz', qs: qs.map(prep), i: 0, items: [], long: !!(opts && opts.long) || qs.length >= 40, next: opts && opts.next };
  location.hash = '#/quiz';
}
function isOK(q) {
  if (q.t === 'mcq' || q.t === 'lis' || q.t === 'tf') return q.sel === q.a;
  if (q.t === 'gap' || q.t === 'fix') return q.a.some(function (a) { return norm(a) === norm(q.sel || ''); }) && (q.t !== 'fix' || norm(q.sel) !== norm(q.s));
  if (q.t === 'dict') return norm(q.a) === norm(q.sel || '');
  if (q.t === 'ord') return q.placed.map(function (i) { return q.toks[i]; }).join(' ') === q.a;
  if (q.t === 'match') return q.pairs.every(function (p, i) { return q.map[i] != null && q.rs[q.map[i]] === p[1]; });
}
function givenOf(q) {
  if (q.t === 'ord') return q.placed.map(function (i) { return q.toks[i]; }).join(' ');
  if (q.t === 'match') return q.pairs.map(function (p, i) { return p[0] + ' = ' + (q.map[i] != null ? q.rs[q.map[i]] : '?'); }).join('; ');
  return q.sel == null ? '' : q.sel;
}
function correctOf(q) {
  if (q.t === 'match') return q.pairs.map(function (p) { return p[0] + ' = ' + p[1]; }).join('; ');
  return q.t === 'gap' || q.t === 'fix' ? q.a[0] : q.a;
}
function promptOf(q) {
  if (q.t === 'lis' || q.t === 'dict') return '(listening) ' + q.a;
  if (q.t === 'fix') return 'Correct this sentence: ' + q.s;
  if (q.t === 'match') return 'Match: ' + q.pairs.map(function (p) { return p[0]; }).join(', ');
  if (q.t === 'ord') return 'Word order: ' + nice(q.a);
  return q.q;
}

/* ---------- routing ---------- */
var views = {};
function route() {
  var h = location.hash.replace(/^#\/?/, '') || '';
  var parts = h.split('/');
  var name = parts[0] || 'home';
  document.querySelectorAll('#nav a').forEach(function (a) { var r = a.getAttribute('data-r'); a.classList.toggle('on', r === name || (name === 'unit' && r === 'home') || (name === 'vocabq' && r === 'vocab')); });
  window.scrollTo(0, 0);
  (views[name] || views.home)(parts.slice(1));
}
window.addEventListener('hashchange', route);

function bestOf(key) { var b = null; S.attempts.forEach(function (a) { if (a.card === key) b = b === null ? a.pct : Math.max(b, a.pct); }); return b; }
function badge(p) { return p === null ? '' : '<span class="badge ' + (p >= PASS ? 'pass' : 'fail') + '">' + p + '%</span>'; }
function wrongIds() { return Object.keys(S.status).filter(function (id) { return S.status[id] === false; }); }
function cardList() {
  var c = UNITS.map(function (u) { return { key: 'unit:' + u.n, href: '#/unit/' + u.n, title: 'Unit ' + u.n + '  ' + u.title, desc: u.grammar.slice(0, 3).join(' · '), n: unitBank(u.n).length }; });
  c.push({ key: 'vocab', href: '#/vocab', title: 'Vocabulary', desc: VOCAB.length + ' words in ' + sections().length + ' topics', n: VOCAB.length * 4 });
  c.push({ key: 'listening', href: '#/listening', title: 'Listening', desc: 'Listen and choose · listen and type', n: listenBank().length });
  c.push({ key: 'final', href: '#/final', title: 'Final exam: all of A1', desc: '1000 mixed questions from every unit, vocabulary and listening', n: 1000, final: true });
  return c;
}

/* ---------- home: ordered cards ---------- */
views.home = function () {
  var cards = cardList(), wr = wrongIds().length;
  var rows = cards.map(function (c, i) {
    return '<a class="row card' + (c.final ? ' final' : '') + '" href="' + c.href + '"><span class="num">' + (c.final ? 'F' : i + 1) + '</span><span class="gr"><div class="nm">' + esc(c.title) + '</div><div class="ds">' + esc(c.desc) + '</div></span>' + badge(bestOf(c.key)) + '<span class="cnt">' + c.n.toLocaleString('en-US') + (c.key === 'vocab' ? ' questions' : ' questions') + '</span></a>';
  }).join('');
  var total = cards.reduce(function (s, c) { return s + (c.final ? 0 : c.n); }, 0);
  app.innerHTML =
    '<h1>English A1 Exam Practice</h1>' +
    '<p class="mu">Everything in the A1 course as tests, in order. Open a card, read what it tests, copy the explanation prompt to any AI if you need to learn it, then start the test. At the end, copy your score for your AI teacher. Pass mark: <b>' + PASS + '%</b>.</p>' +
    '<div class="note">Nothing is saved. When you close or reload the page, everything starts fresh. Your results are kept only while this tab stays open.</div>' +
    '<div class="stats"><div><b>' + total.toLocaleString('en-US') + '</b><span>questions in the bank</span></div><div><b>' + VOCAB.length + '</b><span>vocabulary words</span></div><div><b>' + UNITS.length + '</b><span>units</span></div></div>' +
    (wr ? '<div class="btns" style="margin:0 0 16px"><a class="btn" href="#/review">Review my mistakes (' + wr + ')</a></div>' : '') +
    '<div class="box"><div class="hd">Cards in order</div>' + rows + '</div>';
};

/* ---------- prompts ---------- */
function teachPrompt(u, topics) {
  return 'You are a friendly, patient English teacher. I am an Arabic-speaking beginner (CEFR A1) preparing for an A1 English exam (Macmillan Language Hub Elementary course).\n\n' +
    'Teach me: UNIT ' + u.n + ' - ' + u.title + '\n\nGrammar:\n' + u.grammar.map(function (g) { return '- ' + g; }).join('\n') +
    '\n\nThe test on this unit checks these topics:\n' + topics.map(function (t) { return '- ' + t.tp; }).join('\n') +
    '\n\nVocabulary topics: ' + u.vocab.join(', ') + '\n\nRules for you:\n' +
    '1. Use very simple English and short sentences. If I write in Arabic, answer in simple English and add a short Arabic translation of the main rule.\n' +
    '2. Teach ONE small point at a time: the rule, then 3 clear examples, then 2 quick questions for me.\n' +
    '3. Wait for my answer. If I am wrong, show exactly which word is wrong and why, then give me another question.\n' +
    '4. Do not move to the next point until I answer correctly two times.\n' +
    '5. At the end, give me a 10-question mini test and tell me my level in this unit.\n\nStart with the first point now.';
}
function startBox(opts) {
  var sel = '<label class="mu" style="font-size:14px">Questions: <select id="nq">' + opts.sizes.map(function (n) { return '<option' + (n === opts.def ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>';
  return '<div class="box"><div class="hd">' + opts.step + ' &middot; Start the test</div><div class="bd"><p class="mu">' + opts.text + '</p>' + sel + '<div class="btns"><button class="btn pri" id="go">Start test</button>' + (opts.extra || '') + '</div></div></div>';
}
function promptBox(step, text, promptText, btn) {
  return '<div class="box"><div class="hd">' + step + ' &middot; Understand it first (optional)</div><div class="bd"><p class="mu">' + text + '</p>' +
    '<pre class="prompt">' + esc(promptText) + '</pre><div class="btns"><button class="btn" id="cp">' + (btn || 'Copy explanation prompt') + '</button></div></div></div>';
}

/* ---------- unit card ---------- */
views.unit = function (a) {
  var n = parseInt(a[0], 10), u = unitOf(n);
  if (!u) { location.hash = '#/'; return; }
  var bank = unitBank(n), topics = topicsOf(bank), p = teachPrompt(u, topics);
  var rows = topics.map(function (t) { return '<div class="trow"><div class="tn">' + esc(t.tp) + '<span class="mu"> &middot; ' + t.n + '</span></div><div class="te">' + esc(sampleText(t.ex)) + '</div></div>'; }).join('');
  app.innerHTML =
    '<div class="crumb"><a href="#/">Cards</a> / Unit ' + n + '</div>' +
    '<h1>Unit ' + n + ' &middot; ' + esc(u.title) + '</h1>' +
    '<div class="box"><div class="hd">What this test checks</div><div class="bd">' +
    '<p>' + plural(topics.length, 'topic') + ', ' + bank.length.toLocaleString('en-US') + ' questions in the bank. Question types: ' + esc(typeSummary(bank)) + '. Each test uses random questions, so it is different every time.</p>' +
    '<div class="tlist">' + rows + '</div></div></div>' +
    promptBox('Step 1', 'Copy this and paste it into any AI (Claude, ChatGPT, Gemini). It will teach this unit step by step. Come back when you understand.', p) +
    startBox({ step: 'Step 2', sizes: [10, 20, 30, 50], def: 20, text: 'Questions are spread over all the topics above. You see the answer and a short explanation after each question.' });
  document.getElementById('cp').onclick = function () { copy(p); };
  document.getElementById('go').onclick = function () { var k = parseInt(document.getElementById('nq').value, 10); startRun('Unit ' + n, mixPick(bank, k), 'unit:' + n); };
};

/* ---------- vocabulary card ---------- */
function wordPrompt(title, words) {
  return 'You are a friendly, patient English teacher. I am an Arabic-speaking beginner (CEFR A1). Teach me these words: ' + title + '.\n\n' +
    words.map(function (v) { return '- ' + v.w + ' (' + v.p + '): ' + v.d + '. Example: ' + v.x; }).join('\n') +
    '\n\nRules for you:\n1. Use very simple English. Add the Arabic meaning of each word.\n2. Teach 5 words at a time: the meaning, how to say it, one more example sentence.\n3. Then test me on those 5 words with short questions, one at a time. Wait for my answer and correct me.\n4. At the end, give me a 10-question mini test on all the words.\n\nStart with the first 5 words now.';
}
views.vocab = function () {
  var secs = sections();
  var rows = secs.map(function (s, i) {
    var c = VOCAB.filter(function (v) { return v.s === s; }).length;
    return '<div class="row"><span class="num sm">' + (i + 1) + '</span><span class="gr"><div class="nm">' + esc(s) + '</div><div class="ds">' + c + ' words</div></span><button class="btn sm" data-c="' + i + '">Copy words</button><a class="btn pri sm" href="#/vocabq/' + encodeURIComponent(s) + '">Test</a></div>';
  }).join('');
  app.innerHTML = '<div class="crumb"><a href="#/">Cards</a> / Vocabulary</div><h1>Vocabulary</h1>' +
    '<div class="box"><div class="hd">What this test checks</div><div class="bd"><p>' + VOCAB.length + ' words in ' + secs.length + ' topics. This covers the whole official Level 1 word list and more. Every word can appear in four kinds of question: choose the meaning, fill the gap in a sentence, listen and choose the word, listen and spell the word. The voice is a natural British voice.</p></div></div>' +
    '<div class="box"><div class="hd">Mixed test</div><div class="bd"><label class="mu" style="font-size:14px">Questions: <select id="nq"><option>20</option><option selected>30</option><option>50</option><option>100</option></select></label><div class="btns"><button class="btn pri" id="all">Start mixed test (all words)</button><button class="btn" id="cpall">Copy all words for my AI</button></div></div></div>' +
    '<div class="box"><div class="hd">Topics &middot; copy the words, then take the test</div>' + rows + '</div>';
  document.getElementById('all').onclick = function () { var k = parseInt(document.getElementById('nq').value, 10); startRun('Vocabulary (mixed)', pick(VOCAB, k).map(function (v) { return vocabQ(v, VOCAB); }), 'vocab'); };
  document.getElementById('cpall').onclick = function () { copy(wordPrompt('all A1 words', VOCAB), 'Copied all ' + VOCAB.length + ' words.'); };
  app.querySelectorAll('button[data-c]').forEach(function (b) { b.onclick = function () { var s = secs[+b.getAttribute('data-c')]; copy(wordPrompt(s, VOCAB.filter(function (v) { return v.s === s; }))); }; });
};
views.vocabq = function (a) {
  var s = decodeURIComponent(a[0] || ''), pool = VOCAB.filter(function (v) { return v.s === s; });
  if (!pool.length) { location.hash = '#/vocab'; return; }
  startRun('Vocabulary: ' + s, pick(pool, Math.min(20, pool.length)).map(function (v) { return vocabQ(v, pool); }), 'vocab:' + s);
};

/* ---------- listening card ---------- */
views.listening = function () {
  var bank = listenBank();
  var p = 'You are a friendly English teacher. I am an Arabic-speaking beginner (CEFR A1). Help me practise listening.\n\nRules:\n1. Give me a short A1 sentence in text, and ask me to say what the key words are.\n2. Explain how the small words sound in fast speech (for example: "is" and "are", "do" and "does", "a" and "an", "-s" at the end).\n3. Give me 10 pairs of sentences that sound similar and explain the difference.\n4. Keep your English very simple, with a short Arabic note when needed.';
  app.innerHTML = '<div class="crumb"><a href="#/">Cards</a> / Listening</div><h1>Listening</h1>' +
    '<div class="box"><div class="hd">What this test checks</div><div class="bd"><p>' + bank.length + ' listening questions in the bank. You hear a sentence, then you choose what you heard or type it. Press Play, or Slow to hear it slowly. You can play it as many times as you want.</p></div></div>' +
    promptBox('Step 1', 'Copy this prompt if you want an AI to explain how small words sound.', p) +
    startBox({ step: 'Step 2', sizes: [10, 20, 30], def: 10, text: 'Use headphones in a quiet place.' });
  document.getElementById('cp').onclick = function () { copy(p); };
  document.getElementById('go').onclick = function () { var k = parseInt(document.getElementById('nq').value, 10); startRun('Listening', mixPick(bank, k), 'listening'); };
};

/* ---------- final exam card ---------- */
function buildFinal() {
  var qs = [];
  UNITS.forEach(function (u) { qs = qs.concat(mixPick(unitBank(u.n), EXAM.unit)); });
  qs = qs.concat(pick(VOCAB, EXAM.vocab).map(function (v) { return vocabQ(v, VOCAB); }));
  var lb = listenBank();
  qs = qs.concat(pick(lb, Math.min(EXAM.listen, lb.length)));
  return shuffle(qs);
}
views.final = function () {
  var p = 'You are my English exam coach. I am an Arabic-speaking beginner (CEFR A1) and I am about to take a long mixed A1 exam with 1000 questions: grammar from 12 units (be, possessives, have got, present simple, there is/are, can, past simple, countable and uncountable nouns, present continuous, comparatives and superlatives, should, present perfect, will, going to, might), 600+ vocabulary words and listening.\n\nPlease:\n1. Give me a smart 7-day revision plan for A1, with a short list for each day.\n2. Tell me the 10 most common A1 mistakes for Arabic speakers and how to avoid them.\n3. Give me exam tips for multiple choice, gap-fill and word order questions.\nUse very simple English with short Arabic notes.';
  var units = UNITS.map(function (u) { return '<div class="trow"><div class="tn">Unit ' + u.n + ' &middot; ' + esc(u.title) + '</div></div>'; }).join('');
  app.innerHTML = '<div class="crumb"><a href="#/">Cards</a> / Final exam</div><h1>Final exam: all of A1</h1>' +
    '<div class="box"><div class="hd">What this test checks</div><div class="bd">' +
    '<p>One long mixed exam with <b>1000 questions</b>: ' + EXAM.unit + ' from each of the 12 units (' + EXAM.unit * 12 + '), ' + EXAM.vocab + ' vocabulary questions and ' + Math.min(EXAM.listen, listenBank().length) + ' listening questions, all shuffled together. All question types appear: choose, type, build the sentence, fix the mistake, match, listen.</p>' +
    '<p class="mu">It takes about two hours. You can press <b>Finish now</b> at any time. You then get a score for the questions you answered, and your report for your AI teacher.</p>' +
    '<div class="tlist">' + units + '</div></div></div>' +
    promptBox('Step 1', 'Copy this prompt to get a revision plan from an AI.', p, 'Copy prompt') +
    '<div class="box"><div class="hd">Step 2 &middot; Start the final exam</div><div class="bd"><p class="mu">Do the other cards first if you can. The pass mark is ' + PASS + '%.</p><div class="btns"><button class="btn pri" id="go">Start the 1000-question exam</button></div></div></div>';
  document.getElementById('cp').onclick = function () { copy(p); };
  document.getElementById('go').onclick = function () { startRun('Final exam (A1 mixed)', buildFinal(), 'final', { long: true }); };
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
  var q = r.qs[r.i], right = r.items.filter(function (x) { return x.ok; }).length;
  var head = '<div class="crumb"><a href="#/" id="quit">Quit</a> &middot; ' + esc(r.name) + (r.items.length ? ' &middot; ' + right + ' of ' + r.items.length + ' correct' : '') + '</div>' +
    '<div class="bar"><i style="width:' + Math.round(r.i * 100 / r.qs.length) + '%"></i></div>' +
    '<div class="qhead"><span>Question ' + (r.i + 1) + ' of ' + r.qs.length + '</span><span>' + esc(q.label + ' · ' + q.tp) + '</span></div>';
  var body = '';
  if (q.p) body += '<div class="passage">' + esc(q.p) + '</div>';
  if (q.t === 'lis' || q.t === 'dict') {
    body += '<div class="audio"><button class="btn" id="pl">Play</button><button class="btn" id="ps">Slow</button></div>';
    body += '<div class="q">' + (q.t === 'lis' ? (q.word ? 'Which word do you hear?' : 'What do you hear?') : (q.word ? 'Listen and type the word.' : 'Listen and type the sentence.')) + '</div>';
  } else if (q.t === 'fix') {
    body += '<div class="q">' + esc(q.q) + '</div><div class="fixbox">' + esc(q.s) + '</div>';
  } else body += '<div class="q">' + esc(q.q) + '</div>';

  if (q.t === 'mcq' || q.t === 'lis' || q.t === 'tf') {
    body += '<div class="opts">' + q.opts.map(function (o, i) {
      var c = 'opt'; if (q.done) { if (o === q.a) c += ' ok'; else if (o === q.sel) c += ' no'; } else if (o === q.sel) c += ' sel';
      return '<button class="' + c + '" data-i="' + i + '"' + (q.done ? ' disabled' : '') + '>' + esc(o) + '</button>';
    }).join('') + '</div>';
  } else if (q.t === 'gap' || q.t === 'dict' || q.t === 'fix') {
    body += '<input class="txt" id="tx" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (q.t === 'fix' ? 'Write the correct sentence' : 'Type your answer') + '" value="' + esc(q.sel || '') + '"' + (q.done ? ' disabled' : '') + '>';
  } else if (q.t === 'ord') {
    var placedSet = {}; q.placed.forEach(function (i) { placedSet[i] = 1; });
    body += '<div class="tray ans" id="ans">' + (q.placed.length ? q.placed.map(function (i, k) { return '<button class="tok" data-k="' + k + '"' + (q.done ? ' disabled' : '') + '>' + esc(q.toks[i]) + '</button>'; }).join('') : '<span class="mu">Tap the words below</span>') + '</div>';
    body += '<div class="tray">' + q.toks.map(function (t, i) { return '<button class="tok' + (placedSet[i] ? ' used' : '') + '" data-i="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>';
  } else if (q.t === 'match') {
    var usedR = {}; Object.keys(q.map).forEach(function (k) { usedR[q.map[k]] = 1; });
    body += '<p class="mu" style="margin:0 0 8px">Tap an item on the left, then tap its pair on the right.</p><div class="mt"><div class="col">' + q.pairs.map(function (p, i) {
      var c = 'mb'; if (q.done) c += (q.rs[q.map[i]] === p[1]) ? ' ok' : ' no'; else if (q.pl === i) c += ' sel'; else if (q.map[i] != null) c += ' paired';
      return '<button class="' + c + '" data-l="' + i + '"' + (q.done ? ' disabled' : '') + '><b>' + esc(p[0]) + '</b>' + (q.map[i] != null ? '<span>' + esc(q.rs[q.map[i]]) + '</span>' : '') + '</button>';
    }).join('') + '</div><div class="col">' + q.rs.map(function (t, j) { return '<button class="mb' + (usedR[j] ? ' used' : '') + '" data-r="' + j + '"' + (q.done ? ' disabled' : '') + '>' + esc(t) + '</button>'; }).join('') + '</div></div>';
  }
  var fb = '';
  if (q.done) {
    var ok = isOK(q);
    fb = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Correct!' : 'Not correct.') + '</b>' +
      (ok ? '' : 'Correct answer: <b style="display:inline">' + esc(nice(correctOf(q))) + '</b><br>') + esc(q.e || '') + '</div>';
  }
  var canCheck = q.t === 'ord' ? q.placed.length > 0 : (q.t === 'match' ? Object.keys(q.map).length === q.pairs.length : (q.sel !== null && String(q.sel).trim() !== ''));
  var btn = q.done ? '<button class="btn pri" id="nx">' + (r.i === r.qs.length - 1 ? 'See results' : 'Next') + '</button>' : '<button class="btn pri" id="ck"' + (canCheck ? '' : ' disabled') + '>Check</button>';
  var fin = r.long && r.items.length > 0 ? '<button class="btn" id="fn">Finish now (' + r.items.length + ' answered)</button>' : '';
  app.innerHTML = head + body + fb + '<div class="btns">' + btn + fin + '</div>';

  var pl = document.getElementById('pl'); if (pl) { pl.onclick = function () { play(q.au, 1); }; document.getElementById('ps').onclick = function () { play(q.au, 0.7); }; if (!q.done && !q.auto) { q.auto = true; setTimeout(function () { play(q.au, 1); }, 250); } }
  app.querySelectorAll('.opt').forEach(function (b) { b.onclick = function () { if (q.done) return; q.sel = q.opts[+b.getAttribute('data-i')]; views.quiz(); }; });
  var tx = document.getElementById('tx');
  if (tx && !q.done) {
    tx.oninput = function () { q.sel = tx.value; var c = document.getElementById('ck'); c.disabled = tx.value.trim() === ''; };
    tx.onkeydown = function (e) { if (e.key === 'Enter' && q.sel && q.sel.trim()) check(); };
    tx.focus(); try { tx.setSelectionRange(tx.value.length, tx.value.length); } catch (e) {}
  }
  if (q.t === 'ord' && !q.done) {
    app.querySelectorAll('.tray:not(.ans) .tok').forEach(function (b) { b.onclick = function () { q.placed.push(+b.getAttribute('data-i')); views.quiz(); }; });
    app.querySelectorAll('.tray.ans .tok').forEach(function (b) { b.onclick = function () { q.placed.splice(+b.getAttribute('data-k'), 1); views.quiz(); }; });
  }
  if (q.t === 'match' && !q.done) {
    app.querySelectorAll('.mb[data-l]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-l'); if (q.map[i] != null) { delete q.map[i]; q.pl = null; } else q.pl = (q.pl === i ? null : i); views.quiz(); }; });
    app.querySelectorAll('.mb[data-r]').forEach(function (b) { b.onclick = function () { var j = +b.getAttribute('data-r'); if (q.pl == null) return; Object.keys(q.map).forEach(function (k) { if (q.map[k] === j) delete q.map[k]; }); q.map[q.pl] = j; q.pl = null; views.quiz(); }; });
  }
  var ck = document.getElementById('ck'); if (ck) ck.onclick = check;
  var nx = document.getElementById('nx'); if (nx) nx.onclick = function () { r.i++; views.quiz(); };
  var fn = document.getElementById('fn'); if (fn) fn.onclick = function () { if (confirm('Finish now and see your score for the ' + r.items.length + ' questions you answered?')) finish(); };
  function check() {
    if (q.done) return;
    q.done = true;
    var ok = !!isOK(q);
    var item = { id: q.id, label: q.label, tp: q.tp, q: promptOf(q), given: nice(givenOf(q)), correct: nice(correctOf(q)), ok: ok, e: q.e };
    r.items.push(item); S.log.push(item); S.status[q.id] = ok;
    views.quiz();
  }
};

/* ---------- finish and result ---------- */
function cardKey(kind) { return /^vocab/.test(kind) ? 'vocab' : kind; }
function finish() {
  var r = S.run;
  if (!r.items.length) { S.run = null; location.hash = '#/'; return; }
  var right = r.items.filter(function (i) { return i.ok; }).length, p = pct(right, r.items.length);
  var att = { name: r.name, card: cardKey(r.kind), kind: r.kind, total: r.items.length, planned: r.qs.length, right: right, pct: p, items: r.items, when: new Date() };
  S.attempts.push(att); S.last = att; S.run = null;
  location.hash = '#/result';
}
function topicStats(items) {
  var m = {}, order = [];
  items.forEach(function (i) { var k = i.label + ' · ' + i.tp; if (!m[k]) { m[k] = { r: 0, t: 0 }; order.push(k); } m[k].t++; if (i.ok) m[k].r++; });
  return order.map(function (k) { return { k: k, r: m[k].r, t: m[k].t, p: pct(m[k].r, m[k].t) }; }).sort(function (a, b) { return a.p - b.p; });
}
function scoreText(title, items) {
  var right = items.filter(function (i) { return i.ok; }).length, p = pct(right, items.length);
  var t = 'A1 Exam Practice - my score\n' + title + '\nDate: ' + new Date().toLocaleString('en-GB') + '\nScore: ' + right + '/' + items.length + ' (' + p + '%) - ' + (p >= PASS ? 'PASS' : 'NOT YET') + ' (pass mark ' + PASS + '%)\n\nResults by topic (weakest first):\n';
  topicStats(items).forEach(function (s) { t += '- ' + s.k + ': ' + s.r + '/' + s.t + ' (' + s.p + '%)\n'; });
  return t;
}
function report(title, items) {
  var wrong = items.filter(function (i) { return !i.ok; }), cap = 80;
  var t = scoreText(title, items).replace('my score', 'result report') + '\n## My mistakes (' + wrong.length + (wrong.length > cap ? ', first ' + cap + ' shown' : '') + ')\n';
  if (!wrong.length) t += 'No mistakes.\n';
  wrong.slice(0, cap).forEach(function (w, i) { t += (i + 1) + '. [' + w.label + ' - ' + w.tp + '] ' + w.q + '\n   My answer: ' + (w.given || '(empty)') + '\n   Correct answer: ' + w.correct + '\n   Note: ' + (w.e || '') + '\n'; });
  t += '\n## Instructions for the AI teacher\n' +
    'I am an Arabic-speaking beginner (CEFR A1) preparing for an A1 English exam. Above is my test report.\n' +
    '1. Find my weak topics and the pattern in my mistakes (for example: wrong verb form, spelling, capital letters, a/an, word order).\n' +
    '2. For each weak topic, explain the rule in very simple English with 2 examples. Add a short Arabic translation of the rule.\n' +
    '3. Then give me 5 practice questions for that topic, ONE at a time. Wait for my answer. Correct me and explain exactly what is wrong.\n' +
    '4. Do not move on until I get two in a row correct.\n' +
    '5. At the end, tell me what to review next and give me a short new test.\n';
  return t;
}
function statRows(list) { return list.map(function (s) { return '<tr><td>' + esc(s.k) + '</td><td class="r">' + s.r + '/' + s.t + '</td><td class="r"><span class="badge ' + (s.p >= PASS ? 'pass' : 'fail') + '">' + s.p + '%</span></td></tr>'; }).join(''); }
views.result = function () {
  var a = S.last;
  if (!a) { location.hash = '#/'; return; }
  var pass = a.pct >= PASS, wrong = a.items.filter(function (i) { return !i.ok; });
  var mis = wrong.slice(0, 100).map(function (w) {
    return '<div class="mis"><div class="l">' + esc(w.label + ' · ' + w.tp) + '</div><div>' + esc(w.q) + '</div><div class="no">Your answer: ' + esc(w.given || '(empty)') + '</div><div class="ok">Correct: ' + esc(w.correct) + '</div><div class="mu" style="font-size:14px">' + esc(w.e || '') + '</div></div>';
  }).join('');
  app.innerHTML = '<div class="crumb"><a href="#/">Cards</a> / Result</div><h1>' + esc(a.name) + '</h1>' +
    '<div class="score"><span class="n" style="color:' + (pass ? 'var(--gr)' : 'var(--rd)') + '">' + a.pct + '%</span><span>' + a.right + ' of ' + a.total + ' correct' + (a.total < a.planned ? ' (' + a.planned + ' planned)' : '') + '</span><span class="badge ' + (pass ? 'pass' : 'fail') + '">' + (pass ? 'PASS' : 'Not yet (pass mark ' + PASS + '%)') + '</span></div>' +
    '<div class="bar big"><i style="width:' + a.pct + '%;background:' + (pass ? 'var(--grb)' : 'var(--rdb)') + '"></i><span class="mark" style="left:' + PASS + '%"></span></div>' +
    '<div class="btns"><button class="btn" id="cs">Copy score</button><button class="btn pri" id="rp">Copy score + AI instructions</button></div>' +
    '<p class="mu" style="font-size:13px;margin:0 0 6px">Copy score: your result by topic. Copy score + AI instructions: result, your mistakes and instructions that tell the AI to find your weak points and train you.</p>' +
    '<div class="btns">' + (wrong.length ? '<button class="btn" id="rv">Review my mistakes (' + wrongIds().length + ')</button>' : '') + '<button class="btn" id="ag">Try again (new questions)</button><a class="btn" href="#/">Back to cards</a></div>' +
    '<div class="box" style="margin-top:20px"><div class="hd">Results by topic</div><table><tr><th>Topic</th><th class="r">Correct</th><th class="r">%</th></tr>' + statRows(topicStats(a.items)) + '</table></div>' +
    (wrong.length ? '<div class="box"><div class="hd">Your mistakes (' + wrong.length + ')</div><div class="bd">' + mis + (wrong.length > 100 ? '<p class="mu">Showing the first 100.</p>' : '') + '</div></div>' : '<p>No mistakes. Excellent!</p>');
  document.getElementById('cs').onclick = function () { copy(scoreText(a.name, a.items), 'Score copied.'); };
  document.getElementById('rp').onclick = function () { copy(report(a.name, a.items), 'Copied. Paste it into your AI teacher.'); };
  var rv = document.getElementById('rv'); if (rv) rv.onclick = function () { location.hash = '#/review'; };
  document.getElementById('ag').onclick = function () { rerun(a); };
};
function rerun(a) {
  var k = a.kind;
  if (/^unit:/.test(k)) { var n = parseInt(k.split(':')[1], 10); startRun(a.name, mixPick(unitBank(n), a.planned), k); }
  else if (k === 'listening') startRun('Listening', mixPick(listenBank(), a.planned), k);
  else if (k === 'final') startRun(a.name, buildFinal(), k, { long: true });
  else if (/^vocab/.test(k)) { var s = a.name.replace('Vocabulary: ', ''); var pool = VOCAB.filter(function (v) { return v.s === s; }); if (!pool.length) pool = VOCAB; startRun(a.name, pick(pool, Math.min(a.planned, pool.length)).map(function (v) { return vocabQ(v, pool); }), k); }
  else location.hash = '#/';
}

views.session = function () {
  var all = S.log, right = all.filter(function (i) { return i.ok; }).length;
  var rows = S.attempts.map(function (a) { return '<tr><td>' + esc(a.name) + '</td><td class="r">' + a.right + '/' + a.total + '</td><td class="r"><span class="badge ' + (a.pct >= PASS ? 'pass' : 'fail') + '">' + a.pct + '%</span></td></tr>'; }).join('');
  app.innerHTML = '<h1>This session</h1><p class="mu">Everything you did since you opened this page. It disappears when you close the tab.</p>' +
    (S.attempts.length ?
      '<div class="score"><span class="n">' + pct(right, all.length) + '%</span><span>' + right + ' of ' + all.length + ' answers correct</span></div>' +
      '<div class="btns" style="margin:0 0 16px"><button class="btn" id="cs">Copy score</button><button class="btn pri" id="rp">Copy score + AI instructions</button></div>' +
      '<div class="box"><div class="hd">Tests</div><table><tr><th>Test</th><th class="r">Correct</th><th class="r">%</th></tr>' + rows + '</table></div>' +
      '<div class="box"><div class="hd">Weak topics</div><table><tr><th>Topic</th><th class="r">Correct</th><th class="r">%</th></tr>' + statRows(topicStats(all).slice(0, 10)) + '</table></div>'
      : '<div class="box"><div class="bd">No tests yet. Go to <a href="#/">the cards</a> and start one.</div></div>');
  var cs = document.getElementById('cs'); if (cs) cs.onclick = function () { copy(scoreText('Whole session (' + S.attempts.length + ' tests)', all), 'Score copied.'); };
  var rp = document.getElementById('rp'); if (rp) rp.onclick = function () { copy(report('Whole session (' + S.attempts.length + ' tests)', all), 'Copied. Paste it into your AI teacher.'); };
};

route();
})();
