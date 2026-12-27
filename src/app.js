{
// ---------- data ----------
const ALGS=__ALGS__;
ALGS[27]="R U R' U R U2 R'";
const NAMES={1:'Runway',2:'Zamboni',3:'Anti-Mouse',4:'Mouse',5:'Lefty Square',6:'Righty Square',7:'Lightning',8:'Reverse Lightning',9:'Kite',10:'Anti-Kite',11:'Downstairs',12:'Upstairs',13:'Gun',14:'Anti-Gun',15:'Squeegee',16:'Anti-Squeegee',17:'Slash',18:'Crown',19:'Bunny',20:'Checkers',21:'H',22:'Pi',23:'Headlights',24:'T',25:'Bowtie',26:'Antisune',27:'Sune',29:'Spotted Chameleon',30:'Anti-Spotted Chameleon',31:'Couch',32:'Anti-Couch',33:'Shoelaces',34:'City',35:'Fish Salad',36:'Wario',37:'Mounted Fish',38:'Mario',39:'Fung',40:'Anti-Fung',43:'Anti-P',44:'P',45:'Suit Up',46:"Seein' Headlights",47:'Anti-Breakneck',48:'Breakneck',49:'Right Back Squeezy',50:'Right Front Squeezy',51:'Bottlecap',52:'Rice Cooker',53:'Frying Pan',54:'Anti-Frying Pan',55:'Highway',56:'Streetlights'};
const GROUPS=[
 {k:'ocll',name:'Cross already done',ids:[27,26,21,22,23,24,25],tip:'All four edges are yellow on top. Only corners are left: these are your Look 2 algorithms.'},
 {k:'dot',name:'Dot',ids:[1,2,3,4,17,18,19,20],tip:'No yellow edges on top, only the center. Tell them apart by the corners and the side stickers.'},
 {k:'co',name:'Corners done',ids:[28,57],tip:'All four corners are yellow on top. Only edges are flipped.'},
 {k:'t',name:'T shapes',ids:[33,45],tip:'A yellow T: the middle line plus two corners on one side.'},
 {k:'sq',name:'Squares',ids:[5,6],tip:'A yellow 2×2 square in one corner of the top.'},
 {k:'c',name:'C shapes',ids:[34,46],tip:'A yellow C shape around the center.'},
 {k:'w',name:'W shapes',ids:[36,38],tip:'A yellow staircase across the top.'},
 {k:'p',name:'P shapes',ids:[31,32,43,44],tip:'A yellow 2×2 square plus one more corner: a P.'},
 {k:'i',name:'I shapes',ids:[51,52,55,56],tip:'Just a straight yellow line through the center.'},
 {k:'fish',name:'Fish',ids:[9,10,35,37],tip:'A yellow diagonal with a tail, like a fish.'},
 {k:'kn',name:'Knight move',ids:[13,14,15,16],tip:'A yellow line with one corner hanging off one end.'},
 {k:'l',name:'L shapes',ids:[47,48,49,50,53,54],tip:'A small yellow L (center and two edges), no corners up.'},
 {k:'slb',name:'Small lightning bolts',ids:[7,8,11,12],tip:'A small yellow zigzag through the center.'},
 {k:'blb',name:'Big lightning bolts',ids:[39,40],tip:'A yellow line with corners at opposite ends: a long zigzag.'},
 {k:'awk',name:'Awkward',ids:[29,30,41,42],tip:'Odd shapes. Learn them by the side stickers.'}
];
const LOOK1_TIP={line:'Yellow line going left to right through the center. Hold it sideways.',l:'Yellow L of the center, right edge and front edge. Hold the L at front-right.',dot:'Only the center is yellow. Any angle works.'};
const LOOK2_TIP={sune:'1 corner up. Put it front-left. The front-right corner shows yellow on the front.',anti:'1 corner up. Put it back-right. The front-left corner shows yellow on the front.',h:'No corners up. Yellow faces left and right, two on each side.',pi:'No corners up. Two yellow face left. The right corners show yellow front and back.',head:'2 corners up at the back. Two yellow face you on the front.',t:'2 corners up on the right. The left corners show yellow front and back.',bow:'2 corners up on a diagonal: back-right and front-left.'};
const HINT={R:'Right face up, away from you',"R'":'Right face down, toward you',R2:'Right face twice',L:'Left face down, toward you',"L'":'Left face up, away from you',L2:'Left face twice',U:'Top layer to the left',"U'":'Top layer to the right',U2:'Top layer twice',D:'Bottom layer to the right',"D'":'Bottom layer to the left',D2:'Bottom layer twice',F:'Front face clockwise',"F'":'Front face counter-clockwise',F2:'Front face twice',B:'Back face: top goes left',"B'":'Back face: top goes right',B2:'Back face twice',r:'Right two layers up',"r'":'Right two layers down',r2:'Right two layers twice',l:'Left two layers down',"l'":'Left two layers up',l2:'Left two layers twice',f:'Front two layers clockwise',"f'":'Front two layers counter-clockwise',f2:'Front two layers twice',d:'Bottom two layers to the right',"d'":'Bottom two layers to the left',d2:'Bottom two layers twice',u:'Top two layers to the left',"u'":'Top two layers to the right',u2:'Top two layers twice',M:'Middle slice down, like L',"M'":'Middle slice up, like R',M2:'Middle slice twice',x:'Tilt the whole cube: front goes up',"x'":'Tilt the whole cube: front goes down',x2:'Flip the whole cube over',y:'Turn the whole cube to the left',"y'":'Turn the whole cube to the right',y2:'Turn the whole cube around',z:'Roll the whole cube clockwise',"z'":'Roll the whole cube counter-clockwise',z2:'Roll the whole cube upside down'};
// building blocks: bigger first so they win
const BLOCKS=[
 {k:'line',name:'Line alg',alg:"F R U R' U' F'",note:'F, then Sexy, then F′. Also called Alg A.'},
 {k:'lalg',name:'L alg',alg:"f R U R' U' f'",note:'Same as the Line alg with small f.'},
 {k:'lback',name:'L back',alg:"f U R U' R' f'",note:'The L alg played backwards. Part of the new 3-algorithm set.'},
 {k:'sune',name:'Sune',alg:"R U R' U R U2 R'",note:'7 moves, the most-used OLL piece.'},
 {k:'anti',name:'Antisune',alg:"R U2 R' U' R U' R'",note:'Sune played backwards.'},
 {k:'sexy',name:'Sexy',alg:"R U R' U'",note:'The most common 4-move trigger.'},
 {k:'sledge',name:'Sledge',alg:"R' F R F'",note:'Sledgehammer. Often comes after Sexy.'},
 {k:'lsexy',name:'Left sexy',alg:"L' U' L U",note:'The Sexy move on the left hand.'}
].map(b=>({...b,t:parse(b.alg).map(m=>m.t)}));
const CHIP_BLOCKS=BLOCKS.filter(b=>!['line','lalg','lback'].includes(b.k));
function chunk(tokens,list){const out=[];let i=0;while(i<tokens.length){const b=list.find(b=>b.t.every((x,j)=>tokens[i+j]===x));
 if(b){out.push({b,from:i,len:b.t.length});i+=b.t.length;}else{out.push({from:i,len:1});i++;}}return out;}
const CASES={};for(const g of GROUPS)for(const n of g.ids)CASES[n]={n,name:NAMES[n]||'',g,alg:ALGS[n]};
const OC={sune:27,anti:26,h:21,pi:22,head:23,t:24,bow:25};
const store={get(k,d){try{const v=localStorage.getItem('oll.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('oll.'+k,JSON.stringify(v))}catch(e){}}};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const algFrom=s=>parse(s).map(m=>m.t).join(' ');
function caseState(alg,aufK){const s=apply(solved(),invSeq(parse(alg)));if(aufK)apply(s,parse(['','U','U2',"U'"][aufK]));return s;}
function tag(s,mode){for(const t of s){t.tag=t.p[1]===1&&mode!=='full'?((mode==='edges'&&Math.abs(t.p[0])+Math.abs(t.p[2])===2)?'llc':'ll'):'';}return s;}
const stepTxt=p=>(p.auf?p.auf+' ':'')+(p.name||p.e.name);

// ---------- 2D diagram ----------
function diag(s,mode,cls){const P=pattern(s);const T=9,G=3,A=T+G,cell=(100-2*A)/3;
 const Y='#ffd500',off='var(--off)',any='var(--any)';
 const isC=i=>i===0||i===2||i===6||i===8;
 let r='';
 P.u.forEach((y,i)=>{const cx=A+(i%3)*cell,cy=A+Math.floor(i/3)*cell;const f=mode==='edges'&&isC(i)?any:(y?Y:off);r+=`<rect x="${cx+1.2}" y="${cy+1.2}" width="${cell-2.4}" height="${cell-2.4}" rx="3" fill="${f}"/>`;});
 const side=(arr,fn)=>arr.forEach((y,i)=>{const [x,yy,w,h]=fn(i);const c=mode==='edges'&&(i===0||i===2);if(y&&!c)r+=`<rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="2" fill="${Y}"/>`;});
 side(P.B.slice().reverse(),i=>[A+i*cell+1.2,1,cell-2.4,T-1]);
 side(P.F,i=>[A+i*cell+1.2,100-T,cell-2.4,T-1]);
 side(P.L,i=>[1,A+i*cell+1.2,T-1,cell-2.4]);
 side(P.R.slice().reverse(),i=>[100-T,A+i*cell+1.2,T-1,cell-2.4]);
 return `<svg class="${cls||'dg'}" viewBox="0 0 100 100" aria-hidden="true"><rect x="${A-1}" y="${A-1}" width="${100-2*A+2}" height="${100-2*A+2}" rx="5" fill="var(--dbg)"/>${r}</svg>`;}

// ---------- 3D renderer (canvas) ----------
const cv=$('#cv'),cx=cv.getContext('2d');
const COLORS={Y:'#ffd500',W:'#f5f6f7',G:'#00a651',B:'#1a6fe8',O:'#ff6b0f',R:'#d4142f',X:'#6b717c'};
const VIEWS={angle:{yaw:-0.62,pitch:0.52},top:{yaw:0,pitch:1.3}};
const VIEW={...VIEWS.angle};
let dpr=1,W=300,H=300,dirty=true;
function resize(){const b=cv.getBoundingClientRect();if(!b.width||!b.height)return;dpr=Math.min(2,window.devicePixelRatio||1);W=b.width;H=b.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);dirty=true;}
const ro=new ResizeObserver(resize);ro.observe(cv);
function rotV(v,a,t){const c=Math.cos(t),s=Math.sin(t);let [x,y,z]=v;
 if(a===0)return [x,y*c-z*s,y*s+z*c];if(a===1)return [x*c+z*s,y,-x*s+z*c];return [x*c-y*s,x*s+y*c,z];}
function view(v){const cy=Math.cos(VIEW.yaw),sy=Math.sin(VIEW.yaw),cp=Math.cos(VIEW.pitch),sp=Math.sin(VIEW.pitch);
 const x=v[0]*cy+v[2]*sy,z=-v[0]*sy+v[2]*cy,y=v[1];return [x,y*cp-z*sp,y*sp+z*cp];}
const DIST=11;
const RAD=2.62,FIT=Math.sqrt(DIST*DIST-RAD*RAD)/RAD;
function scr(v){const f=Math.min(W,H)*0.465*FIT;const k=f/(DIST-v[2]);return [W/2+v[0]*k,H/2-v[1]*k];}
function shade(hex,f){const n=parseInt(hex.slice(1),16);const ch=i=>Math.max(0,Math.min(255,Math.round(((n>>i)&255)*f)));return `rgb(${ch(16)},${ch(8)},${ch(0)})`;}
const LIGHT=(()=>{const l=[-0.35,0.8,0.6];const m=Math.hypot(...l);return l.map(v=>v/m);})();
function tangents(n){return n[0]?[[0,1,0],[0,0,1]]:n[1]?[[1,0,0],[0,0,1]]:[[1,0,0],[0,1,0]];}
function quad(c,u,v,h,rot){return [[h,h],[h,-h],[-h,-h],[-h,h]].map(([a,b])=>scr(view(rot([c[0]+u[0]*a+v[0]*b,c[1]+u[1]*a+v[1]*b,c[2]+u[2]*a+v[2]*b]))));}
function poly(pts,fill,rad){cx.beginPath();const n=pts.length;
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const m0=mid(pts[n-1],pts[0]);cx.moveTo(m0[0],m0[1]);
 for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];const e=Math.hypot(q[0]-p[0],q[1]-p[1]);cx.arcTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2,Math.max(0,e*rad));}
 cx.closePath();cx.fillStyle=fill;cx.fill();}
const FACES=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function camPos(){const D=DIST,cy=Math.cos(VIEW.yaw),sy=Math.sin(VIEW.yaw),cp=Math.cos(VIEW.pitch),sp=Math.sin(VIEW.pitch);return [-D*cp*sy,D*sp,D*cp*cy];}
const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
function draw(){
 const st=PL.state;if(!st||!W)return;
 cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
 const an=PL.anim;let ax=0,ang=0,mv=null;
 if(an){mv=MOVES[an.mv.b];ax=mv[0];const t=Math.min(1,(performance.now()-an.t0)/an.dur);const e=t<.5?4*t*t*t:1-((-2*t+2)**3)/2;ang=e*an.k*Math.PI/2;}
 const cs=curSeg();const cam=camPos();
 const cub={};for(const t of st){const k=t.p.join(',');(cub[k]||(cub[k]={p:t.p,s:[]})).s.push(t);}
 // paint far slab first (slabs along the turning axis never overlap wrongly), then far cubies first inside a slab
 const slab=c=>{const e=[0,0,0];e[ax]=c;return -d2(cam,e);};
 const list=Object.values(cub).map(c=>{const moving=an&&mv[1].includes(c.p[ax]);const rot=moving?(v=>rotV(v,ax,ang)):(v=>v);
  return {c,rot,sl:slab(c.p[ax]),d:d2(cam,rot(c.p))};});
 list.sort((a,b)=>a.sl-b.sl||b.d-a.d);
 for(const it of list){const {c,rot}=it;
  for(const n of FACES){const nv=view(rot(n));const fc=view(rot([c.p[0]+n[0]*.5,c.p[1]+n[1]*.5,c.p[2]+n[2]*.5]));
   if(-nv[0]*fc[0]-nv[1]*fc[1]+nv[2]*(DIST-fc[2])<=0)continue;
   const [u,v]=tangents(n);
   const dot=nv[0]*LIGHT[0]+nv[1]*LIGHT[1]+nv[2]*LIGHT[2];
   const lf=.8+.2*Math.max(0,dot);
   poly(quad([c.p[0]+n[0]*.49,c.p[1]+n[1]*.49,c.p[2]+n[2]*.49],u,v,.49,rot),shade('#141518',lf),.09);
   const s=c.s.find(t=>t.n[0]===n[0]&&t.n[1]===n[1]&&t.n[2]===n[2]);
   if(s){let col=s.c;if(PL.focus&&(s.tag==='llc'||(s.tag==='ll'&&col!=='Y')))col='X';
    if(cs&&PL.hl){if(cs.vis&&!cs.vis.has(s.pc)&&!isCenter(s.pc))col='X';else if(cs.yfocus&&PL.focus&&s.pc[s.pc.indexOf(',')+1]==='1'&&col!=='Y')col='X';}
    const q=quad([c.p[0]+n[0]*.502,c.p[1]+n[1]*.502,c.p[2]+n[2]*.502],u,v,.435,rot);
    poly(q,shade(COLORS[col],lf),.15);
    // soft gloss toward the light so stickers read as plastic, not flat paint
    const g=Math.max(0,dot);if(g>.05){const gr=cx.createLinearGradient(q[2][0],q[2][1],q[0][0],q[0][1]);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,'+(0.16*g).toFixed(3)+')');poly(q,gr,.15);}}
  }
 }
}
function loop(){if(dirty||PL.anim){draw();dirty=false;}requestAnimationFrame(loop);}
// drag sideways turns the cube; a mouse can also tilt it. On touch, up/down still scrolls the page.
{let drag=null;cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,e.pointerType];try{cv.setPointerCapture(e.pointerId);}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(!drag)return;VIEW.yaw+=(e.clientX-drag[0])*0.012;if(drag[2]==='mouse')VIEW.pitch=Math.max(-1.4,Math.min(1.45,VIEW.pitch+(e.clientY-drag[1])*0.01));drag=[e.clientX,e.clientY,drag[2]];dirty=true;
  VIEW.k='free';$('#viewBtn').textContent='Reset view';});
 const end=()=>{drag=null;};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);}
