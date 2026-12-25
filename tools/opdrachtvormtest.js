// De opdracht boven een vraag moet passen bij de vorm die het kind krijgt (melding Sander 25-12):
// nooit "Kies of schrijf", geen "Kies" boven een invulvak zonder keuzes en geen "Schrijf" boven keuzes zonder uitleg.
// Draai: node tools/opdrachtvormtest.js  (na het bouwen)
const fs=require('fs'),vm=require('vm'),pad=require('path').join(__dirname,'..');
const html=fs.readFileSync(pad+'/index.html','utf8'); const app=html.match(/app\.[0-9a-f]+\.js/)[0];
const leeg={classList:{add(){},remove(){},contains(){return false}},style:{},setAttribute(){},appendChild(){}};
const ctx={console,Math,Date,JSON,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},navigator:{},location:{search:'',hash:'',href:''},history:{replaceState(){}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{addEventListener(){},querySelector(){return null},querySelectorAll(){return []},getElementById(){return null},
    createElement(){return leeg},body:leeg,documentElement:leeg,visibilityState:'visible'}};
ctx.globalThis=ctx; vm.createContext(ctx);
try{ vm.runInContext(fs.readFileSync(pad+'/'+app,'utf8'),ctx) }catch(e){}
const r=vm.runInContext(`(function(){
  const fout={}; let n=0;
  if(TREDE_LABEL.tik!=='Tik de goede antwoorden aan') fout['kopje tik']='tik: kopje zegt "'+TREDE_LABEL.tik+'"';
  for(const ld of LDS){ const vormen=['mc','v3']; if(ld.antw) vormen.push('open');
    for(const vorm of vormen) for(let s=1;s<=10;s++){ let it; try{ it=maakItem(ld.id,{seed:s*7919+s,trede:3,vorm}) }catch(e){ continue }
      if(!it||it.vorm!==vorm||typeof it.vraag!=='string') continue; n++;
      const t=(vorm==='v3'&&it.v3&&typeof it.v3.vraag==='string'?it.v3.vraag:it.vraag).replace(/<[^>]+>/g,' ').replace(/^[^A-Za-zÀ-ÿ]+/,'').trim();
      let p='';
      if(/^Kies of (schrijf|typ)/i.test(t)) p='kies of schrijf';
      else if(vorm==='open'&&/^Kies\\b/.test(t)) p='kies bij typen';
      else if(vorm==='open'&&/Kies uit:/.test(t)&&!/^(Schrijf|Typ|Vul|Maak)\\b/.test(t)) p='kies uit zonder schrijfopdracht';
      else if(vorm==='v3'&&/^Kies\\b/.test(t)) p='kies bij zelf schrijven (v3)';
      else if(vorm==='mc'&&/^(Schrijf|Typ)\\b/.test(t)) p='schrijf bij keuzes';
      if(p&&!fout[ld.id]) fout[ld.id]=vorm+': '+p+' | '+t.slice(0,80); } }
  return {n,fout:Object.entries(fout).map(([k,v])=>k+' '+v)};
})()`,ctx);
if(r.fout.length){ console.log('FOUT opdracht past niet bij de vorm:\n'+r.fout.join('\n')); process.exit(1) }
console.log('OK: opdracht past bij de vorm in '+r.n+' vragen.');
