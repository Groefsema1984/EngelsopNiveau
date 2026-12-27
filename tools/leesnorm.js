// Engels op Niveau © 2026 Op Niveau. Leesnorm per zin (kwaliteitsronde 14-12, keuze Sander): de Nederlandse tekst die een kind
// in groep 3-8 ziet (vraag, keuzes, uitleg, feedback) heeft per zin hooguit 8 woorden (groep 3-4, niveau 1-2), 12 (groep 5-6,
// niveau 3-4) of 15 (groep 7-8, niveau 5-6). Engelse stukken (lang="en") tellen als één woord: die volgen het ERK-niveau.
// Gebruik: node tools/leesnorm.js [-v]   (stopt met exitcode 1 bij een te lange zin)
const ctx=require('./laad.js');
const NORM=n=>n<=2?8:n<=4?12:n<=6?15:Infinity;
const kaal=s=>String(s==null?'':s).replace(/<br\s*\/?>|<\/(p|div|li|h\d)>/gi,' ¶ ')
  .replace(/<(\w+)[^>]*lang="en"[^>]*>([\s\S]*?)<\/\1>/g,(m,t,i)=>/[.!?]\s*$/.test(i.replace(/<[^>]+>/g,''))?' X. ':' X ')
  .replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\p{Extended_Pictographic}️?/gu,' ').replace(/\s+/g,' ').trim();
const zinnen=s=>kaal(s).split(/(?<=[.!?]["”]?)\s+|:\s+(?=[A-Z])|¶/).map(x=>x.trim()).filter(x=>/[a-zà-ÿ]/i.test(x));
const tel=z=>z.split(/\s+/).filter(w=>/[\p{L}\d]/u.test(w)).length;
let fout=0; const uit=[];
for(const ld of ctx.LDS){ const N=NORM(ld.niv); if(N===Infinity) continue; const vs=ctx.vormen(ld);
  const te=new Map(); const add=(w,s)=>{ for(const z of zinnen(s)){ const n=tel(z); if(n>N) te.set(z,w+', '+n+' woorden (max '+N+')') } };
  add('uitleg',typeof ld.uitleg==='function'?'':ld.uitleg);
  for(let i=0;i<30;i++){ let it; try{ it=ctx.maakItem(ld.id,{seed:31+i*7919,trede:3,vorm:vs[i%vs.length]}) }catch(e){ continue }
    add('vraag',it.vraag); add('tekst',/lang="en"/.test(it.tekst)?'':it.tekst);
    (it.opties||[]).forEach(o=>{ add('keuze',o.t); add('feedback',o.fb) });
    if(ld.goedUitleg) try{ add('uitleg na goed',ld.goedUitleg(it.v)) }catch(e){}
    // keuring 16 27-12: ook de tekst onder "Andere uitleg"
    if(ld.anders) try{ const a=ld.anders(it.v); add('andere uitleg',typeof a==='string'?a:a&&a.tekst) }catch(e){}
    if(it.tik) add('tik-uitleg',it.tik.uitleg); if(it.vvraag) add('vraag',it.vvraag); if(it.kvraag) add('vraag',it.kvraag) }
  for(const [z,w] of te){ fout++; uit.push(`✗ ${ld.id} (${w}): ${z}`) } }
// vaste schermteksten die een kind in groep 5-8 ziet (keuring 16, 23-12): de tekst tussen de tags in deze functies.
// ${...} telt als één woord. Norm: het laagste niveau waarop het scherm te zien is.
const fs=require('fs'), pad=require('path');
const VAST=[['woordfamilies.js','wtTellerKaart',3],['woordfamilies.js','wtFreqHtml',3],['woordtrainer.js','SCHERMEN.woorden',3],['schrijven.js','schrijfCriteriaHtml',5],['schrijven.js','schrijfCriteriumTip',5],['leesboekjes.js','SCHERMEN.leesboekjes',5],['leesboekjes.js','SCHERMEN.leesboekje',5],['leesboekjes.js','lbKlaar',5]];
for(const [bestand,fn,niv] of VAST){
  const src=fs.readFileSync(pad.join(__dirname,'..','src',bestand),'utf8'), i=src.search(new RegExp('(function '+fn.replace('.','\\.')+'\\(|'+fn.replace('.','\\.')+'=function)'));
  if(i<0){ fout++; uit.push(`✗ ${bestand}: functie ${fn} niet gevonden`); continue }
  const j=src.indexOf('\n}',i), body=src.slice(i,j<0?undefined:j), N=NORM(niv);
  const teksten=[]; body.replace(/>([^<>`]{12,})</g,(m,t)=>teksten.push(t)); body.replace(/'([^'\n]{25,})'/g,(m,t)=>{ if(/ /.test(t)&&!/[<>=(){}]/.test(t)) teksten.push(t) }); body.replace(/`([^`<>]{25,})`/g,(m,t)=>teksten.push(t));
  for(const t of teksten){ const k=t.replace(/\$\{[^}]*\}/g,' X ').replace(/\\'/g,"'"); for(const z of zinnen(k)){ const n=tel(z); if(n>N){ fout++; uit.push(`✗ scherm ${fn} (${bestand}, ${n} woorden, max ${N}): ${z}`) } } }
}
if(fout) console.log(uit.slice(0,process.argv.includes('-v')?1e9:40).join('\n'));
console.log(fout?`leesnorm: ${fout} te lange zinnen`:'✓ leesnorm groep 3-8: elke zin binnen de norm (8 / 12 / 15 woorden)');
process.exit(fout?1:0);