function setView(k){if(!VIEWS[k])k='angle';Object.assign(VIEW,VIEWS[k]);VIEW.k=k;$('#viewBtn').textContent=k==='top'?'Angled view':'Top view';store.set('view',k);dirty=true;}
$('#viewBtn').addEventListener('click',()=>setView(VIEW.k==='top'?'angle':VIEW.k==='free'?(store.get('view','angle')):'top'));
setView(store.get('view','angle'));

// ---------- player ----------
const PL={start:null,state:null,flat:[],segs:[],i:0,anim:null,playing:false,speed:store.get('speed',1),focus:store.get('focus2',false),pauseLooks:true,onEnd:null,gen:0};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let busy=false;
function curSeg(){const f=PL.flat[PL.i]||PL.flat[PL.flat.length-1];return f?PL.segs[f.seg]:(PL.segs.length===1?PL.segs[0]:null);}
function stateAt(i){return apply(clone(PL.start),PL.flat.slice(0,i).map(o=>o.mv));}
function cancel(){PL.gen++;PL.playing=false;PL.anim=null;busy=false;}
function load(o){cancel();PL.start=o.state;PL.segs=o.segs||[];PL.flat=[];
 PL.segs.forEach((g,si)=>{(g.auf?parse(g.auf):[]).forEach(mv=>PL.flat.push({mv,seg:si,auf:true}));parse(g.alg).forEach(mv=>PL.flat.push({mv,seg:si}));});
 PL.i=0;PL.state=clone(PL.start);PL.onEnd=o.onEnd||null;PL.goal=o.goal||topDone;PL.doneMsg=o.doneMsg||'Top face is all yellow.';PL.mini=o.mini||'oll';PL.onRender=o.onRender||null;PL.hl=o.hl!==undefined?o.hl:true;
 $('#pTitle').textContent=o.title||'';$('#pSub').textContent=o.sub||'';$('#pTabs').innerHTML=o.tabs||'';
 renderAlg();dirty=true;if(o.auto){const g=PL.gen;setTimeout(()=>{if(g===PL.gen)play();},350);}}
