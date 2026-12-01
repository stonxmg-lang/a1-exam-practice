// Count distinct questions and print samples: node tools/count.js [unit] [samples]
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math }; ctx.window = ctx; vm.createContext(ctx);
const files = fs.readdirSync(path.join(root, 'data')).filter(f => /^(helpers|lex|units|u\d+|gen\d+|vocab\d*|listen\d*)\.js$/.test(f));
const order = f => f === 'helpers.js' ? 0 : f === 'lex.js' ? 1 : f === 'units.js' ? 2 : /^u\d/.test(f) ? 3 : /^gen/.test(f) ? 4 : /^vocab/.test(f) ? 5 : 6;
files.sort((a, b) => order(a) - order(b) || a.localeCompare(b, undefined, { numeric: true })).forEach(f => vm.runInContext(fs.readFileSync(path.join(root, 'data', f), 'utf8'), ctx));
const key = q => [q.t, q.q || '', q.s || '', q.a, q.p || '', JSON.stringify(q.pairs || '')].join('|').toLowerCase();
let total = 0; const types = {};
const unit = process.argv[2] && process.argv[2] !== 'all' ? +process.argv[2] : null, ns = +process.argv[3] || 0;
for (let n = 1; n <= 12; n++) {
  const all = (ctx.BANKS[n] || []).concat(ctx.GEN[n] || []); const genOnly = ctx.GEN[n] || [];
  const seen = new Set(), uniq = all.filter(q => { const k = key(q); if (seen.has(k)) return false; seen.add(k); return true; });
  uniq.forEach(q => types[q.t] = (types[q.t] || 0) + 1);
  total += uniq.length;
  console.log('Unit ' + n + ': ' + uniq.length + ' distinct (' + all.length + ' generated, ' + (all.length - uniq.length) + ' duplicates)');
  if (unit === n && ns) { const byTp = {}; const gk = new Set(genOnly.map(key)); uniq.filter(q => gk.has(key(q))).forEach(q => (byTp[q.tp] = byTp[q.tp] || []).push(q)); Object.entries(byTp).forEach(([tp, qs]) => { console.log('\n## ' + tp + ' (' + qs.length + ')'); qs.sort(() => Math.random() - .5).slice(0, ns).forEach(q => console.log('  [' + q.t + '] ' + (q.s ? q.s + ' => ' : '') + q.q + '  => ' + [].concat(q.a).join(' / ') + (q.w ? '   (wrong: ' + q.w.join(', ') + ')' : '') + (q.pairs ? '   ' + JSON.stringify(q.pairs.slice(0, 2)) : ''))); }); }
}
const vq = (ctx.VOCAB || []).length;
console.log('Vocabulary words: ' + vq + ' (x4 question forms = ' + vq * 4 + ')');
console.log('Listening items: ' + (ctx.LISTEN || []).length);
console.log('TOTAL grammar/other distinct: ' + total + ' | with vocabulary: ' + (total + vq * 4 + (ctx.LISTEN || []).length));
console.log('By type: ' + JSON.stringify(types));
