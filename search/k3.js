const P=require('./pool.js');const R=require('./rank.js');const {POOL,c,mk}=P;const N=POOL.length;
const pr=(tag,s)=>console.log(tag,'avg',s.avg.toFixed(2),'worst',s.worst,'runs',s.wr,'avgRuns',s.avgR.toFixed(2),'|',s.set.map(a=>a.name+'['+a.alg+']').join('  '));
const right=a=>!/[Ll]/.test(a.alg)&&!/[yxz]/.test(a.alg);
const named=(n,a)=>mk(n,c.parse(a));
// right-handed 2-alg check
const RH={A:"F R U R' U' F'",L:"f R U R' U' f'",S:"R U R' U R U2 R'",AS:"R U2 R' U' R U' R'",Sx:"R U R' U' R' F R F'"};
for(const [x,y] of [['A','S'],['A','AS'],['L','S'],['L','AS'],['Sx','S'],['Sx','AS']]){for(const r of [3,4,5]){const s=R.stats([named(x,RH[x]),named(y,RH[y])],r);if(s){pr('pair '+x+'+'+y+' <='+r,{...s,set:[{name:x,alg:RH[x]},{name:y,alg:RH[y]}]});break;}}}
let best=null,bestR=null,cnt=0;
for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)for(let k=j+1;k<N;k++){const set=[POOL[i],POOL[j],POOL[k]];const s=R.stats(set,3);if(!s)continue;cnt++;
 if(!best||s.avg<best.avg)best={...s,set};if(set.every(right)&&(!bestR||s.avg<bestR.avg))bestR={...s,set};}
console.log('K3 <=3 runs feasible',cnt);if(best)pr('K3 best',best);if(bestR)pr('K3 best right-hand',bestR);
