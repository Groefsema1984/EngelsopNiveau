// Engels op Niveau © 2026 Op Niveau. Maakt DEKKING.md: alle leerdoelen per niveau en onderdeel, gekoppeld aan het ERK,
// de kerndoelen (po en onderbouw) en de eindtermen Engels (vmbo, havo, vwo). Toont ook gaten: onderdelen zonder leerdoel
// op een niveau waar ze wél verwacht worden.
// Gebruik: node tools/dekking.js
const fs=require('fs'),path=require('path'),vm=require('vm'); const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.X={LDS,NIVEAUS,DOMEINEN,SUBDOMEINEN,TEKSTEN:TEKSTEN_EN};',ctx);
const {LDS,NIVEAUS,DOMEINEN,SUBDOMEINEN,TEKSTEN}=ctx.X;
// onderdeel van de app → ERK-vaardigheid, kerndoel of eindterm, en vanaf (en tot) welk niveau het verwacht wordt
const REF={
  'K.woorden':['ERK luisteren: bekende woorden en zinnetjes (kerndoel po)',1,6],'K.opdrachten':['ERK luisteren: instructies en aanwijzingen',1,8],
  'K.verhaal':['ERK luisteren: gesprekken, verhalen, interviews (eindterm luistervaardigheid)',1],'K.informatie':['ERK luisteren: informatie uit berichten en media',2],
  'K.bedoeling':['ERK luisteren: bedoeling, houding en toon (eindtermen havo/vwo)',6],
  'W.betekenis':['ERK bereik woordenschat (kerndoel po: woorden herkennen)',1,10],'W.vertalen':['ERK productieve woordenschat',3,10],'W.context':['Woordenschat in context',4,10],
  'W.relaties':['Woordenschat: synoniemen en tegenstellingen',5,10],'W.collocaties':['Woordenschat: vaste combinaties, phrasal verbs, idioom, register',8],'W.valkuilen':['Woordenschat: valse vrienden',7,11],
  'L.woordlezen':['ERK lezen: woorden en korte zinnen',3,3],'L.letterlijk':['ERK lezen: informatie zoeken (eindterm leesvaardigheid)',3],'L.afleiden':['ERK lezen: conclusies trekken',3],
  'L.hoofdzaak':['Eindterm leesvaardigheid: hoofdgedachte, functie van tekstdelen',4],'L.verbanden':['Eindterm leesvaardigheid: verbanden, signaalwoorden',4],
  'L.kritisch':['Eindterm leesvaardigheid: doel, mening, argumentatie, toon',4],'L.fictie':['Literatuur en fictie (eindterm havo/vwo, SE)',6],
  'G.werkwoorden':['ERK schrijven: grammaticale correctheid (tijden)',3],'G.zinsbouw':['ERK schrijven: zinsbouw en vragen',3],'G.woordsoorten':['ERK schrijven: lidwoorden, meervoud, voornaamwoorden',3,10],
  'G.vergelijken':['ERK schrijven: bijvoeglijk naamwoord en bijwoord',6,8],'G.spelling':['ERK schrijven: spelling',3,7],'G.schrijven':['Eindterm schrijfvaardigheid: brieven, e-mails, betogen',4],
  'M.nazeggen':['Kerndoel po: uitspraak en vaste zinnetjes',1,5],'M.reageren':['ERK gesprekken voeren',1],'M.situaties':['ERK gesprekken voeren in alledaagse situaties',3],
  'M.presenteren':['ERK spreken: monoloog en presentatie',6],'M.cultuur':['Kerndoel onderbouw / eindterm: taal en cultuur',4]};
const naamSub=(d,s)=>(SUBDOMEINEN[d].find(x=>x.id===s)||{naam:s}).naam;
let o=`# Dekking: ERK, kerndoelen en eindtermen Engels\n\nAutomatisch gemaakt met \`node tools/dekking.js\`. **${LDS.length} leerdoelen**, ${TEKSTEN.length} leesteksten. Lezen en Grammatica en schrijven beginnen op niveau 3.\n\n`;
o+=`## Leerdoelen per niveau en domein\n\n| Niveau | ERK | ${DOMEINEN.map(d=>d.naam).join(' | ')} | Totaal |\n|---|---|${DOMEINEN.map(()=>'---|').join('')}---|\n`;
for(const N of NIVEAUS) o+=`| ${N.n} | ${N.ref} | ${DOMEINEN.map(d=>LDS.filter(l=>l.niv===N.n&&l.dom===d.id).length).join(' | ')} | ${LDS.filter(l=>l.niv===N.n).length} |\n`;
o+=`\n## Onderdelen per niveau\n\nAantal leerdoelen per onderdeel en niveau. **–** = geen leerdoel, terwijl het onderdeel op dat niveau wel verwacht wordt.\n\n| Onderdeel | ERK, kerndoel of eindterm | ${NIVEAUS.map(n=>n.n).join(' | ')} |\n|---|---|${NIVEAUS.map(()=>'---|').join('')}\n`;
const gaten=[];
for(const d of DOMEINEN) for(const s of SUBDOMEINEN[d.id]){ const k=d.id+'.'+s.id; const [ref,vanaf,tot=12,stap=1]=REF[k]||['?',1];
  o+=`| ${d.kort}: ${s.naam} | ${ref} | ${NIVEAUS.map(N=>{ const n=LDS.filter(l=>l.niv===N.n&&l.dom===d.id&&l.sub===s.id).length; if(!n&&N.n>=vanaf&&N.n<=tot&&(N.n-vanaf)%stap===0){ gaten.push(k+' N'+N.n); return '–' } return n||'' }).join(' | ')} |\n` }
o+=`\nAantal gaten: ${gaten.length}. Een gat hoeft geen probleem te zijn: veel onderdelen komen terug in een breder leerdoel (bijvoorbeeld spelling in de woordenschat en in de saboteur).\n`;
for(const N of NIVEAUS){ o+=`\n## Niveau ${N.n} · ${N.ref} · ${N.titel}\n`;
  for(const d of DOMEINEN){ const l=LDS.filter(x=>x.niv===N.n&&x.dom===d.id); o+=`\n**${d.naam}**\n\n${l.map(x=>`- ${x.oefen?'🎧 ':''}${x.naam} _(${naamSub(d.id,x.sub)})_`).join('\n')}\n` } }
fs.writeFileSync(path.join(__dirname,'..','DEKKING.md'),o); console.log('DEKKING.md:',LDS.length,'leerdoelen,',gaten.length,'gaten'); if(process.env.GATEN) console.log(gaten.join('\n'));
