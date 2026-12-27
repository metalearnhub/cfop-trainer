const c=require('../src/cube.js');const {PLL_ALGS,PLL_SETS}=c;const UA=['','U','U2',"U'"];
const sig=s=>{const ix=c.index(s);return c.solved().map(t=>ix[c.key(t.p,t.n)].c).join('');};
const cost=p=>p.reduce((t,x)=>t+c.mvLen(c.parse(x.alg))+(x.auf?1:0),0);
const F={full:k=>s=>c.pllRoute(s,[{name:k,alg:PLL_ALGS[k]}],1),two:()=>c.twoLookPLL,four:()=>s=>c.pllRoute(s,PLL_SETS.four.algs,2),three:()=>s=>c.pllRoute(s,PLL_SETS.three.algs,3),min:()=>s=>c.pllRoute(s,PLL_SETS.two.algs,4)};
const tot={full:0,two:0,four:0,three:0,min:0};let W=0;const prob={};
for(const k in PLL_ALGS){const seen=new Map();
 for(const a of UA)for(const b of UA){const s=c.solved();if(b)c.apply(s,c.parse(b));c.apply(s,c.invSeq(c.parse(PLL_ALGS[k])));if(a)c.apply(s,c.parse(a));seen.set(sig(s),s);}
 prob[k]=seen.size;for(const s of seen.values()){W++;for(const r in F)tot[r]+=cost(F[r](k)(s));}}
W+=4;for(const r in tot)tot[r]+=3; // PLL skip: 4 states, final turn 0,1,1,1
console.log('states',W);for(const r in tot)console.log(r,(tot[r]/W).toFixed(2));
console.log(Object.entries(prob).map(([k,v])=>k+' 1/'+(288/v)).join(', '));
