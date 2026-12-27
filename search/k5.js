const P=require('./pool.js');const {POOL,NC,SOLVED}=P;const N=POOL.length;
const S1=POOL.map(a=>{const s=new Set();a.tr.forEach((r,cl)=>{if(r.includes(SOLVED))s.add(cl)});return s;});
const lo=new Uint32Array(N*N),hi=new Uint32Array(N*N);
const setb=(i,cl)=>{if(cl<32)lo[i]|=(1<<cl)>>>0;else hi[i]|=(1<<(cl-32))>>>0;};
for(let A=0;A<N;A++)for(let B=0;B<N;B++){const i=A*N+B;POOL[A].tr.forEach((r,cl)=>{if(r.some(x=>S1[B].has(x)))setb(i,cl);});for(const cl of S1[B])setb(i,cl);setb(i,SOLVED);}
const FL=0xffffffff>>>0,FH=((1<<(NC-32))-1)>>>0;const K=+process.argv[2]||5;const found=[];
const sel=new Int32Array(K);
function rec(d,start,L,H){if(d===K){if((L>>>0)===FL&&(H>>>0)===FH)found.push(Array.from(sel));return;}
 for(let x=start;x<N;x++){let l=L|lo[x*N+x],h=H|hi[x*N+x];for(let j=0;j<d;j++){const s=sel[j];l|=lo[x*N+s]|lo[s*N+x];h|=hi[x*N+s]|hi[s*N+x];}
  sel[d]=x;rec(d+1,x+1,l,h);}}
const t=Date.now();rec(0,0,0,0);
console.log('K',K,'solutions',found.length,'time',(Date.now()-t)/1000+'s');
require('fs').writeFileSync('k'+K+'.json',JSON.stringify(found.map(s=>s.map(i=>POOL[i].name))));
