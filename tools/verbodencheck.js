// © 2026 Op Niveau. Vaste regel van Sander (7-12): het woord "hangen" en zijn familie (hangt, hing, opgehangen,
// afhangen, samenhangen, aanhangers ...) komt nergens voor. Toegestaan: het taalbegrip "samenhang" en
// "samenhangend" (keuze Sander 14-12). Draai: node tools/verbodencheck.js  (exit 1 bij een melding)
const fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..');
const MAPPEN=['src','kerndoelen'];   // Engels: geen map begrippen
// Engels: Engelse woorden in de Engelse teksten mogen blijven (changing = veranderend, cliffhanger = literair begrip)
const TOEGESTAAN=/^(on)?samenhang(end|ende)?$|change|^changing$|^cliffhangers?$|whanganui|^shanghai$/;
const VERBODEN=/hang|^hing(en)?$|^gehongen$/;
let n=0;
function loop(d){ for(const f of fs.readdirSync(d,{withFileTypes:true})){ const p=path.join(d,f.name);
  if(f.isDirectory()){ loop(p); continue }
  if(!/\.(js|json|html|css|md|txt)$/.test(f.name)||/^app\.[0-9a-f]+\.js$/.test(f.name)) continue;
  fs.readFileSync(p,'utf8').split('\n').forEach((r,i)=>{ for(const w of r.toLowerCase().match(/\p{L}+/gu)||[]){
    if(VERBODEN.test(w)&&!TOEGESTAAN.test(w)){ n++; console.log(`✗ ${path.relative(ROOT,p)}:${i+1}: "${w}"`) } } }) } }
for(const m of MAPPEN){ const d=path.join(ROOT,m); if(fs.existsSync(d)) loop(d) }
console.log(n?`verbodencheck: ${n} melding(en). Vervang "hangen" door bijvoorbeeld onthouden, zitten, plakken of afhankelijk zijn.`:'verbodencheck: 0 meldingen');
process.exit(n?1:0);
