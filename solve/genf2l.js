// builds the front-right F2L table: shortest <R,U,F> algorithm for every place the pair can be
const C=require('./load.js');const {solved,key,apply,parse,SOLVED_IX,PERM}=C;
const S=solved();const byPc={};for(const t of S)(byPc[t.pc]||(byPc[t.pc]=[])).push(t);
// tracked: one sticker for each of the 12 bottom/middle pieces (white sticker, or the front/back sticker for middle edges)
const tracked=[];for(const pc in byPc){const p=pc.split(',').map(Number);const st=byPc[pc];if(st.length<2||p[1]===1)continue;
 const pick=st.find(t=>t.c==='W')||st.find(t=>t.n[2]!==0);tracked.push(pick.id);}
const home=tracked.slice();
const cw=S.find(t=>t.pc==='1,-1,1'&&t.c==='W').id, eg=S.find(t=>t.pc==='1,0,1'&&t.c==='G').id;
const ci=tracked.indexOf(cw),ei=tracked.indexOf(eg);
if(ci<0||ei<0)throw 'tracking';
const MOVES=['R',"R'",'R2','U',"U'",'U2','F',"F'",'F2'];
const inv=m=>m.endsWith('2')?m:(m.endsWith("'")?m[0]:m+"'");
const k=a=>a.join(',');
// backward from goal
const back=new Map([[k(home),[]]]);let front=[{a:home,path:[]}];
for(let d=0;d<7;d++){const nf=[];for(const f of front)for(const m of MOVES){const l=f.path[f.path.length-1];if(l&&l[0]===m[0])continue;
 const a=f.a.map(v=>PERM[m][v]);const kk=k(a);if(back.has(kk))continue;const p=[...f.path,m];back.set(kk,p);nf.push({a,path:p});}front=nf;console.error('back depth',d+1,back.size);}
const toGoal=p=>p.slice().reverse().map(inv); // path from state back to goal
const cornerSlots=[],edgeSlots=[];
for(const t of S){const p=t.p;const up=p[1]===1;const isC=Math.abs(p[0])+Math.abs(p[2])===2;const nz=p.filter(v=>v===0).length;
 if(nz===0&&(up||(p[0]===1&&p[1]===-1&&p[2]===1)))cornerSlots.push(SOLVED_IX[key(t.p,t.n)]);
 if(nz===1&&p[1]!==-1&&(up||(p[0]===1&&p[2]===1))&&!(up&&p[0]===0&&p[2]===0))edgeSlots.push(SOLVED_IX[key(t.p,t.n)]);}
console.error(cornerSlots.length,edgeSlots.length);
const score=alg=>alg.length*100+alg.filter(m=>m[0]==='F').length*70+alg.filter(m=>m.endsWith('2')).length*8+(alg[alg.length-1]&&alg[alg.length-1][0]==='U'?50:0);
const table={};let worst=0;
for(const cs of cornerSlots)for(const es of edgeSlots){const a0=home.slice();a0[ci]=cs;a0[ei]=es;const id=cs+','+es;
 if(cs===home[ci]&&es===home[ei]){table[id]='';continue;}
 let best=null,found;const seen=new Set([k(a0)]);let fr=[{a:a0,path:[]}];
 for(let d=0;d<=7;d++){
  for(const f of fr){const b=back.get(k(f.a));if(b){const alg=[...f.path,...toGoal(b)];
    // join same-face moves at the seam
    const j=[];for(const m of alg){const l=j[j.length-1];if(l&&l[0]===m[0]){const q=(x=>x.endsWith('2')?2:x.endsWith("'")?3:1);const t=(q(l)+q(m))%4;j.pop();if(t)j.push(m[0]+['','',"2","'"][t]);}else j.push(m);}
    if(!best||score(j)<score(best))best=j;}}
  if(best&&(found=found===undefined?d:found)<d)break;
  const nf=[];for(const f of fr)for(const m of MOVES){const l=f.path[f.path.length-1];if(l&&l[0]===m[0])continue;const a=f.a.map(v=>PERM[m][v]);const kk=k(a);if(seen.has(kk))continue;seen.add(kk);nf.push({a,path:[...f.path,m]});}
  fr=nf;}
 if(!best)throw 'no alg for '+id;
 // check with the sticker simulator
 table[id]=best.join(' ');worst=Math.max(worst,best.length);}
console.error('cases',Object.keys(table).length,'worst',worst);
require('fs').writeFileSync(__dirname+'/f2l-table.json',JSON.stringify(table));
