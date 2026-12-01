// Builds data/listen2.js: listening items from generated sentences (deterministic).
const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);
['helpers','lex','units','u1','u2','gen1','gen2','gen3','gen4'].forEach(f=>vm.runInContext(fs.readFileSync('data/'+f+'.js','utf8'),c));
const L=c.LEX;let out='/* Listening items built from course sentences (tools/make_listen2.js). */\nLISTEN.push(\n';const lines=[];
for(let n=1;n<=12;n++){
  const all=(c.BANKS[n]||[]).concat(c.GEN[n]||[]);
  let s=all.filter(q=>q.t==='ord'&&/^[A-Z]/.test(q.a)).map(q=>q.a.replace(/ ([.,?!])/g,'$1')).filter(x=>x.split(' ').length>=4&&x.split(' ').length<=9&&!/'/.test(x)||false);
  s=[...new Set(s)];s=L.shuf(s);const pick=s.slice(0,13);
  pick.forEach((t,i)=>{
    const tp='Listening: '+c.UNITS[n-1].title.split(',')[0];
    if(i%3===2){lines.push(`  dict(${n}, ${JSON.stringify(tp)}, ${JSON.stringify(t)})`);}
    else{const others=s.filter(x=>x!==t&&Math.abs(x.split(' ').length-t.split(' ').length)<=1);const w=L.take(others,2);
      // make one distractor differ by one word when possible
      lines.push(`  lis(${n}, ${JSON.stringify(tp)}, ${JSON.stringify(t)}, ${JSON.stringify(w)})`);}
  });
}
fs.writeFileSync('data/listen2.js',out+lines.join(',\n')+'\n);\n');console.log(lines.length);
