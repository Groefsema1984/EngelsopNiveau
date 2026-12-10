// Engels op Niveau © 2026 Op Niveau. Test examentraining, literatuur en leesdossier (src/examen.js, f7-examenteksten.js, g1-literatuur.js).
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/examentest.js
const {chromium}=require('playwright');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1100,height:1000}});
  await c.addInitScript(()=>{ window.EON_ENDPOINT=''; localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test Leerling',klas:'klas 4 havo',niv:11,max:11,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|elevenlabs|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(700);
  // inhoud
  let r=await p.evaluate(()=>{ const prob=[]; const ex=TEKSTEN_EN.filter(t=>t.examen);
    ex.forEach(t=>{ const w=t.tekst.join(' ').replace(/<[^>]+>/g,' ').split(/\s+/).length; if(!t.fictie&&w<(t.niv===10?300:350)) prob.push(t.titel+': te kort ('+w+' woorden)');
      t.vragen.forEach(q=>{ const f=q.slice(3).filter(x=>!/^uitleg:/.test(x)); if(f.length!==3) prob.push(t.titel+': 4 keuzes nodig'); f.forEach(x=>{ if(!x.includes('§')) prob.push(t.titel+': foute keuze zonder uitleg: '+x.slice(0,40)) }) }) });
    const per={}; ex.forEach(t=>per[t.niv]=(per[t.niv]||0)+1);
    let lang=0,n=0; ex.forEach(t=>t.vragen.forEach(q=>{ const o=q.slice(2).map(x=>x.split('§')[0].length); n++; if(o[0]>Math.max(...o.slice(1))) lang++ }));
    return {prob,per,lang:lang/n,lit:!!LD['L11.begrippen']&&!!LD['L12.begrippen']} });
  ok(!r.prob.length,'examenteksten: lang genoeg, 4 keuzes, uitleg bij elke foute keuze'+(r.prob.length?'\n   '+r.prob.join('\n   '):''));
  ok(r.per[10]>=4&&r.per[11]>=5&&r.per[12]>=5,'examenteksten per niveau: '+JSON.stringify(r.per));
  ok(r.lang<.5,'het goede antwoord is niet meestal het langste ('+Math.round(r.lang*100)+'%)');
  ok(r.lit,'leerdoelen literaire begrippen op niveau 11 en 12');
  // overzicht en oefenen
  r=await p.evaluate(()=>{ go('examen'); return {eigen:(document.querySelector('.ltkaart.eigen .eyebrow')||{}).textContent,n:document.querySelectorAll('button.verder[onclick^=exStart]').length} });
  ok(/havo 4-5/.test(r.eigen||'')&&r.n>=14,'overzicht: eigen niveau gemarkeerd, alle teksten te kiezen');
  r=await p.evaluate(()=>{ const t=TEKSTEN_EN.find(x=>x.examen&&x.niv===11&&!x.fictie); exStart(11,'oefen',t.id);
    const v=EX.vragen[0][0]; const fout=v.opts.findIndex(o=>!o.goed); exKies(0,0,fout);
    const fb=(document.querySelector('#exq-0-0 .fb')||{}).textContent||''; exKies(0,0,0); const nogsteeds=EX.antw['0-0']===fout;
    return {nr:document.querySelectorAll('.extekst .nr').length,fb,nogsteeds} });
  ok(r.nr>=5&&/Niet goed/.test(r.fb)&&r.fb.length>40&&r.nogsteeds,'oefenen: genummerde alinea\'s, meteen uitleg bij fout, antwoord ligt daarna vast');
  r=await p.evaluate(()=>{ EX.vragen[0].forEach((v,qi)=>{ if(EX.antw['0-'+qi]==null) exKies(0,qi,0) }); go('exTekst'); document.querySelector('.voet .knop').click(); return {scherm,u:EX.uitslag,st:S.examtr} });
  ok(r.scherm==='exUitslag'&&r.u.n>=6&&r.u.goed===r.u.n-1&&Object.keys(r.st).length===1,'uitslag: alles goed op één na, score per tekst bewaard');
  // oefenexamen: 3 teksten, pas aan het eind nakijken
  r=await p.evaluate(()=>{ exStart(12,'examen'); const n=EX.teksten.length, fic=EX.teksten.filter(t=>t.fictie).length; exKies(0,0,1); const fbMeteen=!!document.querySelector('#exq-0-0 .fb');
    for(let ti=0;ti<n;ti++){ EX.vragen[ti].forEach((v,qi)=>{ if(EX.antw[ti+'-'+qi]==null) exKies(ti,qi,0) }); exVolgende() }
    return {n,fic,fbMeteen,scherm,examen:!!S.examtr.examen12} });
  ok(r.n===3&&r.fic===1&&!r.fbMeteen&&r.scherm==='exUitslag'&&r.examen,'oefenexamen: 3 teksten (1 verhaal of gedicht), nakijken pas aan het eind');
  r=await p.evaluate(()=>{ go('exTerug'); return document.querySelectorAll('.ltvraag .fb').length });
  ok(r>=15,'terugkijken: alle vragen met uitleg');
  // literatuur en leesdossier
  r=await p.evaluate(()=>{ go('literatuur'); document.querySelector('#ldTitel').value='Holes'; document.querySelector('#ldSchrijver').value='Louis Sachar'; document.querySelector('#ldR0').value='A boy digs holes.'; ldToevoegen();
    return {tijd:document.querySelectorAll('.kaart details').length,boek:(document.querySelector('.ldlijst li b')||{}).textContent,lok:localStorage.getItem('engniveau-leesdossier').includes('Holes'),S:S.leesdossier,geenTitel:!JSON.stringify(S).includes('Holes')} });
  ok(r.tijd>=7&&r.boek==='Holes'&&r.lok&&r.S===1&&r.geenTitel,'leesdossier: boek op dit apparaat, in de voortgang alleen het aantal');
  r=await p.evaluate(()=>{ ldWeg(0); return ldLijst().length });
  ok(r===0,'boek weghalen');
  r=await p.evaluate(()=>{ go('home'); return {ex:!!document.querySelector('button.verder[onclick*=examen]'),lit:!!document.querySelector('button.verder[onclick*=literatuur]')} });
  ok(r.ex&&r.lit,'dashboard: knoppen Examentraining en Literatuur');
  r=await p.evaluate(()=>{ S.niv=7; go('examen'); const t=document.querySelector('#app').textContent; S.niv=11; return /bovenbouw/.test(t) });
  ok(r,'onderbouw: uitleg in plaats van examentraining');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nExamentraining: alles goed'); process.exit(fouten?1:0);
})();
