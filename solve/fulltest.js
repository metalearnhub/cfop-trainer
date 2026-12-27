const C=require('./load.js');C.setF2LTable(require('./f2l-table.json'));
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
const N=+process.argv[2]||300;const stat={cross:0,f2l:0,crossSteps:0,free:0,rots:0};let t0=Date.now(),maxCross=0,maxF2l=0;
for(let i=0;i<N;i++){const sc=C.scramble(20,rnd);const s=C.apply(C.solved(),C.parse(sc));
 const cr=C.solveCross(s);if(!C.crossOK(cr.state))throw 'cross '+sc;
 const f=C.solveF2L(cr.state);if(!C.f2lOK(f.state))throw 'f2l '+sc;
 const cm=cr.steps.reduce((a,x)=>a+(x.alg?x.alg.split(' ').length:0),0);const fm=f.steps.reduce((a,x)=>a+(x.alg?x.alg.split(' ').length:0),0);
 stat.cross+=cm;stat.f2l+=fm;stat.free+=f.steps.filter(x=>x.kind==='free').length;stat.rots+=f.steps.filter(x=>x.rot).length;maxCross=Math.max(maxCross,cm);maxF2l=Math.max(maxF2l,fm);
 // replay whole thing from the scramble to be sure
 const r=C.apply(C.solved(),C.parse(sc));for(const x of cr.steps)C.apply(r,C.parse(x.alg));for(const x of f.steps){if(x.rot)C.apply(r,C.parse(x.rot));C.apply(r,C.parse(x.alg));}
 if(!C.f2lOK(r))throw 'replay '+sc;}
console.log(N,'solves ok; avg cross',(stat.cross/N).toFixed(1),'max',maxCross,'avg f2l',(stat.f2l/N).toFixed(1),'max',maxF2l,'free-ups per solve',(stat.free/N).toFixed(2),'rotations',(stat.rots/N).toFixed(1),'ms',Date.now()-t0);
