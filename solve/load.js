// loads cube.js + cfop.js into one module scope for node tests
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../src/cube.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../src/cfop.js'),'utf8');
const m={exports:{}};vm.runInNewContext(src,{module:m,console,require});
module.exports=m.exports;
