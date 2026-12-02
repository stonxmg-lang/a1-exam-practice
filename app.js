(function () {
'use strict';
var PASS = 60;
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
  document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-r') === name); });
  window.scrollTo(0, 0);
  (views[name] || views.home)(parts.slice(1));
}
window.addEventListener('hashchange', route);

function bestOf(key) { var b = null; S.attempts.forEach(function (a) { if (a.card === key) b = b === null ? a.pct : Math.max(b, a.pct); }); return b; }
function badge(p) { return p === null ? '' : '<span class="badge ' + (p >= PASS ? 'pass' : 'fail') + '">' + p + '%</span>'; }
function wrongIds() { return Object.keys(S.status).filter(function (id) { return S.status[id] === false; }); }

/* ---------- lessons ---------- */
var N_LESSON = 15, N_UNIT = 40, N_FINAL = 500;
function lessonOf(n, i) { return (LESSONS[n] || [])[i]; }
function lessonGrammar(n, l) {
  var tps = (l.tps || []).concat(l.lis || []);
  return unitBank(n).filter(function (q) { return tps.indexOf(q.tp) >= 0; });
}
function lessonWords(l) { return l.vsec ? VOCAB.filter(function (v) { return l.vsec.indexOf(v.s) >= 0; }) : []; }
function lessonQs(n, i, k) {
  var l = lessonOf(n, i), g = lessonGrammar(n, l), w = lessonWords(l), out = [];
  var kv = !g.length ? k : (w.length ? Math.min(w.length, Math.round(k * 0.3)) : 0);
  if (kv) out = out.concat(pick(w, kv).map(function (v) { return vocabQ(v, w.length >= 8 ? w : VOCAB); }));
  if (g.length) out = out.concat(mixPick(g, k - out.length));
  if (out.length < k && w.length) { var have = {}; out.forEach(function (q) { have[q.id] = 1; }); shuffle(w).forEach(function (v) { if (out.length >= k) return; var q = vocabQ(v, w.length >= 8 ? w : VOCAB); if (!have[q.id]) { have[q.id] = 1; out.push(q); } }); }
  return shuffle(out).slice(0, k);
}
function unitTestQs(n, k) {
  var L = LESSONS[n], per = Math.ceil(k / L.length), out = [];
  L.forEach(function (l, i) { out = out.concat(lessonQs(n, i, per)); });
  return shuffle(out).slice(0, k);
}
function finalQs() {
  var out = [];
  UNITS.forEach(function (u) { out = out.concat(unitTestQs(u.n, 42)); });
  return shuffle(out).slice(0, N_FINAL);
}
function dedupe(qs) { var s = {}; return qs.filter(function (q) { if (s[q.id]) return false; s[q.id] = 1; return true; }); }

/* ---------- home ---------- */
views.home = function () {
  var wr = wrongIds().length;
  var cards = UNITS.map(function (u) {
    return '<a class="ucard" href="#/unit/' + u.n + '"><span class="un">Unit ' + u.n + '</span><span class="ut">' + esc(u.title) + '</span>' + badge(bestOf('unittest:' + u.n)) + '</a>';
  }).join('');
  app.innerHTML =
    '<h1>English A1 Exam Practice</h1>' +
    '<p class="mu">Study each unit of the A1 course, then test yourself lesson by lesson. Nothing is saved: your results stay only while this tab is open. Pass mark: ' + PASS + '%.</p>' +
    (wr ? '<div class="btns" style="margin:0 0 16px"><a class="btn" href="#/review">Review my mistakes (' + wr + ')</a></div>' : '') +
    '<div class="ugrid">' + cards + '</div>' +
    '<a class="btn pri big" href="#/final" id="fin">Comprehensive A1 test &middot; 500 questions' + (bestOf('final') !== null ? ' &middot; best ' + bestOf('final') + '%' : '') + '</a>';
};

/* ---------- prompts ---------- */
function lessonPrompt(n, l) {
  var u = unitOf(n);
  return 'You are a friendly, patient English teacher. I am an Arabic-speaking beginner (CEFR A1) preparing for an A1 exam (Macmillan Language Hub Elementary).\n\nTeach me: Unit ' + n + ', lesson "' + l.t + '".\n\nKey points:\n' + (l.rules || []).map(function (r) { return '- ' + r; }).join('\n') +
    '\n\nRules for you:\n1. Use very simple English and short sentences. If I write in Arabic, answer in simple English and add a short Arabic translation of the main rule.\n2. Teach ONE small point at a time: the rule, 3 clear examples, then 2 quick questions for me.\n3. Wait for my answer. If I am wrong, show exactly which word is wrong and why.\n4. Do not move on until I answer correctly two times.\n5. At the end, give me a 10-question mini test.\n\nStart now.';
}
function wordPrompt(title, words) {
  return 'You are a friendly, patient English teacher. I am an Arabic-speaking beginner (CEFR A1). Teach me these words: ' + title + '.\n\n' +
    words.map(function (v) { return '- ' + v.w + ' (' + v.p + '): ' + v.d + '. Example: ' + v.x; }).join('\n') +
    '\n\nRules for you:\n1. Use very simple English. Add the Arabic meaning of each word.\n2. Teach 5 words at a time: the meaning, how to say it, one more example sentence.\n3. Then test me on those 5 words, one question at a time. Wait for my answer and correct me.\n4. At the end, give me a 10-question mini test.\n\nStart with the first 5 words now.';
}

/* ---------- unit page: lesson cards ---------- */
views.unit = function (a) {
  var n = parseInt(a[0], 10), u = unitOf(n);
  if (!u || !LESSONS[n]) { location.hash = '#/'; return; }
  var cards = LESSONS[n].map(function (l, i) {
    return '<a class="lcard" href="#/lesson/' + n + '/' + i + '"><span class="num">' + (i + 1) + '</span><span class="lt">' + esc(l.t) + '</span>' + badge(bestOf('lesson:' + n + ':' + i)) + '</a>';
  }).join('');
  app.innerHTML =
    '<div class="crumb"><a href="#/">Home</a> / Unit ' + n + '</div>' +
    '<h1>Unit ' + n + ' &middot; ' + esc(u.title) + '</h1>' +
    '<p class="mu">' + LESSONS[n].length + ' lessons. Open a lesson to study it, then take its test.</p>' +
    '<div class="lgrid">' + cards + '</div>' +
    '<a class="btn pri big" href="#/unittest/' + n + '">Unit ' + n + ' test &middot; ' + N_UNIT + ' questions' + (bestOf('unittest:' + n) !== null ? ' &middot; best ' + bestOf('unittest:' + n) + '%' : '') + '</a>';
};

/* ---------- lesson page: study + test ---------- */
views.lesson = function (a) {
  var n = parseInt(a[0], 10), i = parseInt(a[1], 10), l = lessonOf(n, i);
  if (!l) { location.hash = '#/'; return; }
  var words = lessonWords(l), g = lessonGrammar(n, l);
  var total = g.length + words.length * 4, k = Math.min(N_LESSON, Math.max(5, total));
  var rules = (l.rules || []).length ? '<div class="box"><div class="hd">Study notes</div><div class="bd"><ul class="rl">' + l.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
    (l.ex && l.ex.length ? '<div class="exs"><b>Examples</b>' + l.ex.map(function (e) { return '<div>' + esc(e) + '</div>'; }).join('') + '</div>' : '') +
    (l.tip ? '<div class="tip"><b>Remember:</b> ' + esc(l.tip) + '</div>' : '') + '</div></div>' : '';
  var wl = words.length ? '<div class="box"><div class="hd">Words (' + words.length + ')<button class="btn sm" id="cw">Copy words</button></div>' + words.map(function (v) {
    return '<div class="wrow"><button class="btn sm" data-w="' + esc(v.w) + '" aria-label="Play ' + esc(v.w) + '">Play</button><div><b>' + esc(v.w) + '</b> <span class="mu">' + esc(v.p) + '</span><div>' + esc(v.d) + '</div><div class="mu">' + esc(v.x) + '</div></div></div>';
  }).join('') + '</div>' : '';
  var p = lessonPrompt(n, l);
  app.innerHTML =
    '<div class="crumb"><a href="#/">Home</a> / <a href="#/unit/' + n + '">Unit ' + n + '</a> / Lesson ' + (i + 1) + '</div>' +
    '<h1>' + esc(l.t) + '</h1>' + rules + wl +
    (l.rules && l.rules.length > 1 ? '<div class="btns" style="margin:0 0 16px"><button class="btn" id="cp">Copy explanation prompt for my AI</button></div>' : '') +
    '<button class="btn pri big" id="go">Lesson test &middot; ' + k + ' questions' + (bestOf('lesson:' + n + ':' + i) !== null ? ' &middot; best ' + bestOf('lesson:' + n + ':' + i) + '%' : '') + '</button>' +
    '<div class="btns" style="margin-top:12px">' + (i > 0 ? '<a class="btn" href="#/lesson/' + n + '/' + (i - 1) + '">Previous lesson</a>' : '') + (i < LESSONS[n].length - 1 ? '<a class="btn" href="#/lesson/' + n + '/' + (i + 1) + '">Next lesson</a>' : '<a class="btn" href="#/unit/' + n + '">Back to unit</a>') + '</div>';
  var cp = document.getElementById('cp'); if (cp) cp.onclick = function () { copy(p); };
  var cw = document.getElementById('cw'); if (cw) cw.onclick = function () { copy(wordPrompt(l.t, words), 'Copied the words.'); };
  app.querySelectorAll('button[data-w]').forEach(function (b) { b.onclick = function () { play('audio/w/' + slug(b.getAttribute('data-w')) + '.mp3', 1); }; });
  document.getElementById('go').onclick = function () { startRun('Unit ' + n + ' · ' + l.t, dedupe(lessonQs(n, i, k)), 'lesson:' + n + ':' + i); };
};
views.unittest = function (a) {
  var n = parseInt(a[0], 10);
  if (!LESSONS[n]) { location.hash = '#/'; return; }
  startRun('Unit ' + n + ' test', dedupe(unitTestQs(n, N_UNIT)), 'unittest:' + n);
};
views.final = function () {
  startRun('Comprehensive A1 test', dedupe(finalQs()), 'final', { long: true });
};
views.review = function () {
  var ids = wrongIds();
  if (!ids.length) { location.hash = '#/'; return; }
  startRun('Review my mistakes', ids.map(function (id) { return S.qs[id]; }), 'review');
};

/* ---------- quiz screen ---------- */
var autoT = null;
views.quiz = function () {
  var r = S.run;
  if (!r) { location.hash = '#/'; return; }
  if (r.i >= r.qs.length) { finish(); return; }
  var q = r.qs[r.i], right = r.items.filter(function (x) { return x.ok; }).length;
  var head = '<div class="crumb"><a href="#/" id="quit">Quit</a> &middot; ' + esc(r.name) + (r.items.length ? ' &middot; ' + right + ' of ' + r.items.length + ' correct' : '') + '</div>' +
    '<div class="barwrap"><div class="bar"><i style="width:' + Math.round((r.i + (q.done ? 1 : 0)) * 100 / r.qs.length) + '%"></i></div><b class="bp">' + Math.round((r.i + (q.done ? 1 : 0)) * 100 / r.qs.length) + '%</b></div>' +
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
  var btn = q.done ? '' : '<button class="btn pri chk" id="ck"' + (canCheck ? '' : ' disabled') + '>Check</button>';
  var fin = r.long && r.items.length > 0 ? '<button class="btn" id="fn">Finish now (' + r.items.length + ' answered)</button>' : '';
  app.innerHTML = head + body + fb + '<div class="btns qbtns">' + btn + fin + '</div>';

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
    var fn = document.getElementById('fn'); if (fn) fn.onclick = function () { if (confirm('Finish now and see your score for the ' + r.items.length + ' questions you answered?')) finish(); };
  function check() {
    if (q.done) return;
    q.done = true;
    var ok = !!isOK(q);
    var item = { id: q.id, label: q.label, tp: q.tp, q: promptOf(q), given: nice(givenOf(q)), correct: nice(correctOf(q)), ok: ok, e: q.e };
    r.items.push(item); S.log.push(item); S.status[q.id] = ok;
    views.quiz();
    clearTimeout(autoT);
    autoT = setTimeout(function () { if (S.run === r && r.qs[r.i] === q && location.hash === '#/quiz') { r.i++; views.quiz(); } }, ok ? 1200 : 2800);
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
  var k = a.kind, m;
  if ((m = /^lesson:(\d+):(\d+)$/.exec(k))) startRun(a.name, dedupe(lessonQs(+m[1], +m[2], a.planned)), k);
  else if ((m = /^unittest:(\d+)$/.exec(k))) startRun(a.name, dedupe(unitTestQs(+m[1], a.planned)), k);
  else if (k === 'final') startRun(a.name, dedupe(finalQs()), k, { long: true });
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
