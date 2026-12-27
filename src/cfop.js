// ---- CFOP solver: scramble, cross, F2L (shared by page and tests) ----
const SOLVED_IX=(()=>{const m={};solved().forEach((t,i)=>{m[key(t.p,t.n)]=i;});return m;})();
const FACE_MOVES=[];for(const f of 'UDFBRL')for(const s of ['',"'",'2'])FACE_MOVES.push(f+s);
// facelet permutation for each face move: slot i goes to PERM[m][i]
const PERM={};for(const m of FACE_MOVES){const s=apply(solved(),parse(m));const p=new Int16Array(54);for(const t of s)p[t.id]=SOLVED_IX[key(t.p,t.n)];PERM[m]=p;}
const slotOf=t=>SOLVED_IX[key(t.p,t.n)];
const COLN={W:'white',Y:'yellow',G:'green',B:'blue',O:'orange',R:'red'};
const isCenter=pc=>pc.split(',').filter(v=>v==='0').length===2;
const pieceStickers=(s,pc)=>s.filter(t=>t.pc===pc);
const centerCol=(s,n)=>at(s,n,n).c;
// random-move scramble: no face twice in a row, no R L R style repeats on one axis
function scramble(n,rnd){rnd=rnd||Math.random;const ax={U:0,D:0,R:1,L:1,F:2,B:2};const out=[];
 while(out.length<n){const f='UDRLFB'[Math.floor(rnd()*6)];const l=out[out.length-1],l2=out[out.length-2];
  if(l&&l[0]===f)continue;if(l&&l2&&ax[l[0]]===ax[f]&&ax[l2[0]]===ax[f])continue;
  out.push(f+['',"'",'2'][Math.floor(rnd()*3)]);}
 return out.join(' ');}
// breadth-first search on a few tracked stickers (by slot), all must reach their home slot
function trackBFS(slots,homes,moves,maxD){const goal=slots.every((v,i)=>v===homes[i]);if(goal)return [];
 const k=a=>a.join(',');const seen=new Set([k(slots)]);let front=[{a:slots,path:[]}];
 for(let d=0;d<maxD;d++){const nf=[];
  for(const f of front)for(const m of moves){const last=f.path[f.path.length-1];if(last&&last[0]===m[0])continue;
   const P=PERM[m];const a=f.a.map(v=>P[v]);const kk=k(a);if(seen.has(kk))continue;seen.add(kk);
   const path=[...f.path,m];if(a.every((v,i)=>v===homes[i]))return path;nf.push({a,path});}
  front=nf;}
 return null;}
// ---- cross on the white (bottom) face, one edge at a time ----
function whiteEdges(s){return [...new Set(s.filter(t=>t.c==='W'&&!isCenter(t.pc)&&t.pc.split(',').filter(v=>v==='0').length===1).map(t=>t.pc))];}
function edgeOther(s,pc){return pieceStickers(s,pc).find(t=>t.c!=='W');}
const FACE_OF=n=>({'0,1,0':'top','0,-1,0':'bottom','0,0,1':'front','0,0,-1':'back','1,0,0':'right','-1,0,0':'left'})[n.join(',')];
function posName(p){const parts=[];if(p[1]===1)parts.push('top');if(p[1]===-1)parts.push('bottom');
 const h=[p[2]===1?'front':p[2]===-1?'back':'',p[0]===1?'right':p[0]===-1?'left':''].filter(Boolean).join('-');
 if(p[1]===0)return 'middle layer, '+h;return parts.join('')+' layer, '+h;}
function crossEdgeRead(s,pc){const w=pieceStickers(s,pc).find(t=>t.c==='W');const o=edgeOther(s,pc);
 const where=w.p[1]===1?(w.n[1]===1?'on top, white facing up':'on top, white facing '+FACE_OF(w.n)):
  w.p[1]===0?'in the middle layer, white facing '+FACE_OF(w.n):
  (w.n[1]===-1?'on the bottom, under the '+COLN[centerCol(s,o.n)]+' center':'on the bottom but flipped, white facing '+FACE_OF(w.n));
 return {name:'white-'+COLN[o.c],col:o.c,where,home:COLN[o.c]};}
