const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);
['helpers','vocab','vocab2','vocab3'].forEach(f=>{try{vm.runInContext(fs.readFileSync('data/'+f+'.js','utf8'),c)}catch(e){console.log('load',f,e.message)}});
const V=c.VOCAB||[];console.log('words',V.length);
const tok=s=>new Set(s.toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!/^(the|and|you|your|that|this|with|for|are|from|something|someone|person|thing|use|used|when|which|who|what|not|have|has|can|people|place)$/.test(w)));
let leak=0,dup=0,noex=0;
V.forEach(v=>{ if(new RegExp('\\b'+v.w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(v.d)){leak++;console.log('LEAK',v.w,'|',v.d)}
 if(!new RegExp(v.w.split(' ')[0].slice(0,Math.max(3,v.w.length-2)),'i').test(v.x)){noex++;console.log('NOEX',v.w,'|',v.x)}});
const seen={};V.forEach(v=>{const k=v.w.toLowerCase();if(seen[k])console.log('DUPWORD',k);seen[k]=1});
const T=V.map(v=>tok(v.d));
for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){ if(V[i].p!==V[j].p)continue;const a=T[i],b=T[j];if(!a.size||!b.size)continue;let n=0;a.forEach(x=>{if(b.has(x))n++});const jac=n/(a.size+b.size-n);if(jac>=0.6)console.log('SIMILAR',V[i].w,'~',V[j].w,'|',V[i].d,'|',V[j].d)}
console.log('leak',leak,'noex',noex);