function animate(mv){const g=PL.gen;return new Promise(res=>{const m=MOVES[mv.b];const k=-m[2]*mv.q;const base=reduced?60:300;
 const dur=base*(Math.abs(k)===2?1.45:1)/PL.speed;let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(tid);if(g===PL.gen&&PL.anim===A)PL.anim=null;res(g===PL.gen);};
 const A={mv,k,t0:performance.now(),dur,fin};PL.anim=A;const tid=setTimeout(fin,dur+10);});}
async function fwd(){if(busy){if(PL.anim&&PL.anim.fin)PL.anim.fin();return false;}if(PL.i>=PL.flat.length)return false;busy=true;const ok=await animate(PL.flat[PL.i].mv);if(!ok)return false;
 PL.i++;PL.state=stateAt(PL.i);busy=false;renderAlg();dirty=true;if(PL.i===PL.flat.length)finish();return true;}
async function back(){if(busy){PL.playing=false;if(PL.anim&&PL.anim.fin)PL.anim.fin();return;}if(PL.i<=0)return;PL.playing=false;busy=true;const ok=await animate(inv(PL.flat[PL.i-1].mv));if(!ok)return;
 PL.i--;PL.state=stateAt(PL.i);busy=false;renderAlg();dirty=true;}
function finish(){PL.playing=false;renderAlg();if(PL.onEnd)PL.onEnd();}
async function play(){if(PL.playing||busy||!PL.flat.length)return;if(PL.i>=PL.flat.length){PL.i=0;PL.state=stateAt(0);dirty=true;}const g=PL.gen;PL.playing=true;renderAlg();
 while(PL.playing&&g===PL.gen&&PL.i<PL.flat.length){const ok=await fwd();if(!ok||g!==PL.gen||!PL.playing)break;
  if(PL.pauseLooks&&PL.i<PL.flat.length&&PL.flat[PL.i].seg!==PL.flat[PL.i-1].seg){PL.playing=false;break;}
  await new Promise(r=>setTimeout(r,70/PL.speed));}
 if(g===PL.gen){PL.playing=false;renderAlg();}}
