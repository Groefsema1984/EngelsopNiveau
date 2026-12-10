// Engels op Niveau © 2026 Op Niveau. Test gesprekken en spreekkaarten (src/inhoud/f5-gesprekken.js en src/gesprek.js).
// Deel 1 controleert de inhoud (zonder browser). Deel 2 voert in de browser een gesprek en een spreekkaart uit.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/gesprektest.js
const fs=require('fs'), path=require('path'), vm=require('vm');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
// ---------- deel 1: inhoud ----------
const ctx={}; vm.createContext(ctx); const lees=f=>fs.readFileSync(path.join(__dirname,'..','src','inhoud',f),'utf8');
vm.runInContext(lees('f1-luistertoetsen.js')+';'+lees('f5-gesprekken.js')+';this.G={GESPREKKEN,SPREEKKAARTEN,LT_STEMMEN,gesprekOpnameRegels};',ctx);
const {GESPREKKEN,SPREEKKAARTEN,LT_STEMMEN,gesprekOpnameRegels}=ctx.G;
const prob=[], ids=new Set();
GESPREKKEN.forEach(g=>{
  if(ids.has(g.id)) prob.push(g.id+': dubbele id'); ids.add(g.id);
  ['titel','beeld','situatie','doel','slot','ref'].forEach(k=>{ if(!g[k]) prob.push(g.id+': '+k+' ontbreekt') });
  if(!LT_STEMMEN[g.partner.stem]||!LT_STEMMEN[g.jij]) prob.push(g.id+': onbekende stem');
  if(g.partner.stem===g.jij) prob.push(g.id+': personage en jij hebben dezelfde stem');
  if(g.beurten.length<3) prob.push(g.id+': minder dan 3 beurten');
  g.beurten.forEach((b,i)=>{ const w=g.id+' beurt '+(i+1);
    if(!b.p||!b.n) prob.push(w+': tekst of opdracht ontbreekt');
    if(b.k.length!==3) prob.push(w+': precies 3 keuzes nodig');
    if(b.k[0].includes('§')) prob.push(w+': het goede antwoord heeft geen uitleg nodig');
    b.k.slice(1).forEach((x,j)=>{ const [t,u]=x.split('§'); if(!u||u.length<10) prob.push(w+' keuze '+(j+2)+': elke foute keuze heeft eigen uitleg') });
    const t=b.k.map(x=>x.split('§')[0].toLowerCase()); if(new Set(t).size!==3) prob.push(w+': dubbele keuze');
  });
});
SPREEKKAARTEN.forEach(s=>{
  if(ids.has(s.id)) prob.push(s.id+': dubbele id'); ids.add(s.id);
  if(s.vragen.length!==s.model.length) prob.push(s.id+': elke vraag heeft een voorbeeldantwoord nodig');
  if(s.punten.length<3) prob.push(s.id+': minstens 3 punten op de checklist');
  if(!(s.tijd>=15&&s.tijd<=120)) prob.push(s.id+': tijd tussen 15 en 120 seconden');
});
const regels=gesprekOpnameRegels();
regels.forEach(r=>{ if(r.t.length>300) prob.push('regel langer dan 300 tekens: '+r.t.slice(0,40)) });
ok(!prob.length,`inhoud: ${GESPREKKEN.length} gesprekken, ${GESPREKKEN.reduce((n,g)=>n+g.beurten.length,0)} beurten, ${SPREEKKAARTEN.length} spreekkaarten, ${regels.length} regels om op te nemen`+(prob.length?'\n   '+prob.join('\n   '):''));
const niv=new Set(GESPREKKEN.map(g=>g.niv)); ok([3,4,5,6,7,8,9,10,11,12].every(n=>niv.has(n)),'een gesprek op elk niveau van 3 tot en met 12');
const nivS=new Set(SPREEKKAARTEN.map(s=>s.niv)); ok([5,6,7,8,9,10,11,12].every(n=>nivS.has(n)),'een spreekkaart op elk niveau van 5 tot en met 12');
// ---------- deel 2: in de browser ----------
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:1000}});
  await c.addInitScript(()=>{ window.EON_ENDPOINT=''; window.LT_TEST_SNEL=true; localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test Leerling',klas:'klas 1 havo',niv:7,max:7,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now(),micUit:true})) });
  await c.route(/unsplash|script\.google|elevenlabs|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  const wacht=async(fn,ms=4000)=>{ const eind=Date.now()+ms; while(Date.now()<eind){ if(await p.evaluate(fn)) return true; await p.waitForTimeout(80) } throw new Error('wachten mislukt: '+fn) };
  await p.goto(URL); await p.waitForTimeout(700);
  let r=await p.evaluate(()=>{ go('gesprekken'); return {menu:(document.querySelector('#menu button.aan')||{}).textContent, g:document.querySelectorAll('button.verder[onclick^=gspStart]').length, s:document.querySelectorAll('button.verder[onclick^=skStart]').length, meer:document.querySelectorAll('details').length} });
  ok(r.menu==='Spreken'&&r.g>=5&&r.s>=3&&r.meer===2,'overzicht: menuknop Spreken, gesprekken en spreekkaarten op niveau, moeilijkere ingeklapt');
  // gesprek: eerste beurt één keer fout, daarna alles goed
  await p.evaluate(()=>gspStart('g-restaurant'));
  await wacht(()=>GSP&&GSP.fase==='kies');
  r=await p.evaluate(()=>({bel:document.querySelectorAll('.gspbel.gspp').length,k:document.querySelectorAll('.gspkeuzes .optie').length,doel:document.querySelector('.gspdoel').textContent,zeg:!!document.querySelector('#gspZegKnop')}));
  ok(r.bel===1&&r.k===3&&/burger/.test(r.doel)&&!r.zeg,'gesprek: personage zegt iets, jij ziet wat je wilt zeggen en 3 keuzes (microfoon uit: geen zegknop)');
  r=await p.evaluate(()=>{ const j=GSP.keuzes.findIndex(k=>!k.goed); gspKies(j); return {fb:(document.querySelector('.fb.fout')||{}).textContent||'',dis:document.querySelectorAll('.gspkeuzes .optie[disabled]').length,fase:GSP.fase} });
  ok(/Niet passend/.test(r.fb)&&r.fb.length>40&&r.dis===1&&r.fase==='kies','fout antwoord: eigen uitleg, keuze uitgezet, opnieuw proberen');
  for(let i=0;i<5;i++){
    await wacht(()=>GSP&&(GSP.fase==='kies'||GSP.fase==='klaar'));
    if(await p.evaluate(()=>GSP.fase==='klaar')) break;
    await p.evaluate(()=>gspKies(GSP.keuzes.findIndex(k=>k.goed)));
  }
  await wacht(()=>GSP&&GSP.fase==='klaar');
  r=await p.evaluate(()=>({s:GSP.score,bel:document.querySelectorAll('.gsplog .gspbel').length,opg:S.gesp&&S.gesp['g-restaurant']}));
  ok(r.s===80&&r.bel===11&&r.opg&&r.opg.b===80,'einde: 4 van 5 in één keer goed (80%), heel gesprek in beeld, score bewaard ('+r.s+'%, '+r.bel+' regels)');
  r=await p.evaluate(()=>{ gspStart('g-restaurant'); GSP.eerste=1; GSP.i=GSP.g.beurten.length-1; gspKlaar(); return S.gesp['g-restaurant'].b });
  ok(r===80,'een lagere score overschrijft de beste niet');
  r=await p.evaluate(()=>{ gspStoppen(); return scherm });
  ok(r==='gesprekken','stoppen gaat terug naar het overzicht');
  // spreekkaart zonder opnemen
  await p.evaluate(()=>skStart('s-vakantie'));
  r=await p.evaluate(()=>({punten:document.querySelectorAll('.kaart li').length,knop:document.querySelector('.voet .knop').textContent}));
  ok(r.punten===3&&/Start/.test(r.knop),'spreekkaart: opdracht en checklist vooraf, startknop');
  await p.evaluate(()=>skBegin(false));
  await wacht(()=>SK&&SK.fase==='praat');
  r=await p.evaluate(()=>({tijd:+document.querySelector('#skTijd').textContent,vraag:document.querySelector('.gspdoel').textContent}));
  ok(r.tijd===30&&/holiday/.test(r.vraag),'vraag van de examinator, daarna 30 seconden praattijd');
  for(let i=0;i<4;i++){ await wacht(()=>SK&&(SK.fase==='praat'||SK.fase==='terug')); await p.evaluate(()=>{ if(SK.fase==='praat') skVraag() }) }
  await wacht(()=>SK&&SK.fase==='terug');
  r=await p.evaluate(()=>({model:document.querySelectorAll('.ltdetails').length,vink:document.querySelectorAll('.skvink input').length}));
  ok(r.model===4&&r.vink===3,'terugkijken: voorbeeldantwoord per vraag en checklist');
  r=await p.evaluate(()=>{ document.querySelectorAll('.skvink input')[0].click(); document.querySelectorAll('.skvink input')[2].click(); skKlaar(); return {scherm,b:S.gesp['s-vakantie'].b} });
  ok(r.scherm==='gesprekken'&&r.b===67,'klaar: 2 van 3 punten bewaard (67%)');
  r=await p.evaluate(()=>{ go('home'); return !!document.querySelector('button.verder[onclick*=gesprekken]') });
  ok(r,'dashboard: knop naar Spreken');
  r=await p.evaluate(()=>{ S.niv=2; go('gesprekken'); const t=document.querySelector('#app').textContent; S.niv=7; return /vanaf groep 5/.test(t) });
  ok(r,'groep 3-4: uitleg in plaats van gesprekken');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nGesprekken: alles goed'); process.exit(fouten?1:0);
})();
