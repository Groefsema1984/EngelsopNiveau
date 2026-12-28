// Engels op Niveau © 2026 Op Niveau. Test de schrijfopdrachten (src/inhoud/f6-schrijven.js en src/schrijven.js).
// Deel 1 controleert de inhoud en het automatisch nakijken (zonder browser). Deel 2 maakt in de browser een opdracht.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/schrijftest.js
const fs=require('fs'), path=require('path'), vm=require('vm');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
// ---------- deel 1: inhoud en nakijken ----------
const ctx={}; vm.createContext(ctx); const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
vm.runInContext(src('inhoud/f6-schrijven.js')+';'+src('schrijven.js').split('// ----- overzicht -----')[0]+';this.X={SCHRIJFOPDRACHTEN,schrijfNakijken,schrijfWoorden};',ctx);
const {SCHRIJFOPDRACHTEN,schrijfNakijken,schrijfWoorden}=ctx.X;
const prob=[], ids=new Set();
SCHRIJFOPDRACHTEN.forEach(o=>{
  if(ids.has(o.id)) prob.push(o.id+': dubbele id'); ids.add(o.id);
  ['titel','beeld','soort','situatie','opdracht','model','ref'].forEach(k=>{ if(!o[k]) prob.push(o.id+': '+k+' ontbreekt') });
  if(o.punten.length<3) prob.push(o.id+': minstens 3 inhoudspunten');
  if(o.check.length<3) prob.push(o.id+': minstens 3 punten op de checklist');
  if(!o.zinnen||o.zinnen.length<4) prob.push(o.id+': minstens 4 handige zinnen');
  const n=schrijfWoorden(o.model); if(n<o.woorden[0]||n>o.woorden[1]) prob.push(o.id+': modeltekst heeft '+n+' woorden, buiten '+o.woorden.join('-'));
  const r=schrijfNakijken(o,o.model);
  r.punten.filter(p=>!p.ok).forEach(p=>prob.push(o.id+': modeltekst wordt niet herkend bij punt '+p.t));
  r.fouten.filter(f=>!/eigen woorden/.test(f.uitleg)).forEach(f=>prob.push(o.id+': modeltekst krijgt een foutmelding bij "'+f.voorbeeld+'"'));
});
ok(!prob.length,`inhoud: ${SCHRIJFOPDRACHTEN.length} opdrachten, alle modelteksten binnen het aantal woorden, alle punten herkend, geen valse foutmeldingen`+(prob.length?'\n   '+prob.join('\n   '):''));
const niv=new Set(SCHRIJFOPDRACHTEN.map(o=>o.niv)); ok([5,6,7,8,9,10,11,12].every(n=>niv.has(n)),'een opdracht op elk niveau van 5 tot en met 12');
const formeel=SCHRIJFOPDRACHTEN.filter(o=>o.formeel).length; ok(formeel>=3,'minstens 3 formele teksten (brief, e-mail, essay)');
// valkuilen: deze fouten moet de app vinden
const leeg={punten:[],formeel:false};
const moet=[['i like it','hoofdletter'],['I am agree with you.','agree'],['I live here since two years.','for'],['I have twelve years.','am'],['We make our homework.','do your homework'],['This is more better.','Dubbele'],['Many peoples came.','People'],['I didn\'t played.','basisvorm'],['She like football.','-s'],['See you on monday.','hoofdletter'],['They was late.','were'],['Explain me the rules.','explain it to me'],['It was fun. then we left.','hoofdletter']];
const gemist=moet.filter(([t,w])=>!schrijfNakijken(leeg,t).fouten.some(f=>f.uitleg.includes(w))).map(x=>x[0]);
ok(!gemist.length,'bekende fouten van Nederlanders worden gevonden'+(gemist.length?': gemist '+gemist.join(' / '):''));
const goedeZinnen='Does she have a cat? Can he go now? Let it go. I was there. We were happy. It is Monday. He likes English. My sister and I went to Spain. We met at 9 a.m. and left at 3 p.m. on Friday. I have been here for two years. I did my homework.';
const vals=schrijfNakijken(leeg,goedeZinnen).fouten.map(f=>f.voorbeeld);
ok(!vals.length,'goede zinnen geven geen foutmelding'+(vals.length?': '+vals.join(' | '):''));
ok(schrijfNakijken({punten:[],formeel:true},'Hi, I don\'t know.').fouten.length===2&&!schrijfNakijken(leeg,'Hi, I don\'t know.').fouten.length,'spreektaal en afkortingen alleen gemeld bij formele teksten');
// ---------- deel 2: in de browser ----------
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:1000}});
  await c.addInitScript(()=>{ window.EON_ENDPOINT=''; localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test Leerling',klas:'klas 1 havo',niv:7,max:7,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|elevenlabs|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  let r=await p.evaluate(()=>{ go('schrijven'); return {menu:(document.querySelector('#menu button.aan')||{}).textContent,n:document.querySelectorAll('button.verder[onclick^=schrijfStart]').length,meer:!!document.querySelector('details')} });
  ok(r.menu==='Schrijven'&&r.n>=10&&r.meer,'overzicht: menuknop Schrijven, opdrachten, moeilijkere ingeklapt');
  await p.evaluate(()=>schrijfStart('w-weekend'));
  await p.fill('#schrTekst','Hi Jake,\ni went to the zoo with my dad. we saw lions. It was great!');
  r=await p.evaluate(()=>({t:document.querySelector('#schrTeller').textContent,k:document.querySelector('#schrTeller').className,concept:localStorage.getItem('engniveau-schrijf-w-weekend')}));
  ok(/^1[0-9] woorden/.test(r.t)&&/te-kort/.test(r.k)&&/zoo/.test(r.concept),'woordenteller loopt mee, te kort is oranje, concept blijft op het apparaat');
  await p.evaluate(()=>schrijfHulp('How was your weekend?'));
  r=await p.evaluate(()=>/How was your weekend\?/.test(document.querySelector('#schrTekst').value));
  ok(r,'handige zin invoegen');
  r=await p.evaluate(()=>{ schrijfKlaar(); const t=document.querySelector('#app').textContent; return {fase:SCHR.fase,kort:/te kort/.test(t),i:/Schrijf I/.test(t),hoofd:/Begin elke zin/.test(t),model:/Amsterdam/.test(t),vink:document.querySelectorAll('.skvink input').length} });
  ok(r.fase==='na'&&r.kort&&r.i&&r.hoofd&&r.model&&r.vink===3,'nakijken: te kort, kleine i, zin zonder hoofdletter, modeltekst en checklist');
  r=await p.evaluate(()=>{ schrijfVerder(); return document.querySelector('#schrTekst').value.length>20 });
  ok(r,'tekst verbeteren: je tekst staat er nog');
  r=await p.evaluate(()=>{ schrijfKlaar(); document.querySelectorAll('.skvink input')[0].click(); schrijfOpslaan(); return {scherm,s:S.schrijf['w-weekend'],geenTekst:!JSON.stringify(S).includes('zoo')} });
  ok(r.scherm==='schrijven'&&r.s&&r.s.b>0&&r.geenTekst,'opslaan: score in de voortgang, de tekst zelf niet ('+(r.s&&r.s.b)+'%)');
  await p.evaluate(()=>schrijfStart('w-weekend'));
  r=await p.evaluate(()=>{ schrijfKlaar(); const fs=[...document.querySelectorAll('fieldset.schrcrit')]; return {n:fs.length,leg:fs.every(f=>f.querySelector('legend')&&f.querySelectorAll('input[type=radio]').length===3),tip:[...document.querySelectorAll('fieldset.schrcrit')].every(f=>/Tip van de app: \S.{15,}/.test(f.textContent)&&!/De app vond/.test(f.textContent)),geenCijfer:/geen officieel cijfer/.test(document.querySelector('#app').textContent)} });
  ok(r.n===4&&r.leg&&r.tip&&r.geenCijfer,'vier criteria (inhoud, toon, opbouw, taal) met legend, drie keuzes, tip van de app en geen officieel cijfer');
  r=await p.evaluate(()=>{ document.querySelectorAll('fieldset.schrcrit').forEach(f=>f.querySelectorAll('input')[2].click()); schrijfOpslaan(); return S.schrijf['w-weekend'] });
  ok(r&&Array.isArray(r.c)&&r.c.join()==='2,2,2,2','criteria tellen mee en worden als getallen bewaard');
  r=await p.evaluate(()=>{ go('home'); return !!document.querySelector('button.verder[onclick*=schrijven]') });
  ok(r,'dashboard: knop naar Schrijven');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nSchrijven: alles goed'); process.exit(fouten?1:0);
})();