// jump also cancels a move that is mid-turn, so taps always land
function jump(i){const onEnd=PL.onEnd;cancel();PL.i=Math.max(0,Math.min(i,PL.flat.length));PL.state=stateAt(PL.i);renderAlg();dirty=true;if(PL.i===PL.flat.length&&PL.i&&onEnd)onEnd();}
function chipsFor(si){let h='';const idx=[];PL.flat.forEach((o,i)=>{if(o.seg===si)idx.push(i);});
 const chip=i=>{const o=PL.flat[i];return `<button class="mv${o.auf?' auf':''}${i<PL.i?' done':''}${i===PL.i?' cur':''}" data-j="${i}" aria-label="Go to move ${i+1}">${esc(o.mv.t)}</button>`;};
 const aufI=idx.filter(i=>PL.flat[i].auf),mvI=idx.filter(i=>!PL.flat[i].auf);
 h+=aufI.map(chip).join('');
 for(const c of chunk(mvI.map(i=>PL.flat[i].mv.t),CHIP_BLOCKS)){const ids=mvI.slice(c.from,c.from+c.len);
  h+=c.b?`<span class="blk b-${c.b.k}"><span class="bl">${esc(c.b.name)}</span><span class="bm">${ids.map(chip).join('')}</span></span>`:ids.map(chip).join('');}
 return h;}
