const P=require('./pool.js');const R=require('./rank.js');const {c,ALGS,read,CLS,SIDX,sk,W,REP,STATES,mk,NC}=P;
const len=s=>c.parse(s).filter(m=>!'xyz'.includes(m.b)).length;
// map class -> one OLL case number
const caseOf={};for(const n in ALGS){const s=c.apply(c.solved(),c.invSeq(c.parse(ALGS[n])));const r=read(s);caseOf[CLS[SIDX[sk(r)]]]=+n;}
function routeAvg(fn){let avg=0,worst=0,wr=0;for(let cl=0;cl<NC;cl++){if(cl===P.SOLVED)continue;const n=caseOf[cl];const st=c.apply(c.solved(),c.invSeq(c.parse(ALGS[n])));
 const p=fn(st);const cost=p.reduce((s,x)=>s+len(x.alg||x.e.alg)+(x.auf?1:0),0);avg+=W[cl]*cost;worst=Math.max(worst,cost);wr=Math.max(wr,p.length);}return {avg:avg.toFixed(2),worst,runs:wr};}
console.log('2-look rule',routeAvg(s=>c.twoLook(s).filter(p=>!p.skip)));
console.log('4-alg route',routeAvg(s=>c.fourAlg(s)));
console.log('2-alg route',routeAvg(s=>c.twoAlg(s)));
let full=0;for(let cl=0;cl<NC;cl++)if(cl!==P.SOLVED)full+=W[cl]*len(ALGS[caseOf[cl]]);console.log('full OLL avg',full.toFixed(2));
const ten=[...c.EDGE_ALGS,...c.CORNER_ALGS].map(e=>mk(e.name,c.parse(e.alg)));
const s10=R.stats(ten,2);console.log('10 2-look algs, best order, <=2 runs',s10.avg.toFixed(2),s10.worst);
const four=[["F R U R' U' F'"],["f R U R' U' f'"],["R U R' U R U2 R'"],["R U2 R' U' R U' R'"]].map(([a])=>mk(a,c.parse(a)));
for(const r of [2,3,4]){const s=R.stats(four,r);console.log('4 algs best order <=',r,'runs',s?s.avg.toFixed(2)+' worst '+s.worst:'impossible');}
const two=[mk('A',c.parse("F R U R' U' F'")),mk('S',c.parse("R U R' U R U2 R'"))];
for(const r of [3,4,5,6]){const s=R.stats(two,r);console.log('2 algs best order <=',r,'runs',s?s.avg.toFixed(2)+' worst '+s.worst:'impossible');}
module.exports={caseOf};
