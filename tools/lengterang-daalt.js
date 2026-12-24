// Bewaakt tools/lengterang-bekend.json: de lijst mag alleen kleiner worden en de getallen alleen dalen.
// Vergelijkt met de live tak (claude/project-thread-a78i1y). Gebruik: node tools/lengterang-daalt.js [oud.json]
const fs=require('fs'), path=require('path'), {execSync}=require('child_process');
const nieuwLijst=JSON.parse(fs.readFileSync(path.join(__dirname,'lengterang-bekend.json'),'utf8'));
// _meting = versie van de meetmethode (zie RANG_METING in controleer.js); geen leerdoel
const zonderMeta=o=>Object.fromEntries(Object.entries(o).filter(([k])=>!k.startsWith('_')));
const meting=o=>o._meting||1;
const nieuw=zonderMeta(nieuwLijst);
// een nieuwe meetmethode mag de lijst één keer opnieuw vastleggen: versie precies 1 hoger en gelijk aan controleer.js
function metingOordeel(oudM,nieuwM,ctrlM){
  if(nieuwM===oudM) return 'gelijk';
  if(nieuwM===oudM+1&&nieuwM===ctrlM) return 'herijkt';
  return 'fout' }
// keuring 16 (PR 104 r1): een nieuwe meting mag de lijst niet vrij opnieuw vastleggen.
// 1. tools/lengterang-meting.json noemt de meting en het akkoord van de keuring (dat vult de keuring in, niet de maker).
// 2. De nieuwe controleer.js meet ook de inhoud van de live tak. Per leerdoel en per rang mag de lijst niet boven
//    max(40%, die meting) komen: een nieuwe of verschoven cue laat de CI dus falen.
const METING_AKKOORD=(()=>{ try{ return JSON.parse(fs.readFileSync(path.join(__dirname,'lengterang-meting.json'),'utf8')) }catch(e){ return {} } })();
function basisFouten(nieuw,basis){ const fout=[];
  for(const [id,v] of Object.entries(nieuw)){ const b=basis[id];
    if(!b){ fout.push(id+': staat bij de nieuwe meting op de live inhoud onder 40% of ontbreekt, dus dit is een nieuwe cue'); continue }
    v.forEach((x,i)=>{ if(x>Math.max(40,b[i]||0)) fout.push(id+': rang '+(i+1)+' '+x+'% is hoger dan op de live inhoud ('+(b[i]||0)+'%) en boven 40%') }) }
  return fout }
function herijkFouten(){ const fout=[];
  if(METING_AKKOORD.meting!==meting(nieuwLijst)) fout.push('tools/lengterang-meting.json noemt meting '+METING_AKKOORD.meting+', de lijst meting '+meting(nieuwLijst));
  if(typeof METING_AKKOORD.akkoord!=='string'||!METING_AKKOORD.akkoord.trim()) fout.push('tools/lengterang-meting.json: nog geen akkoord van de keuring voor de nieuwe meting');
  const os=require('os'), wt=fs.mkdtempSync(path.join(os.tmpdir(),'lengterang-live-')), uit=path.join(wt,'..',path.basename(wt)+'.json');
  try{ execSync('git worktree add -q --detach '+JSON.stringify(wt)+' FETCH_HEAD',{stdio:['ignore','ignore','pipe']});
    fs.copyFileSync(path.join(__dirname,'controleer.js'),path.join(wt,'tools','controleer.js'));
    try{ execSync('node tools/controleer.js --rang-dump '+JSON.stringify(uit),{cwd:wt,stdio:['ignore','ignore','ignore']}) }catch(e){}
    const basis=JSON.parse(fs.readFileSync(uit,'utf8'));
    if(!Object.keys(basis).length) fout.push('meting op de live inhoud is leeg');
    fout.push(...basisFouten(nieuw,basis)) }
  catch(e){ fout.push('meting op de live inhoud mislukt: '+String(e.stderr||e.message).trim()) }
  finally{ try{ execSync('git worktree remove --force '+JSON.stringify(wt),{stdio:'ignore'}) }catch(e){} }
  return fout }
