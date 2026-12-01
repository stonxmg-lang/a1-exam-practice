// Compact stratified dump for human review: node tools/dump.js <unit> <perTopic> [seed]
const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);
fs.readdirSync('data').filter(f=>/^(helpers|lex|units|u\d+|gen\d+)\.js$/.test(f)).sort((a,b)=>{const o=x=>x.startsWith('helpers')?0:x.startsWith('lex')?1:x.startsWith('units')?2:3;return o(a)-o(b)||a.localeCompare(b,'en',{numeric:true})}).forEach(f=>vm.runInContext(fs.readFileSync('data/'+f,'utf8'),c));
const n=+process.argv[2],k=+process.argv[3]||4;const all=(c.BANKS[n]||[]).concat(c.GEN[n]||[]);const g={};all.forEach(q=>(g[q.tp]=g[q.tp]||[]).push(q));
let seed=+process.argv[4]||7;const r=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
Object.keys(g).forEach(tp=>{console.log('## '+tp+' ('+g[tp].length+')');const a=g[tp].slice().sort(()=>r()-.5).slice(0,k);a.forEach(q=>{let s;
 if(q.t==='mcq')s=q.q+'  => '+q.a+'   [x '+q.w.join(' / ')+']';else if(q.t==='gap')s=q.q+'  => '+q.a.join(' | ');else if(q.t==='ord')s='ORD '+q.a;else if(q.t==='fix')s='FIX '+q.s+'  => '+q.a[0];else if(q.t==='tf')s=(q.p?q.p+' ':'')+q.q+'  => '+q.a;else if(q.t==='match')s='MATCH '+q.pairs.map(p=>p.join('=')).join(', ');else s=q.t+' '+q.a;console.log('- '+s)})});
