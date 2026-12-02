/* Generators for Units 3-6 */
(function () {
  var L = LEX, G = L.G, add = L.add, lowS = L.lowS;
  var SUBJ = L.ALLSUBJ.filter(function (s) { return !/^(It|The cat|The dogs)$/.test(s.t); }), VP = L.VP;
  var NONAMB = SUBJ.filter(function (s) { return !s.amb; });
  function ph(vp, s) { return (s && s.s3 ? L.s3(vp[0]) : vp[0]) + ' ' + vp[1]; }
  function both() { var a = []; SUBJ.forEach(function (s) { VP.forEach(function (v) { a.push([s, v]); }); }); return L.shuf(a); }

  /* ================= UNIT 3: present simple, frequency, time ================= */
  var PS = 'Present simple (+)', PN = 'Present simple (negative)', SP = 'Spelling: he / she / it verbs', AF = 'Adverbs of frequency', PT = 'Prepositions of time: at / on / in', TM = 'Telling the time', RT = 'Daily routines', E3 = 'Error correction (present simple)';
  var bp = both();
  bp.slice(0, 160).forEach(function (x) {
    var s = x[0], v = x[1], base = v[0], correct = s.s3 ? L.s3(base) : base, other = s.s3 ? base : L.s3(base);
    add(3, mcq(PS, s.t + ' ___ ' + v[1] + '. (' + base + ')', correct, [other, L.ing(base), 'is ' + base].filter(function (z, i, a) { return z !== correct && a.indexOf(z) === i; }), s.s3 ? 'He / she / it + verb with -s: ' + L.s3(base) + '.' : 'I / you / we / they + base verb (no -s): ' + base + '.'));
  });
  bp.slice(160, 260).forEach(function (x) { var s = x[0], v = x[1]; add(3, gap(PS, s.t + ' ___ ' + v[1] + '. (' + v[0] + ')', s.s3 ? L.s3(v[0]) : v[0], s.s3 ? 'He / she / it: add -s (or -es / -ies).' : 'I / you / we / they: use the base verb.')); });
  bp.slice(260, 380).forEach(function (x) {
    var s = x[0], v = x[1], base = v[0], neg = s.s3 ? 'doesn\'t' : 'don\'t';
    add(3, mcq(PN, s.t + ' ___ ' + v[1] + '. (negative)', neg + ' ' + base, [(s.s3 ? 'don\'t ' : 'doesn\'t ') + base, neg + ' ' + L.s3(base), (s.s3 ? 'isn\'t ' : 'aren\'t ') + base].filter(function (z, i, a) { return a.indexOf(z) === i; }).slice(0, 3), 'Negative: ' + (s.s3 ? 'doesn\'t' : 'don\'t') + ' + base verb (no -s).'));
  });
  bp.slice(380, 440).forEach(function (x) { var s = x[0], v = x[1], neg = s.s3 ? 'doesn\'t' : 'don\'t'; add(3, gap(PN, s.t + ' ' + v[0] + ' ' + v[1] + '. -> ' + s.t + ' ___ ' + v[1] + '. (negative: don\'t / doesn\'t + verb)', [neg + ' ' + v[0], (s.s3 ? 'does not ' : 'do not ') + v[0]], 'Negative: ' + neg + ' + base verb.')); });
  bp.slice(440, 520).forEach(function (x, i) {
    var s = x[0], v = x[1], ok = i % 2 === 0, base = v[0], right = s.t + ' ' + ph(v, s) + '.';
    var wrong = s.s3 ? s.t + ' ' + base + ' ' + v[1] + '.' : s.t + ' ' + L.s3(base) + ' ' + v[1] + '.';
    add(3, yn(PS, ok ? right : wrong, ok, s.s3 ? 'He / she / it + verb with -s.' : 'I / you / we / they + base verb.'));
    if (i % 3 === 0) add(3, fix(E3, wrong, right, s.s3 ? 'He / she / it + verb with -s.' : 'I / you / we / they + base verb.'));
  });
  bp.slice(520, 560).forEach(function (x) { var s = x[0], v = x[1], neg = s.s3 ? 'doesn\'t' : 'don\'t', w = s.s3 ? 'don\'t' : 'doesn\'t'; add(3, fix(E3, s.t + ' ' + w + ' ' + v[0] + ' ' + v[1] + '.', s.t + ' ' + neg + ' ' + v[0] + ' ' + v[1] + '.', 'Negative: ' + neg + ' + base verb.')); });
  /* s-form spelling */
  var spellV = ['watch', 'wash', 'study', 'play', 'carry', 'fly', 'go', 'do', 'have', 'teach', 'finish', 'try', 'cry', 'pass', 'relax', 'stay', 'enjoy', 'buy', 'say', 'worry', 'fix', 'push', 'miss', 'cook', 'work', 'live', 'dance', 'drive', 'write', 'sleep'];
  spellV.forEach(function (v) {
    var r = L.s3(v), c = [v + 's', v + 'es', v.replace(/y$/, 'ies'), v.replace(/y$/, 'es'), v.replace(/e$/, 'es')].filter(function (z, i, a) { return z !== r && a.indexOf(z) === i; });
    add(3, mcq(SP, 'he / she + ' + v + ' = ___', r, L.take(c, 3), 'He / she / it form of "' + v + '" is "' + r + '".'));
    add(3, gap(SP, 'Write the he / she form of "' + v + '": She ___.', r, 'He / she / it form of "' + v + '" is "' + r + '".'));
  });
  /* adverbs of frequency */
  var ADV = [['always', 100], ['usually', 80], ['often', 60], ['sometimes', 40], ['rarely', 10], ['never', 0]];
  var AFV = L.take(VP.filter(function (v) { return !/up/.test(v[0]) && !/every|always|never|on |at (seven|nine|five|six|eight|night)|in the (morning|evening|shower)|parties|early|late/.test(v[1]); }), 30);
  AFV.forEach(function (v, i) {
    var a = ADV[i % 6][0], s = L.one(NONAMB.filter(function (z) { return z.t !== 'It'; })), vb = s.s3 ? L.s3(v[0]) : v[0];
    add(3, ord(AF, s.t + ' ' + a + ' ' + vb + ' ' + v[1] + ' .', 'The adverb of frequency goes BEFORE the main verb: ' + a + ' ' + vb + '.'));
    add(3, mcq(AF, 'Which sentence is correct?', s.t + ' ' + a + ' ' + vb + ' ' + v[1] + '.', [s.t + ' ' + vb + ' ' + a + ' ' + v[1] + '.'].concat(/^(always|never)$/.test(a) ? [s.t + ' ' + vb + ' ' + v[1] + ' ' + a + '.'] : []).concat(/^(always|never)$/.test(a) ? [a.charAt(0).toUpperCase() + a.slice(1) + ' ' + s.t.toLowerCase() + ' ' + vb + ' ' + v[1] + '.'] : []).slice(0, 2), 'Put the adverb before the main verb: ' + a + ' ' + vb + '.'));
  });
  L.take(NONAMB, 18).forEach(function (s, i) {
    var a = ADV[(i + 2) % 6][0], c = ['tired', 'busy', 'late', 'happy', 'at home', 'in class'][i % 6], be = s.be;
    add(3, ord(AF, s.t + ' ' + be + ' ' + a + ' ' + c + ' .', 'With the verb be, the adverb goes AFTER be: ' + be + ' ' + a + '.'));
    add(3, mcq(AF, 'Which sentence is correct?', s.t + ' ' + be + ' ' + a + ' ' + c + '.', [s.t + ' ' + a + ' ' + be + ' ' + c + '.'].concat(/^(always|never)$/.test(a) ? [s.t + ' ' + be + ' ' + c + ' ' + a + '.'] : []), 'With "be", the adverb goes after "be".'));
  });
  ADV.forEach(function (a) {
    add(3, mcq(AF, 'Which word means ' + a[1] + '% of the time?', a[0], L.not(ADV.map(function (z) { return z[0]; }), a[0], 3), a[0] + ' = ' + a[1] + '%.'));
    add(3, mcq(AF, '"' + a[0] + '" means about...', a[1] + '%', L.not(ADV.map(function (z) { return z[1] + '%'; }), a[1] + '%', 3), a[0] + ' = ' + a[1] + '%.'));
  });
  for (var m = 0; m < 6; m++) add(3, match(AF, L.take(ADV, 5).map(function (z) { return [z[0], z[1] + '%']; }), 'always = 100%, usually = 80%, often = 60%, sometimes = 40%, rarely = 10%, never = 0%.'));
  /* at / on / in */
  var TA = ['7 o\'clock', 'noon', 'night', 'midnight', 'lunchtime', '5:30', 'half past six', 'breakfast time', 'quarter to nine', '3 pm', '10 o\'clock'];
  var TO = ['Monday', 'Friday morning', 'Sunday evening', '5 May', 'my birthday', 'Saturday', 'weekdays', 'Tuesday afternoon', '21 June', 'Thursday', 'New Year\'s Day', 'Wednesday night'];
  var TI = ['the morning', 'the afternoon', 'the evening', 'May', 'summer', 'winter', '2020', '1999', 'spring', 'July', 'December', 'autumn', '2015', 'January', 'September'];
  var FR3 = ['I have a class ___ {t}.', 'We meet ___ {t}.', 'She works ___ {t}.', 'He goes out ___ {t}.', 'They study ___ {t}.', 'My brother visits us ___ {t}.'];
  [[TA, 'at', 'Use "at" with clock times and points of time (at 7 o\'clock, at night, at the weekend).'], [TO, 'on', 'Use "on" with days and dates (on Monday, on 5 May, on my birthday).'], [TI, 'in', 'Use "in" with months, seasons, years and parts of the day (in May, in summer, in 2020, in the morning).']].forEach(function (g) {
    g[0].forEach(function (t, i) { [0, 1].forEach(function (k) { var f = FR3[(i + k * 3) % FR3.length].replace('{t}', t); add(3, mcq(PT, f, g[1], ['at', 'on', 'in'].filter(function (z) { return z !== g[1]; }), g[2])); }); });
  });
  /* telling the time */
  var HRS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function tw(h, m) {
    var H = h % 12, nx = (h + 1) % 12;
    if (m === 0) return HRS[H] + ' o\'clock';
    if (m === 15) return 'a quarter past ' + HRS[H]; if (m === 30) return 'half past ' + HRS[H]; if (m === 45) return 'a quarter to ' + HRS[nx];
    var MN = { 5: 'five', 10: 'ten', 20: 'twenty', 25: 'twenty-five', 35: 'twenty-five', 40: 'twenty', 50: 'ten', 55: 'five' };
    return m < 30 ? MN[m] + ' past ' + HRS[H] : MN[m] + ' to ' + HRS[nx];
  }
  function dg(h, m) { return (h === 0 ? 12 : h) + ':' + (m < 10 ? '0' + m : m); }
  var times = []; for (var h = 1; h <= 12; h++) for (var mi = 0; mi < 60; mi += 5) times.push([h, mi]);
  L.shuf(times).slice(0, 140).forEach(function (t, i) {
    var h = t[0], m = t[1], w = tw(h, m), d = dg(h, m);
    var others = L.take(times.filter(function (z) { return z[0] !== h || z[1] !== m; }), 12);
    var wrong = [], seen = {};
    [[h, (60 - m) % 60], [(h % 12) + 1, m], [h, (m + 30) % 60], [(h + 10) % 12 + 1, m]].concat(others).forEach(function (z) { var ww = tw(z[0], z[1]); if (ww !== w && !seen[ww] && wrong.length < 3) { seen[ww] = 1; wrong.push(ww); } });
    if (i % 2 === 0) add(3, mcq(TM, 'It is ' + d + '. How do we say it?', w, wrong, d + ' = ' + w + '.'));
    else { var wd = wrong.map(function (ww) { var z = times.filter(function (q) { return tw(q[0], q[1]) === ww; })[0]; return dg(z[0], z[1]); }); add(3, mcq(TM, 'Which time is "' + w + '"?', d, wd, w + ' = ' + d + '.')); }
    if (i % 4 === 0) add(3, gap(TM, 'Write the time in words: ' + d, [w, w.replace('a quarter', 'quarter')].filter(function (z, i, a) { return a.indexOf(z) === i; }), d + ' = ' + w + '.'));
  });
  /* routines (ord) */
  var RT3 = [['get up', 'at seven o\'clock'], ['have breakfast', 'at half past seven'], ['go to school', 'at a quarter to nine'], ['have lunch', 'at one o\'clock'], ['do homework', 'in the evening'], ['go to bed', 'at eleven o\'clock'], ['watch TV', 'at night'], ['wake up', 'at six thirty'], ['start work', 'at nine o\'clock'], ['finish work', 'at five o\'clock'], ['take a shower', 'in the morning'], ['cook dinner', 'at seven o\'clock']];
  L.take(NONAMB.filter(function (s) { return s.t !== 'It'; }), 14).forEach(function (s, i) { var r = RT3[i % RT3.length]; add(3, ord(RT, s.t + ' ' + (s.s3 ? L.s3(r[0]) : r[0]) + ' ' + r[1] + ' .', 'Order: subject + verb + time. ' + (s.s3 ? 'He / she: verb + s.' : ''))); });

  /* ================= UNIT 4: present simple questions, wh-, have to ================= */
  var Q4 = 'Questions with do / does', SQ = 'Short answers (do / does)', WH = 'Question words', E4 = 'Error correction (questions)', HT = 'have to / don\'t have to', JB = 'Jobs';
  var q4 = both();
  q4.slice(0, 120).forEach(function (x) { var s = x[0], v = x[1], aux = s.s3 ? 'Does' : 'Do'; add(4, mcq(Q4, '___ ' + lowS(s.t) + ' ' + v[0] + ' ' + v[1] + '?', aux, ['Do', 'Does', 'Is', 'Are'].filter(function (z) { return z !== aux; }), s.s3 ? 'With he / she / it use "Does" + base verb.' : 'With I / you / we / they use "Do" + base verb.')); });
  q4.slice(120, 220).forEach(function (x) { var s = x[0], v = x[1], aux = s.s3 ? 'Does' : 'Do'; add(4, ord(Q4, aux + ' ' + lowS(s.t) + ' ' + v[0] + ' ' + v[1] + ' ?', 'Question: ' + aux + ' + subject + base verb. After "Does" the verb has no -s.')); });
  q4.slice(220, 300).forEach(function (x, i) { var s = x[0], v = x[1]; if (s.t === 'I') return; var aux = s.s3 ? 'Does' : 'Do', pr = s.pron || s.t.toLowerCase(), you = s.t === 'You'; var sa = you ? 'I' : pr; var yes = you ? 'I do.' : pr + ' ' + (s.s3 ? 'does.' : 'do.'), no = you ? 'I don\'t.' : pr + ' ' + (s.s3 ? 'doesn\'t.' : 'don\'t.'); if (s.amb) return; var yesNo = i % 2 === 0; var a = yesNo ? yes : no; var pool = [yes, no, (you ? 'I' : pr) + ' ' + (s.s3 ? 'do.' : 'does.'), (you ? 'I' : pr) + ' ' + (s.be === 'is' ? 'is.' : 'are.'), (you ? 'I' : pr) + ' ' + (s.s3 ? 'don\'t.' : 'doesn\'t.')].filter(function (z, k, arr) { return arr.indexOf(z) === k && z !== a; }); add(4, mcq(SQ, aux + ' ' + lowS(s.t) + ' ' + v[0] + ' ' + v[1] + '? ' + (yesNo ? 'Yes' : 'No') + ', ___', a, pool.slice(0, 3), 'Short answer: use do / does (not the main verb).')); });
  var WHQ = [['Where', 'live', 'in Istanbul', 'a place'], ['Where', 'work', 'in a bank', 'a place'], ['Where', 'study', 'at the library', 'a place'], ['What time', 'get up', 'at seven', 'the time on the clock'], ['What time', 'start work', 'at nine', 'the time on the clock'], ['What time', 'have lunch', 'at one o\'clock', 'the time on the clock'], ['When', 'go to the gym', 'on Saturdays', 'a day or a time of the week'], ['When', 'visit your grandparents', 'at the weekend', 'a day or a time of the week'], ['Why', 'study English', 'because it is useful', 'a reason'], ['Why', 'like your job', 'because it is interesting', 'a reason'], ['Who', 'live with', 'my parents', 'a person'], ['Who', 'play football with', 'my friends', 'a person'], ['What', 'eat for breakfast', 'bread and cheese', 'a thing'], ['What', 'do on Sundays', 'I stay at home', 'a thing'], ['How', 'go to school', 'by bus', 'the way (how we travel)'], ['How', 'get to work', 'on foot', 'the way (how we travel)'], ['How often', 'go swimming', 'twice a week', 'how often something happens'], ['How often', 'visit your uncle', 'every month', 'how often something happens'], ['How much', 'pay for the bus', 'two lira', 'the price (money)'], ['How many', 'brothers have you got', 'two', 'a number of things'], ['Which', 'bag like', 'the blue one', 'a choice between things'], ['What', 'play at the weekend', 'tennis', 'a thing']];
  var TG = ['When', 'What time', 'How often', 'How']; var WHALL = ['What', 'Where', 'When', 'Why', 'Who', 'How', 'What time', 'How often', 'How much', 'How many'];
  WHQ.forEach(function (w, i) {
    var aux = 'do'; var sbj = 'you';
    var stem = /have you got|like$|pay for/.test(w[1]) ? null : '___ ' + aux + ' ' + sbj + ' ' + w[1] + '? ' + L.cap(w[2]) + '.';
    if (/have you got/.test(w[1])) stem = '___ brothers have you got? Two.';
    if (stem) add(4, mcq(WH, stem, w[0], L.take(WHALL.filter(function (z) { return !(TG.indexOf(z) >= 0 && TG.indexOf(w[0]) >= 0) && z !== w[0]; }), 3), '"' + w[0] + '" asks about ' + w[3] + '.'));
    add(4, mcq(WH, 'Which question word do we use to ask about ' + w[3] + '?', w[0], L.take(WHALL.filter(function (z) { return !(TG.indexOf(z) >= 0 && TG.indexOf(w[0]) >= 0) && z !== w[0]; }), 3), '"' + w[0] + '" asks about ' + w[3] + '.'));
  });
  var WHT = [['Where do you live?', 'In Istanbul.'], ['What time do you get up?', 'At seven o\'clock.'], ['Who is your teacher?', 'Ms Lisa.'], ['How old are you?', 'Nineteen.'], ['Why do you study English?', 'Because I need it.'], ['When do you have lunch?', 'At one o\'clock.'], ['How do you go to school?', 'By bus.'], ['What do you do?', 'I am a student.'], ['How many sisters have you got?', 'Two.'], ['How much is this bag?', 'Fifty lira.'], ['Where are you from?', 'I am from Egypt.'], ['What is your name?', 'My name is Ali.']];
  WHT.forEach(function (q) { add(4, mcq(WH, '"' + q[0] + '" Choose the answer.', q[1], L.not(WHT.map(function (z) { return z[1]; }), q[1], 3), 'The answer must fit the question word.')); });
  for (var mm = 0; mm < 6; mm++) add(4, match(WH, L.take(WHT, 5).map(function (z) { return [z[0], z[1]]; }), 'Match each question with its answer.'));
  q4.slice(300, 380).forEach(function (x, i) {
    var s = x[0], v = x[1], aux = s.s3 ? 'Does' : 'Do'; var right = aux + ' ' + lowS(s.t) + ' ' + v[0] + ' ' + v[1] + '?'; var bad = i % 3 === 0 ? (s.s3 ? 'Do' : 'Does') + ' ' + lowS(s.t) + ' ' + v[0] + ' ' + v[1] + '?' : (i % 3 === 1 ? aux + ' ' + lowS(s.t) + ' ' + L.s3(v[0]) + ' ' + v[1] + '?' : L.cap(lowS(s.t)) + ' ' + v[0] + ' ' + v[1] + '?');
    if (s.amb) return; if (i % 3 === 2 && (s.t === 'I' || s.t === 'You')) return;
    add(4, fix(E4, bad, right, 'Question: ' + aux + ' + subject + base verb (no -s).')); if (i % 2 === 0) add(4, yn(Q4, (i % 4 === 0) ? bad : right, (i % 4 !== 0), 'Question: ' + aux + ' + subject + base verb (no -s).'));
  });
  /* have to */
  var HV = ['get up early', 'wear a uniform', 'work on Saturdays', 'study every day', 'pay for the bus', 'take an exam', 'do homework', 'wait for the bus', 'wear a tie', 'clean the room', 'cook dinner', 'finish work at six', 'speak English in class', 'buy a ticket', 'show the ID card'];
  var hv = []; SUBJ.forEach(function (s) { HV.forEach(function (v) { hv.push([s, v]); }); }); hv = L.shuf(hv);
  hv.slice(0, 90).forEach(function (x) { var s = x[0], v = x[1]; add(4, mcq(HT, s.t + ' ___ ' + v + '.', s.s3 ? 'has to' : 'have to', [s.s3 ? 'have to' : 'has to', s.s3 ? 'have' : 'has', s.s3 ? 'has to to' : 'having to'].filter(function (z, i, a) { return a.indexOf(z) === i; }), s.s3 ? 'He / she / it: has to + base verb.' : 'I / you / we / they: have to + base verb.')); });
  hv.slice(90, 150).forEach(function (x) { var s = x[0], v = x[1]; add(4, gap(HT, s.t + ' ___ ' + v + '. (don\'t / doesn\'t have to)', s.s3 ? ['doesn\'t have to', 'does not have to'] : ['don\'t have to', 'do not have to'], 'No obligation: ' + (s.s3 ? 'doesn\'t' : 'don\'t') + ' have to + base verb. (not "hasn\'t to")')); });
  hv.slice(150, 210).forEach(function (x) { var s = x[0], v = x[1], aux = s.s3 ? 'Does' : 'Do'; add(4, ord(HT, aux + ' ' + lowS(s.t) + ' have to ' + v + ' ?', 'Question: Do / Does + subject + have to + base verb.')); });
  hv.slice(210, 250).forEach(function (x, i) { var s = x[0], v = x[1]; var right = s.t + ' ' + (s.s3 ? 'has to' : 'have to') + ' ' + v + '.'; var wrong = s.t + ' ' + (s.s3 ? 'have to' : 'has to') + ' ' + v + '.'; add(4, fix(HT, wrong, right, 'He / she / it: has to. I / you / we / they: have to.')); });
  /* jobs */
  var JOBS = [['teacher', 'teaches students in a school'], ['doctor', 'checks sick people and gives them medicine'], ['nurse', 'looks after patients in a hospital'], ['pilot', 'flies planes'], ['dentist', 'looks after your teeth'], ['mechanic', 'repairs cars'], ['hairdresser', 'cuts people\'s hair'], ['engineer', 'plans and fixes machines, roads or bridges'], ['journalist', 'writes for a newspaper'], ['designer', 'creates the look of clothes, furniture or posters'], ['police officer', 'helps keep people safe'], ['shop assistant', 'helps customers in a shop'], ['driver', 'drives a bus, taxi or lorry'], ['farmer', 'grows food and looks after animals'], ['cook', 'prepares meals in a restaurant kitchen'], ['waiter', 'brings food to people in a restaurant'], ['singer', 'sings songs'], ['artist', 'paints or draws pictures'], ['actor', 'plays a person in films or plays'], ['builder', 'puts bricks together to make houses'], ['lawyer', 'helps people with the law'], ['accountant', 'works with money and numbers'], ['baker', 'makes bread in a bakery'], ['vet', 'looks after sick animals'], ['architect', 'draws plans for new buildings'], ['secretary', 'writes letters and answers the phone in an office'], ['businessperson', 'works in business and travels a lot'], ['cleaner', 'cleans houses and offices'], ['photographer', 'takes photos'], ['scientist', 'works in a laboratory']];
  JOBS.forEach(function (j) {
    var all = JOBS.map(function (z) { return z[0]; });
    add(4, mcq(JB, 'Which job is this? A person who ' + j[1] + '.', j[0], L.not(all, j[0], 3), L.cap(L.art(j[0])) + ' ' + j[1] + '.'.replace(/^/, '')));
    add(4, mcq(JB, 'What is the job of a person who ' + j[1] + '?', j[0], L.not(all, j[0], 3), L.cap(L.art(j[0])) + ' ' + j[1] + '.'));
    add(4, gap(JB, 'This person ' + j[1] + '. He or she is ' + (L.an(j[0]) === 'an' ? 'an' : 'a') + ' ___.', j[0], L.cap(L.art(j[0])) + ' ' + j[1] + '.'));
  });
  for (var jj = 0; jj < 6; jj++) add(4, match(JB, L.take(JOBS, 5).map(function (z) { return [z[0], z[1]]; }), 'Match each job with what the person does.'));

  /* ================= UNIT 5: there is/are, can, imperatives ================= */
  var TB = 'there is / there are', PR = 'Prepositions of place', CA = 'can / can\'t', IM = 'Imperatives', RM = 'Rooms and furniture', E5 = 'Error correction (there / can)';
  var HOME = ['table', 'chair', 'sofa', 'lamp', 'bed', 'desk', 'mirror', 'carpet', 'shelf', 'window', 'door', 'clock', 'picture', 'plant', 'cooker', 'fridge', 'bath', 'shower', 'armchair', 'cupboard', 'television', 'computer', 'wardrobe', 'bookshelf', 'washing machine', 'dishwasher'];
  var PL5 = ['in the living room', 'in the kitchen', 'in the bedroom', 'in the bathroom', 'in my flat', 'in the house', 'in the classroom', 'in the garden', 'in the room', 'in the office'];
  var OKP = {
    table: [1, 0, 4, 5, 9], chair: [0, 1, 2, 4, 5, 6, 9], sofa: [0, 4, 5], lamp: [0, 2, 4, 5, 9], bed: [2, 4, 5], desk: [2, 4, 6, 9, 5], mirror: [2, 3, 4, 5], carpet: [0, 2, 4, 5, 9], shelf: [0, 1, 2, 4, 5, 9], window: [0, 1, 2, 3, 4, 5, 6, 9], door: [0, 1, 2, 3, 4, 5, 6, 9], clock: [0, 1, 4, 5, 6, 9], picture: [0, 2, 4, 5, 6, 9], plant: [0, 4, 5, 6, 7, 9], cooker: [1, 4, 5], fridge: [1, 4, 5], bath: [3, 4, 5], shower: [3, 4, 5], armchair: [0, 4, 5], cupboard: [1, 2, 4, 5], television: [0, 2, 4, 5], computer: [2, 4, 6, 9, 5], wardrobe: [2, 4, 5], bookshelf: [0, 2, 4, 5, 6, 9], 'washing machine': [1, 3, 4, 5], dishwasher: [1, 4, 5]
  };
  HOME.forEach(function (n, i) {
    var ok = OKP[n] || [0, 4, 5], PLX = ok.map(function (k) { return PL5[k]; });
    var PLL = { length: PLX.length }; var pick = function (d) { return PLX[(i + d) % PLX.length]; };
    var pl = L.plural(n), pp = pick(0);
    add(5, mcq(TB, 'There ___ ' + L.art(n) + ' ' + pp + '.', 'is', ['are', 'be', 'has'], 'One thing: There is a / an + noun.'));
    add(5, mcq(TB, 'There ___ two ' + pl + ' ' + pick(3) + '.', 'are', ['is', 'be', 'has'], 'More than one thing: There are + plural noun.'));
    add(5, mcq(TB, '___ there ' + L.art(n) + ' ' + pick(5) + '?', 'Is', ['Are', 'Do', 'Does'], 'Question with one thing: Is there a / an...?'));
    add(5, mcq(TB, '___ there any ' + pl + ' ' + pick(7) + '?', 'Are', ['Is', 'Do', 'Does'], 'Question with many things: Are there any + plural noun...?'));
    add(5, gap(TB, 'There ___ ' + L.art(n) + ' ' + pick(2) + '. (negative)', ['isn\'t', 'is not'], 'Negative: There isn\'t a / an...'));
    add(5, gap(TB, 'There ___ any ' + pl + ' ' + pick(4) + '. (negative)', ['aren\'t', 'are not'], 'Negative with plural: There aren\'t any...'));
    add(5, ord(TB, 'There is ' + L.art(n) + ' ' + pick(1) + ' .', 'There is + a / an + singular noun + place.'));
    add(5, ord(TB, 'Is there ' + L.art(n) + ' ' + pick(6) + ' ?', 'Question: Is there + a / an + noun + place?'));
    if (i % 2 === 0) add(5, fix(E5, 'There are ' + L.art(n) + ' ' + pp + '.', 'There is ' + L.art(n) + ' ' + pp + '.', 'One thing = There is. Many things = There are.'));
    if (i % 2 === 1) add(5, fix(E5, 'There is two ' + pl + ' ' + pp + '.', 'There are two ' + pl + ' ' + pp + '.', 'One thing = There is. Many things = There are.'));
  });
  var NUMW = ['two', 'three', 'four', 'five', 'six', 'ten'];
  HOME.forEach(function (n, i) { add(5, mcq(TB, 'There ___ ' + NUMW[i % 6] + ' ' + L.plural(n) + ' in the house.', 'are', ['is', 'am'], 'Two or more things: There are.')); });
  /* prepositions of place */
  var PRE = [['in', 'The cat is ___ the box. (inside)'], ['on', 'The book is ___ the table. (on top)'], ['under', 'The shoes are ___ the bed. (below)'], ['next to', 'The bank is ___ the post office. (beside)'], ['behind', 'The garden is ___ the house. (at the back)'], ['in front of', 'The car is ___ the house. (at the front)'], ['between', 'The cafe is ___ the bank and the school. (in the middle of two)'], ['opposite', 'The park is ___ the library. (on the other side of the street)']];
  var PO = ['the cat', 'the dog', 'the bag', 'the phone', 'the key', 'the book', 'the pen', 'my keys', 'the ball', 'the picture'];
  PRE.forEach(function (p) { PO.forEach(function (o, i) { if (i % 2 === 0) { var q = p[1].replace(/The [a-z]+ (is|are)/, L.cap(o) + ' ' + (/keys/.test(o) ? 'are' : 'is')); add(5, mcq(PR, q, p[0], L.not(PRE.map(function (z) { return z[0]; }), p[0], 3), p[0] + ' = ' + p[1].match(/\(([^)]+)\)/)[1] + '.')); } }); });
  /* can / can't */
  var AB = ['swim', 'drive a car', 'speak English', 'play the guitar', 'cook', 'ride a bike', 'run fast', 'sing', 'dance', 'write emails', 'use a computer', 'play chess', 'paint', 'fly a plane', 'speak three languages', 'play football', 'read in English', 'type fast', 'swim under water', 'jump high'];
  var cs = []; SUBJ.forEach(function (s) { AB.forEach(function (a) { cs.push([s, a]); }); }); cs = L.shuf(cs);
  cs.slice(0, 80).forEach(function (x) { var s = x[0], a = x[1]; add(5, mcq(CA, s.t + ' ___ ' + a + '.', 'can', [s.s3 ? 'cans' : 'can to', 'is can', 'does can'].filter(function (z) { return z !== 'can'; }), 'can does not change: I can, he can, they can. After can use the base verb.')); });
  cs.slice(80, 150).forEach(function (x) { var s = x[0], a = x[1]; add(5, gap(CA, s.t + ' ___ ' + a + '. (negative)', ['can\'t', 'cannot'], 'Negative: can\'t / cannot + base verb.')); });
  cs.slice(150, 230).forEach(function (x) { var s = x[0], a = x[1]; add(5, ord(CA, 'Can ' + lowS(s.t) + ' ' + a + ' ?', 'Question: Can + subject + base verb.')); });
  cs.slice(230, 290).forEach(function (x, i) { var s = x[0], a = x[1]; var right = s.t + ' can ' + a + '.'; var bad = [s.t + ' cans ' + a + '.', s.t + ' can to ' + a.split(' ')[0] + ' ' + a.split(' ').slice(1).join(' ') + '.', s.t + ' ' + L.s3('can') + ' ' + a + '.', s.t + ' can ' + L.ing(a.split(' ')[0]) + ' ' + a.split(' ').slice(1).join(' ') + '.'][i % 3]; add(5, fix(E5, bad.replace(/\s+\./, '.'), right, 'After can use the base verb: can + verb (no -s, no to, no -ing).')); });
  cs.slice(290, 340).forEach(function (x, i) { var s = x[0], a = x[1], ok = i % 2 === 0; add(5, yn(CA, ok ? s.t + ' can ' + a + '.' : s.t + ' ' + (i % 4 === 1 ? 'cans' : 'can to') + ' ' + a + '.', ok, 'After can use the base verb: can + verb.')); });
  cs.slice(340, 380).forEach(function (x) { var s = x[0], a = x[1]; if (s.t === 'I') return; var pr = s.t === 'You' ? 'I' : (s.pron || s.t.toLowerCase()); if (s.amb) return; add(5, mcq(CA, 'Can ' + lowS(s.t) + ' ' + a + '? Yes, ___', (s.t === 'You' ? 'I' : pr) + ' can.', [(s.t === 'You' ? 'I' : pr) + ' do.', (s.t === 'You' ? 'I' : pr) + ' can\'t.', (s.t === 'You' ? 'I' : pr) + ' cans.'], 'Short answer: Yes, ' + pr + ' can. / No, ' + pr + ' can\'t.')); });
  /* imperatives */
  var IMP = ['open the door', 'close the window', 'sit down', 'stand up', 'turn off your phone', 'speak English', 'listen to the teacher', 'write your name', 'read the text', 'look at the board', 'come here', 'be quiet', 'wait here', 'help your friend', 'use a pen', 'answer the question', 'spell this word', 'tell me the answer', 'give me the book', 'take a seat'];
  IMP.forEach(function (im, i) {
    var parts = im.split(' '), v = parts[0], rest = parts.slice(1).join(' ');
    add(5, mcq(IM, 'Please ___ ' + rest + '.', v, [L.ing(v), 'to ' + v, L.s3(v)].filter(function (z, k, a) { return z !== v && a.indexOf(z) === k; }), 'An imperative is the base verb: ' + im + '.'));
    add(5, mcq(IM, '___ ' + rest + ' in class. (negative)', 'Don\'t ' + v, ['Not ' + v, 'Doesn\'t ' + v, 'Don\'t to ' + v], 'Negative imperative: Don\'t + base verb.'));
    add(5, fix(IM, 'Please ' + L.ing(v) + ' ' + rest + '.', 'Please ' + im + '.', 'Do not use -ing or to. Use the base verb: ' + im + '.'));
    add(5, fix(IM, 'To ' + im + '.', L.cap(im) + '.', 'An instruction starts with the base verb.'));
    add(5, ord(IM, L.cap(im) + ' .', 'Imperative: base verb first. Start with a capital letter.'));
    add(5, ord(IM, 'Please ' + im + ' .', 'Please + base verb.'));
    add(5, ord(IM, 'Don\'t ' + im + ' .', 'Negative: Don\'t + base verb.'));
    add(5, gap(IM, 'Write the negative: ' + L.cap(im) + '. -> ___ ' + rest + '.', 'Don\'t ' + v, 'Negative imperative: Don\'t + base verb.'));
  });
  /* rooms and furniture, places */
  var RMQ = [['sleep', 'bedroom'], ['cook a meal at home', 'kitchen'], ['take a shower', 'bathroom'], ['borrow books', 'library'], ['see old paintings and objects', 'museum'], ['buy medicine', 'pharmacy'], ['catch a train', 'station'], ['swim', 'swimming pool'], ['see a film', 'cinema'], ['send a letter', 'post office'], ['get money from your account', 'bank'], ['see a doctor', 'hospital'], ['park your car at home', 'garage'], ['buy fresh bread', 'bakery'], ['look at a plane timetable and fly', 'airport']];
  var RMALL = RMQ.map(function (z) { return z[1]; }).filter(function (z, i, a) { return a.indexOf(z) === i; });
  RMQ.forEach(function (r) { add(5, mcq(RM, 'You ' + r[0] + ' in / at the ___.', r[1], L.not(RMALL, r[1], 3), 'You ' + r[0] + ' in the ' + r[1] + '.')); add(5, gap(RM, 'Where do you ' + r[0] + '? In the ___.', r[1], 'You ' + r[0] + ' in the ' + r[1] + '.')); });
  var FUR = [['bed', 'sleep on'], ['sofa', 'sit on in the living room'], ['cooker', 'cook on'], ['fridge', 'keep food cold in'], ['wardrobe', 'keep clothes in'], ['mirror', 'look at yourself in'], ['lamp', 'give light on a desk'], ['carpet', 'cover the floor'], ['curtains', 'cover a window'], ['bath', 'wash in'], ['armchair', 'sit comfortably in'], ['cupboard', 'keep plates and cups in']];
  FUR.forEach(function (f) { add(5, mcq(RM, 'It is something you ' + f[1] + '. What is it?', f[0], L.not(FUR.map(function (z) { return z[0]; }), f[0], 3), 'You ' + f[1] + ' a ' + f[0] + '.')); });
  for (var rr = 0; rr < 6; rr++) add(5, match(RM, L.take(RMQ, 5).map(function (z) { return [z[0], z[1]]; }), 'Match the activity with the place.'));

  /* ================= UNIT 6: like + -ing, was / were, past simple regular ================= */
  var LK = 'like / love / hate + -ing', IG = 'Spelling: -ing', WW = 'was / were', PR6 = 'Past simple (regular)', PE = 'Past spelling: -ed', TP = 'Past time words', E6 = 'Error correction (past)';
  var ingV = ['play', 'swim', 'run', 'read', 'write', 'make', 'take', 'sit', 'get', 'dance', 'cook', 'drive', 'ride', 'study', 'stop', 'shop', 'travel_', 'plan', 'give', 'have', 'come', 'live', 'use', 'close', 'lie', 'cry', 'fly', 'sing', 'walk', 'watch', 'listen', 'begin', 'win', 'chat', 'jog', 'wake', 'save', 'hope', 'type', 'skip', 'put', 'cut', 'hit', 'try', 'hurry', 'paint', 'visit', 'wash', 'clean', 'meet', 'see'].filter(function (z) { return z.slice(-1) !== '_'; });
  ingV.forEach(function (v) {
    var r = L.ing(v), c = [v + 'ing', v.replace(/e$/, '') + 'ing', (/[^aeiouy]$/.test(v) ? v + v.slice(-1) + 'ing' : v + 'ing'), v.replace(/y$/, 'ing'), v.replace(/ie$/, 'ying'), v.replace(/e$/, 'eing')].filter(function (z, i, a) { return z !== r && a.indexOf(z) === i; });
    add(6, mcq(IG, 'Add -ing: ' + v + ' -> ___', r, L.take(c, 3), '"' + v + '" + -ing = "' + r + '".'));
    add(6, gap(IG, 'Write the -ing form of "' + v + '".', r, '"' + v + '" + -ing = "' + r + '".'));
  });
  var FEEL = [['like', 'likes', 'doesn\'t like'], ['love', 'loves', 'doesn\'t love'], ['hate', 'hates', 'doesn\'t hate']];
  var lk = []; SUBJ.forEach(function (s) { L.take(VP.filter(function (v) { return !/^(like|love|hate|enjoy|prefer|need|want)$/.test(v[0]); }), 12).forEach(function (v) { lk.push([s, v]); }); }); lk = L.shuf(lk);
  lk.slice(0, 120).forEach(function (x, i) { var s = x[0], v = x[1], f = FEEL[i % 3], verb = s.s3 ? f[1] : f[0]; var tail = v[1].replace(/^(his|her) /, 'my ').replace(/ every morning| at seven| early| at nine| at five| at parties| in the park| in the shower/, ''); add(6, mcq(LK, s.t + ' ' + verb + ' ___ ' + v[1] + '.', L.ing(v[0]), [v[0], 'to ' + v[0], L.s3(v[0])].filter(function (z, k, a) { return a.indexOf(z) === k && z !== L.ing(v[0]); }), 'After like / love / hate use verb + -ing: ' + L.ing(v[0]) + '.')); });
  lk.slice(120, 190).forEach(function (x, i) { var s = x[0], v = x[1], f = FEEL[i % 3], verb = s.s3 ? f[1] : f[0]; add(6, gap(LK, s.t + ' ' + verb + ' ___ ' + v[1] + '. (' + v[0] + ')', L.ing(v[0]), 'like / love / hate + verb + -ing.')); });
  lk.slice(190, 240).forEach(function (x, i) { var s = x[0], v = x[1], f = FEEL[i % 3], verb = s.s3 ? f[1] : f[0]; add(6, ord(LK, s.t + ' ' + verb + ' ' + L.ing(v[0]) + ' ' + v[1] + ' .', 'Order: subject + like / love / hate + verb-ing + the rest.')); });
  lk.slice(240, 290).forEach(function (x, i) { var s = x[0], v = x[1], f = FEEL[i % 3], verb = s.s3 ? f[1] : f[0]; var right = s.t + ' ' + verb + ' ' + L.ing(v[0]) + ' ' + v[1] + '.', bad = s.t + ' ' + verb + ' ' + v[0] + ' ' + v[1] + '.'; add(6, fix(LK, bad, right, 'After like / love / hate use verb + -ing.')); });
  /* was / were */
  var TIME6 = ['yesterday', 'last night', 'last week', 'two days ago', 'last year', 'yesterday morning', 'on Monday', 'in 2019', 'last summer', 'an hour ago'];
  var PL6 = ['at home', 'at school', 'in Istanbul', 'in the park', 'at work', 'in the library', 'happy', 'tired', 'busy', 'late', 'in class', 'at the cinema', 'ill', 'hungry', 'on holiday'];
  var ww = []; SUBJ.forEach(function (s) { PL6.forEach(function (p) { ww.push([s, p]); }); }); ww = L.shuf(ww);
  var past = function (s) { return (s.t === 'I' || (s.be === 'is')) ? 'was' : 'were'; };
  ww.slice(0, 130).forEach(function (x, i) { var s = x[0], p = x[1], w = past(s); add(6, mcq(WW, s.t + ' ___ ' + p + ' ' + TIME6[i % TIME6.length] + '.', w, [w === 'was' ? 'were' : 'was', 'is', 'are'].filter(function (z, k, a) { return a.indexOf(z) === k; }), w === 'was' ? 'Past of am / is = was (I, he, she, it, one person).' : 'Past of are = were (you, we, they, more than one person).')); });
  ww.slice(130, 200).forEach(function (x, i) { var s = x[0], p = x[1], w = past(s); add(6, gap(WW, s.t + ' ___ ' + p + ' ' + TIME6[(i + 2) % TIME6.length] + '. (negative)', w === 'was' ? ['wasn\'t', 'was not'] : ['weren\'t', 'were not'], 'Negative past: wasn\'t (was not) / weren\'t (were not).')); });
  ww.slice(200, 270).forEach(function (x, i) { var s = x[0], p = x[1], w = past(s); add(6, ord(WW, L.cap(w) + ' ' + lowS(s.t) + ' ' + p + ' ' + TIME6[(i + 1) % TIME6.length] + ' ?', 'Question: Was / Were + subject...?')); });
  ww.slice(270, 340).forEach(function (x, i) { var s = x[0], p = x[1], w = past(s), bad = w === 'was' ? 'were' : 'was'; var t = TIME6[i % TIME6.length]; add(6, fix(E6, s.t + ' ' + bad + ' ' + p + ' ' + t + '.', s.t + ' ' + w + ' ' + p + ' ' + t + '.', 'Past of be: I / he / she / it = was. you / we / they = were.')); if (i % 2 === 0) add(6, yn(WW, s.t + ' ' + (i % 4 === 0 ? bad : w) + ' ' + p + ' ' + t + '.', i % 4 !== 0, 'Past of be: I / he / she / it = was. you / we / they = were.')); });
  /* past simple regular */
  var REG = ['play', 'walk', 'watch', 'study', 'stop', 'plan', 'like', 'live', 'work', 'visit', 'clean', 'cook', 'help', 'listen', 'wash', 'call', 'try', 'carry', 'need', 'want', 'start', 'finish', 'open', 'close', 'answer', 'ask', 'learn', 'use', 'move', 'love', 'hate', 'enjoy', 'dance', 'cry', 'copy', 'worry', 'shop', 'chat', 'jump', 'laugh', 'talk', 'wait', 'push', 'turn', 'paint', 'cook', 'arrive', 'decide', 'invite', 'phone', 'stay', 'miss', 'pass', 'show', 'look', 'tidy'];
  var OBJ6 = { play: 'football', walk: 'to school', watch: 'a film', study: 'English', stop: 'at the shop', plan: 'a trip', like: 'the food', live: 'in Cairo', work: 'in a bank', visit: 'a relative', clean: 'the room', cook: 'dinner', help: 'a neighbour', listen: 'to music', wash: 'the car', call: 'a friend', try: 'the cake', carry: 'a bag', need: 'help', want: 'a coffee', start: 'work', finish: 'the homework', open: 'the door', close: 'the window', answer: 'the phone', ask: 'a question', learn: 'new words', use: 'a phone', move: 'to Istanbul', love: 'the film', hate: 'the weather', enjoy: 'the party', dance: 'at the party', cry: 'at the end', copy: 'the words', worry: 'about the exam', shop: 'at the market', chat: 'with friends', jump: 'over the wall', laugh: 'at the joke', talk: 'to the teacher', wait: 'for the bus', push: 'the door', turn: 'left', paint: 'a picture', arrive: 'at six', decide: 'to stay', invite: 'a classmate', phone: 'a friend', stay: 'at home', miss: 'the bus', pass: 'the exam', show: 'his photos', look: 'at the board', tidy: 'the room' };
  var rs = []; SUBJ.forEach(function (s) { REG.filter(function (z, i, a) { return a.indexOf(z) === i; }).forEach(function (v) { rs.push([s, v]); }); }); rs = L.shuf(rs);
  rs.slice(0, 130).forEach(function (x, i) { var s = x[0], v = x[1], p = L.past(v), t = TIME6[i % 6]; var wr = [v, L.s3(v), v + 'ed', L.ing(v), v.replace(/e$/, '') + 'ed', v.replace(/y$/, 'ed'), (/[^aeiouy]$/.test(v) ? v + v.slice(-1) + 'ed' : v + 'ed')].filter(function (z, k, a) { return z !== p && a.indexOf(z) === k; }); add(6, mcq(PR6, s.t + ' ___ ' + OBJ6[v] + ' ' + t + '. (' + v + ')', p, L.take(wr, 3), 'Past simple (regular): verb + -ed. "' + v + '" -> "' + p + '". Same form for every subject.')); });
  rs.slice(130, 200).forEach(function (x, i) { var s = x[0], v = x[1], p = L.past(v); add(6, gap(PR6, s.t + ' ___ ' + OBJ6[v] + ' ' + TIME6[(i + 1) % 6] + '. (' + v + ')', p, '"' + v + '" -> "' + p + '".')); });
  REG.filter(function (z, i, a) { return a.indexOf(z) === i; }).forEach(function (v) {
    var p = L.past(v), rule = /e$/.test(v) ? 'verb ends in -e: add -d' : (/[^aeiou]y$/.test(v) ? 'consonant + y: change y to -ied' : (/^(stop|plan|shop|chat)$/.test(v) ? 'short verb with one vowel + one consonant: double the last letter, add -ed' : 'add -ed'));
    var wr = [v + 'ed', v.replace(/e$/, '') + 'ed', v.replace(/y$/, 'ed'), (/[^aeiouy]$/.test(v) ? v + v.slice(-1) + 'ed' : v + 'ed'), v.replace(/e$/, 'ed')].filter(function (z, k, a) { return z !== p && a.indexOf(z) === k; });
    add(6, mcq(PE, 'Past simple of "' + v + '"?', p, L.take(wr, 3), rule + ' -> ' + p + '.'));
    add(6, gap(PE, 'Write the past simple of "' + v + '".', p, rule + ' -> ' + p + '.'));
  });
  rs.slice(200, 260).forEach(function (x, i) { var s = x[0], v = x[1], p = L.past(v); var bad = i % 2 ? L.s3(v) : v; if (bad === p) return; add(6, fix(E6, s.t + ' ' + bad + ' ' + OBJ6[v] + ' yesterday.', s.t + ' ' + p + ' ' + OBJ6[v] + ' yesterday.', 'Yesterday = past simple: verb + -ed (' + p + ').')); });
  var TP6 = [['yesterday', 'Yesterday I played football.'], ['last', 'I visited the uncle last week.'], ['ago', 'She moved here two years ago.']];
  ['week', 'night', 'year', 'month', 'summer', 'weekend', 'Monday', 'Friday', 'winter'].forEach(function (w) { add(6, mcq(TP, 'I visited a relative ___ ' + w + '.', 'last', ['ago', 'yesterday', 'before'], 'We say "last ' + w + '" (not "ago" or "yesterday").')); });
  ['two days', 'three weeks', 'five years', 'an hour', 'ten minutes', 'two months', 'a week', 'a year'].forEach(function (w) { add(6, mcq(TP, 'She started school ' + w + ' ___.', 'ago', ['last', 'yesterday', 'before'], '"' + w + ' ago" = that time before now.')); });
  ['morning', 'afternoon', 'evening'].forEach(function (w) { add(6, mcq(TP, 'I did the homework ___ ' + w + '. (the day before today)', 'yesterday', ['last', 'ago', 'tomorrow'], '"yesterday ' + w + '" = the ' + w + ' of the day before today.')); });
  ['night', 'week', 'year', 'month'].forEach(function (w) { add(6, mcq(TP, 'Which one is the past? ', 'last ' + w, ['next ' + w, 'every ' + w, 'tomorrow'], '"last ' + w + '" is in the past.')); });
})();
