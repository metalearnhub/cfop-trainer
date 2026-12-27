const M=require('./model.js');const {c,MINE,mirror,NS,Up,finalCost,mk,SOLVED,STATES}=M;
// eval: per state min (cost) using at most R runs; also min runs
function evalSet(algs,R){let f=finalCost.slice();const runs=finalCost.map(x=>x<Infinity?0:Infinity);
 for(let r=1;r<=R;r++){const g=f.slice();
  for(let s=0;s<NS;s++)for(let a=0;a<4;a++){const sa=Up[a][s];for(const A of algs){const v=f[A.tr[sa]];if(v===Infinity)continue;const cst=v+A.len+(a?1:0);if(cst<g[s]){g[s]=cst;}if(runs[A.tr[sa]]<Infinity&&runs[s]>runs[A.tr[sa]]+1)runs[s]=runs[A.tr[sa]]+1;}}
  // runs computed lazily; iterate
  f=g;}
 if(f.some(x=>x===Infinity))return null;
 return {avg:f.reduce((a,b)=>a+b,0)/NS,worst:Math.max(...f),f};}
function minRuns(algs,cap){for(let R=1;R<=cap;R++){if(evalSet(algs,R))return R;}return null;}
function stats(algs,cap=10){const mr=minRuns(algs,cap);if(!mr)return null;const best=evalSet(algs,cap),tight=evalSet(algs,mr);
 return {maxRuns:mr,avgTight:tight.avg,worstTight:tight.worst,avgFree:best.avg};}
module.exports={evalSet,minRuns,stats};
if(require.main!==module)return;
// pool: 21 algs x {orig, inverse, mirror, mirror inverse}, dedupe identical effects keep shortest
const raw=[];for(const k in MINE){const s=c.parse(MINE[k]);for(const [t,q] of [['',s],["'",c.invSeq(s)],['m',mirror(s)],["m'",c.invSeq(mirror(s))]]){const a=mk(k+t,q);if(a)raw.push(a);}}
const by={};for(const a of raw){const sig=a.tr.join(',');if(!by[sig]||by[sig].len>a.len)by[sig]=a;}
const POOL=Object.values(by);console.log('pool',raw.length,'distinct',POOL.length);
const fmt=(t,set,s)=>console.log(t,'| avg',s.avgTight.toFixed(2),'worst',s.worstTight,'maxRuns',s.maxRuns,'| avg if runs free',s.avgFree.toFixed(2),'|',set.map(a=>a.name).join(' '));
const byN=n=>raw.find(a=>a.name===n);
const full=Object.keys(MINE).map(byN);fmt('full 21',full,stats(full));
const two=['T','Y','Ua','Ub','H','Z'].map(byN);fmt('2-look 6 best order',two,stats(two));
fmt('4: T Y Ua Ub',['T','Y','Ua','Ub'].map(byN),stats(['T','Y','Ua','Ub'].map(byN)));
fmt('3: T Ua Y',['T','Ua','Y'].map(byN),stats(['T','Ua','Y'].map(byN)));
fmt('2: T Ua',['T','Ua'].map(byN),stats(['T','Ua'].map(byN)));
fmt('2: Ja Ua',['Ja','Ua'].map(byN),stats(['Ja','Ua'].map(byN)));
fmt('2: Aa Ua',['Aa','Ua'].map(byN),stats(['Aa','Ua'].map(byN)));
// exhaustive 1,2,3
for(const k of [1,2,3]){let bestA=null,bestR=null;const N=POOL.length;
 const rec=(i,set)=>{if(set.length===k){const s=stats(set,12);if(!s)return;
   if(!bestA||s.avgTight<bestA.s.avgTight)bestA={s,set};if(!bestR||s.maxRuns<bestR.s.maxRuns||(s.maxRuns===bestR.s.maxRuns&&s.avgTight<bestR.s.avgTight))bestR={s,set};return;}
  for(let j=i;j<N;j++)rec(j+1,[...set,POOL[j]]);};
 rec(0,[]);if(bestA)fmt(k+' best avg',bestA.set,bestA.s);if(bestR)fmt(k+' fewest runs',bestR.set,bestR.s);
 if(bestA)console.log('   algs:',bestA.set.map(a=>a.name+'='+a.alg).join(' ; '));if(bestR)console.log('   algs:',bestR.set.map(a=>a.name+'='+a.alg).join(' ; '));}
