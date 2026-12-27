const P=require('./pool.js');const {POOL,NC,SOLVED}=P;const N=POOL.length;
const S1=POOL.map(a=>{const s=new Set();a.tr.forEach((r,cl)=>{if(r.includes(SOLVED))s.add(cl)});return s;});
// masks as two uint32: lo bits 0..31, hi bits 32..57
const lo=new Uint32Array(N*N),hi=new Uint32Array(N*N);
const setb=(i,cl)=>{if(cl<32)lo[i]|=(1<<cl)>>>0;else hi[i]|=(1<<(cl-32))>>>0;};
for(let A=0;A<N;A++)for(let B=0;B<N;B++){const i=A*N+B;POOL[A].tr.forEach((r,cl)=>{if(r.some(x=>S1[B].has(x)))setb(i,cl);});for(const cl of S1[B])setb(i,cl);setb(i,SOLVED);}
const FULLLO=0xffffffff>>>0,FULLHI=((1<<(NC-32))-1)>>>0;
const pc=x=>{x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return(((x+(x>>>4))&0xF0F0F0F)*0x1010101)>>>24;};
let best=0,found=[];const K=+process.argv[2]||4;
function rec(sel,start){if(sel.length===K){let L=0,H=0;for(const a of sel)for(const b of sel){L|=lo[a*N+b];H|=hi[a*N+b];}
  const cnt=pc(L>>>0)+pc(H>>>0);if(cnt>best){best=cnt;}if((L>>>0)===FULLLO&&(H>>>0)===FULLHI)found.push(sel.slice());return;}
 for(let i=start;i<N;i++){sel.push(i);rec(sel,i+1);sel.pop();}}
const t=Date.now();rec([],0);
console.log('K',K,'best coverage',best,'of',NC,'solutions',found.length,'time',(Date.now()-t)/1000+'s');
require('fs').writeFileSync('k'+K+'.json',JSON.stringify(found.map(s=>s.map(i=>POOL[i].name))));
