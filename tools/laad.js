// Engels op Niveau © 2026 Op Niveau. Laadt de app-inhoud (core, vraag, adaptief en alle inhoud) in een vm, voor de controles.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.LD=LD;globalThis.TEKSTEN_EN=TEKSTEN_EN;',ctx);
module.exports=ctx;