function renderAlg(){
 const el=$('#pAlg');const keep=el.scrollLeft;
 el.innerHTML=PL.segs.length?PL.segs.map((g,si)=>chipsFor(si)).filter(x=>x).join('<span class="sep" aria-hidden="true"></span>'):'<p class="pmuted">Pick an answer below to see the moves.</p>';
 el.scrollLeft=keep;
 const nx=PL.flat[PL.i];const top=PL.state&&(PL.goal||topDone)(PL.state);
 $('#nextMv').textContent=nx?nx.mv.t:(PL.flat.length?(top?'Done':'End'):'');
 $('#nextHint').textContent=nx?((nx.auf?'Line it up: ':'')+(HINT[nx.mv.t]||'')):(PL.flat.length?(top?PL.doneMsg:'Moves finished.'):'');
 $('#count').textContent=PL.flat.length?`${PL.i} / ${PL.flat.length}`:'';
 $('#play').innerHTML=PL.playing?ICON.pause:ICON.play;$('#play').setAttribute('aria-label',PL.playing?'Pause':'Play');
 const atS=PL.i===0,atE=PL.i>=PL.flat.length;
 $('#rst').disabled=atS;$('#back').disabled=atS;$('#fwd').disabled=atE;$('#end').disabled=atE;$('#play').disabled=!PL.flat.length;
 const cs=curSeg();const mm=cs&&cs.mini!==undefined?cs.mini:PL.mini;
 if(PL.state)$('#mini').innerHTML=mm==='none'?'':mm==='pll'?pllDiag(PL.state,false,'mini'):diag(PL.state,'','mini');
 const nt=$('#pNote');const nh=cs&&cs.note?cs.note:'';if(nt.dataset.h!==nh){nt.innerHTML=nh;nt.dataset.h=nh;nt.scrollTop=0;}nt.hidden=!nh;
 const si=PL.segs.indexOf(cs);$('#pSeg').textContent=!nh&&cs&&cs.label?(PL.segs.length>1?`Step ${si+1} of ${PL.segs.length} · `:'')+cs.label:'';
 if(PL.onRender)PL.onRender();
 const c=el.querySelector('.cur')||[...el.querySelectorAll('.mv.done')].pop();
 if(c){let x=0,n=c;while(n&&n!==el){x+=n.offsetLeft;n=n.offsetParent;}const to=Math.max(0,x-el.clientWidth/2+c.offsetWidth/2);
  if(Math.abs(to-el.scrollLeft)>2){if(el.scrollTo)el.scrollTo({left:to,behavior:reduced?'auto':'smooth'});else el.scrollLeft=to;}}
}
const ICON={play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>'};
$('#pAlg').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(b)jump(+b.dataset.j);});
$('#play').addEventListener('click',()=>{if(PL.playing){PL.playing=false;renderAlg();}else play();});
$('#fwd').addEventListener('click',()=>{PL.playing=false;fwd();});
$('#back').addEventListener('click',back);
$('#rst').addEventListener('click',()=>jump(0));
$('#end').addEventListener('click',()=>jump(PL.flat.length));
const sp=$('#speed');sp.value=PL.speed;$('#spv').textContent=PL.speed+'×';
sp.addEventListener('input',()=>{PL.speed=+sp.value;$('#spv').textContent=PL.speed+'×';store.set('speed',PL.speed);});
const fo=$('#focus');fo.checked=PL.focus;fo.addEventListener('change',()=>{PL.focus=fo.checked;store.set('focus2',PL.focus);dirty=true;});
const pl=$('#pauseLooks');pl.addEventListener('change',()=>{PL.pauseLooks=pl.checked;});
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;if(e.key==='ArrowRight'){PL.playing=false;fwd();}else if(e.key==='ArrowLeft')back();else if(e.key===' '&&e.target===document.body){e.preventDefault();$('#play').click();}});

