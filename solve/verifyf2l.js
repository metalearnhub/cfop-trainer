const C=require('./load.js');const T=require('./f2l-table.json');
let bad=0;const lens={};
for(const [k,alg] of Object.entries(T)){const s=C.apply(C.solved(),C.invSeq(C.parse(alg)));const kk=C.f2lKey(s);
 // everything except the top layer and the FR pair must be solved
 const ok=s.every(t=>{const pc=t.pc.split(',').map(Number);if(pc[1]===1)return true;if(t.pc==='1,-1,1'||t.pc==='1,0,1')return true;return t.p.join()===t.pc&&t.c===C.centerCol(s,t.n);});
 if(kk.key!==k||!ok){bad++;console.log('BAD',k,kk.key,alg);}
 const n=alg?alg.split(' ').length:0;lens[n]=(lens[n]||0)+1;}
console.log('bad',bad,'lengths',lens);
const ex=Object.values(T).filter(a=>a).sort((a,b)=>a.length-b.length);console.log(ex.slice(0,6),ex.slice(-6));
console.log('with F:',Object.values(T).filter(a=>/F/.test(a)).length);
