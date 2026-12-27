const P=require('./pool.js');const R=require('./rank.js');const {POOL}=P;const N=POOL.length;
const pr=(tag,r,s)=>console.log(tag,'runs<=',r,'avg',s.avg.toFixed(2),'worst',s.worst,'avgRuns',s.avgR.toFixed(2),'|',s.set.map(a=>a.name+'['+a.alg+']').join('  '));
// K=1
for(const r of [3,4,5,6,8,10,12]){let best=null;for(const a of POOL){const s=R.stats([a],r);if(s&&(!best||s.avg<best.avg))best={...s,set:[a]};}if(best){pr('K1',r,best);break;}}
// K=2
for(const r of [3,4]){let best=null,cnt=0;for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const s=R.stats([POOL[i],POOL[j]],r);if(s){cnt++;if(!best||s.avg<best.avg)best={...s,set:[POOL[i],POOL[j]]};}}console.log('K2 r',r,'feasible sets',cnt);if(best)pr('K2',r,best);}
