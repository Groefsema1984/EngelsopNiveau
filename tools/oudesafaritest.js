// Oude iPads en iPhones (Safari onder 16.4) stoppen het hele script bij een regex-lookbehind: (?<= of (?<!.
// Dan start de app niet. Deze check weigert lookbehinds in alles wat de browser laadt (keuring 22-12, ICT-panel).
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const bestanden=fs.readdirSync(root).filter(f=>/\.(js|html)$/.test(f)).concat(fs.existsSync(path.join(root,'uitleg'))?fs.readdirSync(path.join(root,'uitleg')).filter(f=>/\.(js|html)$/.test(f)).map(f=>'uitleg/'+f):[]);
let fout=0;
for(const f of bestanden){
  const t=fs.readFileSync(path.join(root,f),'utf8');
  t.split('\n').forEach((r,i)=>{ const m=r.match(/\(\?<[=!]/); if(m){ fout++; console.log(`✗ ${f}:${i+1}: lookbehind ${m[0]} werkt niet in Safari onder 16.4: ${r.slice(Math.max(0,m.index-40),m.index+60).trim()}`) } });
}
if(fout){ console.log(`✗ oude-Safari-check: ${fout} lookbehinds. Schrijf ze om met een vangende groep of replace(...).split(...).`); process.exit(1) }
console.log(`✓ oude-Safari-check: geen lookbehinds in ${bestanden.length} bestanden die de browser laadt`);
