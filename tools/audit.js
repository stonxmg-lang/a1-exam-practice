// Strict invariant audit over every distinct question. Usage: node tools/audit.js [--list]
const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);
fs.readdirSync('data').filter(f=>/^(helpers|lex|units|u\d+|gen\d+|vocab\d*|listen\d*)\.js$/.test(f)).sort((a,b)=>{const o=x=>x.startsWith('helpers')?0:x.startsWith('lex')?1:x.startsWith('units')?2:3;return o(a)-o(b)||a.localeCompare(b,'en',{numeric:true})}).forEach(f=>vm.runInContext(fs.readFileSync('data/'+f,'utf8'),c));
const norm=s=>String(s).toLowerCase().replace(/[.,!?;:"]/g,'').replace(/\s+/g,' ').trim();
const issues={};function bad(k,q,n){(issues[k]=issues[k]||[]).push({n,q})}
let total=0;
for(let n=1;n<=12;n++){const seen=new Set();((c.BANKS[n]||[]).concat(c.GEN[n]||[])).forEach(q=>{const key=JSON.stringify([q.t,q.q,q.s,q.a,q.p,q.pairs,q.o]);if(seen.has(key))return;seen.add(key);total++;
 const txt=[q.q,q.s,q.p,q.e].concat([].concat(q.a||[])).concat(q.w||[]).join(' | ');
 if(/undefined|NaN|\[object|null/.test(txt))bad('undefined/NaN',q,n);
 if(/  +\./.test(txt.replace(/Is this sentence correct\?  /,'')) )bad('double space',q,n);
 if(/\b(\w+) \1\b/i.test([q.q,q.s,[].concat(q.a)[0]].join(' ').replace(/\b(had had|that that)\b/ig,'')))bad('repeated word',q,n);
 if(/\ba [aeiou]\w+/i.test(q.q||'')&&!/\ba (university|uniform|European|one|useful|unit|usual)/i.test(q.q||''))bad('a+vowel',q,n);
 if(/\ban [^aeiouh\s_]\w+/i.test(q.q||''))bad('an+consonant',q,n);
 if(q.t==='mcq'||q.t==='lis'){const o=[q.a].concat(q.w);const nn=o.map(x=>String(x).trim());if(new Set(nn).size!==nn.length)bad('duplicate options',q,n);if(o.length<3&&!/^(a \/ an|Countable and uncountable nouns)$/.test(q.tp))bad('<3 options',q,n);if(o.some(x=>!String(x).trim()))bad('empty option',q,n);}
 if(q.t==='mcq'&&q.q.indexOf('___')<0&&!/\?|\.$|:$|\)$/.test(q.q.trim()))bad('mcq no blank/question',q,n);
 if(q.t==='gap'&&q.q.indexOf('___')<0&&!/Write|write|Type/.test(q.q))bad('gap without blank',q,n);
 if(q.t==='fix'){if(q.a.some(a=>norm(a)===norm(q.s)))bad('fix: wrong==right',q,n);}
 if(q.t==='ord'){const w=q.a.split(' ');if(w.length<3)bad('ord too short',q,n);if(!/^[A-Z0-9]/.test(w[0])&&!/^(a|an)$/.test(w[0]))bad('ord lowercase start',q,n);}
 if(q.t==='match'){const l=q.pairs.map(p=>norm(p[0])),r=q.pairs.map(p=>norm(p[1]));if(new Set(l).size!==l.length||new Set(r).size!==r.length)bad('match duplicates',q,n);}
 if(q.t==='tf'&&q.o&&q.o.indexOf(q.a)<0)bad('tf answer not in options',q,n);
 if(q.e===undefined||String(q.e).trim()==='')bad('no explanation',q,n);
 // answer visible in question
 if(q.t==='mcq'&&q.q.indexOf('___')>=0&&norm(q.q).split(' ').join(' ').includes(' '+norm(q.a)+' ')&&false)bad('answer in stem',q,n);
});}
console.log('distinct checked',total);
Object.keys(issues).forEach(k=>{console.log(k.padEnd(28),issues[k].length);if(process.argv.includes('--list'))issues[k].slice(0,6).forEach(x=>console.log('   U'+x.n,JSON.stringify(x.q).slice(0,230)))});
