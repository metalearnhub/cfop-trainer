const M=require('./model.js');const S=require('./search.js');const {c,MINE,mk}=M;
const A=n=>mk(n,c.parse(MINE[n]));
const fmt=(t,set)=>{const s=S.stats(set,8);console.log(t.padEnd(26),s?`avg ${s.avgTight.toFixed(2)} worst ${s.worstTight} maxRuns ${s.maxRuns} learn ${set.reduce((x,a)=>x+a.len,0)}`:'cannot solve all');};
for(const set of [['Aa','Ja','Ua'],['Aa','Ja','Ub'],['Aa','Jb','Ua'],['Aa','Ja','Jb','Ua'],['Aa','Ja','Jb','Ub'],['Aa','Ab','Ja','Ua'],['Aa','Ab','Ja','Ub'],['Aa','Ab','Jb','Ua'],['Aa','Ab','Ua','Ub'],['T','Y','Ua','Ub','H','Z'],['Aa','Ua'],['Aa','Ub'],['T','Ua'],['Ja','Ua']])fmt(set.join(' '),set.map(A));
