// K-luistervragen met een dag (K6-K12 bericht/gesprek): Nederlands en Engels tellen allebei goed, ook "op zondag" en
// "on Sunday", en het getoonde antwoord noemt ze allebei: "zondag (Sunday)" (keuring 16, 25-12).
// Draai na het bouwen: node tools/dagantwoordtest.js
const fs=require('fs'),vm=require('vm'),pad=require('path').join(__dirname,'..');
const html=fs.readFileSync(pad+'/index.html','utf8'); const app=html.match(/app\.[0-9a-f]+\.js/)[0];
const leeg={classList:{add(){},remove(){},contains(){return false}},style:{},setAttribute(){},appendChild(){}};
let waarde='';
const ctx={console,Math,Date,JSON,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},navigator:{},location:{search:'',hash:'',href:''},history:{replaceState(){}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{addEventListener(){},querySelector(q){ return q==='#antw'?{get value(){return waarde}}:null },querySelectorAll(){return []},
    getElementById(){return null},createElement(){return leeg},body:leeg,documentElement:leeg,visibilityState:'visible'}};
ctx.zet=v=>{ waarde=v };
ctx.globalThis=ctx; vm.createContext(ctx);
try{ vm.runInContext(fs.readFileSync(pad+'/'+app,'utf8'),ctx) }catch(e){}
const r=vm.runInContext(`(function(){
  if(typeof Q==='undefined'||!Q) Q={};
  let n=0; const fout=[]; const kLd=/^K[0-9]+[.](bericht|gesprek)$/, dagAntw=/^(\\S+) [(]([A-Z][a-z]+)[)]$/;
  for(const ld of LDS.filter(l=>kLd.test(l.id))){
    for(let s=1;s<200;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'open'}) }catch(e){ continue }
      if(!it||it.vorm!=='open'||!/Typ de dag/.test(String(it.vraag))) continue; n++;
      const m=String(it.antw).match(dagAntw); if(!m){ fout.push(ld.id+' getoond antwoord noemt geen Engelse dag: '+it.antw); continue }
      const d=m[1], e=m[2];
      for(const t of [d,'op '+d,e,e.toLowerCase(),'on '+e,it.antw,'next '+e,'this '+e,'volgende '+d,'volgende week '+d]){ Q.it=it; zet(t); if(!nakijk().goed) fout.push(ld.id+' "'+t+'" fout gerekend') }
      Q.it=it; zet('gisteren'); if(nakijk().goed) fout.push(ld.id+' "gisteren" goed gerekend');
    } }
  if(n<20) fout.push('te weinig dagvragen gevonden: '+n);
  return {n,fout};
})()`,ctx);
if(r.fout.length){ console.log('FOUT dagantwoorden:\n'+r.fout.slice(0,20).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' dagvragen; Nederlands en Engels goed, het getoonde antwoord noemt beide.');
