const C=require('./load.js');C.setF2LTable(require('./f2l-table.json'));
const A=require('../algs.json');A[27]="R U R' U R U2 R'";
let seed=+process.argv[3]||11;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
const N=+process.argv[2]||40;const H=['full','two','four','three','min'];let n=0,t0=Date.now();const tot={};
for(let i=0;i<N;i++){const sc=C.scramble(20,rnd);
 for(const o of H)for(const p of H){const P=C.planSolve(sc,{oll:o,pll:p},A);
  // replay from solved with every segment's moves, in order
  const s=C.solved();for(const g of P.segs)C.apply(s,C.parse(((g.auf||'')+' '+g.alg).trim()));
  if(!C.isSolved(s))throw 'replay fail '+sc+o+p;
  // recognition checks: the OLL case found really is solved by that algorithm, same for PLL
  for(const g of P.segs){if(g.stage==='oll'&&g.oll){const t=C.apply(C.clone(g.before),C.parse((g.auf+' '+g.alg).trim()));if(!C.topDone(t))throw 'oll rec';}
   if(g.stage==='pll'&&g.pcase){const t=C.apply(C.clone(g.before),C.parse((g.pcase.auf+' '+C.PLL_ALGS[g.pcase.k]).trim()));if(C.solvedUpToU(t)<0)throw 'pll rec';}
   if(g.stage==='f2l'&&!g.free){const t=C.apply(C.clone(g.before),C.parse(((g.auf||'')+' '+g.alg).trim()));if(!C.pairSolved(t,...g.pair))throw 'pair';}}
  const mv=P.segs.filter(g=>g.stage!=='scramble').reduce((t,g)=>t+C.mvLen(C.parse(((g.auf||'')+' '+g.alg).trim())),0);const kk=o+'/'+p;tot[kk]=(tot[kk]||0)+mv;n++;}}
console.log(n,'plans ok in',Date.now()-t0,'ms');for(const k in tot)if(/^(full\/full|two\/two|four\/four|min\/min)$/.test(k))console.log(k,'avg moves',(tot[k]/N).toFixed(1));
