// "Welk woord klopt niet?" (G3-G12.foutwoord, melding Sander 27-12): in de meerkeuzevorm is het foute woord nooit het enige
// werkwoord tussen de keuzes. Heeft de zin geen ander werkwoord, dan vraagt de app "Wat moet er staan in plaats van …?":
// het foute woord staat dan niet tussen de keuzes, er is precies één goed antwoord en na een fout staat er "Het goede antwoord is".
// Draai na het bouwen: node tools/foutwoordtest.js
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
  if(typeof Q==='undefined'||!Q) Q={};
  const fout=[]; let n=0, vervang=0, items=0;
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').trim();
  const lds=LDS.filter(l=>/^G[0-9]+[.]foutwoord$/.test(l.id)); if(lds.length<10) fout.push('maar '+lds.length+' foutwoord-leerdoelen');
  for(const ld of lds){ const dubbel=new Set(); for(const v of ld.pool){ n++; const p=FOUTWOORD_PLAN(v), naam=ld.id+' | '+v.zin;
      if(new Set(p.opties.map(x=>x.toLowerCase())).size!==p.opties.length) fout.push(naam+': dubbele keuze');
      if(p.opties.length<3) fout.push(naam+': maar '+p.opties.length+' keuzes');
      if(p.soort==='kies'){ const vorig=x=>{ const i=v.woorden.findIndex(y=>y.replace(/[.,!?:;"]+$/,'')===x); return i>0?v.woorden[i-1].replace(/[.,!?:;"]+$/,'').toLowerCase():'' };
        if(FOUTWOORD_ISWW(p.opties[0])&&!p.opties.slice(1).some(x=>FOUTWOORD_ISWW(x,vorig(x)))) fout.push(naam+': het foute woord is het enige werkwoord tussen de keuzes') }
      else { vervang++; if(p.opties.some(x=>x.toLowerCase()===p.fout.toLowerCase())) fout.push(naam+': het foute woord '+p.fout+' staat tussen de keuzes');
        if(p.opties.length<4) fout.push(naam+': vervangvraag met maar '+(p.opties.length-1)+' foute vormen');
        const gs=' '+p.opties[0].toLowerCase()+' '; if(p.opties.slice(1).some(x=>(' '+x.toLowerCase()+' ').includes(gs))) fout.push(naam+': het goede antwoord staat als los woord in een afleider') }
      const gw=p.opties[0].toLowerCase().split(' ');
      if(p.soort==='kies'){ if(p.opties.slice(1).some(x=>gw.length>1&&gw.includes(x.toLowerCase()))) fout.push(naam+': een keuze is een deel van het goede antwoord');
        const enkel=p.opties.slice(1).filter(x=>!x.includes(' ')).map(x=>x.toLowerCase());
        if(p.opties.slice(1).some(x=>x.includes(' ')&&x.toLowerCase().split(' ').some(y=>enkel.includes(y)))) fout.push(naam+': een keuze is een deel van een andere keuze');
        if(gw.length===2&&!p.opties.slice(1).some(x=>x.includes(' '))) fout.push(naam+': goed antwoord van twee woorden is de enige keuze van twee woorden') }
      if(dubbel.has(v.zin)) fout.push(naam+': zin staat dubbel in de lijst'); dubbel.add(v.zin) }
    for(let s=1;s<80;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'mc'}) }catch(e){ continue } if(!it||it.vorm!=='mc'||!it.opties) continue; items++;
      const p=FOUTWOORD_PLAN(it.v), g=it.opties.filter(o=>o.goed);
      if(g.length!==1) fout.push(ld.id+': '+g.length+' goede keuzes'); else if(kaal(g[0].t)!==p.opties[0]) fout.push(ld.id+': goede keuze '+kaal(g[0].t)+' is niet '+p.opties[0]);
      Q.it=it; const fz=LD[ld.id].foutZoek; if(fz!==(p.soort!=='vervang')) fout.push(ld.id+': na een fout verkeerde zin (foutZoek '+fz+')');
      if(p.soort==='vervang'&&!/Wat moet er staan in plaats van/.test(kaal(it.vraag))) fout.push(ld.id+': vervangvraag zonder opdracht') }
    for(let s=1;s<40;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'tik'}) }catch(e){ continue } if(!it||it.vorm==='mc') continue;
      if(/Wat moet er staan in plaats van/.test(kaal(it.vraag))) fout.push(ld.id+': vervangopdracht bij '+it.vorm);
      if(it.vorm==='tik'&&FOUTWOORD_NIET[it.v.zin]) fout.push(ld.id+': aantikken met een tweede verdedigbaar woord: '+it.v.zin) } }
  Q.it=null;
  if(vervang<20) fout.push('te weinig vervangvragen: '+vervang);
  return {n,vervang,items,fout};
})()`,ctx);
if(r.fout.length){ console.log('FOUT foutwoord ('+r.fout.length+'):\n'+r.fout.slice(0,30).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' zinnen ('+r.vervang+' met "Wat moet er staan?"), '+r.items+' meerkeuzevragen; het foute woord is nooit het enige werkwoord tussen de keuzes.');
