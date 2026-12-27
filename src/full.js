// ================= FULL SOLVE =================
const FS={sc:store.get('fs.sc',''),oll:store.get('fs.oll','full'),pll:store.get('fs.pll','full'),watch:store.get('fs.watch',true),hl:store.get('fs.hl2',false),plan:null,segs:null,loaded:false};
const FS_OLL=[['full','All 57'],['two','2-look'],['four','4 algs'],['three','3 algs'],['min','2 algs']];
const FS_PLL=[['full','All 21'],['two','2-look'],['four','4 algs'],['three','3 algs'],['min','2 algs']];
const STAGES=[['scramble','Scramble'],['cross','Cross'],['f2l','F2L'],['oll','OLL'],['pll','PLL']];
const stageOf=g=>g.stage==='auf'?'pll':g.stage;
const ROT_TXT={y:'turn the whole cube to the left (y)',"y'":'turn the whole cube to the right (y′)',y2:'turn the whole cube around (y2)'};
const cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
const nMoves=g=>mvLen(parse(((g.auf||'')+' '+(g.alg||'')).trim()));
const pairName=p=>COLN[p[0]]+'-'+COLN[p[1]];
const homePc=cols=>{const w=[...cols].sort().join('');const by={};for(const t of solved())(by[t.pc]||(by[t.pc]=[])).push(t.c);for(const pc in by)if(by[pc].slice().sort().join('')===w)return pc;return null;};
const CROSS_PC=['G','O','B','R'].map(c=>homePc(['W',c]));
const pairPcs=p=>[homePc(['W',p[0],p[1]]),homePc([p[0],p[1]])];
function topShape(s){const u=pattern(s).u;const e=[1,3,5,7].filter(i=>u[i]).length,c=[0,2,6,8].filter(i=>u[i]).length;
 const sh=e===4?'a yellow cross':e===0?'a dot (no yellow edges)':(u[1]&&u[7])||(u[3]&&u[5])?'a yellow line':'a yellow L';
 return 'The top shows '+sh+' and '+(c===4?'all 4':c)+' corner'+(c===1?'':'s')+' yellow.';}
