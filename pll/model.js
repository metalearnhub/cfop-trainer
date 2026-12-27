const c=require('../src/cube.js');const {MINE}=require('./verify.js');
const MIR={R:'L',L:'R',r:'l',l:'r'};
function mirror(seq){return seq.map(m=>{let b=MIR[m.b]||m.b;let q=m.q===2?2:-m.q;if(b==='M'||b==='x')q=m.q;return {b,q,t:b+(q===2?'2':(q===-1?"'":''))};});}
const CP=[[1,1],[1,-1],[-1,-1],[-1,1]],EP=[[1,0],[0,-1],[-1,0],[0,1]];
const CK=CP.map(([x,z])=>x+',1,'+z),EK=EP.map(([x,z])=>x+',1,'+z);
const CENT=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function homeOK(s){const ix=c.index(s);return CENT.every(n=>{const t=ix[c.key(n,n)];return t&&t.pc===n.join(',');});}
// read where every LL piece came from
function read(s){const cp=[],ep=[];
 for(const k of CK){const t=s.find(t=>t.pc&&t.p.join(',')===k);cp.push(CK.indexOf(t.pc));}
 for(const k of EK){const t=s.find(t=>t.p.join(',')===k);ep.push(EK.indexOf(t.pc));}return {cp,ep};}
function effect(seq){const s=c.apply(c.solved(),seq);if(!homeOK(s)||!c.f2lOK(s)||!c.topDone(s))return null;return read(s);}
// states: cp,ep permutations with equal parity
const perms=[];(function g(a,r){if(!r.length){perms.push(a);return;}r.forEach((x,i)=>g([...a,x],r.filter((_,j)=>j!==i)));})([],[0,1,2,3]);
const par=p=>{let n=0;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(p[i]>p[j])n++;return n%2;};
const STATES=[];for(const a of perms)for(const b of perms)if(par(a)===par(b))STATES.push({cp:a,ep:b});
const sk=s=>s.cp.join('')+s.ep.join('');const SIDX={};STATES.forEach((s,i)=>SIDX[sk(s)]=i);const NS=STATES.length;
const applyE=(e,st)=>({cp:e.cp.map(j=>st.cp[j]),ep:e.ep.map(j=>st.ep[j])});
const UE=effect(c.parse('U'));
const Up=[0,1,2,3].map(k=>STATES.map((_,i)=>{let s=STATES[i];for(let t=0;t<k;t++)s=applyE(UE,s);return SIDX[sk(s)];}));
const SOLVED=SIDX['01230123'];const GOAL=[0,1,2,3].map(k=>Up[k][SOLVED]); // solved up to final AUF
const finalCost=new Array(NS).fill(Infinity);GOAL.forEach((g,k)=>finalCost[g]=k?1:0);
const len=seq=>seq.filter(m=>!'xyz'.includes(m.b)).length;
function mk(name,seq){const e=effect(seq);if(!e)return null;return {name,seq,alg:seq.map(m=>m.t).join(' '),len:len(seq),tr:STATES.map(s=>SIDX[sk(applyE(e,s))])};}
module.exports={c,MINE,mirror,read,effect,STATES,SIDX,sk,NS,Up,SOLVED,GOAL,finalCost,len,mk,applyE};
if(require.main===module){
 // check model against the simulator on random sequences of PLLs
 let bad=0;const ks=Object.keys(MINE);
 for(let t=0;t<300;t++){let s=c.solved();let st=STATES[SOLVED];
  for(let r=0;r<4;r++){let seq=c.parse(MINE[ks[Math.random()*ks.length|0]]);if(Math.random()<.5)seq=mirror(seq);if(Math.random()<.5)seq=c.invSeq(seq);
   seq=[...c.parse(['U','U2',"U'",'U'][r]),...seq];const e=effect(seq);if(!e){bad++;console.log('bad eff');continue;}c.apply(s,seq);st=applyE(e,st);}
  if(sk(read(s))!==sk(st))bad++;}
 console.log('states',NS,'model mismatches',bad,'mirrors ok',ks.every(k=>effect(mirror(c.parse(MINE[k])))));
}