// ---------- routes for a case ----------
const ROUTES={
 full:{t:'Full OLL'},
 two:{t:'2-look',f:st=>twoLook(st).filter(p=>!p.skip).map(p=>({step:p.step,auf:p.auf,name:p.e.name,alg:p.e.alg}))},
 four:{t:'4 algs',f:fourAlg},
 three:{t:'3 algs',f:threeAlg},
 min:{t:'2 algs',f:twoAlg}
};
const segsOf=path=>path.map((p,i)=>({label:(p.step?'Look '+p.step:'Run '+(i+1))+' · '+p.name+(p.auf?' (turn top '+p.auf+' first)':''),auf:p.auf,alg:p.alg}));
const moveCount=path=>path.reduce((t,x)=>t+mvLen(parse(x.alg))+(x.auf?1:0),0);
const pathLine=path=>{if(!path.length)return 'already solved';if(!path[0].step)return path.map(stepTxt).join(' → ');const a=path.filter(p=>p.step===1).map(stepTxt),b=path.filter(p=>p.step===2).map(stepTxt);return (a.length?a.join(', '):'cross done')+' → '+(b.length?b.join(', '):'corners done');};
const RCACHE={};
function openCase(n,how){const C=CASES[n];how=ROUTES[how]?how:'full';
 const st=tag(caseState(C.alg),'focus');
 const tabs=Object.entries(ROUTES).map(([k,r])=>`<button class="tab${how===k?' on':''}" data-case="${n}" data-how="${k}">${r.t}</button>`).join('');
 const title=`OLL ${n}${C.name?' · '+C.name:''}`;
 if(how==='full')load({state:st,segs:[{label:'One algorithm',alg:C.alg}],title,sub:C.g.name+' · 1 run',tabs});
 else{const ck=how+'|'+n;const p=RCACHE[ck]||(RCACHE[ck]=ROUTES[how].f(st));load({state:st,segs:segsOf(p),title,sub:ROUTES[how].t+': '+pathLine(p)+' · '+p.length+' run'+(p.length>1?'s':'')+', '+moveCount(p)+' moves',tabs});}
 toPlayer();}
function openLook(k){const e=[...EDGE_ALGS,...CORNER_ALGS].find(x=>x.k===k);const look1=EDGE_ALGS.includes(e);
 const st=tag(caseState(e.alg),look1?'edges':'focus');
 load({state:st,segs:[{label:e.name,alg:e.alg}],title:(look1?'Look 1 · ':'Look 2 · ')+e.name,sub:look1?'Only the 4 top edges matter here. Ignore the corners for now.':(LOOK2_TIP[k]||''),tabs:''});toPlayer();}
function openEdgeRule(k){const e=EDGE_ALGS.find(x=>x.k===k);const st=tag(caseState(e.alg),'edges');const p=fruEdges(st);
 load({state:st,segs:p.map((x,i)=>({label:'Alg A, run '+(i+1)+(x.auf?' (turn top '+x.auf+' first)':''),auf:x.auf,alg:FRU})),title:'2 algs · '+e.name+' edges',sub:'Alg A '+p.length+'× until the cross shows. Ignore the corners.',tabs:''});toPlayer();}
function openBlock(k){const b=BLOCKS.find(x=>x.k===k);const st=tag(caseState(b.alg),'focus');
 load({state:st,segs:[{label:b.name,alg:b.alg}],title:'Block · '+b.name,sub:b.note,tabs:'',auto:true});toPlayer();}
function openMove(t){const st=tag(solved(),'full');load({state:st,segs:[{label:HINT[t]||t,alg:t}],title:'Move '+t,sub:HINT[t]||'',auto:true});toPlayer();}
function toPlayer(){if(innerWidth<900){const p=$('#player');if(p.scrollIntoView)p.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});}}
$('#pTabs').addEventListener('click',e=>{const b=e.target.closest('[data-how]');if(b)openCase(+b.dataset.case,b.dataset.how);});

// ---------- views ----------
const algHtml=a=>{const t=parse(a).map(m=>m.t);return chunk(t,CHIP_BLOCKS).map(c=>{const s=esc(t.slice(c.from,c.from+c.len).join(' '));return c.b?`<span class="k b-${c.b.k}">${s}</span>`:s;}).join(' ');};
function card(n){const C=CASES[n];const st=caseState(C.alg);
 return `<button class="card" data-case="${n}"><span class="cn">${n}</span>${diag(st)}<span class="ct">${esc(C.name||C.g.name)}</span><code>${algHtml(C.alg)}</code><span class="cp">2-look: ${esc(pathLine(ROUTES.two.f(st)))}</span></button>`;}
function lookCard(e,look1){const st=caseState(e.alg);
 return `<button class="card" data-look="${e.k}">${diag(st,look1?'edges':'')}<span class="ct">${esc(e.name)}</span><code>${algHtml(e.alg)}</code><span class="cp">${esc(look1?LOOK1_TIP[e.k]:LOOK2_TIP[e.k])}</span></button>`;}
$('#look1').innerHTML=EDGE_ALGS.map(e=>lookCard(e,true)).join('');
$('#look2').innerHTML=CORNER_ALGS.map(e=>lookCard(e,false)).join('');
const EDGE_RULE={dot:'Any angle. Do Alg A. You get an L.',l:'Hold the two yellow edges at the back and left. Do Alg A. You get a line.',line:'Hold the line left to right. Do Alg A. Cross done.'};
$('#minEdges').innerHTML=EDGE_ALGS.slice().reverse().map(e=>{const st=caseState(e.alg);const p=fruEdges(st);
 return `<button class="card" data-erule="${e.k}">${diag(st,'edges')}<span class="ct">${esc(e.name)}: ${p.length}× Alg A</span><span class="cp">${esc(EDGE_RULE[e.k])}</span></button>`;}).join('');
