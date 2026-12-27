const c=require('../src/cube.js');const ALGS=require('../algs.json');ALGS[27]="R U R' U R U2 R'";
const P=require('./pool.js');const {read,CLS,SIDX,sk,W}=P;
const out={};let bad=0;const t=Date.now();
for(const [k,fn] of [['two',c.twoAlg],['three',c.threeAlg],['four',c.fourAlg],['twoLook',s=>c.twoLook(s).filter(p=>!p.skip).map(p=>({auf:p.auf,alg:p.e.alg,seq:p.seq}))]]){
 let avg=0,worst=0,wr=0,wsum=0;
 for(const n in ALGS)for(let a=0;a<4;a++){const s0=c.apply(c.solved(),c.invSeq(c.parse(ALGS[n])));if(a)c.apply(s0,c.parse(['','U','U2',"U'"][a]));
  const p=fn(s0);if(!p){bad++;console.log('none',k,n,a);continue;}const s=c.clone(s0);for(const x of p)c.apply(s,x.seq);
  if(!c.topDone(s)||!c.f2lOK(s)){bad++;console.log('fail',k,n,a);}
  const cost=p.reduce((t,x)=>t+c.mvLen(c.parse(x.alg))+(x.auf?1:0),0);
  const w=W[CLS[SIDX[sk(read(s0))]]]/4;avg+=w*cost;wsum+=w;worst=Math.max(worst,cost);wr=Math.max(wr,p.length);}
 out[k]={avg:+(avg/wsum*(1-W[P.SOLVED])).toFixed(1),worst,runs:wr};}
console.log(JSON.stringify(out),'bad',bad,'time',(Date.now()-t)/1000);
