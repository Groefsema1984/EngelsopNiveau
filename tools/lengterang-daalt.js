// Bewaakt tools/lengterang-bekend.json: de lijst mag alleen kleiner worden en de getallen alleen dalen.
// Vergelijkt met de live tak (claude/project-thread-a78i1y). Gebruik: node tools/lengterang-daalt.js [oud.json]
const fs=require('fs'), path=require('path'), {execSync}=require('child_process');
const nieuw=JSON.parse(fs.readFileSync(path.join(__dirname,'lengterang-bekend.json'),'utf8'));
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
  t(vergelijk(o,{B:[10,10,10,10,60]}).length===1,'nieuw leerdoel'); t(vergelijk(o,{A:[50,20]}).length===1,'verkeerde vorm'); }
let r; try{ r=laadOud() }catch(e){ console.log('✗ lengterang-daalt: '+e.message); process.exit(1) }
if(r.geen){ console.log('lengterang-daalt: de live tak heeft tools/lengterang-bekend.json nog niet, dus er is niets om mee te vergelijken. Vanaf de eerste merge vergelijkt deze stap per rang.'); process.exit(0) }
const oud=r.oud;
const oudLijst=Object.values(oud).every(Array.isArray);
const fout=vergelijk(oudLijst?oud:Object.fromEntries(Object.keys(oud).map(k=>[k,null])),nieuw);
if(fout.length){ fout.forEach(f=>console.log('✗ '+f)); console.log(fout.length+' fout(en) in tools/lengterang-bekend.json'); process.exit(1) }
console.log('lengterang-daalt: '+Object.keys(nieuw).length+' leerdoelen, niets gestegen of bijgekomen ('+(oudLijst?'per rang vergeleken met de live tak':'oude lijst had nog geen verdeling; alleen nieuwe leerdoelen gecontroleerd')+')');
