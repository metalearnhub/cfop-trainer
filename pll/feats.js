const c=require('../src/cube.js');const {MINE}=require('./verify.js');
const LLS={F:[[-1,1,1],[0,1,1],[1,1,1]].map(p=>[p,[0,0,1]]),R:[[1,1,1],[1,1,0],[1,1,-1]].map(p=>[p,[1,0,0]]),B:[[1,1,-1],[0,1,-1],[-1,1,-1]].map(p=>[p,[0,0,-1]]),L:[[-1,1,-1],[-1,1,0],[-1,1,1]].map(p=>[p,[-1,0,0]])};
for(const k in MINE){const s=c.apply(c.solved(),c.invSeq(c.parse(MINE[k])));const ix=c.index(s);
 const f=Object.entries(LLS).map(([n,a])=>{const col=a.map(([p,q])=>ix[c.key(p,q)].c);const [l,m,r]=col;
  return n+':'+col.join('')+'='+(l===m&&m===r?'bar':l===r?'lights':l===m?'blockL':m===r?'blockR':'-');});
 console.log(k.padEnd(3),f.join('  '));}
