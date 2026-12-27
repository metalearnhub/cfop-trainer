import json
p=open('src/page.html').read();c=open('src/cube.js').read()+'\n'+open('src/cfop.js').read();a=open('src/app.js').read();q=open('src/pll.js').read();fs=open('src/full.js').read()
algs=json.load(open('algs.json'));f2l=json.load(open('solve/f2l-table.json'))
c=c.replace("typeof __F2L_TABLE__!=='undefined'?__F2L_TABLE__:null",json.dumps(f2l,separators=(',',':')))
a=a.replace('__ALGS__',json.dumps({int(k):v for k,v in algs.items()})).replace('__PLL__',q).replace('__FULL__',fs)
open('index.html','w').write(p.replace('__CUBE__',c).replace('__APP__',a))
