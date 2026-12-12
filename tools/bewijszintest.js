// Engels op Niveau © 2026 Op Niveau. Legt de bewijszinnen vast van "tik de zin aan waar het antwoord staat" (src/inhoud/z9g-leestik.js).
// De zin bij elke vraag is met de hand gekozen. Verandert een leestekst (zin erbij, zin weg, andere woorden), dan kan het
// zinnummer naar de verkeerde zin wijzen. Deze test vergelijkt elke bewijszin met tools/bewijszinnen.json.
// Bewust een tekst gewijzigd? Kijk de bewijszinnen na en draai: node tools/bewijszintest.js --schrijf
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src'), VAST=path.join(__dirname,'bewijszinnen.json');
const ctx={console:{log(){},warn(){},error(){}},Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.B=BEWIJS_EN;globalThis.Z=leesZinnenEN;globalThis.TE=TEKSTEN_EN;globalThis.PM=parseMC;',ctx);
const nu={};
for(const t of ctx.TE){ const b=ctx.B[t.id]; if(!b) continue; const zs=t.tekst.flatMap(ctx.Z);
  for(const j in b) nu[t.id+' Q'+j]={vraag:ctx.PM(t.vragen[+j].slice(1).join('|')).vraag,zin:zs[b[j]]||null} }
if(process.argv.includes('--schrijf')){ fs.writeFileSync(VAST,JSON.stringify(nu,null,1)+'\n'); console.log(Object.keys(nu).length+' bewijszinnen vastgelegd'); process.exit(0) }
const oud=JSON.parse(fs.readFileSync(VAST,'utf8')); let fout=0;
for(const k of new Set([...Object.keys(oud),...Object.keys(nu)])){
  const a=oud[k], b=nu[k];
  if(!a||!b||a.vraag!==b.vraag||a.zin!==b.zin){ fout++; console.log('✗ '+k+': was '+JSON.stringify(a)+'\n   nu  '+JSON.stringify(b)) } }
if(fout){ console.log(fout+' bewijszinnen veranderd. Kijk ze na in src/inhoud/z9g-leestik.js en draai daarna --schrijf.'); process.exit(1) }
console.log('Bewijszinnen: alle '+Object.keys(nu).length+' ongewijzigd');