// tradeoff table: measured offline on all 57 cases from all 4 angles, weighted by how often each case comes up
const LADDER=[['57 algorithms','Full OLL',1,10.6],['10 algorithms','2-look OLL',2,15.1],['4 algorithms','Line, L, Sune, Antisune',3,15.5],['3 algorithms','Sune, L alg, L back',3,16.8],['2 algorithms','Alg A, Sune',4,19.6]];
$('#ladder').innerHTML=`<div class="lr lh"><span>Learn</span><span>Moves per solve</span><span>Max runs</span></div>`+LADDER.map(([a,b,r,m])=>`<div class="lr"><div class="ll"><b>${a}</b><span>${b}</span></div><div class="lb"><i style="width:${Math.round(m/20*78)}%"></i><em style="left:calc(${Math.round(m/20*78)}% + 6px)">${m}</em></div><div class="lx"><b>${r}</b></div></div>`).join('');
const setCode=k=>SETS[k].algs.map(a=>`<div class="setrow"><b>${esc(a.name)}</b> <code>${algHtml(a.alg)}</code></div>`).join('');
$('#set4').innerHTML=setCode('four');$('#set3').innerHTML=setCode('three');$('#set2').innerHTML=setCode('two');
// example cases, filled after first paint so the page opens fast
const EX=[27,21,23,1,44,51,33,57];
const exCard=n=>{const st=caseState(CASES[n].alg);const r=[['four','4 algs'],['three','3 algs'],['min','2 algs']].map(([k,t])=>{const p=ROUTES[k].f(st);return `<span class="cp"><b>${t}:</b> ${esc(pathLine(p))}</span>`;}).join('');
 return `<button class="card" data-case="${n}" data-how="four"><span class="cn">${n}</span>${diag(st)}<span class="ct">${esc(CASES[n].name||CASES[n].g.name)}</span>${r}</button>`;};
{let k=0;const step=()=>{if(k>=EX.length)return;$('#exCases').insertAdjacentHTML('beforeend',exCard(EX[k++]));setTimeout(step,0);};setTimeout(step,0);}
// building blocks
$('#blocks').innerHTML=BLOCKS.map(b=>`<button class="card" data-block="${b.k}"><span class="ct">${esc(b.name)}</span><code><span class="k b-${b.k}">${esc(b.t.join(' '))}</span></code><span class="cp">${esc(b.note)}</span></button>`).join('');
{const rows=[];for(const n in CASES){const t=parse(CASES[n].alg).map(m=>m.t);const ch=chunk(t,BLOCKS);const inb=ch.filter(c=>c.b).reduce((s,c)=>s+c.len,0);
  if(inb/t.length>=0.6)rows.push({n:+n,cov:inb/t.length,f:ch.map(c=>c.b?`<span class="k b-${c.b.k}">${esc(c.b.name)}</span>`:esc(t[c.from])).join(' + ')});}
 rows.sort((a,b)=>b.cov-a.cov||a.n-b.n);
 $('#built').innerHTML=rows.map(r=>`<button class="brow" data-case="${r.n}"><span class="cn2">OLL ${r.n}</span><span class="bf">${r.f}</span></button>`).join('');
 $('#builtCount').textContent=rows.length;}
