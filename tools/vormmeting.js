// Vormmeting (standaardroutine Op Niveau): hoe gevarieerd zijn de vraagvormen?
// Telt per leerdoel welke vormen de app op trede 3 (zelf doen) kan kiezen en faalt als te veel leerdoelen alleen meerkeuze hebben.
// Lezen, luisteren en gesprekssituaties tellen niet mee: daar is meerkeuze (de passende reactie kiezen) de gewone toetsvorm.
// Normen (zie advies "Meer afwisseling in vraagvormen", 3-12-2026):
//   - hooguit 25% van de leerdoelen alleen meerkeuze
//   - gemiddeld hooguit 70% van de vragen meerkeuze
// Gebruik: node tools/vormmeting.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const UITGEZONDERD=(process.env.VRIJ||'L,K,M').split(',');   // domeinen zonder norm (L lezen, K luisteren, M spreken en gesprekken)
const MAX_ALLEEN_MC=.25, MAX_MC=.70;
const src=path.join(__dirname,'..','src');
const ctx={console:{log(){},warn(){},error(){}},Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const dir=fs.existsSync(path.join(src,'inhoud'))?'inhoud':'niveaus';
const pre=['core.js','svg.js','vraag.js','adaptief.js'].filter(f=>fs.existsSync(path.join(src,f)));
const files=pre.map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,dir)).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,dir,f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.vormen=vormen;globalThis.maakItem=maakItem;',ctx,{filename:'alles.js'});
const {LDS,vormen,maakItem}=ctx;
const tel={}, mee=LDS.filter(l=>!UITGEZONDERD.includes(l.dom));
let alleen=[], mcAandeel=0;
for(const ld of mee){ const v=vormen(ld); const mc=v.filter(x=>x==='mc').length/v.length; mcAandeel+=mc; if(mc===1) alleen.push(ld.id);
  new Set(v).forEach(x=>tel[x]=(tel[x]||0)+1) }
const pA=alleen.length/mee.length, pM=mcAandeel/mee.length, pct=x=>Math.round(100*x)+'%';
console.log(`${LDS.length} leerdoelen, ${mee.length} met norm (zonder ${UITGEZONDERD.join(', ')})`);
console.log(`alleen meerkeuze: ${alleen.length} (${pct(pA)}, norm ≤ ${pct(MAX_ALLEEN_MC)})`);
console.log(`gemiddeld aandeel meerkeuze: ${pct(pM)} (norm ≤ ${pct(MAX_MC)})`);
console.log('leerdoelen per vorm: '+Object.entries(tel).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', '));
// afspraak ronde 6 (11-12): luisteren (K) en lezen (L) vallen buiten de norm, maar op havo/vwo-niveau (9-12)
// heeft elk niveau minstens één leerdoel waarbij je zelf iets typt of koppelt (gatendictee, citeren, kort antwoord).
const actief=[];
for(const d of ['K','L']) for(let n=9;n<=12;n++){ const l=LDS.filter(x=>x.dom===d&&x.niv===n); if(!l.length) continue;
  const ok=l.filter(x=>vormen(x).some(v=>v!=='mc')); if(!ok.length) actief.push(d+n);
  else console.log(`${d}${n}: ${ok.length} van ${l.length} leerdoelen met een andere vorm dan meerkeuze`) }
if(actief.length){ console.log('✗ geen enkel leerdoel zonder meerkeuze bij: '+actief.join(' ')); process.exit(1) }
// afspraak ronde 10 (11-12): op niveau 3-4 (groep 5-6) heeft elk leerdoel woordenschat, grammatica en spreken naast
// meerkeuze een vorm zonder typen (letters of woorden in volgorde, koppelen of tikken).
const jongMc=LDS.filter(x=>x.niv>=3&&x.niv<=4&&['W','G','M'].includes(x.dom)&&vormen(x).every(v=>v==='mc')).map(x=>x.id);
if(jongMc.length){ console.log('✗ op niveau 3-4 alleen meerkeuze bij: '+jongMc.join(' ')); process.exit(1) }
console.log('niveau 3-4: elk leerdoel woordenschat, grammatica en spreken heeft een tweede vorm');
// afspraak ronde 11 (11-12): groep 3-4 (niveau 1-2) luistert en tikt plaatjes aan bij elk leerdoel behalve de verhalen,
// en op niveau 3-8 tikt de leerling bij lezen ook de zin aan waar het antwoord staat (terugzoeken).
const kleinMc=LDS.filter(x=>x.niv<=2&&!/verhaal/.test(x.id)&&vormen(x).every(v=>v==='mc')).map(x=>x.id);
if(kleinMc.length){ console.log('✗ op niveau 1-2 alleen meerkeuze bij: '+kleinMc.join(' ')); process.exit(1) }
const zonderLeesTik=[3,4,5,6,7,8].filter(n=>!LDS.some(x=>x.niv===n&&x.dom==='L'&&x.leesTik&&(()=>{ for(let s=1;s<=60;s++){ if(maakItem(x.id,{seed:s*104729,vorm:'tik'}).vorm==='tik') return true } return false })()));
if(zonderLeesTik.length){ console.log('✗ geen leesvraag met zin aantikken op niveau: '+zonderLeesTik.join(' ')); process.exit(1) }
console.log('niveau 1-2: luisteren en plaatjes tikken; niveau 3-8: zin aantikken bij lezen');
// ronde 13 (14-12, akkoord Sander): over ALLE leerdoelen (ook lezen, luisteren, spreken) per niveau hooguit 50% meerkeuze,
// gemeten zoals de app vragen maakt (30 vragen per leerdoel, wisselende trede, de app kiest zelf de vorm)
const MAX_MC_NIV=.50, perNiv={};
for(const ld of LDS){ if(ld.oefen&&ld.vorm==='opdracht') continue; const t=(perNiv[ld.niv]=perNiv[ld.niv]||{mc:0,n:0});
  for(let i=0;i<30;i++){ let it; try{ it=maakItem(ld.id,{seed:900+i*7919,trede:i%5}) }catch(e){ continue } t.n++; if(it.opties) t.mc++ } }
const nivTekst=Object.keys(perNiv).sort((a,b)=>a-b).map(k=>k+':'+Math.round(100*perNiv[k].mc/perNiv[k].n)+'%');
console.log('meerkeuze per niveau (alle domeinen): '+nivTekst.join(' '));
const teVeel=Object.keys(perNiv).filter(k=>perNiv[k].mc/perNiv[k].n>MAX_MC_NIV);
if(teVeel.length){ console.log('✗ meer dan 50% meerkeuze op niveau: '+teVeel.join(' ')); process.exit(1) }
if(pA>MAX_ALLEEN_MC||pM>MAX_MC){ console.log('✗ te weinig afwisseling. Alleen meerkeuze: '+alleen.join(' ')); process.exit(1) }
console.log('✓ genoeg afwisseling in vraagvormen');
