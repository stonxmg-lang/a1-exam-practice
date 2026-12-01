/* Shared lexicons and spelling rules used by the question generators.
   Everything here is deterministic (seeded) so the question set is the same on every load. */
window.GEN = {};
window.LEX = (function () {
  var L = {};
  var seed = 20261201;
  L.rnd = function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  L.shuf = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(L.rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  L.take = function (a, n) { return L.shuf(a).slice(0, n); };
  L.one = function (a) { return a[Math.floor(L.rnd() * a.length)]; };
  L.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  L.low = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
  var VOW = /^[aeiou]/i, ANX = /^(hour|honest|honour|heir)/i, ANU = /^(uni|use|usu|eu|one|once|ewe)/i;
  L.an = function (w) { return ((VOW.test(w) && !ANU.test(w)) || ANX.test(w)) ? 'an' : 'a'; };
  L.art = function (w) { return L.an(w) + ' ' + w; };
  /* plural */
  var IRR = { man: 'men', woman: 'women', child: 'children', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice', fish: 'fish', sheep: 'sheep', wife: 'wives', knife: 'knives', life: 'lives', leaf: 'leaves', shelf: 'shelves', tomato: 'tomatoes', potato: 'potatoes', photo: 'photos', piano: 'pianos', video: 'videos', radio: 'radios', zoo: 'zoos', kilo: 'kilos', roof: 'roofs', cafe: 'cafes', 'ID card': 'ID cards' };
  L.plural = function (n) {
    if (IRR[n]) return IRR[n];
    var parts = n.split(' '), last = parts.pop(), pre = parts.length ? parts.join(' ') + ' ' : '';
    if (IRR[last]) return pre + IRR[last];
    if (/(s|x|z|ch|sh)$/.test(last)) return pre + last + 'es';
    if (/[^aeiou]y$/.test(last)) return pre + last.slice(0, -1) + 'ies';
    return pre + last + 's';
  };
  /* 3rd person singular */
  var T3 = { have: 'has', do: 'does', go: 'goes', be: 'is' };
  function first(f) { return function (v) { var p = v.split(' '); p[0] = f(p[0]); return p.join(' '); }; }
  L.s3 = first(function (v) {
    if (T3[v]) return T3[v];
    if (/(s|x|z|ch|sh|o)$/.test(v)) return v + 'es';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
    return v + 's';
  });
  /* -ing */
  var DBL = { run: 1, swim: 1, sit: 1, get: 1, put: 1, stop: 1, shop: 1, plan: 1, begin: 1, cut: 1, hit: 1, win: 1, chat: 1, jog: 1, drop: 1, hop: 1, clap: 1, stir: 1, rub: 1, hug: 1, skip: 1, pat: 1, nod: 1, pin: 1, sip: 1, jump_: 0, travel_: 0 };
  L.ing = first(function (v) {
    if (v === 'be') return 'being';
    if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
    if (/[^e]e$/.test(v)) return v.slice(0, -1) + 'ing';
    if (DBL[v]) return v + v.slice(-1) + 'ing';
    return v + 'ing';
  });
  /* past simple and past participle */
  var P = { be: 'was', have: 'had', do: 'did', go: 'went', see: 'saw', eat: 'ate', drink: 'drank', take: 'took', give: 'gave', make: 'made', come: 'came', get: 'got', buy: 'bought', bring: 'brought', think: 'thought', teach: 'taught', catch: 'caught', say: 'said', tell: 'told', sell: 'sold', find: 'found', know: 'knew', write: 'wrote', read: 'read', speak: 'spoke', meet: 'met', run: 'ran', sit: 'sat', stand: 'stood', sleep: 'slept', leave: 'left', lose: 'lost', win: 'won', pay: 'paid', send: 'sent', spend: 'spent', swim: 'swam', fly: 'flew', drive: 'drove', ride: 'rode', wear: 'wore', begin: 'began', break: 'broke', forget: 'forgot', sing: 'sang', put: 'put', cut: 'cut', hit: 'hit', feel: 'felt', keep: 'kept', build: 'built', hear: 'heard', understand: 'understood', wake: 'woke', draw: 'drew', grow: 'grew', choose: 'chose', fall: 'fell', hold: 'held', lend: 'lent', let: 'let', mean: 'meant', paint_: 'painted', steal: 'stole', throw: 'threw', rise: 'rose' };
  var PP = { be: 'been', do: 'done', go: 'gone', see: 'seen', eat: 'eaten', drink: 'drunk', take: 'taken', give: 'given', know: 'known', write: 'written', speak: 'spoken', run: 'run', swim: 'swum', fly: 'flown', drive: 'driven', ride: 'ridden', wear: 'worn', begin: 'begun', break: 'broken', forget: 'forgotten', sing: 'sung', come: 'come', draw: 'drawn', grow: 'grown', choose: 'chosen', fall: 'fallen', steal: 'stolen', throw: 'thrown', rise: 'risen', wake: 'woken', get: 'got' };
  L.irregular = Object.keys(P).filter(function (k) { return k.slice(-1) !== '_'; });
  L.past = first(function (v) {
    if (P[v]) return P[v];
    if (/e$/.test(v)) return v + 'd';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
    if (DBL[v]) return v + v.slice(-1) + 'ed';
    return v + 'ed';
  });
  L.pp = first(function (v) { return PP[v] || L.past(v); });
  L.isIrregular = function (v) { return !!P[v]; };
  /* opposite / comparative table: [base, comparative, superlative] */
  L.ADJ = [
    ['big', 'bigger', 'the biggest'], ['small', 'smaller', 'the smallest'], ['tall', 'taller', 'the tallest'], ['short', 'shorter', 'the shortest'],
    ['long', 'longer', 'the longest'], ['old', 'older', 'the oldest'], ['young', 'younger', 'the youngest'], ['new', 'newer', 'the newest'],
    ['cheap', 'cheaper', 'the cheapest'], ['fast', 'faster', 'the fastest'], ['slow', 'slower', 'the slowest'], ['cold', 'colder', 'the coldest'],
    ['hot', 'hotter', 'the hottest'], ['warm', 'warmer', 'the warmest'], ['hard', 'harder', 'the hardest'], ['fat', 'fatter', 'the fattest'],
    ['thin', 'thinner', 'the thinnest'], ['nice', 'nicer', 'the nicest'], ['large', 'larger', 'the largest'], ['late', 'later', 'the latest'],
    ['safe', 'safer', 'the safest'], ['wide', 'wider', 'the widest'], ['close', 'closer', 'the closest'], ['clean', 'cleaner', 'the cleanest'],
    ['quiet', 'quieter', 'the quietest'], ['loud', 'louder', 'the loudest'], ['strong', 'stronger', 'the strongest'], ['weak', 'weaker', 'the weakest'],
    ['rich', 'richer', 'the richest'], ['dark', 'darker', 'the darkest'], ['light', 'lighter', 'the lightest'], ['high', 'higher', 'the highest'],
    ['low', 'lower', 'the lowest'], ['cool', 'cooler', 'the coolest'], ['great', 'greater', 'the greatest'], ['sad', 'sadder', 'the saddest'],
    ['easy', 'easier', 'the easiest'], ['happy', 'happier', 'the happiest'], ['busy', 'busier', 'the busiest'], ['funny', 'funnier', 'the funniest'],
    ['friendly', 'friendlier', 'the friendliest'], ['noisy', 'noisier', 'the noisiest'], ['heavy', 'heavier', 'the heaviest'], ['pretty', 'prettier', 'the prettiest'],
    ['lazy', 'lazier', 'the laziest'], ['healthy', 'healthier', 'the healthiest'], ['dry', 'drier', 'the driest'], ['messy', 'messier', 'the messiest'],
    ['expensive', 'more expensive', 'the most expensive'], ['interesting', 'more interesting', 'the most interesting'], ['beautiful', 'more beautiful', 'the most beautiful'],
    ['difficult', 'more difficult', 'the most difficult'], ['famous', 'more famous', 'the most famous'], ['popular', 'more popular', 'the most popular'],
    ['important', 'more important', 'the most important'], ['dangerous', 'more dangerous', 'the most dangerous'], ['boring', 'more boring', 'the most boring'],
    ['comfortable', 'more comfortable', 'the most comfortable'], ['modern', 'more modern', 'the most modern'], ['crowded', 'more crowded', 'the most crowded'],
    ['delicious', 'more delicious', 'the most delicious'], ['serious', 'more serious', 'the most serious'], ['careful', 'more careful', 'the most careful'],
    ['good', 'better', 'the best'], ['bad', 'worse', 'the worst'], ['far', 'further', 'the furthest']
  ];
  /* subjects: [text, be-form, have-form, do-form(3rd?), pronoun, possessive adj, object pronoun, plural?] */
  L.SUBJ = [
    { t: 'I', be: 'am', has: 'have', s3: false, pl: false, subj: 'I', obj: 'me', pos: 'my', bn: 'I\'m' },
    { t: 'You', be: 'are', has: 'have', s3: false, pl: true, subj: 'you', obj: 'you', pos: 'your', bn: 'You\'re' },
    { t: 'He', be: 'is', has: 'has', s3: true, pl: false, subj: 'he', obj: 'him', pos: 'his', bn: 'He\'s' },
    { t: 'She', be: 'is', has: 'has', s3: true, pl: false, subj: 'she', obj: 'her', pos: 'her', bn: 'She\'s' },
    { t: 'It', be: 'is', has: 'has', s3: true, pl: false, subj: 'it', obj: 'it', pos: 'its', bn: 'It\'s' },
    { t: 'We', be: 'are', has: 'have', s3: false, pl: true, subj: 'we', obj: 'us', pos: 'our', bn: 'We\'re' },
    { t: 'They', be: 'are', has: 'have', s3: false, pl: true, subj: 'they', obj: 'them', pos: 'their', bn: 'They\'re' }
  ];
  /* people and things as subjects: text, be, has, s3, plural, pronoun */
  L.PEOPLE = [
    { t: 'My mother', be: 'is', has: 'has', s3: true, pl: false, pron: 'she' }, { t: 'My father', be: 'is', has: 'has', s3: true, pl: false, pron: 'he' },
    { t: 'My brother', be: 'is', has: 'has', s3: true, pl: false, pron: 'he' }, { t: 'My sister', be: 'is', has: 'has', s3: true, pl: false, pron: 'she' },
    { t: 'Ali', be: 'is', has: 'has', s3: true, pl: false, pron: 'he' }, { t: 'Sara', be: 'is', has: 'has', s3: true, pl: false, pron: 'she' },
    { t: 'Mustafa', be: 'is', has: 'has', s3: true, pl: false, pron: 'he' }, { t: 'Lisa', be: 'is', has: 'has', s3: true, pl: false, pron: 'she' },
    { t: 'The teacher', be: 'is', has: 'has', s3: true, pl: false, pron: 'she' }, { t: 'My friend', be: 'is', has: 'has', s3: true, pl: false, pron: 'he' },
    { t: 'My uncle', be: 'is', has: 'has', s3: true, pl: false, pron: 'he' }, { t: 'My aunt', be: 'is', has: 'has', s3: true, pl: false, pron: 'she' },
    { t: 'My cousin', be: 'is', has: 'has', s3: true, pl: false, pron: 'he' }, { t: 'The doctor', be: 'is', has: 'has', s3: true, pl: false, pron: 'she' },
    { t: 'My parents', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' }, { t: 'The students', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' },
    { t: 'My friends', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' }, { t: 'Ali and Omar', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' },
    { t: 'Sara and Lina', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' }, { t: 'My brothers', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' },
    { t: 'The children', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' }, { t: 'My grandparents', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' },
    { t: 'The cat', be: 'is', has: 'has', s3: true, pl: false, pron: 'it' }, { t: 'The dogs', be: 'are', has: 'have', s3: false, pl: true, pron: 'they' }
  ];
  L.PEOPLE.forEach(function (p) { if (/^(The teacher|The doctor|My friend|My cousin)$/.test(p.t)) p.amb = true; });
  L.ALLSUBJ = L.SUBJ.map(function (s) { return { t: s.t, be: s.be, has: s.has, s3: s.s3, pl: s.pl, pron: s.subj }; }).concat(L.PEOPLE);
  /* countable nouns for a/an, plurals, there is/are, this/that. [singular, group] */
  L.NOUNS = ('book pen pencil bag chair desk table door window bed lamp clock phone key wallet watch box bus class dish brush church glass city baby story country family party day boy toy man woman child person foot tooth mouse apple orange egg umbrella hour ear eye arm idea airport answer animal actor artist architect engineer island office uncle aunt student teacher doctor nurse driver farmer pilot dentist singer cook baker sister brother cousin friend neighbour car bike train plane ship taxi road street shop bank school hospital library museum park garden tree flower river mountain beach hotel restaurant cafe kitchen bedroom bathroom sofa carpet shelf picture mirror cup plate knife fork spoon bottle sandwich banana tomato potato carrot lemon cake biscuit coin ticket letter email message question sentence word number page notebook ruler eraser laptop printer calendar hat shirt coat shoe sock dress jacket pocket wallet watch city boss lady baby fox peach match wish').split(' ').filter(function (v, i, a) { return a.indexOf(v) === i; });
  L.UNC = ('water milk rice bread cheese butter sugar salt oil tea coffee juice meat fish_ chicken_ pasta soup money time music homework news weather advice information traffic furniture luggage paper_ food fruit_ salad_ honey jam yoghurt flour air snow rain sand grass').split(' ').filter(function (x) { return x.slice(-1) !== '_'; });
  L.COUNT_FOOD = ('apple banana orange egg tomato potato carrot lemon sandwich biscuit cake onion grape strawberry cherry pizza burger').split(' ');
  L.NAMES = ['Ali', 'Omar', 'Sara', 'Lina', 'Mustafa', 'Mehmet', 'Ayse', 'Tom', 'Anna', 'Ahmed', 'Mona', 'Yusuf', 'Zeynep', 'Pablo', 'Elif'];
  L.VP = [['play', 'football'], ['play', 'tennis'], ['play', 'the guitar'], ['watch', 'TV'], ['read', 'a book'], ['read', 'the news'], ['study', 'English'], ['study', 'maths'], ['work', 'in a bank'], ['work', 'in a shop'], ['work', 'at a hospital'], ['live', 'in Istanbul'], ['live', 'in a small flat'], ['eat', 'breakfast'], ['eat', 'lunch'], ['drink', 'tea'], ['drink', 'coffee'], ['go', 'to school'], ['go', 'to work'], ['go', 'to the gym'], ['have', 'lunch'], ['have', 'a shower'], ['do', 'homework'], ['wash', 'the dishes'], ['teach', 'English'], ['cook', 'dinner'], ['listen', 'to music'], ['speak', 'English'], ['speak', 'Turkish'], ['wake up', 'at seven'], ['get up', 'early'], ['start', 'work at nine'], ['finish', 'work at five'], ['take', 'the bus'], ['walk', 'to school'], ['clean', 'the house'], ['help', 'the neighbour'], ['write', 'emails'], ['use', 'a computer'], ['ride', 'a bike'], ['drive', 'a car'], ['buy', 'vegetables'], ['call', 'a friend'], ['try', 'new food'], ['carry', 'a heavy bag'], ['fly', 'to London'], ['wash', 'the car'], ['visit', 'the grandparents'], ['need', 'a new phone'], ['want', 'a coffee'], ['like', 'pizza'], ['sing', 'in the shower'], ['swim', 'every morning'], ['run', 'in the park'], ['dance', 'at parties'], ['paint', 'pictures'], ['catch', 'the train'], ['study', 'at the library'], ['wait', 'for the bus'], ['open', 'the window']];
  L.GIRLS = ['Sara', 'Lina', 'Ayse', 'Anna', 'Mona', 'Zeynep', 'Elif'];
  L.BOYS = ['Ali', 'Omar', 'Mustafa', 'Mehmet', 'Tom', 'Ahmed', 'Yusuf', 'Pablo'];
  L.G = function (n, items, cap, fn) { var arr = cap && cap < items.length ? L.take(items, cap) : items; arr.forEach(function (x, i) { var q = fn(x, i); if (q) { (GEN[n] = GEN[n] || []).push(q); } }); };
  L.add = function (n, q) { (GEN[n] = GEN[n] || []).push(q); };
  L.lowS = function (s) { return /^(My|The|Our|Their) /.test(s) ? L.low(s) : (s === 'I' ? s : (/^(You|He|She|It|We|They)$/.test(s) ? L.low(s) : s)); };
  L.not = function (arr, x, k) { return L.take(arr.filter(function (z) { return z !== x; }), k); };
  return L;
})();
