/* Generators for Units 1 and 2 (question templates filled from the lexicons in lex.js) */
(function () {
  var L = LEX;
  function G(n, items, cap, fn) { var arr = cap && cap < items.length ? L.take(items, cap) : items; arr.forEach(function (x, i) { var q = fn(x, i); if (q) { (GEN[n] = GEN[n] || []).push(q); } }); }
  function lowS(s) { return /^(My|The|Our|Their) /.test(s) ? L.low(s) : (s === 'I' ? s : (/^(You|He|She|It|We|They)$/.test(s) ? L.low(s) : s)); }
  function wrongBe(be) { return ['am', 'is', 'are'].filter(function (x) { return x !== be; }); }
  function beRule(s) { return s.t === 'I' ? 'Use "am" with I.' : (s.be === 'is' ? 'Use "is" with he, she, it and with one person or thing: ' + s.t + ' = ' + (s.pron || s.t.toLowerCase()) + '.' : 'Use "are" with we, you, they and with more than one person or thing: ' + s.t + ' = ' + (s.pron || s.t.toLowerCase()) + '.'); }
  var ADJ = ['tired', 'happy', 'busy', 'late', 'ready', 'hungry', 'thirsty', 'cold', 'hot', 'funny', 'friendly', 'tall', 'quiet', 'noisy', 'sad', 'angry', 'nice', 'new', 'old', 'big', 'small', 'clean', 'free', 'kind', 'shy', 'sick'];
  var PREP = ['at home', 'at school', 'in class', 'in the classroom', 'in Istanbul', 'from Egypt', 'from Turkey', 'in the kitchen', 'at work', 'in the library', 'from Syria', 'at the bus stop', 'in the park'];
  var CMP = ADJ.concat(PREP);
  var JOBS = ['student', 'teacher', 'doctor', 'nurse', 'engineer', 'driver', 'farmer', 'pilot', 'dentist', 'singer', 'cook', 'baker', 'artist', 'actor', 'architect'];
  var SUBJ = L.ALLSUBJ;

  /* ---------- UNIT 1 ---------- */
  var B = 'be: am / is / are', N = 'be: negative and questions', SA = 'Short answers', AN = 'a / an', PL = 'Plural nouns', TT = 'this / that / these / those', CN = 'Countries and nationalities', CP = 'Capital letters', NU = 'Numbers', AB = 'The alphabet', ER = 'Error correction (be)';
  var combos = [];
  SUBJ.forEach(function (s) { CMP.forEach(function (c) { combos.push([s, c]); }); });
  var cb = L.shuf(combos);
  cb.slice(0, 150).forEach(function (x) { var s = x[0], c = x[1]; GEN[1] = GEN[1] || []; GEN[1].push(mcq(B, s.t + ' ___ ' + c + '.', s.be, wrongBe(s.be), beRule(s))); });
  cb.slice(150, 250).forEach(function (x) { var s = x[0], c = x[1]; GEN[1].push(gap(B, s.t + ' ___ ' + c + '. (am / is / are)', s.be, beRule(s))); });
  cb.slice(250, 340).forEach(function (x) {
    var s = x[0], c = x[1]; var neg = s.t === 'I' ? ['am not'] : (s.be === 'is' ? ['isn\'t', 'is not'] : ['aren\'t', 'are not']);
    GEN[1].push(gap(N, s.t + ' ___ ' + c + '. (negative)', neg, 'Negative with be: ' + (s.t === 'I' ? 'I am not.' : s.be + ' not (' + (s.be === 'is' ? 'isn\'t' : 'aren\'t') + ').')));
  });
  cb.slice(340, 450).forEach(function (x) {
    var s = x[0], c = x[1]; var q = s.be.charAt(0).toUpperCase() + s.be.slice(1) + ' ' + lowS(s.t) + ' ' + c + ' ?';
    GEN[1].push(ord(N, q, 'A question with be: be + subject + the rest. Start with a capital letter and end with ?'));
  });
  cb.slice(450, 540).forEach(function (x) {
    var s = x[0], c = x[1]; var be = s.be;
    var subjp = (s.pron || s.t.toLowerCase()); if (s.t === 'I') subjp = 'I';
    var q = L.cap(be) + ' ' + lowS(s.t) + ' ' + c + '? Yes, ___';
    var sh = s.t === 'I' ? 'you' : subjp; /* answer to "Am I...?" is "you are" - skip I */
    if (s.t === 'I' || s.amb) return;
    if (s.t === 'You') { GEN[1].push(mcq(SA, q, 'I am.', ['I\'m.', 'I are.', 'you are.'], 'Question with "you" -> answer with "I". Short "Yes" answers are not shortened: Yes, I am.')); return; }
    var ans = subjp + ' ' + be + '.';
    GEN[1].push(mcq(SA, q, ans, [subjp + ' ' + wrongBe(be)[0] + '.', subjp + ' do.', subjp + ' ' + be.replace('is', 'does').replace('are', 'do') + '.'].filter(function (z, i, a) { return a.indexOf(z) === i && z !== ans; }).slice(0, 3), 'Use the same verb as in the question. In a short "Yes" answer we do not shorten it.'));
  });
  cb.slice(540, 620).forEach(function (x) {
    var s = x[0], c = x[1]; if (s.t === 'I' || s.t === 'You' || s.amb) return; var pr = s.pron || s.t.toLowerCase();
    var neg = pr + ' ' + (s.be === 'is' ? 'isn\'t.' : 'aren\'t.');
    GEN[1].push(mcq(SA, L.cap(s.be) + ' ' + lowS(s.t) + ' ' + c + '? No, ___', neg, [pr + ' not.', pr + ' don\'t.', pr + ' ' + (s.be === 'is' ? 'aren\'t.' : 'isn\'t.')], 'Use the same verb as in the question: ' + s.be + ' -> ' + (s.be === 'is' ? 'isn\'t' : 'aren\'t') + '.'));
  });
  /* be + noun with a/an and plurals */
  G(1, L.shuf(SUBJ.map(function (s) { return JOBS.map(function (j) { return [s, j]; }); }).reduce(function (a, b) { return a.concat(b); }, [])), 110, function (x) {
    var s = x[0], j = x[1]; var np = s.pl ? L.plural(j) : L.art(j);
    return mcq(B, s.t + ' ___ ' + np + '.', s.be, wrongBe(s.be), beRule(s));
  });
  /* error correction + yes/no sentence check */
  var bad = { am: ['is', 'are'], is: ['are', 'am'], are: ['is', 'am'] };
  cb.slice(620, 700).forEach(function (x) {
    var s = x[0], c = x[1], w = L.one(bad[s.be]); GEN[1].push(fix(ER, s.t + ' ' + w + ' ' + c + '.', s.t + ' ' + s.be + ' ' + c + '.', beRule(s)));
  });
  cb.slice(700, 800).forEach(function (x, i) {
    var s = x[0], c = x[1]; var ok = i % 2 === 0; var w = L.one(bad[s.be]);
    GEN[1].push(yn(B, s.t + ' ' + (ok ? s.be : w) + ' ' + c + '.', ok, beRule(s)));
  });
  /* a / an */
  var FR = ['I have ___ {n}.', 'It is ___ {n}.', 'This is ___ {n}.', 'She has ___ {n}.', 'He has ___ {n}.', 'There is ___ {n}.', 'I can see ___ {n}.', 'We need ___ {n}.'];
  L.NOUNS.forEach(function (n, i) {
    var a = L.an(n), w = a === 'a' ? 'an' : 'a', f = FR[i % FR.length].replace('{n}', n);
    var why = a === 'an' ? '"' + n + '" starts with a vowel sound, so we use "an".' : '"' + n + '" starts with a consonant sound, so we use "a".';
    GEN[1].push(mcq(AN, f, a, [w], why));
    if (i % 2 === 0) GEN[1].push(gap(AN, FR[(i + 3) % FR.length].replace('{n}', n) + ' (a / an)', a, why));
  });
  /* plurals */
  function badPl(n) { var r = L.plural(n), c = [n + 's', n + 'es', n.replace(/y$/, 'ies'), n.replace(/y$/, 'ys'), n + 'ies', n.replace(/(fe|f)$/, 'ves'), n.replace(/an$/, 'ans')]; return c.filter(function (z, i, a) { return z !== r && a.indexOf(z) === i; }); }
  L.NOUNS.forEach(function (n, i) {
    var r = L.plural(n), why = 'The plural of "' + n + '" is "' + r + '".';
    GEN[1].push(mcq(PL, 'one ' + n + ', two ___', r, L.take(badPl(n), 2), why));
    if (i % 2 === 1) GEN[1].push(gap(PL, 'Write the plural: one ' + n + ' - three ___', r, why));
  });
  /* this/that/these/those */
  L.take(L.NOUNS, 90).forEach(function (n, i) {
    var near = i % 2 === 0, sg = i % 4 < 2, pl = L.plural(n);
    var ans = sg ? (near ? 'This' : 'That') : (near ? 'These' : 'Those');
    var ph = sg ? L.art(n) : pl;
    GEN[1].push(mcq(TT, '___ ' + (sg ? 'is ' : 'are ') + ph + '. (' + (near ? 'here, near me' : 'there, far from me') + ')', ans, ['This', 'That', 'These', 'Those'].filter(function (z) { return z !== ans; }), (sg ? 'One thing' : 'Many things') + ' + ' + (near ? 'near' : 'far') + ' = ' + ans.toLowerCase() + '.'));
  });
  /* countries */
  var CPAIRS = [['Turkey', 'Turkish'], ['England', 'English'], ['Germany', 'German'], ['France', 'French'], ['Italy', 'Italian'], ['Spain', 'Spanish'], ['Portugal', 'Portuguese'], ['Greece', 'Greek'], ['Russia', 'Russian'], ['the USA', 'American'], ['Canada', 'Canadian'], ['Syria', 'Syrian'], ['Iran', 'Iranian'], ['Iraq', 'Iraqi'], ['Egypt', 'Egyptian'], ['Kazakhstan', 'Kazakh'], ['Turkmenistan', 'Turkmen'], ['Uzbekistan', 'Uzbek'], ['Kyrgyzstan', 'Kyrgyz'], ['Azerbaijan', 'Azerbaijani'], ['China', 'Chinese'], ['Japan', 'Japanese'], ['South Korea', 'Korean'], ['India', 'Indian'], ['Pakistan', 'Pakistani'], ['Thailand', 'Thai'], ['Vietnam', 'Vietnamese'], ['Indonesia', 'Indonesian'], ['the Philippines', 'Filipino']];
  var natAll = CPAIRS.map(function (p) { return p[1]; }), couAll = CPAIRS.map(function (p) { return p[0]; });
  CPAIRS.forEach(function (p, i) {
    var FEM = ['Sara', 'Lina', 'Ayse', 'Anna', 'Mona', 'Zeynep', 'Elif']; var fe = i % 2 === 1; var nm = L.one(L.NAMES.filter(function (z) { return (FEM.indexOf(z) >= 0) === fe; })), he = fe ? 'She' : 'He';
    GEN[1].push(mcq(CN, nm + ' is from ' + p[0] + '. ' + he + ' is ___.', p[1], L.take(natAll.filter(function (z) { return z !== p[1]; }), 3), p[0] + ' = country. ' + p[1] + ' = nationality.'));
    GEN[1].push(gap(CN, 'A person from ' + p[0] + ' is ___.', p[1], p[0] + ' = country. ' + p[1] + ' = nationality.'));
    GEN[1].push(mcq(CN, 'Which country is the home of ' + L.art(p[1]) + ' person?', p[0], L.take(couAll.filter(function (z) { return z !== p[0]; }), 3), p[1] + ' people are from ' + p[0] + '.'));
  });
  for (var k = 0; k < 8; k++) { var sub = L.take(CPAIRS, 5); GEN[1].push(match(CN, sub.map(function (p) { return [p[0], p[1]]; }), 'Country and nationality pairs.')); }
  /* numbers */
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function nw(n) { if (n < 20) return ONES[n]; if (n === 100) return 'one hundred'; return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  L.nw = nw;
  var nums = []; for (var q = 0; q <= 100; q++) nums.push(q);
  nums.forEach(function (n) {
    var near = [n + 1, n - 1, n + 10, n - 10, n + 2, n - 2].filter(function (z) { return z >= 0 && z <= 100; });
    var w = nw(n), alt = [w.replace('-', ' ')];
    var tyConf = n >= 13 && n <= 19 ? nw((n % 10) * 10) : (n >= 30 && n % 10 === 0 && n <= 90 ? nw(n / 10 + 10 < 20 ? n / 10 + 10 : n / 10) : null);
    var wr = L.take(near.map(nw).concat(tyConf ? [tyConf] : []).filter(function (z, i, a) { return z !== w && a.indexOf(z) === i; }), 3);
    if (tyConf && wr.indexOf(tyConf) < 0 && tyConf !== w) wr[0] = tyConf;
    GEN[1].push(mcq(NU, 'Which word is the number ' + n + '?', w, wr, n + ' = ' + w + '.'));
    if (n % 2 === 0) GEN[1].push(mcq(NU, 'Which number is "' + w + '"?', String(n), L.take(near.filter(function (z) { return z !== n; }), 3).map(String), '"' + w + '" = ' + n + '.'));
    if (n % 3 === 0) GEN[1].push(gap(NU, 'Write the number in words: ' + n, [w, w.replace('-', ' ')], n + ' = ' + w + '.'));
  });
  /* alphabet */
  var AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  AL.forEach(function (c, i) {
    if (i < 25) GEN[1].push(mcq(AB, 'Which letter comes after ' + c + '?', AL[i + 1], L.take(AL.filter(function (z) { return z !== AL[i + 1] && z !== c; }), 3), AL[i + 1] + ' comes after ' + c + '.'));
    if (i > 0) GEN[1].push(mcq(AB, 'Which letter comes before ' + c + '?', AL[i - 1], L.take(AL.filter(function (z) { return z !== AL[i - 1] && z !== c; }), 3), AL[i - 1] + ' comes before ' + c + '.'));
  });
  /* capital letters */
  L.NAMES.forEach(function (nm) {
    GEN[1].push(mcq(CP, 'Which sentence is correct?', 'My name is ' + nm + '.', ['my name is ' + nm + '.', 'My name is ' + L.low(nm) + '.', 'my name is ' + L.low(nm) + '.'], 'A sentence starts with a capital letter. Names start with a capital letter.'));
    GEN[1].push(ord(CP, nm + ' is my friend .', 'Start with a capital letter, end with a full stop.'));
  });
  CPAIRS.forEach(function (p) { var c = p[0]; GEN[1].push(mcq(CP, 'Which sentence is correct?', 'I am from ' + c + '.', ['i am from ' + c + '.', 'I am from ' + L.low(c) + '.', 'i am from ' + L.low(c) + '.'], '"I" is always a capital letter. Countries start with a capital letter.')); });

  /* ---------- UNIT 2 ---------- */
  var PA = 'Possessive adjectives', PS = 'Possessive \'s', HG = 'have got', FM = 'Family words', DP = 'Describing people', ER2 = 'Error correction (have got)';
  var THINGS = ['book', 'bag', 'phone', 'car', 'house', 'flat', 'dog', 'cat', 'pen', 'key', 'room', 'bike', 'watch', 'laptop', 'friend', 'teacher', 'name', 'job', 'school', 'family', 'brother', 'sister', 'mother', 'father', 'idea', 'garden', 'kitchen', 'bag', 'coat', 'hat'];
  var OWN = [['I', 'my', 'I'], ['you', 'your', 'You'], ['he', 'his', 'He'], ['she', 'her', 'She'], ['we', 'our', 'We'], ['they', 'their', 'They']];
  THINGS.forEach(function (t, i) {
    var o = OWN[i % 6], o2 = OWN[(i + 2) % 6];
    var frame = [['{O} have a ' + t + '. ___ ' + t + ' is new.', 0], ['{O} has a ' + t + '. ___ ' + t + ' is new.', 0]];
    [o, o2].forEach(function (ow, j) {
      var be = ow[0] === 'I' ? 'have' : (/^(he|she)$/.test(ow[0]) ? 'has' : 'have');
      var q = ow[2] + ' ' + be + ' ' + L.art(t) + '. ___ ' + t + ' is big.';
      GEN[2] = GEN[2] || []; GEN[2].push(mcq(PA, q, L.cap(ow[1]), L.take(['My', 'Your', 'His', 'Her', 'Our', 'Their'].filter(function (z) { return z !== L.cap(ow[1]); }), 3), '"' + ow[2] + '" -> "' + ow[1] + '".'));
      GEN[2].push(gap(PA, ow[2] + ' ' + be + ' ' + L.art(t) + '. ___ ' + t + ' is very nice. (my / your / his / her / our / their)', L.cap(ow[1]), '"' + ow[2] + '" -> "' + ow[1] + '".'));
    });
  });
  L.take(SUBJ, SUBJ.length).forEach(function (s) {
    if (!s.pron) return;
  });
  /* possessive adjective from named people */
  L.PEOPLE.forEach(function (p, i) { if (p.amb) return; THINGS.slice(i, i + 4).forEach(function (t) {
    var pos = p.pron === 'she' ? 'Her' : (p.pron === 'he' ? 'His' : (p.pron === 'it' ? 'Its' : 'Their')), v = p.pl ? 'have' : 'has';
    GEN[2].push(mcq(PA, p.t + ' ' + v + ' ' + L.art(t) + '. ___ ' + t + ' is old.', pos, ['My', 'Your', 'His', 'Her', 'Our', 'Their', 'Its'].filter(function (z) { return z !== pos; }).slice(0, 3), '"' + p.t + '" = ' + p.pron + ', so we use "' + pos.toLowerCase() + '".'));
  }); });
  /* possessive 's */
  var OWNERS = [['Ali', 'Ali\'s'], ['Sara', 'Sara\'s'], ['my mother', 'my mother\'s'], ['my father', 'my father\'s'], ['my brother', 'my brother\'s'], ['my sister', 'my sister\'s'], ['the teacher', 'the teacher\'s'], ['Mustafa', 'Mustafa\'s'], ['my friend', 'my friend\'s'], ['Omar', 'Omar\'s'], ['Lina', 'Lina\'s'], ['my uncle', 'my uncle\'s']];
  var OBJ2 = ['book', 'bag', 'phone', 'car', 'house', 'dog', 'pen', 'key', 'room', 'bike', 'laptop', 'coat', 'name', 'job', 'idea', 'watch'];
  var ps = []; OWNERS.forEach(function (o) { OBJ2.forEach(function (t) { ps.push([o, t]); }); });
  L.take(ps, 70).forEach(function (x) { var o = x[0], t = x[1]; GEN[2].push(mcq(PS, 'the ' + t + ' of ' + o[0] + ' = ___ ' + t, o[1], [o[0] + 's', o[0] + 's\'', o[0] + ' ' + 's'].filter(function (z) { return z !== o[1]; }), 'One owner: add \'s. ' + o[1] + ' ' + t + '.')); });
  L.take(ps, 50).forEach(function (x) { var o = x[0], t = x[1]; GEN[2].push(gap(PS, 'This is the ' + t + ' of ' + o[0] + '. It is ___ ' + t + '.', o[1], 'One owner: add \'s.')); });
  var PL_OWN = [['my parents', 'my parents\''], ['my brothers', 'my brothers\''], ['my sisters', 'my sisters\''], ['the students', 'the students\''], ['my friends', 'my friends\''], ['the teachers', 'the teachers\''], ['my cousins', 'my cousins\''], ['the children', 'the children\'s']];
  L.take(PL_OWN.map(function (o) { return OBJ2.slice(0, 8).map(function (t) { return [o, t]; }); }).reduce(function (a, b) { return a.concat(b); }, []), 40).forEach(function (x) {
    var o = x[0], t = x[1]; var wr = [o[0] + '\'s', o[0] + 's', o[0] === 'the children' ? 'the childrens\'' : o[0].replace(/s$/, '') + '\'s'].filter(function (z, i, a) { return z !== o[1] && a.indexOf(z) === i; });
    GEN[2].push(mcq(PS, 'the ' + t + 's of ' + o[0] + ' = ___ ' + t + 's', o[1], wr.slice(0, 3), o[0] === 'the children' ? '"children" is an irregular plural without -s, so we add \'s.' : 'Plural owner that ends in -s: add only an apostrophe (\').'));
  });
  /* have got */
  var HGOBJ = ['a car', 'a new phone', 'a big house', 'two brothers', 'a sister', 'a dog', 'brown eyes', 'long hair', 'a small flat', 'three children', 'a laptop', 'a bike', 'a green bag', 'a cat', 'an umbrella', 'a good idea'];
  var hgc = []; SUBJ.forEach(function (s) { HGOBJ.forEach(function (o) { hgc.push([s, o]); }); });
  var hh = L.shuf(hgc);
  hh.slice(0, 120).forEach(function (x) { var s = x[0], o = x[1]; GEN[2].push(mcq(HG, s.t + ' ___ ' + o + '.', s.has + ' got', [(s.has === 'has' ? 'have' : 'has') + ' got', s.has === 'has' ? 'is got' : 'am got', s.has === 'has' ? 'have' : 'has'], s.has === 'has' ? 'Use "has got" with he, she, it and one person.' : 'Use "have got" with I, you, we, they and more than one person.')); });
  hh.slice(120, 190).forEach(function (x) { var s = x[0], o = x[1]; GEN[2].push(gap(HG, s.t + ' ___ ' + o + '. (negative)', s.has === 'has' ? ['hasn\'t got', 'has not got'] : ['haven\'t got', 'have not got'], 'Negative: ' + (s.has === 'has' ? 'hasn\'t got' : 'haven\'t got') + '.')); });
  hh.slice(190, 260).forEach(function (x) { var s = x[0], o = x[1]; GEN[2].push(ord(HG, L.cap(s.has) + ' ' + lowS(s.t) + ' got ' + o + ' ?', 'Question: Have / Has + subject + got + ...?')); });
  hh.slice(260, 330).forEach(function (x) { var s = x[0], o = x[1], w = s.has === 'has' ? 'have' : 'has'; GEN[2].push(fix(ER2, s.t + ' ' + w + ' got ' + o + '.', s.t + ' ' + s.has + ' got ' + o + '.', s.has === 'has' ? 'He, she, it + has got.' : 'I, you, we, they + have got.')); });
  hh.slice(330, 400).forEach(function (x, i) { var s = x[0], o = x[1], ok = i % 2 === 0, w = s.has === 'has' ? 'have' : 'has'; GEN[2].push(yn(HG, s.t + ' ' + (ok ? s.has : w) + ' got ' + o + '.', ok, s.has === 'has' ? 'He, she, it + has got.' : 'I, you, we, they + have got.')); });
  hh.slice(400, 450).forEach(function (x) {
    var s = x[0], o = x[1]; if (s.t === 'I' || s.t === 'You' || s.amb) return; var pr = s.pron || s.t.toLowerCase();
    GEN[2].push(mcq('Short answers (have got)', L.cap(s.has) + ' ' + lowS(s.t) + ' got ' + o + '? Yes, ___', pr + ' ' + s.has + '.', [pr + ' do.', pr + ' is.', pr + ' ' + (s.has === 'has' ? 'have' : 'has') + ' got.'], 'Short answer: Yes, ' + pr + ' ' + s.has + '.'));
    GEN[2].push(mcq('Short answers (have got)', L.cap(s.has) + ' ' + lowS(s.t) + ' got ' + o + '? No, ___', pr + ' ' + (s.has === 'has' ? 'hasn\'t' : 'haven\'t') + '.', [pr + ' don\'t.', pr + ' isn\'t.', pr + ' doesn\'t.'], 'Short answer: No, ' + pr + ' ' + (s.has === 'has' ? 'hasn\'t' : 'haven\'t') + '.'));
  });
  /* family riddles, opposites */
  var FAM = [['your mother\'s mother', 'grandmother'], ['your father\'s mother', 'grandmother'], ['your mother\'s father', 'grandfather'], ['your father\'s father', 'grandfather'], ['your father\'s brother', 'uncle'], ['your mother\'s brother', 'uncle'], ['your father\'s sister', 'aunt'], ['your mother\'s sister', 'aunt'], ['your aunt\'s son', 'cousin'], ['your uncle\'s daughter', 'cousin'], ['your mother\'s husband', 'father'], ['your father\'s wife', 'mother'], ['your parents\' son (not you)', 'brother'], ['your parents\' daughter (not you)', 'sister'], ['your son and daughter', 'children'], ['your mother and father', 'parents'], ['your grandfather and grandmother', 'grandparents'], ['your daughter\'s mother', 'wife'], ['your uncle\'s wife', 'aunt'], ['your aunt\'s husband', 'uncle']];
  var famW = ['grandmother', 'grandfather', 'uncle', 'aunt', 'cousin', 'father', 'mother', 'brother', 'sister', 'children', 'parents', 'grandparents', 'son', 'daughter'];
  FAM.forEach(function (f) { if (f[1] === 'wife') return; GEN[2].push(mcq(FM, f[0] + ' is your ___.', f[1], L.take(famW.filter(function (z) { return z !== f[1]; }), 3), f[0] + ' = ' + f[1] + '.')); GEN[2].push(gap(FM, 'Write the family word: ' + f[0] + ' is your ___.', f[1], f[0] + ' = ' + f[1] + '.')); });
  var OPP = [['tall', 'short'], ['happy', 'sad'], ['old', 'young'], ['big', 'small'], ['fat', 'thin'], ['noisy', 'quiet'], ['friendly', 'unfriendly'], ['messy', 'tidy'], ['new', 'old'], ['long', 'short'], ['funny', 'serious'], ['hot', 'cold'], ['clean', 'dirty'], ['early', 'late'], ['fast', 'slow'], ['strong', 'weak'], ['rich', 'poor'], ['dark', 'light'], ['good', 'bad'], ['easy', 'difficult']];
  OPP.forEach(function (o) { var all = OPP.map(function (z) { return z[1]; }); GEN[2].push(mcq(DP, 'The opposite of "' + o[0] + '" is ___.', o[1], L.take(all.filter(function (z) { return z !== o[1]; }), 3), o[0] + ' - ' + o[1] + '.')); GEN[2].push(gap(DP, 'The opposite of "' + o[0] + '" is ___.', o[1], o[0] + ' - ' + o[1] + '.')); GEN[2].push(match(DP, L.take(OPP, 5).map(function (z) { return [z[0], z[1]]; }), 'Opposites.')); });
  var DESC = [['has got a beard', 'a man with a beard'], ['has got curly hair', 'hair that is not straight']];
  var HAIR = ['long', 'short', 'curly', 'straight', 'blonde', 'brown', 'black', 'grey'], EYES = ['blue', 'brown', 'green', 'black', 'grey'];
  L.take(SUBJ.filter(function (s) { return s.s3 === true || s.t === 'They' || s.t === 'We'; }), 12).forEach(function (s) { L.take(HAIR, 3).forEach(function (h) { GEN[2].push(mcq(DP, s.t + ' ' + s.has + ' got ___ hair.', h, L.take(['tall', 'happy', 'noisy', 'friendly', 'busy', 'funny'], 3), 'We describe hair with long, short, curly, straight, blonde, brown, black or grey.')); }); });
  L.take(SUBJ.filter(function (s) { return s.s3 === true || s.t === 'They' || s.t === 'We'; }), 12).forEach(function (s) { L.take(EYES, 2).forEach(function (h) { GEN[2].push(mcq(DP, s.t + ' ' + s.has + ' got ___ eyes.', h, L.take(['tall', 'thin', 'curly', 'long', 'funny', 'noisy', 'short'], 3), 'We describe eyes with colours: blue, brown, green, black, grey.')); }); });
})();
