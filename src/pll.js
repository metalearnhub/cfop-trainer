// ================= PLL =================
const PLL_GROUPS=[
 {k:'edges',name:'Edges only',ids:['Ua','Ub','H','Z'],tip:'All 4 sides have matching corners (headlights or a bar). Only the edges move.'},
 {k:'corners',name:'Corners only',ids:['Aa','Ab','E'],tip:'Every edge already matches its side. Only the corners move.'},
 {k:'adj',name:'Swap two neighbour corners',ids:['T','F','Ja','Jb','Ra','Rb','Ga','Gb','Gc','Gd'],tip:'Exactly one side has matching corners: headlights, or a full bar.'},
 {k:'diag',name:'Swap diagonal corners',ids:['Y','V','Na','Nb'],tip:'No side has matching corners, and some edges are out of place too.'}
];
const PLL_TIP={
 Ua:'One solid bar. Headlights on the other 3 sides. 3 edges cycle.',Ub:'One solid bar. Headlights on the other 3 sides. 3 edges cycle the other way.',
 H:'Headlights on all 4 sides. Each middle is the opposite side’s color.',Z:'Headlights on all 4 sides. Each middle is a neighbouring side’s color.',
 Aa:'Edges all match. Headlights on just one side. 3 corners cycle.',Ab:'Edges all match. Headlights on just one side. 3 corners cycle the other way.',
 E:'Edges all match. No headlights on any side.',
 T:'Headlights on one side, and a 2-piece block reaching out from each end of them.',F:'One solid bar. No headlights or blocks anywhere else.',
 Ja:'One solid bar, and a 2-piece block on each of the other 3 sides.',Jb:'One solid bar, and a 2-piece block on each of the other 3 sides (mirror of Ja).',
 Ra:'Headlights, plus one 2-piece block that touches them.',Rb:'Headlights, plus one 2-piece block that touches them (mirror of Ra).',
 Ga:'Headlights, plus one 2-piece block that does not touch them.',Gb:'Headlights, plus one 2-piece block that does not touch them.',
 Gc:'Headlights, plus one 2-piece block that does not touch them.',Gd:'Headlights, plus one 2-piece block that does not touch them.',
 Y:'No headlights. Two 2-piece blocks on neighbouring sides that don’t meet.',V:'No headlights. Two 2-piece blocks that meet at one corner.',
 Na:'A 2-piece block on every side, all on the same end. Rare.',Nb:'A 2-piece block on every side, the other way round from Na. Rare.'};
const PLL_PROB={Aa:18,Ab:18,E:36,F:18,Ga:18,Gb:18,Gc:18,Gd:18,H:72,Ja:18,Jb:18,Na:72,Nb:72,Ra:18,Rb:18,T:18,Ua:18,Ub:18,V:18,Y:18,Z:36};
const PCASES={};for(const g of PLL_GROUPS)for(const k of g.ids)PCASES[k]={k,g,alg:PLL_ALGS[k]};
const PLL_KEYS=Object.keys(PCASES);
// show each case from the angle where the fewest pieces are out of place (Z perm's algorithm ends a quarter turn off)
const misplaced=s=>s.filter(t=>t.p[1]===1&&t.p.join(',')!==t.pc).length;
const PBASE={};
function pBase(k){if(PBASE[k])return PBASE[k];let best=null;
 for(const u of ['','U','U2',"U'"]){const s=solved();if(u)apply(s,parse(u));apply(s,invSeq(parse(PLL_ALGS[k])));if(!best||misplaced(s)<misplaced(best))best=s;}
 return PBASE[k]=best;}
const pState=(k,aufK)=>{const s=clone(pBase(k));if(aufK)apply(s,parse(['','U','U2',"U'"][aufK]));return tag(s,'full');};
const SIDE_NAME={F:'Front',R:'Right',B:'Back',L:'Left'};
function sideFeat(cols){const [l,m,r]=cols;return l===m&&m===r?'bar':l===r?'headlights':l===m?'block on the left':m===r?'block on the right':'';}
function sideRead(s){const o=sideCols(s);return ['L','F','R','B'].map(f=>{const t=sideFeat(o[f]);return t?SIDE_NAME[f]+': '+t:null;}).filter(Boolean).join(' · ')||'No headlights, bars or blocks';}
// where each top piece goes when the algorithm is done (case states built from the algorithm end exactly solved)
function pllArrows(s){const cubies={};for(const t of s)if(t.p[1]===1&&(t.p[0]||t.p[2]))cubies[t.p.join(',')]=t.pc;
 const moves=[];for(const k in cubies){const home=cubies[k];if(home!==k)moves.push([k.split(',').map(Number),home.split(',').map(Number)]);}return moves;}