const ollLabel=n=>'OLL '+n+(NAMES[n]?' · '+NAMES[n]:'');
const aufTxt=a=>a?' Turn the top '+a+' first.':'';
// one segment of the player per stage step, with the pattern that was spotted
function fsSegs(P){const segs=[];const keepVis=(extra,keep)=>new Set([...CROSS_PC,...keep.flatMap(pairPcs),...extra]);
 const nCross=P.segs.filter(g=>g.stage==='cross').length;
 const runLine=st=>P.segs.filter(g=>g.stage===st&&!g.skip).map(g=>(g.auf?g.auf+' ':'')+g.name.replace(' perm','')).join(', then ');
 const ollRunLine=runLine('oll'),pllRunLine=runLine('pll');
 for(const g of P.segs){let label='',title='',read='',mini='none',vis=null,yfocus=false;const n=nMoves(g);
  if(g.stage==='scramble'){title='Scramble';label='Scramble · '+n+' moves';read='Hold the cube with yellow on top and green in front, then do these moves to mix it up.';}
  else if(g.stage==='cross'){const r=g.read;title='Cross · edge '+g.idx+' of '+nCross+': '+r.name;label=title;
   read='Spotted: the '+r.name+' edge is '+r.where+'. Goal: bottom layer under the '+r.home+' center, white facing down. '+(n?n+' move'+(n>1?'s':'')+'.':'It’s already there.');
   vis=new Set([...g.keep,g.pc]);}
  else if(g.stage==='f2l'){const pn=pairName(g.pair);title=g.free?'F2L · free a stuck piece':'F2L · pair '+g.idx+' of 4: '+pn;label=title;
   read=(g.auf?cap(ROT_TXT[g.auf])+', so the '+pn+' slot is at the front-right. ':'The '+pn+' slot is already at the front-right. ')+(g.free?g.read:'Spotted: '+g.read[0].toLowerCase()+g.read.slice(1))+' '+n+' move'+(n===1?'':'s')+'.';
   vis=keepVis(pairPcs(g.pair),g.keep);}
  else if(g.stage==='oll'){mini='oll';yfocus=true;
   if(g.skip){title='OLL skip';label=title;read='The top is already all yellow, so OLL is skipped.';}
   else{const oc=g.ocase?' This is '+ollLabel(g.ocase.n)+'.':'';
    if(P.oll==='full'){const C=CASES[g.oll];title=ollLabel(g.oll);read='Spotted: '+C.g.tip[0].toLowerCase()+C.g.tip.slice(1).replace(/\.$/,'')+' (group: '+C.g.name+').'+aufTxt(g.auf);}
    else if(P.oll==='two'){title='OLL look '+g.step+' · '+g.name;read='Spotted: '+(g.step===1?LOOK1_TIP[g.k]:LOOK2_TIP[g.k])+aufTxt(g.auf)+(g.idx===1?oc:'');}
    else{title='OLL run '+g.idx+' of '+g.of+' · '+g.name;read='Spotted: '+topShape(g.before)[0].toLowerCase()+topShape(g.before).slice(1)+(g.idx===1?oc+' Your '+FS_OLL.find(x=>x[0]===P.oll)[1]+' do it as: '+ollRunLine+'.':'')+aufTxt(g.auf);}
    label=title;read+=' '+n+' moves.';}}
  else if(g.stage==='pll'){mini='pll';
   if(g.skip){title='PLL skip';label=title;read='Every side already matches. Only the last turn is left.';}
   else{const pk=g.pcase?g.pcase.k:null;const sides=' Sides: '+sideRead(g.before)+'.';
    if(P.pll==='full'){title='PLL · '+g.name;read='Spotted: '+(pk?pk+' perm. '+(PLL_TIP[pk]||''):'')+sides+aufTxt(g.auf);}
    else if(P.pll==='two'){title='PLL look '+g.step+' · '+g.name;read='Spotted: '+(g.step===1?PL_STEP1[g.k]:PL_STEP2[g.k])+aufTxt(g.auf)+(pk?' This is '+pk+' perm.':'');}
    else{title='PLL run '+g.idx+' of '+g.of+' · '+g.name;read='Spotted: '+(pk?pk+' perm.':'the sides')+sides+(g.idx===1&&pk&&pllRunLine!==pk?' Your '+FS_PLL.find(x=>x[0]===P.pll)[1]+' do it as: '+pllRunLine+'.':'')+aufTxt(g.auf);}
    label=title;read+=' '+n+' moves.';}}
  else if(g.stage==='auf'){mini='pll';title='Last turn';label='Last turn: line up the top';read='Turn the top '+g.alg+' so every side matches its center.';}
  segs.push({label,title,read,auf:g.auf||'',alg:g.alg||'',stage:stageOf(g),mini,vis,yfocus,before:g.before,src:g,n,
   note:`<b>${esc(title)}</b> ${esc(read)}`});}
 return segs;}
function fsPlan(){const P=planSolve(FS.sc,{oll:FS.oll,pll:FS.pll},ALGS);FS.plan=P;FS.segs=fsSegs(P);return P;}
const segStart=si=>{const i=PL.flat.findIndex(f=>f.seg>=si);return i<0?PL.flat.length:i;};
function fsStats(){const t={};for(const g of FS.segs){if(g.stage==='scramble')continue;t[g.stage]=(t[g.stage]||0)+g.n;}return t;}
function fsTabs(){const t=fsStats();return STAGES.map(([k,nm])=>{const n=k==='scramble'?FS.segs[0].n:t[k]||0;return `<button class="tab" data-fstage="${k}">${nm} <span class="tn">${n}</span></button>`;}).join('');}
function fsLoad(at){const P=FS.plan;
 load({state:clone(P.start),segs:FS.segs,title:'Full solve',sub:'Scramble, then cross, F2L, OLL and PLL. The player stops after each step.',tabs:fsTabs(),
  goal:isSolved,doneMsg:'Cube solved.',mini:'none',hl:FS.hl,onRender:fsOnRender});
 FS.loaded=true;
 if(at!==undefined)jump(at);else if(!FS.watch)jump(segStart(1));
 fsRender();}
function fsNew(){FS.sc=scramble(20);store.set('fs.sc',FS.sc);fsPlan();fsLoad();toPlayer();}
function fsShow(){if(!FS.sc){FS.sc=scramble(20);store.set('fs.sc',FS.sc);}if(!FS.plan)fsPlan();if(!FS.loaded)fsLoad();else if(PL.segs!==FS.segs)fsLoad(FS.lastI);fsRender();}
function fsJumpSeg(si){if(PL.segs!==FS.segs)fsLoad();jump(segStart(si));}
function fsCurSi(){const f=PL.flat[PL.i]||PL.flat[PL.flat.length-1];return f?f.seg:0;}
let fsLastSi=-1;
function fsOnRender(){if(PL.segs!==FS.segs)return;FS.lastI=PL.i;const si=fsCurSi();const st=FS.segs[si].stage;
 document.querySelectorAll('#pTabs [data-fstage]').forEach(b=>b.classList.toggle('on',b.dataset.fstage===st));
 if(si!==fsLastSi){fsLastSi=si;document.querySelectorAll('#fsList [data-fseg]').forEach(b=>b.classList.toggle('cur',+b.dataset.fseg===si));}}
