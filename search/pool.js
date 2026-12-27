const E=require('./effects.js');const {c,ALGS,mirror,effect,STATES,SIDX,sk,applyE,UORB,CLS,REP,SOLVED}=E;
const NC=REP.length;
function mk(name,seq){const e=effect(seq);if(!e)return null;
 // trans[cls] = array of [aufIndex, nextCls]
 const tr=REP.map(r=>UORB[r].map((s,a)=>CLS[SIDX[sk(applyE(e,STATES[s]))]]));
 return {name,seq,alg:seq.map(m=>m.t).join(' '),len:seq.filter(m=>!'xyz'.includes(m.b)).length,tr};}
const raw=[];
for(const n in ALGS){const s=c.parse(ALGS[n]);const v=[['',s],['inv',c.invSeq(s)],['mir',mirror(s)],['mirinv',c.invSeq(mirror(s))]];
 for(const [t,q] of v){const a=mk(n+(t?'-'+t:''),q);if(a)raw.push(a);}}
// dedupe by transition signature (set per class), keep shortest
const by={};for(const a of raw){const sig=a.tr.map(r=>[...new Set(r)].sort((x,y)=>x-y).join('.')).join('|');if(!by[sig]||by[sig].len>a.len)by[sig]=a;}
const POOL=Object.values(by);
module.exports={...E,POOL,NC,mk};
if(require.main===module)console.log('raw',raw.length,'pool',POOL.length);
