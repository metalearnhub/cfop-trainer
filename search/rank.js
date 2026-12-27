const P=require('./pool.js');const {POOL,NC,SOLVED,W,c,ALGS,read,CLS,SIDX,sk}=P;
const byName={};POOL.forEach(a=>byName[a.name]=a);
function solveSet(algs,maxRuns){ // per class: min [runs,cost,path] via BFS layers then min cost
 const best=new Array(NC).fill(null);best[SOLVED]={runs:0,cost:0,path:[]};
 for(let r=1;r<=maxRuns;r++){for(let cl=0;cl<NC;cl++){for(const A of algs){A.tr[cl].forEach((n,a)=>{const b=best[n];if(!b||b.runs>r-1)return;
   const cost=A.len+(a?1:0)+b.cost;const cur=best[cl];if(!cur||cur.runs===r&&cur.cost>cost||(cur.runs===r&&false))best[cl]={runs:r,cost,path:[{a,A},...b.path]};});}}}
 return best;}
function stats(algs,maxRuns){const b=solveSet(algs,maxRuns);if(b.some(x=>!x))return null;
 let avg=0,avgR=0,worst=0,wr=0;b.forEach((x,cl)=>{avg+=W[cl]*x.cost;avgR+=W[cl]*x.runs;worst=Math.max(worst,x.cost);wr=Math.max(wr,x.runs);});
 return {avg,avgR,worst,wr,learn:algs.reduce((s,a)=>s+a.len,0),b};}
module.exports={solveSet,stats,byName};
if(require.main===module){
 const sets=JSON.parse(require('fs').readFileSync('k5.json'));
 const res=sets.map(s=>{const algs=s.map(n=>byName[n]);return {s,...stats(algs,2)};}).sort((x,y)=>x.avg-y.avg);
 console.log('best by average moves:');for(const r of res.slice(0,8))console.log(r.avg.toFixed(2),'worst',r.worst,'learn',r.learn,r.s.map(n=>n+'['+byName[n].alg+']').join('  '));
 const r2=res.slice().sort((x,y)=>x.learn-y.learn||x.avg-y.avg);
 console.log('fewest total moves to learn:');for(const r of r2.slice(0,6))console.log(r.avg.toFixed(2),'worst',r.worst,'learn',r.learn,r.s.map(n=>n+'['+byName[n].alg+']').join('  '));
}
