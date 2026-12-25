// Engels op Niveau © 2026 Op Niveau. Test kijk- en luistertoetsen (src/inhoud/f1-luistertoetsen.js en src/luistertoets.js).
// Deel 1 controleert de inhoud (zonder browser). Deel 2 maakt in de browser een toets en een oefenronde.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/luistertoetstest.js
const fs=require('fs'), path=require('path'), vm=require('vm');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
// ---------- deel 1: inhoud ----------
const ctx={}; vm.createContext(ctx);
const leesInhoud=f=>fs.readFileSync(path.join(__dirname,'..','src','inhoud',f),'utf8');
vm.runInContext(leesInhoud('f1-luistertoetsen.js')+';'+leesInhoud('h8-luistertoetsen.js').replace(/var TAALCHECK_EXTRA[\s\S]*$/,'')+';'+leesInhoud('g2-kijkfragmenten.js')+';this.LT={LUISTERTOETSEN,KIJKTOETSEN,LT_STEMMEN,LT_VAARDIGHEDEN,ltRegels,ltSleutel};',ctx);
const {LUISTERTOETSEN,KIJKTOETSEN,LT_STEMMEN,LT_VAARDIGHEDEN,ltRegels}=ctx.LT;
const prob=[]; const ids=new Set(); const vragenTekst=new Set();
LUISTERTOETSEN.concat(KIJKTOETSEN).forEach(t=>{
  if(ids.has(t.id)) prob.push(t.id+': dubbele id'); ids.add(t.id);
  if(!t.fragmenten.length) prob.push(t.id+': geen fragmenten');
  let mc=0, n=0;
  t.fragmenten.forEach((f,fi)=>{
    const w=t.id+' fragment '+(fi+1);
    Object.entries(f.wie).forEach(([naam,s])=>{ if(!LT_STEMMEN[s]) prob.push(w+': onbekende stem '+s+' bij '+naam) });
    const regels=ltRegels(f);
    if(!regels.length) prob.push(w+': geen tekst');
    String(f.tekst).split('\n').forEach(r=>{ const m=r.match(/^([A-Za-z][\w ]*?):/); if(!m||!f.wie[m[1]]) prob.push(w+': regel zonder bekende spreker: '+r.slice(0,40)) });
    regels.forEach(r=>{ if(r.t.length>300) prob.push(w+": regel langer dan 300 tekens (de serverstem neemt maximaal 300 tekens; splits bij een zin)") });
    if(!f.situatie||!f.titel||!f.beeld) prob.push(w+': titel, beeld of situatie ontbreekt');
    f.vragen.forEach((q,qi)=>{ n++; const v=w+' vraag '+(qi+1);
      if(!LT_VAARDIGHEDEN[q.s]) prob.push(v+': onbekende vaardigheid '+q.s);
      if(!q.u) prob.push(v+': uitleg ontbreekt');
      const sl=t.id+'|'+q.v; if(vragenTekst.has(sl)) prob.push(v+': dezelfde vraag staat twee keer in de toets'); vragenTekst.add(sl);
      if(q.o){ mc++; if(q.o.length<3||q.o.length>4) prob.push(v+': 3 of 4 antwoorden nodig'); if(new Set(q.o.map(x=>x.split('§')[0].toLowerCase())).size!==q.o.length) prob.push(v+': dubbel antwoord');
        if(t.kijk&&q.o.slice(1).some(x=>!/§\S/.test(x))) prob.push(v+': kijkvraag zonder uitleg bij elke foute keuze (§)');
        if(q.o[0].includes('§')) prob.push(v+': § bij het goede antwoord');
        if(q.a) prob.push(v+': zowel o als a') }
      else if(!Array.isArray(q.a)||!q.a.length) prob.push(v+': open vraag zonder goede antwoorden');
      // groep 3 t/m 6 (niveau 1-4) typen nog geen Engels: alleen meerkeuze
      if(!q.o&&t.niv<=4) prob.push(v+': open vraag op niveau '+t.niv+' (groep 3-6 kiest alleen)');
      // de vraag moet in de taal van de toets
      if(t.taal==='en'&&/\b(het|een|wat|waarom|hoeveel)\b/i.test(q.v)) prob.push(v+': Nederlandse vraag in een Engelstalige toets');
    });
  });
  if(n<8) prob.push(t.id+': minder dan 8 vragen ('+n+')');
  if(t.kijk){ t.fragmenten.forEach((f,fi)=>{ const w=t.id+' fragment '+(fi+1);
    if(!f.scene||!f.scene.info||!f.scene.info.length) prob.push(w+': kijkfragment zonder iets om te zien (scene.info)');
    else Object.keys(f.wie).forEach(n=>{ if(!f.scene.personen[n]) prob.push(w+': spreker '+n+' staat niet in beeld') });
    if(!f.vragen.some(q=>q.s==='beeld')) prob.push(w+': geen vraag waarvoor je moet kijken (s:beeld)') }) }
});
ok(!prob.length,`inhoud: ${LUISTERTOETSEN.length} luistertoetsen en ${KIJKTOETSEN.length} kijktoetsen (${KIJKTOETSEN.reduce((n,t)=>n+t.fragmenten.reduce((m,f)=>m+f.vragen.length,0),0)} vragen), ${LUISTERTOETSEN.reduce((n,t)=>n+t.fragmenten.length,0)} fragmenten, ${LUISTERTOETSEN.reduce((n,t)=>n+t.fragmenten.reduce((m,f)=>m+f.vragen.length,0),0)} vragen`+(prob.length?'\n   '+prob.join('\n   '):''));
const accenten=new Set(LUISTERTOETSEN.flatMap(t=>t.fragmenten.flatMap(f=>Object.values(f.wie).map(s=>s.slice(0,2)))));
ok(['gb','us','au','in'].every(a=>accenten.has(a)),'Brits-, Amerikaans-, Australisch- en Indiaas-Engels komen voor');
// elke klas van de app heeft een passende toets
const KLASSEN=['groep 3','groep 4','groep 5','groep 6','groep 7','groep 8'];
[['vmbo-bb',4],['vmbo-kb',4],['mavo',4],['havo',5],['vwo',6]].forEach(([s,j])=>{ for(let i=1;i<=j;i++) KLASSEN.push(`klas ${i} ${s}`) });
const zonder=KLASSEN.filter(k=>!LUISTERTOETSEN.some(t=>t.klassen.includes(k)||t.klassen.some(p=>k.startsWith(p+' '))));
ok(!zonder.length,'elke groep en klas heeft een luistertoets'+(zonder.length?': niet voor '+zonder.join(', '):''));
// ---------- deel 2: in de browser ----------
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:1000}});
  await c.addInitScript(()=>{ window.EON_ENDPOINT=''; window.LT_TEST_SNEL=true; localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test Leerling',klas:'klas 2 havo',niv:8,max:8,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|elevenlabs|supabase/,r=>r.abort());
  const p=await c.newPage(); const wachtOp=async(fase,ms)=>{ const eind=Date.now()+ms; while(Date.now()<eind){ if(await p.evaluate(f=>LT&&LT.fase===f,fase)) return true; await p.waitForTimeout(100) } throw new Error('fase '+fase+' niet bereikt') }; const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  let r=await p.evaluate(()=>{ go('luistertoets'); return {menu:!!document.querySelector('#menu button.aan')&&document.querySelector('#menu button.aan').textContent, eigen:(document.querySelector('.ltkaart.eigen h2')||{}).textContent, n:document.querySelectorAll('.ltkaart:not(.kijk)').length, k:document.querySelectorAll('.ltkaart.kijk').length} });
  ok(r.menu==='Luistertoets'&&r.eigen==='Luistertoets klas 2'&&r.n===27&&r.k===5,'overzicht: menuknop, toets voor klas 2 bovenaan, 27 luistertoetsen en 5 kijktoetsen');
  r=await p.evaluate(()=>({k:[ltVoorKlas('klas 3 havo').id,ltVoorKlas('klas 3 vmbo-kb').id,ltVoorKlas('klas 4 vmbo-kb').id,ltVoorKlas('klas 6 vwo').id,ltVoorKlas('groep 4').id]}));
  ok(r.k.join()==='b1,a2,b1,c1,g34','juiste toets per klas (klas 3 havo B1, klas 3 vmbo-kb A2, examen kb B1, vwo 6 C1, groep 4)');
  // toetsmodus: eerst lezen, dan twee keer luisteren, pas daarna verder
  await p.evaluate(()=>ltStart('k2','toets'));
  r=await p.evaluate(()=>({fase:LT.fase,dis:document.querySelector('#ltVerder').disabled,st:document.querySelector('#ltStatus').textContent}));
  ok(r.fase==='lezen'&&r.dis&&/Lees eerst/.test(r.st),'toets: begint met de vragen lezen, verder kan nog niet');
  await p.click('#ltBedien button');
  await wachtOp('pauze',3000);
  ok(true,'na het lezen: eerste keer luisteren, dan pauze');
  await wachtOp('klaar',12000);
  r=await p.evaluate(()=>!document.querySelector('#ltVerder').disabled);
  ok(r,'na de tweede keer kun je verder');
  // alle vragen goed beantwoorden, behalve één
  r=await p.evaluate(async()=>{
    const t=LT.t; let fout=false;
    for(let fi=0;fi<t.fragmenten.length;fi++){
      if(LT.fi!==fi) return 'fragment '+fi;
      t.fragmenten[fi].vragen.forEach((q,qi)=>{ const k=fi+'-'+qi; if(q.o){ const i=!fout&&fi===0&&qi===0?1:0; if(i) fout=true; const pos=LT.volg[k].indexOf(i); document.querySelectorAll('#ltq-'+k+' .optie')[pos].click() } else { const el=document.getElementById('lti-'+k); el.value=q.a[0].toUpperCase()+' '; el.dispatchEvent(new Event('input')) } });
      LT.fase='klaar'; ltToon(); document.querySelector('#ltVerder').click();
    }
    return {scherm, u:LT.uitslag, opgeslagen:S.toetsen.slice(-1)[0]};
  });
  const n=r.u&&r.u.n;
  ok(r.scherm==='ltUitslag'&&r.u.goed===n-1,'uitslag: alles goed op één na ('+(r.u&&r.u.goed)+' van '+n+'), open antwoorden met hoofdletters en spaties tellen goed');
  ok(r.opgeslagen&&r.opgeslagen.soort==='Luistertoets'&&r.opgeslagen.examen==='k2'&&r.opgeslagen.perVaardigheid,'uitslag bewaard bij de toetsen');
  r=await p.evaluate(()=>{ go('ltTerugkijk'); return {goed:document.querySelectorAll('.ltvraag.goed').length,fout:document.querySelectorAll('.ltvraag.fout').length,tekst:document.querySelectorAll('.lttekst p').length} });
  ok(r.fout===1&&r.goed===n-1&&r.tekst>=10,'terugkijken: goed en fout gemarkeerd, tekst van de fragmenten erbij');
  // oefenmodus: meteen nakijken met uitleg en tekst
  await p.evaluate(()=>ltStart('g5','oefen'));
  r=await p.evaluate(()=>({b:document.querySelector('#ltBedien').textContent,fase:LT.fase}));
  ok(/Start het fragment/.test(r.b)&&/Gewoon tempo/.test(r.b),'oefenen: zelf starten en tempo kiezen');
  r=await p.evaluate(async()=>{ ltLuister(); await new Promise(z=>setTimeout(z,200)); const fase=LT.fase; document.querySelector('#ltq-0-0 .optie').click(); ltNakijken(); const leeg=scherm; document.querySelector('#ltq-0-1 .optie').click(); ltNakijken(); return {fase,blijft:leeg,fb:document.querySelectorAll('.ltvraag .fb').length,tekst:!!document.querySelector('.ltdetails .lttekst'),knop:document.querySelector('.voet .knop').textContent} });
  ok(r.fase==='klaar'&&r.fb===2&&r.tekst&&/Volgende fragment/.test(r.knop),'oefenen: nakijken toont uitleg per vraag en de tekst');
  // kijken en luisteren: beeld met personen en bord, spreker licht op, uitleg bij de gekozen foute keuze
  r=await p.evaluate(async()=>{ ltStoppen(); ltStart('kg78','oefen'); const bord=document.querySelectorAll('.kjbord').length, pers=document.querySelectorAll('.kjpersoon').length, opties=[...document.querySelectorAll('.optie')].map(b=>b.textContent).join('|');
    ltSpreker('Mum'); const licht=[...document.querySelectorAll('.kjpersoon.spreekt')].map(x=>x.dataset.naam).join(); ltSpreker(null);
    ltLuister(); await new Promise(z=>setTimeout(z,200));
    const q=LT.t.fragmenten[0].vragen; q.forEach((v,qi)=>{ const k='0-'+qi, pos=LT.volg[k].indexOf(qi===1?1:0); document.querySelectorAll('#ltq-'+k+' .optie')[pos].click() }); ltNakijken();
    return {bord,pers,licht,paragraaf:/§/.test(opties),fb:(document.querySelector('#ltq-0-1 .fb')||{}).textContent,lezen:!!document.querySelector('.kjtoneel')} });
  ok(r.bord===1&&r.pers===3&&r.licht==='Mum'&&!r.paragraaf&&r.lezen,'kijken: bord en drie personen in beeld, wie praat licht op, geen § in de antwoorden');
  ok(/omroeper zegt dat het nu perron 6 is/.test(r.fb||''),'kijken: bij een foute keuze staat waarom die niet klopt');
  r=await p.evaluate(()=>{ LT.antw={}; LT.t.fragmenten.forEach((f,fi)=>f.vragen.forEach((q,qi)=>{ LT.antw[fi+'-'+qi]=0 })); LT.fi=LT.t.fragmenten.length-1; ltKlaar(); return S.toetsen.slice(-1)[0] });
  ok(r&&r.soort==='Kijktoets'&&r.examen==='kg78'&&r.totaal===100,'kijktoets wordt bewaard als Kijktoets');
  r=await p.evaluate(()=>({x:engelsDossierX(),v:opnDossierVak()}));
  ok(r.x&&r.x.kt===100&&Object.values(r.x).every(Number.isInteger)&&(!r.v||r.v.x),'leerlingdossier: kijktoets als plat getal in vak.x');
  r=await p.evaluate(()=>{ ltStoppen(); return scherm });
  ok(r==='luistertoets','stoppen gaat terug naar het overzicht');
  r=await p.evaluate(()=>{ go('home'); return !!document.querySelector('button.verder[onclick*=luistertoets]') });
  ok(r,'dashboard: knop naar de luistertoets');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nLuistertoetsen: alles goed'); process.exit(fouten?1:0);
})();
