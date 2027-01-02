// Volgordevragen als keuze: één opdracht ("Welk woord/stukje komt als eerste in de zin?"), geen "Zet ... volgorde" erboven.
// De sleepvorm houdt de volgorde-opdracht (melding vq:8wsg59, 2-1-2027).
// Draai: node tools/volgvraagtest.js  (na het bouwen; leest het app-bestand uit index.html)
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
// Melding vq:8wsg59: keuzevraag bij volgorde geeft één opdracht, de sleepvorm houdt "Zet ... volgorde".
const LDS=vm.runInContext('LDS',ctx);
const fout=[]; let n=0;
for(const l of LDS){ if(!l.volg||!l.pool) continue;
  for(const v of l.pool){ if(!v||!Array.isArray(v.delen)) continue; n++;
    const s=l.vraag(v);
    if(/in de goede volgorde/i.test(s)&&/Wat komt eerst|Welk (woord|stukje) komt als eerste/.test(s)) fout.push(l.id+': twee opdrachten: '+s.slice(0,80));
    if(/^(Bouw de zin: )?[Zz]et de /.test(v.vraag)&&!/Welk (woord|stukje) komt als eerste in de zin\?<\/b>$/.test(s)) fout.push(l.id+': geen vraag "Welk … komt als eerste in de zin?"');
    const gv=!v.delen.some(d=>/\?/.test(d)), z=/^(Bouw de zin: )?[Zz]et de /.test(v.vraag);
    const g=l.volg(v);
    if(z&&gv&&!/Maak een gewone zin, geen vraag\./.test(s)) fout.push(l.id+': keuze mist "Maak een gewone zin, geen vraag."');
    if(z&&gv&&!/Maak een gewone zin, geen vraag\./.test(g.vraag)) fout.push(l.id+': sleepvorm mist "Maak een gewone zin, geen vraag."');
    if(!gv&&(/geen vraag/.test(s)||/geen vraag/.test(g.vraag))) fout.push(l.id+': vraagzin krijgt "geen vraag"'); if(/^(Bouw de zin: )?[Zz]et de /.test(v.vraag)&&!/volgorde/.test(g.vraag)) fout.push(l.id+': sleepvorm mist de opdracht');
  } }
if(n<100) fout.push('te weinig volgordevragen gevonden: '+n);
if(fout.length){ console.log('FOUT volgvraag:\n'+fout.slice(0,20).join('\n')); process.exit(1) }
console.log('OK: '+n+' volgordevragen, keuzevorm met één opdracht.');
