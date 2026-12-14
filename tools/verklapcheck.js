// Engels op Niveau © 2026 Op Niveau. Verklapper-check (kwaliteitsronde 14-12): bij meerkeuze mag het goede antwoord geen kenmerk
// hebben dat geen enkele foute keuze heeft (of andersom), zoals een plaatje, een hoofdletter, vetgedrukt, een punt of een haakje.
// Anders kan een kind het antwoord raden zonder de stof te kennen. Grens: in meer dan 40% van de vragen van een leerdoel.
// Gebruik: node tools/verklapcheck.js   (stopt met exitcode 1 bij een verklapper)
const ctx=require('./laad.js');
const kaal=t=>t.replace(/<[^>]+>/g,'');
const F={plaatje:t=>/\p{Extended_Pictographic}/u.test(t),engels:t=>/lang="en"/.test(t),vet:t=>/<b>|<strong>/.test(t),
  punt:t=>/[.!?]\s*(<\/[^>]+>\s*)*$/.test(t),hoofdletter:t=>/^[A-ZÀ-Ý]/.test(kaal(t).replace(/^[^\p{L}]+/u,'')),haakje:t=>/\(/.test(kaal(t))};
let fout=0;
for(const ld of ctx.LDS){ if(!ld.opties&&!ld.fouten) continue; const alleenGoed={},alleenFout={}; let n=0;
  for(let i=0;i<30;i++){ let it; try{ it=ctx.maakItem(ld.id,{seed:17+i*7919,trede:3,vorm:'mc'}) }catch(e){ continue }
    if(it.vorm!=='mc'||!it.opties||it.opties.length<2) continue; const g=it.opties.find(o=>o.goed), f=it.opties.filter(o=>!o.goed); if(!g) continue; n++;
    for(const k in F){ const gk=F[k](g.t), fk=f.map(o=>F[k](o.t)); if(gk&&!fk.some(Boolean)) alleenGoed[k]=(alleenGoed[k]||0)+1; if(!gk&&fk.every(Boolean)) alleenFout[k]=(alleenFout[k]||0)+1 } }
  if(n<10) continue;
  for(const k in F){ const a=(alleenGoed[k]||0)/n, b=(alleenFout[k]||0)/n;
    if(a>.4){ fout++; console.log(`✗ ${ld.id}: ${k} alleen bij het goede antwoord (${Math.round(100*a)}%)`) }
    if(b>.4){ fout++; console.log(`✗ ${ld.id}: ${k} bij alle foute keuzes, niet bij het goede (${Math.round(100*b)}%)`) } } }
console.log(fout?`verklapcheck: ${fout} verklappers`:'✓ geen verklappers bij meerkeuze');
process.exit(fout?1:0);
