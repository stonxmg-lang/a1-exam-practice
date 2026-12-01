/* Question builders. Every question has a topic (tp) used in the report. */
window.BANKS = {};
window.VOCAB = [];
window.LISTEN = [];

/* Multiple choice: correct answer, list of wrong answers, explanation */
function mcq(tp, q, a, w, e) { var seen = {}; seen[a] = 1; w = w.filter(function (z) { if (seen[z]) return false; seen[z] = 1; return true; }); return { t: 'mcq', tp, q, a, w, e }; }
/* Typed gap: accepted answers (string or array) */
function gap(tp, q, a, e) { return { t: 'gap', tp, q, a: [].concat(a), e }; }
/* Word order: correct sentence (tokens separated by spaces), explanation, optional extra wrong words */
function ord(tp, a, e, x) { return { t: 'ord', tp, q: 'Put the words in the correct order.', a, e, x: x || [] }; }
/* True / False with a short reading passage */
function tf(tp, p, q, v, e) { return { t: 'tf', tp, p, q, a: v ? 'True' : 'False', e }; }

/* Listening: choose what you hear (u = unit number) */
function lis(u, tp, text, w, e) { return { t: 'lis', u, tp, a: text, w, e: e || 'Listen again and look at the small words.' }; }
/* Dictation: type what you hear */
function dict(u, tp, text, e) { return { t: 'dict', u, tp, a: text, e: e || 'Type exactly the words you hear.' }; }

/* Vocabulary entry: section, word, part of speech, simple definition, example sentence */
function W(s, w, p, d, x) { VOCAB.push({ s, w, p, d, x }); }

/* Error correction: show a wrong sentence, student types the correct sentence (a = string or array of accepted answers) */
function fix(tp, wrong, right, e) { return { t: 'fix', tp, q: 'Find the mistake. Write the correct sentence.', s: wrong, a: [].concat(right), e }; }
/* Is the sentence correct? */
function yn(tp, sentence, ok, e) { return { t: 'tf', tp, p: '', q: 'Is this sentence correct?  "' + sentence + '"', o: ['Correct', 'Wrong'], a: ok ? 'Correct' : 'Wrong', e }; }
/* Matching: pairs [left, right] */
function match(tp, pairs, e) { var sl = {}, sr = {}; pairs = pairs.filter(function (p) { var a = String(p[0]).toLowerCase(), b = String(p[1]).toLowerCase(); if (sl[a] || sr[b]) return false; sl[a] = sr[b] = 1; return true; }); return { t: 'match', tp, q: 'Match each item on the left with its pair.', pairs, e }; }
