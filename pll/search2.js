const M=require('./model.js');const S=require('./search.js');const {c,MINE,mirror,mk}=M;
const raw=[];for(const k in MINE){const s=c.parse(MINE[k]);for(const [t,q] of [['',s],["'",c.invSeq(s)],['m',mirror(s)],["m'",c.invSeq(mirror(s))]]){const a=mk(k+t,q);if(a)raw.push(a);}}
const by={};for(const a of raw){const sig=a.tr.join(',');if(!by[sig]||by[sig].len>a.len)by[sig]=a;}
const POOL=Object.values(by);const N=POOL.length;
const fmt=(t,set,s)=>console.log(t,'| avg',s.avgTight.toFixed(2),'worst',s.worstTight,'maxRuns',s.maxRuns,'|',set.map(a=>a.name+'='+a.alg).join(' ; '));
const mode=process.argv[2];
if(mode==='one'){for(const A of POOL){const s=S.stats([A],60);if(s)fmt('1 alg',[A],s);}}
if(mode==='four'){let best=null,best2=null,cnt2=0;
 for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)for(let d=b+1;d<N;d++)for(let e=d+1;e<N;e++){const set=[POOL[a],POOL[b],POOL[d],POOL[e]];
  const s=S.stats(set,6);if(!s)continue;if(!best||s.avgTight<best.s.avgTight)best={s,set};if(s.maxRuns===2){cnt2++;if(!best2||s.avgTight<best2.s.avgTight)best2={s,set};}}
 fmt('4 best avg',best.set,best.s);console.log('4-sets finishing in 2 runs:',cnt2);if(best2)fmt('4 best 2-run',best2.set,best2.s);}
if(mode==='five2'){let best=null,cnt=0;
 for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)for(let d=b+1;d<N;d++)for(let e=d+1;e<N;e++)for(let g=e+1;g<N;g++){const set=[POOL[a],POOL[b],POOL[d],POOL[e],POOL[g]];
  const r=S.evalSet(set,2);if(!r)continue;cnt++;if(!best||r.avg<best.avg)best={avg:r.avg,worst:r.worst,set};}
 console.log('5-sets finishing in 2 runs:',cnt);if(best)console.log('best',best.avg.toFixed(2),'worst',best.worst,best.set.map(a=>a.name+'='+a.alg).join(' ; '));}