function solveCross(s0){const s=clone(s0);const steps=[];
 const edges=whiteEdges(s);const done=[];
 const homeSlot=pc=>{const w=solved().find(t=>t.pc===pc&&t.c==='W');return SOLVED_IX[key(w.p,w.n)];};
 // the white sticker of each edge, found by id
 const wid={};for(const pc of edges)wid[pc]=s.find(t=>t.pc===pc&&t.c==='W').id;
 while(done.length<4){let best=null;
  for(const pc of edges){if(done.includes(pc))continue;
   const tr=[...done,pc];const cur=tr.map(p=>slotOf(s.find(t=>t.id===wid[p])));const homes=tr.map(homeSlot);
   const path=trackBFS(cur,homes,FACE_MOVES,8);if(path&&(!best||path.length<best.path.length))best={pc,path};}
  if(!best)throw new Error('cross search failed');
  const read=crossEdgeRead(s,best.pc);
  steps.push({kind:'cross',pc:best.pc,read,alg:best.path.join(' '),placed:[...done]});
  apply(s,parse(best.path.join(' ')));
  done.push(best.pc);}
 return {steps,state:s};}
function crossOK(s){return whiteEdges(s).every(pc=>pieceStickers(s,pc).every(t=>t.c===centerCol(s,t.n)));}
// ---- F2L ----
// slot pieces by colors, read from the current centers
function pieceByCols(s,cols){const want=[...cols].sort().join('');const by={};for(const t of s)(by[t.pc]||(by[t.pc]=[])).push(t);
 for(const pc in by){if(by[pc].map(t=>t.c).sort().join('')===want)return pc;}return null;}
function pairSolved(s,a,b){const c=pieceByCols(s,['W',a,b]),e=pieceByCols(s,[a,b]);
 return [c,e].every(pc=>pieceStickers(s,pc).every(t=>t.c===centerCol(s,t.n)));}
const SLOT_PAIRS=[['G','O'],['O','B'],['B','R'],['R','G']];
const ROTS=['',"y","y2","y'"];
// whole-cube turn that brings the pair's slot to front-right
function rotFor(s,a,b){for(const r of ROTS){const t=r?apply(clone(s),parse(r)):s;const F=centerCol(t,[0,0,1]),R=centerCol(t,[1,0,0]);if(F===a&&R===b||F===b&&R===a)return {r,t};}return null;}
const UL_OR_FR=p=>p[1]===1||(p[0]===1&&p[2]===1);
// key for the table: slot of the corner's white sticker + slot of the edge sticker that has the front center's color
function f2lKey(t){const F=centerCol(t,[0,0,1]),R=centerCol(t,[1,0,0]);
 const c=pieceByCols(t,['W',F,R]),e=pieceByCols(t,[F,R]);const cw=pieceStickers(t,c).find(x=>x.c==='W');const ef=pieceStickers(t,e).find(x=>x.c===F);
 return {key:slotOf(cw)+','+slotOf(ef),cp:cw.p,ep:ef.p,ok:UL_OR_FR(cw.p)&&UL_OR_FR(ef.p),c,e,cw,ef,F,R};}
function f2lRead(t,k){const cw=k.cw,ef=k.ef;
 const corner=cw.p[1]===1?(cw.n[1]===1?'corner on top, white facing up':'corner on top, white facing '+FACE_OF(cw.n)):
  (cw.n[1]===-1?'corner in its slot':'corner in its slot but twisted, white facing '+FACE_OF(cw.n));
 const eo=pieceStickers(t,k.e).find(x=>x!==ef);
 const edge=ef.p[1]===1?'edge on top':(ef.n[2]===1?'edge in its slot':'edge in its slot but flipped');
 let rel='';if(cw.p[1]===1&&ef.p[1]===1){const cs=pieceStickers(t,k.c).filter(x=>x.c!=='W');
  // a pair is joined when the corner and edge sit side by side with matching colors touching
  const adj=Math.abs(cw.p[0]-ef.p[0])+Math.abs(cw.p[2]-ef.p[2])===1;
  if(adj){const touch=[ef,eo].every(x=>cs.some(c=>c.c===x.c&&c.n.join()===x.n.join()));rel=touch?'They are already joined as a pair.':'They sit side by side but don’t match yet.';}
  else rel='They are apart.';}
 return corner[0].toUpperCase()+corner.slice(1)+'. '+edge[0].toUpperCase()+edge.slice(1)+'.'+(rel?' '+rel:'');}
