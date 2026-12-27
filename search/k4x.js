const P=require('./pool.js');const R=require('./rank.js');const {POOL}=P;const N=POOL.length;
const right=a=>!/[Ll]/.test(a.alg)&&!/[yxz]/.test(a.alg);
const pr=(tag,s)=>console.log(tag,'avg',s.avg.toFixed(2),'worst',s.worst,'runs',s.wr,'avgRuns',s.avgR.toFixed(2),'learnMoves',s.learn,'|',s.set.map(a=>a.name+'['+a.alg+']').join('  '));
const tops=[];let bR=null,bA=null;
for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)for(let k=j+1;k<N;k++){const set=[POOL[i],POOL[j],POOL[k]];const s=R.stats(set,3);if(!s)continue;tops.push({set,avg:s.avg});
 if(!bA||s.avg<bA.avg)bA={...s,set};if(set.every(right)&&(!bR||s.avg<bR.avg))bR={...s,set};}
pr('K3 best',bA);pr('K3 best RH',bR);
tops.sort((a,b)=>a.avg-b.avg);
const seeds=tops.slice(0,3000);let b4=null,b4r=null,b42=null;const seen=new Set();
for(const t of seeds)for(const x of POOL){if(t.set.includes(x))continue;const set=[...t.set,x];const key=set.map(a=>a.name).sort().join();if(seen.has(key))continue;seen.add(key);
 const s=R.stats(set,3);if(!s)continue;if(!b4||s.avg<b4.avg)b4={...s,set};if(set.every(right)&&(!b4r||s.avg<b4r.avg))b4r={...s,set};}
pr('K4 <=3 best found',b4);if(b4r)pr('K4 <=3 best RH',b4r);
// 5-alg <=2 runs with AUF cost, best and best right-hand
const sets=JSON.parse(require('fs').readFileSync('k5.json'));let b5=null,b5r=null;
for(const s of sets){const set=s.map(n=>R.byName[n]);const st=R.stats(set,2);if(!b5||st.avg<b5.avg)b5={...st,set};if(set.every(right)&&(!b5r||st.avg<b5r.avg))b5r={...st,set};}
pr('K5 <=2 best',b5);if(b5r)pr('K5 <=2 best RH',b5r);else console.log('no all-right-hand 5 set');
