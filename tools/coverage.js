// Coverage report: node tools/coverage.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
['data/helpers.js', 'data/units.js', 'data/u1.js', 'data/u2.js', 'data/vocab.js', 'data/listen.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx));
const req = JSON.parse(fs.readFileSync(path.join(__dirname, 'required_words.json'), 'utf8'));
const have = new Set(ctx.VOCAB.map(v => v.w.toLowerCase()));
let total = 0, ok = 0;
for (const [sec, words] of Object.entries(req)) {
  const miss = [...new Set(words)].filter(w => !have.has(w.toLowerCase()));
  total += new Set(words).size; ok += new Set(words).size - miss.length;
  console.log((miss.length ? 'x ' : 'ok') + ' ' + sec + ': ' + (new Set(words).size - miss.length) + '/' + new Set(words).size);
}
console.log('Required words covered: ' + ok + '/' + total + '  |  extra words in site: ' + [...have].length);
console.log('\nGrammar topics (questions per topic):');
for (const u of ctx.UNITS.filter(u => u.ready)) {
  const m = {}; (ctx.BANKS[u.n] || []).forEach(q => m[q.tp] = (m[q.tp] || 0) + 1);
  console.log('Unit ' + u.n + ': ' + (ctx.BANKS[u.n] || []).length + ' questions'); Object.entries(m).forEach(([k, v]) => console.log('   ' + k + ': ' + v));
}