function cycleDir(moves,corner){const m=moves.filter(([a])=>(Math.abs(a[0])+Math.abs(a[2])===2)===corner);if(m.length!==3)return '';
 const [a,b]=[m[0][0],m[0][1]];const c3=m.find(([x])=>x.join()===b.join())[1];const cr=(b[0]-a[0])*(c3[2]-a[2])-(b[2]-a[2])*(c3[0]-a[0]);return cr>0?'clockwise':'counter-clockwise';}
function pllDiag(s,arrows,cls){const T=9,G=3,A=T+G,cell=(100-2*A)/3;const o=sideCols(s);let r='';
 for(let i=0;i<9;i++){const x=A+(i%3)*cell,y=A+Math.floor(i/3)*cell;r+=`<rect x="${x+1.2}" y="${y+1.2}" width="${cell-2.4}" height="${cell-2.4}" rx="3" fill="#ffd500"/>`;}
 const strip=(cols,fn)=>cols.forEach((c,i)=>{const [x,y,w,h]=fn(i);r+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${COLORS[c]}"/>`;});
 strip(o.B.slice().reverse(),i=>[A+i*cell+1.2,1,cell-2.4,T-1]);strip(o.F,i=>[A+i*cell+1.2,100-T,cell-2.4,T-1]);
 strip(o.L,i=>[1,A+i*cell+1.2,T-1,cell-2.4]);strip(o.R.slice().reverse(),i=>[100-T,A+i*cell+1.2,T-1,cell-2.4]);
 if(arrows){const mv=pllArrows(s);const ctr=p=>[A+(p[0]+1)*cell+cell/2,A+(p[2]+1)*cell+cell/2];const done=new Set();
  const head=(x,y,ux,uy)=>`<path d="M${x} ${y}L${x-ux*6-uy*3.6} ${y-uy*6+ux*3.6}L${x-ux*6+uy*3.6} ${y-uy*6-ux*3.6}Z" fill="#14161b"/>`;
  for(const [a,b] of mv){const ka=a.join(),kb=b.join();if(done.has(kb+'>'+ka))continue;done.add(ka+'>'+kb);
   const two=mv.some(([x,y])=>x.join()===kb&&y.join()===ka);let [x1,y1]=ctr(a),[x2,y2]=ctr(b);const d=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/d,uy=(y2-y1)/d;
   x1+=ux*5;y1+=uy*5;x2-=ux*5;y2-=uy*5;
   r+=`<line x1="${x1}" y1="${y1}" x2="${x2-ux*4}" y2="${y2-uy*4}" stroke="#14161b" stroke-width="2.4" stroke-linecap="round"/>`+head(x2,y2,ux,uy)+(two?head(x1,y1,-ux,-uy):'');}}
 return `<svg class="${cls||'dg'}" viewBox="0 0 100 100" aria-hidden="true"><rect x="${A-1}" y="${A-1}" width="${100-2*A+2}" height="${100-2*A+2}" rx="5" fill="var(--dbg)"/>${r}</svg>`;}
function pllTip(k){const t=PLL_TIP[k]||'';if(!/cycle/.test(t))return t;const d=cycleDir(pllArrows(pState(k)),k[0]==='A');return d?t+' In the picture they go '+d+'.':t;}
const PROUTES={
 full:{t:'Full PLL',f:(s,k)=>pllRoute(s,[{name:k+' perm',alg:PLL_ALGS[k]}],1)},
 two:{t:'2-look',f:s=>twoLookPLL(s)},
 four:{t:'4 algs',f:s=>pllRoute(s,PLL_SETS.four.algs,PLL_SETS.four.runs)},
 three:{t:'3 algs',f:s=>pllRoute(s,PLL_SETS.three.algs,PLL_SETS.three.runs)},
 min:{t:'2 algs',f:s=>pllRoute(s,PLL_SETS.two.algs,PLL_SETS.two.runs)}
};
const PCACHE={};
function pRoute(how,k,aufK){const ck=how+'|'+k+'|'+(aufK||0);return PCACHE[ck]||(PCACHE[ck]=PROUTES[how].f(pState(k,aufK),k));}
const pSegs=p=>{let r=0;return p.map(x=>{if(x.final)return {label:'Last turn: line up the top',auf:x.auf,alg:''};r++;
 return {label:(x.step?(x.step===1?'Look 1 · corners · ':'Look 2 · edges · '):'Run '+r+' · ')+x.name+(x.auf?' (turn top '+x.auf+' first)':''),auf:x.auf,alg:x.alg};});};
const pMoves=p=>p.reduce((t,x)=>t+mvLen(parse(x.alg||''))+(x.auf?1:0),0);
const pLine=p=>{const r=p.filter(x=>!x.final);return r.length?r.map(x=>(x.auf?x.auf+' ':'')+x.name.replace(' perm','')).join(' → '):'already solved';};
const PLL_GOAL={goal:isSolved,doneMsg:'Cube solved.',mini:'pll'};
function openPll(k,how){how=PROUTES[how]?how:'full';const C=PCASES[k];const st=pState(k);
 const tabs=Object.entries(PROUTES).map(([h,r])=>`<button class="tab${how===h?' on':''}" data-pcase="${k}" data-phow="${h}">${r.t}</button>`).join('');
 const p=pRoute(how,k);const runs=p.filter(x=>!x.final).length;
 load({...PLL_GOAL,state:st,segs:pSegs(p),title:k+' perm',sub:PROUTES[how].t+': '+pLine(p)+' · '+runs+' run'+(runs>1?'s':'')+', '+pMoves(p)+' moves · '+sideRead(st),tabs});toPlayer();}
function openPllAlg(k,label,sub){const st=pState(k);load({...PLL_GOAL,state:st,segs:[{label,alg:PLL_ALGS[k]}],title:k+' perm',sub:sub||'',tabs:''});toPlayer();}
$('#pTabs').addEventListener('click',e=>{const b=e.target.closest('[data-phow]');if(b)openPll(b.dataset.pcase,b.dataset.phow);});
const pCard=(k,how)=>{const C=PCASES[k];const st=pState(k);
 return `<button class="card" data-pll="${k}"${how?` data-phow="${how}"`:''}><span class="cn">1/${PLL_PROB[k]}</span>${pllDiag(st,true)}<span class="ct">${esc(k)} perm</span><code>${algHtml(C.alg)}</code><span class="cp">${esc(pllTip(k))}</span></button>`;};
// learn page
const PL_STEP1={T:'Headlights on one side: hold them on the left, then T perm.',Y:'No headlights anywhere: Y perm from any angle.'};
const PL_STEP2={Ua:'Solid bar at the back. The 3 front edges cycle.',Ub:'Solid bar at the back. The 3 front edges cycle the other way.',H:'No bar. Swap opposite edges. Any angle.',Z:'No bar. Swap neighbouring edges.'};
const stepCard=(e,txt)=>{const st=pState(e.k);return `<button class="card" data-pstep="${e.k}">${pllDiag(st,true)}<span class="ct">${esc(e.name)}</span><code>${algHtml(e.alg)}</code><span class="cp">${esc(txt)}</span></button>`;};
$('#plook1').innerHTML=PLL_CORNERS.map(e=>stepCard(e,PL_STEP1[e.k])).join('');
$('#plook2').innerHTML=PLL_EDGES.map(e=>stepCard(e,PL_STEP2[e.k])).join('');
// fewer page
const PLADDER=[['21 algorithms','Full PLL',1,14.3],['6 algorithms','2-look PLL (T, Y, Ua, Ub, H, Z)',2,20.7],['4 algorithms','New: Aa, Ja, Jb, Ua',2,17.2],['3 algorithms','New: Aa, Ja, Ua',3,17.6],['2 algorithms','New: Aa, Ua',4,20.6]];
$('#pladder').innerHTML=`<div class="lr lh"><span>Learn</span><span>Moves per solve</span><span>Max runs</span></div>`+PLADDER.map(([a,b,r,m])=>`<div class="lr"><div class="ll"><b>${a}</b><span>${b}</span></div><div class="lb"><i style="width:${Math.round(m/22*78)}%"></i><em style="left:calc(${Math.round(m/22*78)}% + 6px)">${m}</em></div><div class="lx"><b>${r}</b></div></div>`).join('');
const pSetCode=k=>PLL_SETS[k].algs.map(a=>`<div class="setrow"><b>${esc(a.name.replace(' perm',''))}</b> <code>${algHtml(a.alg)}</code></div>`).join('');
$('#pset4').innerHTML=pSetCode('four');$('#pset3').innerHTML=pSetCode('three');$('#pset2').innerHTML=pSetCode('two');
const PEX=['T','Y','Ga','H','E','Na','V','F'];
const pexCard=k=>{const st=pState(k);const r=[['four','4 algs'],['three','3 algs'],['min','2 algs']].map(([h,t])=>`<span class="cp"><b>${t}:</b> ${esc(pLine(pRoute(h,k)))}</span>`).join('');
 return `<button class="card" data-pll="${k}" data-phow="four">${pllDiag(st,true)}<span class="ct">${esc(k)} perm</span>${r}</button>`;};
{let i=0;const step=()=>{if(i>=PEX.length)return;$('#pexCases').insertAdjacentHTML('beforeend',pexCard(PEX[i++]));setTimeout(step,0);};setTimeout(step,0);}
// all cases
$('#plib').innerHTML=PLL_GROUPS.map(g=>`<section class="grp" id="pg-${g.k}"><h3>${esc(g.name)} <span class="muted">${g.ids.length}</span></h3><p class="tip">${esc(g.tip)}</p><div class="grid">${g.ids.map(k=>pCard(k)).join('')}</div></section>`).join('');
$('#pgrpNav').innerHTML=PLL_GROUPS.map(g=>`<a href="#pg-${g.k}" data-scroll="pg-${g.k}">${esc(g.name)}</a>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pll],[data-pstep]');if(!b||b.closest('#pTabs')||b.closest('#pqBox'))return;
 if(b.dataset.pll)openPll(b.dataset.pll,b.dataset.phow);
 else{const k=b.dataset.pstep;const one=PLL_CORNERS.some(x=>x.k===k);openPllAlg(k,(one?'Look 1 · corners · ':'Look 2 · edges · ')+k+' perm',one?PL_STEP1[k]:PL_STEP2[k]);}});

// practice: name the PLL
const PQ={pool:store.get('ppool','all'),score:store.get('pscore',{r:0,t:0}),k:null,auf:0,st:null,state:'idle',msg:'',ok:null,opts:[]};
const PQPOOLS={all:PLL_KEYS,two:['T','Y','Ua','Ub','H','Z'],easy:['Ua','Ub','H','Z','Aa','Ab','E','T','Y']};
function pqShow(){if(!PQ.st)return;load({...PLL_GOAL,state:clone(PQ.st),segs:[],title:'Mystery PLL',sub:'Read the side colors. Turn the cube to look at the back.'});}
function pqNew(){const ids=PQPOOLS[PQ.pool]||PLL_KEYS;let k;do{k=ids[Math.floor(Math.random()*ids.length)];}while(ids.length>1&&k===PQ.k);
 PQ.k=k;PQ.auf=Math.floor(Math.random()*4);PQ.st=pState(k,PQ.auf);PQ.state='ask';PQ.msg='';PQ.ok=null;
 const g=PCASES[k].g.ids.filter(x=>x!==k).sort(()=>Math.random()-.5);const rest=PLL_KEYS.filter(x=>x!==k&&!g.includes(x)).sort(()=>Math.random()-.5);
 PQ.opts=[k,...[...g,...rest].slice(0,3)].sort(()=>Math.random()-.5);pqShow();pqRender();toPlayer();}
function pqRender(){const el=$('#pqBox');$('#pscore').textContent=PQ.score.t?`${PQ.score.r} of ${PQ.score.t} right`:'No answers yet';
 document.querySelectorAll('[data-ppool]').forEach(b=>b.classList.toggle('on',b.dataset.ppool===PQ.pool));
 if(!PQ.st){el.innerHTML='<p class="muted" style="margin:0">Press New case to start.</p>';return;}
 let h='';if(PQ.msg)h+=`<p class="fb ${PQ.ok===false?'bad':'good'}">${esc(PQ.msg)}</p>`;
 if(PQ.state==='ask')h+=`<p class="q">Which PLL is on the cube?</p><div class="opts">${PQ.opts.map(k=>`<button class="opt" data-pans="${k}">${esc(k)} perm</button>`).join('')}</div>`;
 else h+=`<p class="q">${esc(PLL_TIP[PQ.k]||'')}</p><div class="opts"><button class="opt pri" data-pnext="1">Next case</button><button class="opt" data-pwatch="four">Watch with 4 algs</button><button class="opt" data-pwatch="two">Watch 2-look</button></div>`;
 el.innerHTML=h;}
function pqPlay(how){const p=pRoute(how,PQ.k,PQ.auf);load({...PLL_GOAL,state:clone(PQ.st),segs:pSegs(p),title:PQ.k+' perm',sub:PROUTES[how].t+': '+pLine(p),auto:true});toPlayer();}
$('#pqBox').addEventListener('click',e=>{
 if(e.target.closest('[data-pnext]')){pqNew();return;}
 const w=e.target.closest('[data-pwatch]');if(w){pqPlay(w.dataset.pwatch);return;}
 const b=e.target.closest('[data-pans]');if(!b||PQ.state!=='ask')return;const ok=b.dataset.pans===PQ.k;
 PQ.score.t++;if(ok)PQ.score.r++;store.set('pscore',PQ.score);PQ.ok=ok;PQ.msg=(ok?'Right: ':'Not quite. It was ')+PQ.k+' perm.';PQ.state='done';pqRender();pqPlay('full');});
document.querySelectorAll('[data-ppool]').forEach(b=>b.addEventListener('click',()=>{PQ.pool=b.dataset.ppool;store.set('ppool',PQ.pool);pqNew();}));
$('#pnewCase').addEventListener('click',pqNew);
$('#presetScore').addEventListener('click',()=>{PQ.score={r:0,t:0};store.set('pscore',PQ.score);pqRender();});
pqRender();
