const c=require('../src/cube.js');const ALGS=require('../algs.json');ALGS[27]="R U R' U R U2 R'";
const MIR={R:'L',L:'R',r:'l',l:'r'};
function mirror(seq){return seq.map(m=>{let b=MIR[m.b]||m.b;let q=m.q===2?2:-m.q;if(b==='M'||b==='x')q=m.q; // M and x keep direction
 const t=b+(q===2?'2':(q===-1?"'":''));return {b,q,t};});}
const CP=[[1,1],[1,-1],[-1,-1],[-1,1]],EP=[[1,0],[0,-1],[-1,0],[0,1]];
const key=p=>p.join(',');
// orientation of LL pieces in a cube state, plus where each piece came from (by original position)
function read(s){const co=[],eo=[],csrc=[],esrc=[];
 const at=(x,z)=>s.filter(t=>t.p[0]===x&&t.p[1]===1&&t.p[2]===z);
 CP.forEach(([x,z],j)=>{const st=at(x,z);const y=st.find(t=>t.c==='Y');if(!y)throw 'noY';const n=y.n;
  let o;if(n[1]===1)o=0;else{const d=[x,1,z];const U=[0,1,0];const cr=[U[1]*n[2]-U[2]*n[1],U[2]*n[0]-U[0]*n[2],U[0]*n[1]-U[1]*n[0]];const sg=cr[0]*d[0]+cr[1]*d[1]+cr[2]*d[2];o=sg<0?1:2;}
  co.push(o);csrc.push(y.pc);});
 EP.forEach(([x,z],j)=>{const st=at(x,z);const y=st.find(t=>t.c==='Y');if(!y)throw 'noY';eo.push(y.n[1]===1?0:1);esrc.push(y.pc);});
 return {co,eo,csrc,esrc};}
const CK=CP.map(([x,z])=>x+',1,'+z),EK=EP.map(([x,z])=>x+',1,'+z);
function effect(seq){const s=c.apply(c.solved(),seq);if(!c.f2lOK(s)||(c.centersOK&&!c.centersOK(s)))return null;
 const r=read(s);return {cs:r.csrc.map(k=>CK.indexOf(k)),ct:r.co,es:r.esrc.map(k=>EK.indexOf(k)),et:r.eo};}
// state index: co[0..3] (sum%3==0) eo[0..3] (even)
const STATES=[];for(let a=0;a<81;a++){const co=[a%3,(a/3|0)%3,(a/9|0)%3,(a/27|0)%3];if(co.reduce((x,y)=>x+y)%3)continue;
 for(let b=0;b<16;b++){const eo=[b&1,b>>1&1,b>>2&1,b>>3&1];if(eo.reduce((x,y)=>x+y)%2)continue;STATES.push({co,eo});}}
const sk=st=>st.co.join('')+st.eo.join('');const SIDX={};STATES.forEach((s,i)=>SIDX[sk(s)]=i);
function applyE(e,st){return {co:e.cs.map((src,j)=>(st.co[src]+e.ct[j])%3),eo:e.es.map((src,j)=>(st.eo[src]+e.et[j])%2)};}
const UE=effect(c.parse('U'));
const Upow=i=>{let s=i;return [s,...[1,2,3].map(()=>s=SIDX[sk(applyE(UE,STATES[s]))])];};
const UORB=STATES.map((_,i)=>Upow(i));
// classes mod U
const CLS=new Array(STATES.length).fill(-1);const REP=[];
STATES.forEach((_,i)=>{if(CLS[i]>=0)return;const k=REP.length;REP.push(i);for(const j of UORB[i])CLS[j]=k;});
const W=REP.map((_,k)=>CLS.filter(x=>x===k).length/STATES.length);
const SOLVED=CLS[SIDX['00000000']];
module.exports={c,ALGS,mirror,effect,read,STATES,SIDX,sk,applyE,UORB,CLS,REP,W,SOLVED};
if(require.main===module){
 console.log('states',STATES.length,'classes',REP.length,'solved class',SOLVED);
 // validate: each alg's case state should be solved by its effect
 let bad=0;for(const n in ALGS){const seq=c.parse(ALGS[n]);const e=effect(seq);if(!e){console.log('nof2l',n);bad++;continue;}
  const s0=c.apply(c.solved(),c.invSeq(seq));const r=read(s0);const out=applyE(e,{co:r.co,eo:r.eo});
  if(out.co.some(x=>x)||out.eo.some(x=>x)){bad++;console.log('model fail',n);}}
 // random composite check vs simulator
 for(let t=0;t<300;t++){const ks=Object.keys(ALGS);let s=c.solved();let st={co:[0,0,0,0],eo:[0,0,0,0]};
  for(let r=0;r<4;r++){const a=ks[Math.random()*ks.length|0];let seq=c.parse(ALGS[a]);if(Math.random()<.5)seq=mirror(seq);if(Math.random()<.5)seq=c.invSeq(seq);
   const u=c.parse(['U','U2',"U'",'U'][r]);seq=[...u,...seq];s=c.apply(s,seq);st=applyE(effect(seq),st);}
  const r=read(s);if(sk(r)!==sk(st)){bad++;if(bad<5)console.log('composite mismatch',sk(r),sk(st));}}
 const mcount=Object.values(ALGS).filter(a=>!effect(mirror(c.parse(a)))).length;
 console.log('validation bad',bad,'mirror non-f2l',mcount,'class weights sum',W.reduce((a,b)=>a+b).toFixed(4));
}