function fsRender(){$('#fsScr').innerHTML=FS.sc?FS.sc.split(' ').map(m=>`<span class="sm">${esc(m)}</span>`).join(''):'';
 document.querySelectorAll('[data-foll]').forEach(b=>b.classList.toggle('on',b.dataset.foll===FS.oll));
 document.querySelectorAll('[data-fpll]').forEach(b=>b.classList.toggle('on',b.dataset.fpll===FS.pll));
 $('#fsWatch').checked=FS.watch;$('#fsHl').checked=FS.hl;
 if(!FS.segs){$('#fsList').innerHTML='';return;}
 const t=fsStats();const tot=Object.values(t).reduce((a,b)=>a+b,0);
 $('#fsSum').innerHTML=[['cross','Cross'],['f2l','F2L'],['oll','OLL'],['pll','PLL']].map(([k,n])=>`<div><b>${t[k]||0}</b>${n}</div>`).join('')+`<div class="tot"><b>${tot}</b>Total moves</div>`;
 let h='',last='';
 FS.segs.forEach((g,si)=>{if(g.stage!==last){last=g.stage;h+=`<h3 class="fsh">${esc(STAGES.find(x=>x[0]===g.stage)[1])}</h3>`;}
  const pic=g.mini==='oll'?diag(g.before,'',''):g.mini==='pll'?pllDiag(g.before,false):'';
  const mv=((g.auf?g.auf+' ':'')+g.alg).trim();
  h+=`<button class="srow" data-fseg="${si}">${pic?`<span class="sp">${pic}</span>`:''}<span class="sb"><span class="st">${esc(g.title)}</span><span class="sr">${esc(g.read)}</span>${mv?`<code>${esc(mv.split(' ').map(x=>x).join(' '))}</code>`:''}</span><span class="sn">${g.n}</span></button>`;});
 $('#fsList').innerHTML=h;fsLastSi=-1;fsOnRender();}
$('#pTabs').addEventListener('click',e=>{const b=e.target.closest('[data-fstage]');if(!b||PL.segs!==FS.segs)return;const si=FS.segs.findIndex(g=>g.stage===b.dataset.fstage&&(g.n||g.stage==='oll'||g.stage==='pll'));if(si>=0)jump(segStart(si));});
$('#fsList').addEventListener('click',e=>{const b=e.target.closest('[data-fseg]');if(!b)return;fsJumpSeg(+b.dataset.fseg);toPlayer();});
$('#fsNew').addEventListener('click',()=>{const b=$('#fsNew');b.textContent='Solving…';b.disabled=true;setTimeout(()=>{try{fsNew();}finally{b.textContent='New scramble';b.disabled=false;}},30);});
// a new route keeps the scramble and goes back to the start of the step you were on
function fsReplan(){const st=PL.segs===FS.segs?FS.segs[fsCurSi()].stage:null;fsPlan();
 let si=st?FS.segs.findIndex(g=>g.stage===st):-1;if(st==='oll'||st==='pll')si=FS.segs.findIndex(g=>g.stage==='oll');fsLoad(si>=0?segStart(si):undefined);}
document.querySelectorAll('[data-foll]').forEach(b=>b.addEventListener('click',()=>{FS.oll=b.dataset.foll;store.set('fs.oll',FS.oll);fsReplan();}));
document.querySelectorAll('[data-fpll]').forEach(b=>b.addEventListener('click',()=>{FS.pll=b.dataset.fpll;store.set('fs.pll',FS.pll);fsReplan();}));
$('#fsWatch').addEventListener('change',e=>{FS.watch=e.target.checked;store.set('fs.watch',FS.watch);});
$('#fsHl').addEventListener('change',e=>{FS.hl=e.target.checked;store.set('fs.hl2',FS.hl);PL.hl=FS.hl;dirty=true;});
$('#fsCopy').addEventListener('click',async()=>{const b=$('#fsCopy');let ok=false;try{await navigator.clipboard.writeText(FS.sc);ok=true;}catch(e){}
 if(!ok){const r=document.createRange();r.selectNodeContents($('#fsScr'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);}
 b.textContent=ok?'Copied':'Selected';setTimeout(()=>{b.textContent='Copy';},1500);});