let F2L_TABLE=typeof __F2L_TABLE__!=='undefined'?__F2L_TABLE__:null;
function setF2LTable(t){F2L_TABLE=t;}
function solveF2L(s0){const s=clone(s0);const steps=[];let guard=0;
 const todo=()=>SLOT_PAIRS.filter(([a,b])=>!pairSolved(s,a,b));
 while(todo().length&&guard++<12){let best=null;
  for(const [a,b] of todo()){const rt=rotFor(s,a,b);const k=f2lKey(rt.t);if(!k.ok)continue;const alg=F2L_TABLE[k.key];if(alg===undefined)continue;
   const len=alg?alg.split(' ').length:0;const cost=len*10+(rt.r?(rt.r==='y2'?2:1):0);
   if(!best||cost<best.cost)best={a,b,rot:rt.r,alg,k,cost,t:rt.t};}
  if(best){const read=f2lRead(best.t,best.k);
   steps.push({kind:'f2l',pair:[best.a,best.b],rot:best.rot,alg:best.alg,read,solvedBefore:SLOT_PAIRS.filter(([a,b])=>pairSolved(s,a,b))});
   if(best.rot)apply(s,parse(best.rot));apply(s,parse(best.alg));
   if(!pairSolved(s,best.a,best.b))throw new Error('pair not solved');continue;}
  // every pair left has a piece stuck in another slot: take it out with R U R'
  let ex=null;
  for(const [a,b] of todo()){const k0=f2lKey(rotFor(s,a,b).t);const stuck=!UL_OR_FR(k0.cw.p)?k0.cw:k0.ef;
   for(const r of ROTS){const t=r?apply(clone(s),parse(r)):clone(s);const st=t.find(x=>x.id===stuck.id);
    if(st.p[0]===1&&st.p[2]===1&&st.p[1]!==1){for(const alg of ["R U R'","R U' R'","R U2 R'"]){const t2=apply(clone(t),parse(alg));
       const free=SLOT_PAIRS.filter(([x,y])=>!pairSolved(t2,x,y)).filter(([x,y])=>{const kk=f2lKey(rotFor(t2,x,y).t);return kk.ok;}).length;
       if(!ex||free>ex.free)ex={a,b,rot:r,alg,free,stuck:stuck.id};}
     break;}}}
  if(!ex)throw new Error('no extraction');
  const piece=s.find(x=>x.id===ex.stuck);const isC=pieceStickers(s,piece.pc).length===3;
  steps.push({kind:'free',pair:[ex.a,ex.b],rot:ex.rot,alg:ex.alg,read:'The '+COLN[ex.a]+'-'+COLN[ex.b]+' '+(isC?'corner':'edge')+' is stuck in a slot where it doesn’t belong. Pop it out to the top first.',solvedBefore:SLOT_PAIRS.filter(([a,b])=>pairSolved(s,a,b))});
  if(ex.rot)apply(s,parse(ex.rot));apply(s,parse(ex.alg));}
 if(todo().length)throw new Error('F2L failed');
 return {steps,state:s};}
if(typeof module!=='undefined')Object.assign(module.exports,{SOLVED_IX,PERM,FACE_MOVES,scramble,trackBFS,solveCross,crossOK,solveF2L,setF2LTable,pairSolved,SLOT_PAIRS,rotFor,f2lKey,f2lRead,slotOf,pieceByCols,pieceStickers,centerCol,COLN,isCenter,crossEdgeRead});
// ---- whole solve: scramble -> cross -> F2L -> OLL -> PLL, as segments for the player ----
const ROUTE_OLL={
 full:(s,A)=>{if(topDone(s))return [];for(const n in A)for(const a of AUF){if(topDone(apply(clone(s),parse((a+' '+A[n]).trim()))))return [{auf:a,name:'OLL '+n,alg:A[n],oll:+n}];}return null;},
 two:s=>twoLook(s).filter(p=>!p.skip).map(p=>({step:p.step,auf:p.auf,name:p.e.name,alg:p.e.alg,k:p.e.k})),
 four:s=>bestRoute(s,SETS.four.algs,SETS.four.runs),three:s=>bestRoute(s,SETS.three.algs,SETS.three.runs),min:s=>bestRoute(s,SETS.two.algs,SETS.two.runs)};