const CTRL_METING=(()=>{ const m=/const RANG_METING=(\d+);/.exec(fs.readFileSync(path.join(__dirname,'controleer.js'),'utf8')); return m?+m[1]:1 })();
// geeft {oud} of {geen:true} (bestand bestaat nog niet op de live tak); al het andere is een fout
function laadOud(){
  let tekst;
  if(process.argv[2]) tekst=fs.readFileSync(process.argv[2],'utf8');
  else {
  try{ execSync('git fetch -q --depth=1 origin claude/project-thread-a78i1y',{stdio:['ignore','ignore','pipe']}) }
  catch(e){ throw new Error('live tak ophalen mislukt: '+String(e.stderr||e.message).trim()) }
  try{ tekst=execSync('git show FETCH_HEAD:tools/lengterang-bekend.json',{encoding:'utf8',stdio:['ignore','pipe','pipe']}) }
  catch(e){ const m=String(e.stderr||''); if(/does not exist|exists on disk, but not in/.test(m)) return {geen:true}; throw new Error('lijst op live tak lezen mislukt: '+m.trim()) }
  }
  if(!tekst.trim()) throw new Error('lijst op de live tak is leeg');
  let oud; try{ oud=JSON.parse(tekst) }catch(e){ throw new Error('lijst op de live tak is kapot: '+e.message) }
  if(!oud||typeof oud!=='object'||Array.isArray(oud)||!Object.keys(oud).length) throw new Error('lijst op de live tak heeft geen leerdoelen');
  return {oud};
}
function vergelijk(oud,nieuw){
  const fout=[];
  for(const [id,v] of Object.entries(nieuw)){
    if(!Array.isArray(v)||v.length!==5) { fout.push(id+': moet 5 getallen hebben (rang 1 t/m 5+)'); continue }
    if(!(id in oud)) { fout.push(id+': nieuw op de lijst (los het op in plaats van het toe te voegen)'); continue }
    const o=oud[id];
    if(Array.isArray(o)) v.forEach((x,i)=>{ if(x>(o[i]||0)) fout.push(id+': rang '+(i+1)+' gestegen van '+(o[i]||0)+'% naar '+x+'%') });
  }
  return fout;
}
// zelftest
{ const t=(c,m)=>{ if(!c) throw new Error('zelftest lengterang-daalt: '+m) }, o={A:[50,20,10,10,10]};
  t(vergelijk(o,{A:[50,20,10,10,10]}).length===0,'gelijk mag'); t(vergelijk(o,{}).length===0,'weghalen mag'); t(vergelijk(o,{A:[45,20,10,10,10]}).length===0,'dalen mag');
  for(let i=0;i<5;i++){ const v=o.A.slice(); v[i]+=5; t(vergelijk(o,{A:v}).length===1,'rang '+(i+1)+' stijgt') }
  t(vergelijk(o,{B:[10,10,10,10,60]}).length===1,'nieuw leerdoel'); t(vergelijk(o,{A:[50,20]}).length===1,'verkeerde vorm');
  t(metingOordeel(1,1,1)==='gelijk','zelfde meting'); t(metingOordeel(1,2,2)==='herijkt','nieuwe meting, 1 hoger');
  t(metingOordeel(1,3,3)==='fout','meting 2 hoger mag niet'); t(metingOordeel(1,2,1)==='fout','meting moet gelijk zijn aan controleer.js');
  t(metingOordeel(2,1,1)==='fout','meting terug mag niet');
  t(basisFouten({A:[50,30,20,0,0]},{A:[50,30,20,0,0]}).length===0,'gelijk aan live meting mag');
  t(basisFouten({A:[30,30,40.5,0,0]},{A:[30,40,20,0,0]}).length===1,'nieuwe cue op rang 3');
  t(basisFouten({A:[38,30,32,0,0]},{A:[38,30,32,0,0]}).length===0,'alles onder 40 mag');
  t(basisFouten({B:[60,20,20,0,0]},{}).length===1,'leerdoel dat live onder 40 zat'); }
let r; try{ r=laadOud() }catch(e){ console.log('✗ lengterang-daalt: '+e.message); process.exit(1) }
if(r.geen){ console.log('lengterang-daalt: de live tak heeft tools/lengterang-bekend.json nog niet, dus er is niets om mee te vergelijken. Vanaf de eerste merge vergelijkt deze stap per rang.'); process.exit(0) }
const mo=metingOordeel(meting(r.oud),meting(nieuwLijst),CTRL_METING);
if(mo==='fout'){ console.log('✗ lengterang-daalt: meting '+meting(nieuwLijst)+' past niet bij de live tak (meting '+meting(r.oud)+') en controleer.js (meting '+CTRL_METING+')'); process.exit(1) }
if(mo==='herijkt'){ const f=herijkFouten(); if(f.length){ f.forEach(x=>console.log('✗ '+x)); console.log(f.length+' fout(en) bij de nieuwe meting'); process.exit(1) }
  console.log('lengterang-daalt: nieuwe meting '+meting(nieuwLijst)+' (akkoord keuring: '+METING_AKKOORD.akkoord+'). '+Object.keys(nieuw).length+' leerdoelen, per rang niet boven de nieuwe meting op de live inhoud.'); process.exit(0) }
const oud=zonderMeta(r.oud);
const oudLijst=Object.values(oud).every(Array.isArray);
const fout=vergelijk(oudLijst?oud:Object.fromEntries(Object.keys(oud).map(k=>[k,null])),nieuw);
if(fout.length){ fout.forEach(f=>console.log('✗ '+f)); console.log(fout.length+' fout(en) in tools/lengterang-bekend.json'); process.exit(1) }
console.log('lengterang-daalt: '+Object.keys(nieuw).length+' leerdoelen, niets gestegen of bijgekomen ('+(oudLijst?'per rang vergeleken met de live tak':'oude lijst had nog geen verdeling; alleen nieuwe leerdoelen gecontroleerd')+')');
