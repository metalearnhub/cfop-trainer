// ---- cube model (shared by page and tests) ----
const COL={U:'Y',D:'W',F:'G',B:'B',R:'O',L:'R'};
const FACES={U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1],R:[1,0,0],L:[-1,0,0]};
function solved(){
  const s=[];let id=0;
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    const p=[x,y,z];
    for(const f in FACES){const n=FACES[f];
      if((n[0]&&n[0]===x)||(n[1]&&n[1]===y)||(n[2]&&n[2]===z))
        s.push({p:[x,y,z],n:n.slice(),c:COL[f],id:id++,pc:x+','+y+','+z});
    }
  }
  return s;
}
// move table: axis index, layers (coords), sign: +1 means clockwise seen from +axis
const AX={x:0,y:1,z:2};
const MOVES={
  R:[0,[1],1],L:[0,[-1],-1],U:[1,[1],1],D:[1,[-1],-1],F:[2,[1],1],B:[2,[-1],-1],
  r:[0,[0,1],1],l:[0,[-1,0],-1],u:[1,[0,1],1],d:[1,[-1,0],-1],f:[2,[0,1],1],b:[2,[-1,0],-1],
  M:[0,[0],-1],E:[1,[0],-1],S:[2,[0],1],
  x:[0,[-1,0,1],1],y:[1,[-1,0,1],1],z:[2,[-1,0,1],1]
};
function parse(str){
  return str.replace(/[()]/g,' ').trim().split(/\s+/).filter(Boolean).map(t=>{
    const m=t.match(/^([RLUDFBrludfbMESxyz])(w?)(2?)('?)(2?)$/);
    if(!m) throw new Error('bad move '+t);
    let b=m[1];if(m[2])b=b.toLowerCase();
    const n=(m[3]||m[5])?2:1;const prime=!!m[4];
    return {b,q:n===2?2:(prime?-1:1),t:b+(n===2?'2':'')+(prime&&n!==2?"'":'')};
  });
}
function inv(mv){return {b:mv.b,q:mv.q===2?2:-mv.q,t:mv.b+(mv.q===2?'2':(mv.q===1?"'":''))};}
function invSeq(seq){return seq.slice().reverse().map(inv);}
function rot(v,a,k){ // rotate int vector about axis a by k quarter turns, k>0 = counterclockwise from +axis
  k=((k%4)+4)%4;let [x,y,z]=v;
  for(let i=0;i<k;i++){
    if(a===0){[y,z]=[-z,y];}else if(a===1){[z,x]=[-x,z];}else{[x,y]=[-y,x];}
  }
  return [x,y,z];
}
function inLayer(mv,p){const m=MOVES[mv.b];return m[1].includes(p[m[0]]);}
function apply(s,seq){
  for(const mv of seq){const m=MOVES[mv.b];const k=-m[2]*mv.q; // clockwise = -90deg
    for(const st of s){if(m[1].includes(st.p[m[0]])){st.p=rot(st.p,m[0],k);st.n=rot(st.n,m[0],k);}}
  }
  return s;
}
function clone(s){return s.map(t=>({p:t.p.slice(),n:t.n.slice(),c:t.c,id:t.id,pc:t.pc,tag:t.tag}));}
function key(p,n){return p.join(',')+'|'+n.join(',');}
function index(s){const m={};for(const t of s)m[key(t.p,t.n)]=t;return m;}
function at(s,p,n){return index(s)[key(p,n)];}
// last layer sticker slots, view: front=+z at bottom of diagram, back at top
const LLU=[];for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++)LLU.push([[x,1,z],[0,1,0]]);
const LLS={B:[[1,1,-1],[0,1,-1],[-1,1,-1]].map(p=>[p,[0,0,-1]]),
  F:[[-1,1,1],[0,1,1],[1,1,1]].map(p=>[p,[0,0,1]]),
  L:[[-1,1,-1],[-1,1,0],[-1,1,1]].map(p=>[p,[-1,0,0]]),
  R:[[1,1,1],[1,1,0],[1,1,-1]].map(p=>[p,[1,0,0]])};
// pattern: which LL stickers are yellow. returns {u:[9 bools],F:[3],B:[3],L:[3],R:[3]}
function pattern(s){const ix=index(s);const y=([p,n])=>ix[key(p,n)].c==='Y';
  return {u:LLU.map(y),F:LLS.F.map(y),B:LLS.B.map(y),L:LLS.L.map(y),R:LLS.R.map(y)};}
function patStr(P){return P.u.map(b=>b?1:0).join('')+P.F.map(b=>b?1:0).join('')+P.R.map(b=>b?1:0).join('')+P.B.map(b=>b?1:0).join('')+P.L.map(b=>b?1:0).join('');}
function topDone(s){return pattern(s).u.every(Boolean);}
function edgesDone(s){const u=pattern(s).u;return u[1]&&u[3]&&u[5]&&u[7];}
function centersOK(s){const ix=index(s);return ix[key([0,1,0],[0,1,0])].c==='Y';}
// F2L intact: every sticker not in y=1 layer matches its face center
function f2lOK(s){const ix=index(s);
  for(const t of s){if(t.p[1]===1)continue;
    const cp=t.n.map(v=>v);const c=ix[key(cp,t.n)];if(!c||c.c!==t.c)return false;}
  return ix[key([0,1,0],[0,1,0])].c==='Y';}
const AUF=['', 'U', "U'", 'U2'];
const EDGE_ALGS=[
  {k:'line',name:'Line',alg:"F R U R' U' F'"},
  {k:'l',name:'L shape',alg:"f R U R' U' f'"},
  {k:'dot',name:'Dot',alg:"F R U R' U' F' f R U R' U' f'"}
];
const CORNER_ALGS=[
  {k:'sune',name:'Sune',alg:"R U R' U R U2 R'"},
  {k:'anti',name:'Antisune',alg:"R U2 R' U' R U' R'"},
  {k:'h',name:'H',alg:"R U R' U R U' R' U R U2 R'"},
  {k:'pi',name:'Pi',alg:"R U2 R2 U' R2 U' R2 U2 R"},
  {k:'head',name:'Headlights',alg:"R2 D R' U2 R D' R' U2 R'"},
  {k:'t',name:'T',alg:"r U R' U' r' F R F'"},
  {k:'bow',name:'Bowtie',alg:"F' r U R' U' r' F R"}
];
// find 2-look path from state s. returns [{label,auf,algName,k,moves}]
function twoLook(s){
  const out=[];let cur=clone(s);
  if(!edgesDone(cur)){
    let found=null;
    for(const e of EDGE_ALGS){for(const a of AUF){const seq=parse((a+' '+e.alg).trim());
      const t=apply(clone(cur),seq);if(edgesDone(t)){found={step:1,auf:a,e,seq};break;}}if(found)break;}
    if(!found)throw new Error('no edge alg');
    out.push(found);apply(cur,found.seq);
  }else out.push({step:1,skip:true});
  if(!topDone(cur)){
    let found=null;
    for(const e of CORNER_ALGS){for(const a of AUF){const seq=parse((a+' '+e.alg).trim());
      const t=apply(clone(cur),seq);if(topDone(t)){found={step:2,auf:a,e,seq};break;}}if(found)break;}
    if(!found)throw new Error('no corner alg');
    out.push(found);apply(cur,found.seq);
  }else out.push({step:2,skip:true});
  return out;
}
// Sune-only rule for corners (edges oriented): returns list of {auf,seq}
// rule: one corner up -> put it front-left. none/two -> put a corner so its yellow faces left at front-left.
const SUNE="R U R' U R U2 R'";
function cornerUp(s,x,z){return at(s,[x,1,z],[0,1,0]).c==='Y';}
function suneRule(s){const ups=[[-1,1],[1,1],[1,-1],[-1,-1]].filter(([x,z])=>cornerUp(s,x,z)).length;
  if(ups===1) return cornerUp(s,-1,1);
  return at(s,[-1,1,1],[-1,0,0]).c==='Y';}
function suneOnly(s){const out=[];let cur=clone(s);let guard=0;
  while(!topDone(cur)&&guard++<6){let ok=null;
    for(const a of AUF){const t=a?apply(clone(cur),parse(a)):clone(cur);if(suneRule(t)){ok=a;break;}}
    if(ok===null)return null;
    const seq=parse((ok+' '+SUNE).trim());out.push({auf:ok,seq});apply(cur,seq);
  }
  return topDone(cur)?out:null;
}

// ---- fewer-algorithm routes ----
const FRU="F R U R' U' F'";
const ANTI="R U2 R' U' R U' R'";
// 2-alg edge rule: dot any angle; L with yellow edges back+left; line left-right
function fruRule(s){const u=pattern(s).u;const n=[u[1],u[3],u[5],u[7]].filter(Boolean).length;
  return n===0||(n===2&&((u[3]&&u[5])||(u[1]&&u[3])));}
function fruEdges(s){const out=[];const cur=clone(s);let g=0;
  while(!edgesDone(cur)&&g++<4){const a=AUF.find(x=>fruRule(x?apply(clone(cur),parse(x)):cur));if(a===undefined)return null;
    const seq=parse((a+' '+FRU).trim());out.push({auf:a,name:'Alg A',alg:FRU,seq});apply(cur,seq);}
  return edgesDone(cur)?out:null;}
function twoAlgRule(s){const e=fruEdges(s);if(!e)return null;const cur=clone(s);for(const x of e)apply(cur,x.seq);
  const c=suneOnly(cur);if(!c)return null;
  return [...e.map(x=>({step:1,auf:x.auf,name:'Alg A',alg:FRU})),...c.map(x=>({step:2,auf:x.auf,name:'Sune',alg:SUNE}))];}
function bfs(s,algs,goal,max){if(goal(s))return [];let front=[{s,path:[]}];
  for(let d=0;d<max;d++){const nf=[];for(const f of front)for(const e of algs)for(const a of AUF){
    const seq=parse((a+' '+e.alg).trim());const t=apply(clone(f.s),seq);const p=[...f.path,{auf:a,name:e.name,alg:e.alg,seq}];
    if(goal(t))return p;nf.push({s:t,path:p});}front=nf;}
  return null;}
const FOUR_E=[{name:'Line alg',alg:FRU},{name:'L alg',alg:"f R U R' U' f'"}];
const FOUR_C=[{name:'Sune',alg:SUNE},{name:'Antisune',alg:ANTI}];
function fourAlgRule(s){const e=bfs(s,FOUR_E,edgesDone,2);if(!e)return null;const cur=clone(s);for(const x of e)apply(cur,x.seq);
  const c=bfs(cur,FOUR_C,topDone,2);if(!c)return null;
  return [...e.map(x=>({step:1,auf:x.auf,name:x.name,alg:x.alg})),...c.map(x=>({step:2,auf:x.auf,name:x.name,alg:x.alg}))];}

// best order for a fixed set of algorithms: fewest moves (AUF counts 1), at most maxRuns runs
const mvLen=seq=>seq.filter(m=>!'xyz'.includes(m.b)).length;
function bestRoute(s,algs,maxRuns){
  const P=algs.map(a=>({...a,seq:parse(a.alg)}));const A=AUF.map(u=>u?parse(u):[]);
  if(topDone(s))return [];
  let best=null;const seen=new Map();let front=[{s,cost:0,path:[]}];seen.set(patStr(pattern(s)),0);
  for(let r=1;r<=maxRuns;r++){const next=new Map();
    for(const f of front)for(let ai=0;ai<4;ai++)for(const a of P){
      const cost=f.cost+mvLen(a.seq)+(ai?1:0);if(best&&cost>=best.cost)continue;
      const st=apply(clone(f.s),[...A[ai],...a.seq]);const path=[...f.path,{run:r,auf:AUF[ai],name:a.name,alg:a.alg,seq:[...A[ai],...a.seq]}];
      if(topDone(st)){if(!best||cost<best.cost)best={cost,path};continue;}
      const k=patStr(pattern(st));const old=seen.get(k);if(old!==undefined&&old<=cost)continue;seen.set(k,cost);
      const n=next.get(k);if(!n||n.cost>cost)next.set(k,{s:st,cost,path});}
    front=[...next.values()];}
  return best?best.path:null;}
const SETS={
  four:{algs:[{name:'Line alg',alg:FRU},{name:'L alg',alg:"f R U R' U' f'"},{name:'Sune',alg:SUNE},{name:'Antisune',alg:ANTI}],runs:3},
  three:{algs:[{name:'Sune',alg:SUNE},{name:'L alg',alg:"f R U R' U' f'"},{name:'L back',alg:"f U R U' R' f'"}],runs:3},
  two:{algs:[{name:'Alg A',alg:FRU},{name:'Sune',alg:SUNE}],runs:4}
};
const fourAlg=s=>bestRoute(s,SETS.four.algs,SETS.four.runs);
const threeAlg=s=>bestRoute(s,SETS.three.algs,SETS.three.runs);
const twoAlg=s=>bestRoute(s,SETS.two.algs,SETS.two.runs);
if(typeof module!=='undefined')module.exports={solved,parse,inv,invSeq,apply,clone,pattern,patStr,topDone,edgesDone,f2lOK,centersOK,twoLook,suneOnly,EDGE_ALGS,CORNER_ALGS,AUF,MOVES,at,index,key,SUNE,FRU,ANTI,twoAlg,fourAlg,threeAlg,twoAlgRule,fourAlgRule,bestRoute,SETS,mvLen,fruEdges,bfs};

// ---- PLL ----
const PLL_ALGS={
Aa:"x R' U R' D2 R U' R' D2 R2 x'",Ab:"x R2 D2 R U R' D2 R U' R x'",E:"x' R U' R' D R U R' D' R U R' D R U' R' D' x",
F:"R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",Ga:"R2 U R' U R' U' R U' R2 U' D R' U R D'",Gb:"R' U' R U D' R2 U R' U R U' R U' R2 D",
Gc:"R2 U' R U' R U R' U R2 U D' R U' R' D",Gd:"R U R' U' D R2 U' R U' R' U R' U R2 D'",H:"M2 U M2 U2 M2 U M2",
Ja:"x R2 F R F' R U2 r' U r U2 x'",Jb:"R U R' F' R U R' U' R' F R2 U' R'",Na:"R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",
Nb:"R' U R U' R' F' U' F R U R' F R' F' R U' R",Ra:"R U' R' U' R U R D R' U' R D' R' U2 R'",Rb:"R2 F R U R U' R' F' R U2 R' U2 R",
T:"R U R' U' R' F R2 U' R' U' R U R' F'",Ua:"M2 U M U2 M' U M2",Ub:"M2 U' M U2 M' U' M2",V:"R U' R U R' D R D' R U' D R2 U R2 D' R2",
Y:"F R U' R' U' R U R' F' R U R' U' R' F R F'",Z:"M' U M2 U M2 U M' U2 M2"};
function isSolved(s){const ix=index(s);for(const t of s){const c=ix[key(t.n,t.n)];if(!c||c.c!==t.c)return false;}return true;}
const UQ=[[],parse('U'),parse('U2'),parse("U'")];
function solvedUpToU(s){for(let k=0;k<4;k++){if(isSolved(apply(clone(s),UQ[k])))return k;}return -1;}
function sideCols(s){const ix=index(s);const o={};for(const f of ['F','R','B','L'])o[f]=LLS[f].map(([p,n])=>ix[key(p,n)].c);return o;}
const sideKey=s=>{const o=sideCols(s);return o.F.join('')+o.R.join('')+o.B.join('')+o.L.join('');};
function cornersOK(s){const ix=index(s);const cen=n=>ix[key(n,n)].c;
 for(let k=0;k<4;k++){const t=apply(clone(s),UQ[k]);const j=index(t);let ok=true;
  for(const f of ['F','R','B','L']){const a=LLS[f];for(const i of [0,2]){const [p,n]=a[i];if(j[key(p,n)].c!==cen(n))ok=false;}}if(ok)return true;}return false;}
const lastTurn=k=>({final:true,auf:AUF[[0,1,3,2][k]]||'',name:'Last turn',alg:''});
// fewest moves with a set of algorithms, at most maxRuns runs, finishing with the top turn
function pllRoute(s,algs,maxRuns){
 const P=algs.map(a=>({...a,seq:parse(a.alg)}));const A=AUF.map(u=>u?parse(u):[]);
 const k0=solvedUpToU(s);if(k0>=0)return k0?[lastTurn(k0)]:[];
 let best=null;const seen=new Map([[sideKey(s),0]]);let front=[{s,cost:0,path:[]}];
 for(let r=1;r<=maxRuns;r++){const next=new Map();
  for(const f of front)for(let ai=0;ai<4;ai++)for(const a of P){
   const cost=f.cost+mvLen(a.seq)+(ai?1:0);if(best&&cost>=best.cost)continue;
   const st=apply(clone(f.s),[...A[ai],...a.seq]);const path=[...f.path,{run:r,auf:AUF[ai],name:a.name,alg:a.alg}];
   const k=solvedUpToU(st);if(k>=0){const c2=cost+(k?1:0);if(!best||c2<best.cost)best={cost:c2,path:k?[...path,lastTurn(k)]:path};continue;}
   const sk=sideKey(st);const old=seen.get(sk);if(old!==undefined&&old<=cost)continue;seen.set(sk,cost);
   const n=next.get(sk);if(!n||n.cost>cost)next.set(sk,{s:st,cost,path});}
  front=[...next.values()];}
 return best?best.path:null;}
const PLL_CORNERS=[{k:'T',name:'T perm',alg:PLL_ALGS.T},{k:'Y',name:'Y perm',alg:PLL_ALGS.Y}];
const PLL_EDGES=[{k:'Ua',name:'Ua perm',alg:PLL_ALGS.Ua},{k:'Ub',name:'Ub perm',alg:PLL_ALGS.Ub},{k:'H',name:'H perm',alg:PLL_ALGS.H},{k:'Z',name:'Z perm',alg:PLL_ALGS.Z}];
// 2-look PLL: corners with T or Y, then edges with Ua, Ub, H or Z, then the last top turn
function twoLookPLL(s){const out=[];let cur=clone(s);
 if(!cornersOK(cur)){let f=null;for(const e of PLL_CORNERS){for(const a of AUF){const seq=parse((a+' '+e.alg).trim());if(cornersOK(apply(clone(cur),seq))){f={step:1,auf:a,name:e.name,alg:e.alg,k:e.k,seq};break;}}if(f)break;}
  if(!f)throw new Error('no corner perm');out.push(f);apply(cur,f.seq);}
 if(solvedUpToU(cur)<0){let f=null;for(const e of PLL_EDGES){for(const a of AUF){const seq=parse((a+' '+e.alg).trim());if(solvedUpToU(apply(clone(cur),seq))>=0){f={step:2,auf:a,name:e.name,alg:e.alg,k:e.k,seq};break;}}if(f)break;}
  if(!f)throw new Error('no edge perm');out.push(f);apply(cur,f.seq);}
 const k=solvedUpToU(cur);if(k)out.push(lastTurn(k));return out;}
const PLL_SETS={
 four:{algs:['Aa','Ja','Jb','Ua'].map(k=>({name:k+' perm',alg:PLL_ALGS[k]})),runs:2},
 three:{algs:['Aa','Ja','Ua'].map(k=>({name:k+' perm',alg:PLL_ALGS[k]})),runs:3},
 two:{algs:['Aa','Ua'].map(k=>({name:k+' perm',alg:PLL_ALGS[k]})),runs:4}
};
if(typeof module!=='undefined')Object.assign(module.exports,{PLL_ALGS,isSolved,solvedUpToU,sideCols,cornersOK,pllRoute,twoLookPLL,PLL_SETS,PLL_CORNERS,PLL_EDGES,LLS});
