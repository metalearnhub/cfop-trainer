// check every case x 4 angles: every route ends solved, and averages match the search
const c=require('../src/cube.js');const {PLL_ALGS,PLL_SETS}=c;
const UA=['','U','U2',"U'"];let bad=0;const tot={full:0,two:0,four:0,three:0,min:0},runs={two:0,four:0,three:0,min:0};let n=0;
const cost=p=>p.reduce((t,x)=>t+c.mvLen(c.parse(x.alg))+(x.auf?1:0),0);
// weight: uniform over all 288 last-layer states = each (case, pre-turn, post-turn) equally; use pre x post angles
for(const k in PLL_ALGS)for(const a of UA)for(const b of UA){
 const s=c.solved();if(b)c.apply(s,c.parse(b));c.apply(s,c.invSeq(c.parse(PLL_ALGS[k])));if(a)c.apply(s,c.parse(a));
 const R={full:c.pllRoute(s,[{name:k,alg:PLL_ALGS[k]}],1),two:c.twoLookPLL(s),four:c.pllRoute(s,PLL_SETS.four.algs,2),three:c.pllRoute(s,PLL_SETS.three.algs,3),min:c.pllRoute(s,PLL_SETS.two.algs,4)};
 for(const r in R){const p=R[r];if(!p){bad++;console.log('no route',r,k,a,b);continue;}
  const t=c.clone(s);for(const x of p)c.apply(t,c.parse(((x.auf||'')+' '+x.alg).trim()));if(!c.isSolved(t)||!c.f2lOK(t)){bad++;console.log('not solved',r,k);}
  tot[r]+=cost(p);if(r!=='full')runs[r]=Math.max(runs[r],p.filter(x=>!x.final).length);}
 n++;}
console.log('cases x angles',n,'bad',bad);for(const r in tot)console.log(r,'avg moves (incl. turns, PLL skip excluded)',(tot[r]/n).toFixed(2),'max runs',runs[r]||1);