function pllCase(s){if(solvedUpToU(s)>=0)return null;for(const k in PLL_ALGS)for(const a of AUF){if(solvedUpToU(apply(clone(s),parse((a+' '+PLL_ALGS[k]).trim())))>=0)return {k,auf:a};}return null;}
function ollCase(s,A){if(topDone(s))return null;for(const n in A)for(const a of AUF){if(topDone(apply(clone(s),parse((a+' '+A[n]).trim()))))return {n:+n,auf:a};}return null;}
const ROUTE_PLL={
 full:s=>{let best=null;for(const k in PLL_ALGS){const p=pllRoute(s,[{name:k+' perm',alg:PLL_ALGS[k],k}],1);if(!p)continue;
   const c=p.reduce((t,x)=>t+mvLen(parse(x.alg||''))+(x.auf?1:0),0);if(!best||c<best.c)best={p,c};}return best?best.p:null;},
 two:s=>twoLookPLL(s),
 four:s=>pllRoute(s,PLL_SETS.four.algs,PLL_SETS.four.runs),three:s=>pllRoute(s,PLL_SETS.three.algs,PLL_SETS.three.runs),min:s=>pllRoute(s,PLL_SETS.two.algs,PLL_SETS.two.runs)};
function planSolve(sc,opt,A){opt=opt||{};const oh=ROUTE_OLL[opt.oll]?opt.oll:'full',ph=ROUTE_PLL[opt.pll]?opt.pll:'full';
 const segs=[];const start=solved();const s=clone(start);
 segs.push({stage:'scramble',alg:sc,before:clone(s)});apply(s,parse(sc));
 const cr=solveCross(s);cr.steps.forEach((x,i)=>{segs.push({stage:'cross',idx:i+1,alg:x.alg,read:x.read,pc:x.pc,keep:x.placed,before:clone(s)});apply(s,parse(x.alg));});
 if(!crossOK(s))throw new Error('cross');
 const f=solveF2L(s);let pi=0;f.steps.forEach(x=>{if(x.kind==='f2l')pi++;segs.push({stage:'f2l',idx:pi,free:x.kind==='free',auf:x.rot,alg:x.alg,read:x.read,pair:x.pair,keep:x.solvedBefore,before:clone(s)});
  if(x.rot)apply(s,parse(x.rot));apply(s,parse(x.alg));});
 if(!f2lOK(s))throw new Error('f2l');
 const ocase=ollCase(s,A);const op=ROUTE_OLL[oh](s,A);if(!op)throw new Error('oll route');
 if(!op.length)segs.push({stage:'oll',skip:true,alg:'',before:clone(s),ocase});
 op.forEach((x,i)=>{segs.push({stage:'oll',idx:i+1,of:op.length,auf:x.auf,alg:x.alg,name:x.name,step:x.step,k:x.k,oll:x.oll,ocase:i===0?ocase:ollCase(s,A),before:clone(s)});apply(s,parse(((x.auf||'')+' '+x.alg).trim()));});
 if(!topDone(s))throw new Error('oll');
 const pc0=pllCase(s);const pp=ROUTE_PLL[ph](s);if(!pp)throw new Error('pll route');
 if(!pp.filter(x=>!x.final).length)segs.push({stage:'pll',skip:true,alg:'',before:clone(s),pcase:null});
 let r=0;const runs=pp.filter(x=>!x.final).length;
 pp.forEach(x=>{if(x.final){segs.push({stage:'auf',auf:'',alg:x.auf,before:clone(s)});apply(s,parse(x.auf));return;}
  r++;segs.push({stage:'pll',idx:r,of:runs,auf:x.auf,alg:x.alg,name:x.name,step:x.step,k:x.k,pcase:pllCase(s),before:clone(s)});apply(s,parse(((x.auf||'')+' '+x.alg).trim()));});
 if(!isSolved(s))throw new Error('not solved');
 return {segs,start,end:s,oll:oh,pll:ph,ocase,pc0};}
if(typeof module!=='undefined')Object.assign(module.exports,{planSolve,ROUTE_OLL,ROUTE_PLL,pllCase,ollCase});
