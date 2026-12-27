const c=require('../src/cube.js');const ALGS=require('../algs.json');ALGS[27]="R U R' U R U2 R'";
const P=require('./pool.js');const {read,CLS,SIDX,sk,W}=P;
const five=[{name:'a',alg:"r' U' R U' R' U2 r"},{name:'b',alg:"r U r' U R U' R' r U' r'"},{name:'c',alg:"R U2 R2 F R F' R U2 R'"},{name:'d',alg:"f U R U' R' f'"},{name:'e',alg:"F R U R' U' R U R' U' F'"}];
const one=[{name:'x',alg:"R U R' U' R' F R F'"}];
const rule=f=>s=>f(s).map(x=>({auf:x.auf,alg:x.alg}));
const full=s=>{for(const n in ALGS)for(const u of c.AUF){const t=c.apply(c.clone(s),[...(u?c.parse(u):[]),...c.parse(ALGS[n])]);if(c.topDone(t))return [{auf:u,alg:ALGS[n]}];}};
const fns={full,twoRule:rule(c.twoAlgRule),fourRule:rule(c.fourAlgRule),five:s=>c.bestRoute(s,five,2),one:s=>c.bestRoute(s,one,5)};
const out={};
for(const k in fns){let avg=0,worst=0,wr=0,wsum=0;
 for(const n in ALGS)for(let a=0;a<4;a++){const s0=c.apply(c.solved(),c.invSeq(c.parse(ALGS[n])));if(a)c.apply(s0,c.parse(['','U','U2',"U'"][a]));
  const p=fns[k](s0);const s=c.clone(s0);for(const x of p)c.apply(s,[...(x.auf?c.parse(x.auf):[]),...c.parse(x.alg)]);if(!c.topDone(s))console.log('FAIL',k,n);
  const cost=p.reduce((t,x)=>t+c.mvLen(c.parse(x.alg))+(x.auf?1:0),0);const w=W[CLS[SIDX[sk(read(s0))]]]/4;avg+=w*cost;wsum+=w;worst=Math.max(worst,cost);wr=Math.max(wr,p.length);}
 out[k]={avg:+(avg/wsum*(1-W[P.SOLVED])).toFixed(1),worst,runs:wr};}
console.log(JSON.stringify(out));
