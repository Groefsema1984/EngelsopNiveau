// Engels op Niveau © 2026 Op Niveau. Kerndoelen (ronde 12A, 12-12-2026).
// 1. Elk leerdoel heeft minstens één kerndoelcode (src/inhoud/z9k-kerndoelen.js), in de vorm EN-PO-33A / EN-VO-35B.
// 2. kerndoelen/koppeling.json is bijgewerkt (zelfde opbouw als Burgerschap en Geschiedenis), zodat het schooloverzicht
//    per kerndoel over alle vakken heen werkt.
// 3. Dekking: per kerndoel het aantal leerdoelen en de losse onderdelen (luistertoetsen, gesprekken, schrijven).
//    Een kerndoel zonder enig leerdoel of onderdeel is een fout; met minder dan 2 leerdoelen een waarschuwing.
// Gebruik: node tools/kerndoelen.js            (controle)
//          node tools/kerndoelen.js --schrijf   (koppeling.json opnieuw schrijven)
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src'), UIT=path.join(__dirname,'..','kerndoelen','koppeling.json');
const ctx={console:{log(){},warn(){},error(){}},Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.KD=KERNDOELEN_EN;globalThis.ONDERDELEN={lt:typeof LUISTERTOETSEN!=="undefined"?LUISTERTOETSEN:[],kt:typeof KIJKTOETSEN!=="undefined"?KIJKTOETSEN:[],gs:typeof GESPREKKEN!=="undefined"?GESPREKKEN:[],sk:typeof SPREEKKAARTEN!=="undefined"?SPREEKKAARTEN:[],sc:typeof SCHRIJFOPDRACHTEN!=="undefined"?SCHRIJFOPDRACHTEN:[]};',ctx);
const {LDS,KD,ONDERDELEN}=ctx;
let fouten=0, waarsch=0;
// nog open, wordt gevuld in ronde 12B (akkoord Sander 12-12): taalbewustzijn basisschool (34A) en creatief Engels onderbouw (34B).
// Haal een code hier weg zodra er leerdoelen bij zijn; daarna faalt de controle weer als het kerndoel leeg raakt.
const OPEN=new Set(['EN-PO-34A','EN-VO-34B']);
const sec=n=>n<=6?'PO':'VO';
// losse onderdelen: luister- en kijktoetsen, gesprekken en spreekkaarten, schrijfopdrachten
const ONDERDEEL_KD={lt:['33A','35A'],kt:['33A','35A'],gs:['33B','35C'],sk:['33B','35C'],sc:['33C','35D']};
const onderdelen={};
for(const [k,lijst] of Object.entries(ONDERDELEN)) for(const o of lijst){ const n=o.niv||(o.niveau)||0; if(!n) continue;
  const code='EN-'+sec(n)+'-'+ONDERDEEL_KD[k][n<=6?0:1]; onderdelen[code]=(onderdelen[code]||0)+1 }
const leerdoelen={}, per={};
for(const ld of LDS){
  if(!Array.isArray(ld.kd)||!ld.kd.length){ fouten++; console.log('✗ geen kerndoel: '+ld.id); continue }
  for(const c of ld.kd){ if(!KD[c]){ fouten++; console.log('✗ onbekende code '+c+' bij '+ld.id); continue } per[c]=(per[c]||0)+1 }
  leerdoelen[ld.id]={kd:ld.kd,ref:''};
}
const json={versie:'2026-12-12',vak:'engels',status:'concept',
  bron:['https://www.slo.nl/publish/pages/23182/kerndoelen-en-toelichtingsdocument-moderne-vreemde-talen.pdf'],
  toelichting:'Definitieve conceptkerndoelen moderne vreemde talen (SLO, november 2025), Engels: basisschool 33-34, onderbouw vo 34-36. Beoogd wettelijk vanaf 1-8-2027; nummers kunnen bij vaststelling nog wijzigen. Niveau 1-6 = po-codes, niveau 7-8 = onderbouw-vo-codes; kerndoelen gelden alleen in de onderbouw, voor niveau 9-12 staat het dichtstbijzijnde onderbouwdoel. Luistertoetsen, kijktoetsen, gesprekken en schrijfopdrachten staan in "onderdelen".',
  codes:KD,leerdoelen,onderdelen};
const tekst=JSON.stringify(json,null,1)+'\n';
if(process.argv.includes('--schrijf')){ fs.mkdirSync(path.dirname(UIT),{recursive:true}); fs.writeFileSync(UIT,tekst); console.log('kerndoelen/koppeling.json geschreven') }
else if(!fs.existsSync(UIT)||fs.readFileSync(UIT,'utf8')!==tekst){ fouten++; console.log('✗ kerndoelen/koppeling.json is niet bijgewerkt: draai node tools/kerndoelen.js --schrijf') }
console.log('Dekking per kerndoel (leerdoelen + losse onderdelen):');
for(const c of Object.keys(KD)){ const a=per[c]||0, b=onderdelen[c]||0;
  const open=a+b===0&&OPEN.has(c); const teken=open?'○':a+b===0?'✗':a<2?'⚠':'✓'; if(open) waarsch++; else if(a+b===0) fouten++; else if(a<2) waarsch++;
  console.log('  '+teken+' '+c+': '+a+' leerdoelen'+(b?', '+b+' onderdelen':'')+(open?' (nog open, ronde 12B)':'')) }
for(const c of OPEN) if((per[c]||0)>0) console.log('  tip: '+c+' heeft nu leerdoelen; haal het uit OPEN in tools/kerndoelen.js');
console.log(LDS.length+' leerdoelen met kerndoel: '+fouten+' fouten, '+waarsch+' waarschuwingen');
process.exit(fouten?1:0);