$('#lib').innerHTML=GROUPS.map(g=>`<section class="grp" id="g-${g.k}"><h3>${esc(g.name)} <span class="muted">${g.ids.length}</span></h3><p class="tip">${esc(g.tip)}</p><div class="grid">${g.ids.map(card).join('')}</div></section>`).join('');
$('#grpNav').innerHTML=GROUPS.map(g=>`<a href="#g-${g.k}" data-scroll="g-${g.k}">${esc(g.name)}</a>`).join('');
const MV=["R","R'","R2","L","L'","U","U'","U2","D","D'","F","F'","B","r","r'","l","l'","f","f'","d","M","M'","x","y","y'"];
$('#moves').innerHTML=MV.map(t=>`<button class="mvb" data-mv="${esc(t)}"><b>${esc(t)}</b><span>${esc(HINT[t]||'')}</span></button>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-case],[data-look],[data-mv],[data-scroll],[data-erule],[data-block]');if(!b||b.closest('#pTabs')||b.closest('#prBox'))return;
 if(b.dataset.scroll){e.preventDefault();const t=document.getElementById(b.dataset.scroll);if(t&&t.scrollIntoView)t.scrollIntoView({behavior:reduced?'auto':'smooth'});return;}
 if(b.dataset.case)openCase(+b.dataset.case,b.dataset.how);else if(b.dataset.look)openLook(b.dataset.look);else if(b.dataset.mv)openMove(b.dataset.mv);
 else if(b.dataset.erule)openEdgeRule(b.dataset.erule);else if(b.dataset.block)openBlock(b.dataset.block);});

// ---------- practice ----------
const PR={pool:store.get('pool','all'),score:store.get('score',{r:0,t:0}),st:null,step:0,next:0,n:0,path:null,msg:'',ok:null};
const POOLS={all:Object.keys(CASES).map(Number),ocll:[21,22,23,24,25,26,27],dot:[1,2,3,4,17,18,19,20]};
function prState(step){const s=clone(PR.st);if(step>=2&&!PR.path[0].skip)apply(s,PR.path[0].seq);if(step>=3&&!PR.path[1].skip)apply(s,PR.path[1].seq);return s;}
function showPr(){const s=PR.step||PR.next;load({state:prState(s),segs:[],title:'Mystery case',sub:s===1?'Look at the yellow on top and pick your first algorithm.':s===2?'Cross done. Now pick the corner algorithm.':'Solved.'});}
function newCase(){const ids=POOLS[PR.pool]||POOLS.all;let n;do{n=ids[Math.floor(Math.random()*ids.length)];}while(ids.length>1&&n===PR.n);PR.n=n;
 PR.st=tag(caseState(CASES[n].alg,Math.floor(Math.random()*4)),'focus');PR.path=twoLook(PR.st);PR.next=0;PR.ok=null;PR.msg='';
 if(PR.path[0].skip){PR.step=2;PR.msg='The cross is already there, so Look 1 is skipped.';}else PR.step=1;
 showPr();renderPr();toPlayer();}
function renderPr(){const el=$('#prBox');$('#score').textContent=PR.score.t?`${PR.score.r} of ${PR.score.t} right`:'No answers yet';
 document.querySelectorAll('[data-pool]').forEach(b=>b.classList.toggle('on',b.dataset.pool===PR.pool));
 if(!PR.st){el.innerHTML='<p class="muted" style="margin:0">Press New case to start.</p>';return;}
 let h='';if(PR.msg)h+=`<p class="fb ${PR.ok===false?'bad':'good'}">${esc(PR.msg)}</p>`;
 if(PR.step===1||PR.step===2){const opts=PR.step===1?EDGE_ALGS:CORNER_ALGS;
  h+=`<p class="q">${PR.step===1?'Look 1: which edge algorithm makes the cross?':'Look 2: which corner algorithm finishes the top?'}</p><div class="opts">${opts.map(e=>`<button class="opt" data-ans="${e.k}">${esc(e.name)}</button>`).join('')}</div>`;}
 else if(PR.step===0)h+='<p class="q">Watch the moves on the cube, then copy them on your own cube.</p><div class="opts"><button class="opt" data-skip="1">Skip ahead</button></div>';
 else h+=`<p class="q">Solved. This was OLL ${PR.n}${CASES[PR.n].name?' ('+esc(CASES[PR.n].name)+')':''}. One-algorithm version: <code>${esc(algFrom(CASES[PR.n].alg))}</code></p><div class="opts"><button class="opt pri" data-next="1">Next case</button><button class="opt" data-watch="${PR.n}">Watch full OLL</button></div>`;
 el.innerHTML=h;}
function advance(to){PR.next=0;if(to===2&&PR.path[1].skip){PR.step=3;PR.msg+=' The corners were already done too.';}else PR.step=to;renderPr();}
$('#prBox').addEventListener('click',e=>{
 if(e.target.closest('[data-next]')){newCase();return;}
 const w=e.target.closest('[data-watch]');if(w){openCase(+w.dataset.watch,'full');return;}
 if(e.target.closest('[data-skip]')){if(PR.step===0&&PR.next){const to=PR.next;advance(to);showPr();}return;}
 const b=e.target.closest('[data-ans]');if(!b||!(PR.step===1||PR.step===2))return;
 const step=PR.step,p=PR.path[step-1];const ok=b.dataset.ans===p.e.k;
 PR.score.t++;if(ok)PR.score.r++;store.set('score',PR.score);
 PR.ok=ok;PR.msg=(ok?'Right: ':'Not quite. It was ')+p.e.name+(p.auf?` (turn the top ${p.auf} first)`:'')+'.';
 PR.step=0;PR.next=step+1;renderPr();
 const n=PR.n;
 load({state:prState(step),segs:[{label:(step===1?'Look 1 · ':'Look 2 · ')+p.e.name+(p.auf?' (turn top '+p.auf+' first)':''),auf:p.auf,alg:p.e.alg}],title:'Mystery case',sub:'Watch, then copy it on your cube.',auto:true,
  onEnd:()=>{if(PR.n===n&&PR.step===0&&PR.next===step+1)advance(step+1);}});});
document.querySelectorAll('[data-pool]').forEach(b=>b.addEventListener('click',()=>{PR.pool=b.dataset.pool;store.set('pool',PR.pool);newCase();}));
$('#newCase').addEventListener('click',newCase);
$('#resetScore').addEventListener('click',()=>{PR.score={r:0,t:0};store.set('score',PR.score);renderPr();});

__PLL__
__FULL__
// ---------- nav / routing ----------
const VIEWS_=['solve','learn','fewer','blocks','all','practice','pll','pllfewer','pllall','pllpractice','moves'];
function route(){let v=location.hash.slice(1);if(v.startsWith('g-')||v.startsWith('pg-'))return;if(v==='sune')v='fewer';if(!VIEWS_.includes(v))v='learn';
 VIEWS_.forEach(x=>{$('#v-'+x).hidden=x!==v;});document.querySelectorAll('#drawer a[href^="#"]').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v));
 $('#here').textContent=$('#drawer a[href="#'+v+'"]').textContent;closeDrawer();
 if(v==='practice'){if(PR.st){if(PR.step===0&&PR.next)advance(PR.next);showPr();}renderPr();}
 if(v==='solve')fsShow();
 if(v==='pllpractice'){if(PQ.st&&PQ.state==='ask')pqShow();pqRender();}}
function openDrawer(){document.body.classList.add('dr');$('#menu').setAttribute('aria-expanded','true');const a=$('#drawer a.on');if(a)a.focus();}
function closeDrawer(){document.body.classList.remove('dr');$('#menu').setAttribute('aria-expanded','false');}
$('#menu').addEventListener('click',()=>document.body.classList.contains('dr')?closeDrawer():openDrawer());
$('#scrim').addEventListener('click',closeDrawer);
addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&PL.playing){PL.playing=false;renderAlg();}});
window.__T={FS,fsNew,fsShow,fsJumpSeg,curSeg,PQ,pqNew,openPll,openPllAlg,pRoute,PCASES,PROUTES,pllDiag,PL,PR,stateAt,openCase,openLook,openBlock,openEdgeRule,openMove,fwd,back,jump,play,newCase,CASES};

openLook('sune');route();window.scrollTo(0,0);
resize();loop();
}
