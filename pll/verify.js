const c=require('../src/cube.js');
// my display algs (common speedsolving algs)
const MINE={
Aa:"x R' U R' D2 R U' R' D2 R2 x'",
Ab:"x R2 D2 R U R' D2 R U' R x'",
E:"x' R U' R' D R U R' D' R U R' D R U' R' D' x",
F:"R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
Ga:"R2 U R' U R' U' R U' R2 U' D R' U R D'",
Gb:"R' U' R U D' R2 U R' U R U' R U' R2 D",
Gc:"R2 U' R U' R U R' U R2 U D' R U' R' D",
Gd:"R U R' U' D R2 U' R U' R' U R' U R2 D'",
H:"M2 U M2 U2 M2 U M2",
Ja:"x R2 F R F' R U2 r' U r U2 x'",
Jb:"R U R' F' R U R' U' R' F R2 U' R'",
Na:"R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",
Nb:"R' U R U' R' F' U' F R U R' F R' F' R U' R",
Ra:"R U' R' U' R U R D R' U' R D' R' U2 R'",
Rb:"R2 F R U R U' R' F' R U2 R' U2 R",
T:"R U R' U' R' F R2 U' R' U' R U R' F'",
Ua:"M2 U M U2 M' U M2",
Ub:"M2 U' M U2 M' U' M2",
V:"R U' R U R' D R D' R U' D R2 U R2 D' R2",
Y:"F R U' R' U' R U R' F' R U R' U' R' F R F'",
Z:"M' U M2 U M2 U M' U2 M2"};
// second source: solvethecube.com/algorithms (rotation-free variants where it used y/u)
const STC={
H:"M2 U M2 U2 M2 U M2",Z:"R' U' R2 U R U R' U' R U R U' R U' R' U2",Ua:"R2 U' R' U' R U R U R U' R",Ub:"R' U R' U' R' U' R' U R U R2",
Aa:"x z' R2 U2 R' D' R U2 R' D R' z x'",Ab:"x R2 D2 R U R' D2 R U' R x'",E:"R2 U R' U' y R U R' U' R U R' U' R U R' y' R U' R2",
T:"R U R' U' R' F R2 U' R' U' R U R' F'",Y:"F R U' R' U' R U R' F' R U R' U' R' F R F'",F:"U' R' U R U' R2 F' U' F U x R U R' U' R2 x'",
V:"R' U R' U' y R' D R' D' R2 y' R' B' R B R",Ja:"L' U' L F L' U' L U L F' L2 U L U",Jb:"R U R' F' R U R' U' R' F R2 U' R' U'",
Ra:"L U2 L' U2 L F' L' U' L U L F L2 U",Rb:"R' U2 R U2 R' F R U R' U' R' F' R2 U'",
Na:"R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",Nb:"R' U R U' R' F' U' F R U R' F R' F' R U' R",
Ga:"y R2 u R' U R' U' R u' R2 y' R' U R",Gb:"R' U' R y R2 u R' U R U' R u' R2",Gc:"y R2 u' R U' R U R' u R2 y R U' R'",Gd:"y2 R U R' y' R2 u' R U' R' U R' u R2"};
const CENT=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const COLAT=s=>{const ix=c.index(s);return CENT.map(n=>ix[c.key(n,n)].c).join('');};
const SOLVED_C=COLAT(c.solved());
// colour string of all 54 sticker slots, read relative to centres
function sig(s){const ix=c.index(s);const out=[];for(const t of c.solved())out.push(ix[c.key(t.p,t.n)].c);return out.join('');}
function caseOf(alg,pre,post){let s=c.solved();if(pre)c.apply(s,c.parse(pre));c.apply(s,c.invSeq(c.parse(alg)));if(post)c.apply(s,c.parse(post));
 // normalise whole-cube rotation: rotate so centres are home
 for(const r of ['','y','y2',"y'",'x','x2',"x'",'z',"z'"]){for(const r2 of ['','y','y2',"y'"]){const t=c.apply(c.clone(s),c.parse((r+' '+r2).trim()));if(COLAT(t)===SOLVED_C)return t;}}
 throw 'rot';}
const UA=['','U','U2',"U'"];
function pllOK(alg){const s=c.apply(c.solved(),c.parse(alg));return COLAT(s)===SOLVED_C&&c.f2lOK(s)&&c.topDone(s);}
if(require.main===module){let bad=0;const sigs={};
for(const k in MINE){if(!pllOK(MINE[k])){console.log('NOT PLL / rotates',k);bad++;continue;}
 const mine=sig(caseOf(MINE[k]));let match=false;
 for(const a of UA)for(const b of UA){if(sig(caseOf(STC[k],a,b))===mine)match=true;}
 if(!match){console.log('MISMATCH vs solvethecube',k);bad++;}
 // distinctness: canonical = min sig over double coset
 let can=null;for(const a of UA)for(const b of UA){const g=sig(caseOf(MINE[k],a,b));if(!can||g<can)can=g;}
 if(sigs[can])console.log('DUP',k,sigs[can]);sigs[can]=k;
 console.log(k.padEnd(3),c.parse(MINE[k]).filter(m=>!'xyz'.includes(m.b)).length,'moves', match?'matches second source':'');}
console.log('bad',bad,'distinct',Object.keys(sigs).length);}
module.exports={MINE};
