// Tweede kwaliteitscontrole 2-1-2027: goede antwoorden tellen goed, en geen enkele foute keuze telt door de nieuwe regels ineens goed.
// Draai: node tools/herstel2engtest.js  (na het bouwen)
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
  const kaal=s=>String(s==null?'':s).replace(/^@/,'').replace(/<[^>]+>/g,'').replace(/\\s+/g,' ').trim();
  const f=[]; let fout=0;
  const goedLijst=(l,it)=>[l.antw(it.v)].concat(l.alt?l.alt(it.v):[]);
  // 1) geen foute keuze telt goed (alle leerdoelen met typvorm)
  for(const l of LDS){ if(!l.antw) continue; for(let s=1;s<=25;s++){ let it; try{ it=maakItem(l.id,{seed:s*31+7,trede:3,vorm:'open'}) }catch(e){ break } if(it.vorm!=='open'||!it.v) continue;
    const fs=(Array.isArray(it.v.fout)?it.v.fout:[]).map(x=>kaal(Array.isArray(x)?x[0]:x)).filter(Boolean); let g; try{ g=goedLijst(l,it) }catch(e){ continue }
    fs.forEach(x=>{ fout++; if(tekstGelijk(x,g,l)&&!tekstGelijk(x,[l.antw(it.v)],l)) f.push(l.id+': foute keuze "'+x+'" telt goed') }) } }
  // 2) de goede antwoorden uit de controle tellen goed
  const zoek=(id,zin)=>{ const l=LD[id]; for(let s=1;s<600;s++){ const it=maakItem(id,{seed:s,trede:3,vorm:'open'}); if(it.vorm==='open'&&kaal(it.vraag).includes(zin)) return [l,it] } return [] };
  const moet=[['G10.conditionals','If you heat ice','will melt'],['G10.conditionals','If you mix blue','will get'],['G10.conditionals','If you press this button',"'ll stop"],
    ['G11.third','I wish I ___ (be) taller','was'],['G11.third','If only she ___ (be) here','was'],['G10.passief','The match','has been cancelled'],
    ['G9.perfect','since 2010','have been living'],['G9.perfect','since 2010',"'ve lived"],['G9.nl-ing','I believing','I believe you'],['G9.nl-ing','It raining',"Look! It's raining."]];
  const niet=[['G10.conditionals','If you heat ice','would melt'],['G11.third','I wish I ___ (be) taller','am'],['G9.perfect','since 2010','lived'],['G9.nl-ing','It raining','Look! It raining.']];
  moet.forEach(([id,zin,a])=>{ const [l,it]=zoek(id,zin); if(!l){ f.push(id+': zin niet gevonden: '+zin); return } if(!tekstGelijk(a,goedLijst(l,it),l)) f.push(id+': "'+a+'" telt fout bij '+zin) });
  niet.forEach(([id,zin,a])=>{ const [l,it]=zoek(id,zin); if(!l) return; if(tekstGelijk(a,goedLijst(l,it),l)) f.push(id+': "'+a+'" telt goed bij '+zin) });
  const woord=(id,a)=>{ const l=LD[id]; for(let s=1;s<400;s++){ const it=maakItem(id,{seed:s,trede:3,vorm:'open'}); if(it.vorm==='open'&&tekstGelijk(a,goedLijst(l,it),l)) return true } return false };
  [['W5.karakter.vertalen','courageous'],['W5.karakter.vertalen','intelligent'],['W6.wonen.vertalen','clean up'],['W6.wonen.vertalen','wash the dishes'],['W7.woonplaats.vertalen','the country'],
   ['W8.geld.vertalen','money back'],['W9.klimaat.vertalen','flooding'],['W11.maatschappij.vertalen','social security'],['W12.idioom.vertalen','perform'],['W9.klimaat.relaties','hurt'],['W7.woonplaats.context','country']]
   .forEach(([id,a])=>{ if(!woord(id,a)) f.push(id+': "'+a+'" telt nergens goed') });
  // 3) de tijd staat in de opdracht
  ['G5.simple','G5.continuous'].forEach(id=>{ const it=maakItem(id,{seed:3,trede:3,vorm:'open'}); if(!/present (simple|continuous)/.test(kaal(it.opdracht||LD[id].opdracht))) f.push(id+': de opdracht noemt de tijd niet') });
  // 4) G7.vraagwoorden: What does it cost? is goed Engels en mag geen foute keuze zijn
  for(let s=1;s<200;s++){ const it=maakItem('G7.vraagwoorden',{seed:s,trede:3,vorm:'mc'}); if(/does it cost/.test(kaal(it.vraag))&&(it.opties||[]).some(o=>!o.goed&&/^What$/i.test(kaal(o.t||o.tekst||o[0]||'')))) { f.push('G7.vraagwoorden: What is een foute keuze bij does it cost'); break } }
  // 5) luisteren naar een zinnetje (W*.zin): geen fout plaatje van een woord dat in het zinnetje zit
  for(const l of LDS.filter(l=>l.dom==='W'&&/\.zin$/.test(l.id))){ for(let s=1;s<=150;s++){ const it=maakItem(l.id,{seed:s,trede:3,vorm:'mc'}); const zin=String(it.dictee||'').toLowerCase();
    (it.v&&it.v.f||[]).forEach(x=>{ if((' '+zin.replace(/[^a-z' ]/g,' ')+' ').includes(' '+String(x.w).toLowerCase().replace(/[^a-z' ]/g,'')+' ')) f.push(l.id+': fout plaatje '+x.w+' zit in "'+zin+'"') }) } }
  // 6) L3.woordlezen: eigen tip, niet die over zinnen ervoor en erna
  { const l=LD['L3.woordlezen']; if(l&&l.anders){ const it=maakItem('L3.woordlezen',{seed:5,trede:3,vorm:'mc'}); const a=String(l.anders(it.v)||''); if(/ervoor en erna/.test(a)) f.push('L3.woordlezen: tip over zinnen ervoor en erna') } }
  return {f,fout} })()`,ctx);
if(r.fout<200){ console.error('FOUT: maar '+r.fout+' foute antwoorden getest (minstens 200)'); process.exit(1) }
if(r.f.length){ console.error('FOUT:\n'+r.f.slice(0,20).join('\n')); process.exit(1) }
console.log('OK: goede antwoorden uit de tweede controle tellen goed; '+r.fout+' foute keuzes getest, geen enkele telt goed.');
