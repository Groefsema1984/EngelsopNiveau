// Test (kwaliteitscontrole 1-1-2027): werkt het geluid niet, dan kan het kind een luistervraag overslaan.
// Die telt niet mee en in de instaptoets komt er een vraag zonder luisteren voor in de plaats. Nodig: server op 8765.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const fout=[];
  for(const klas of ['groep 6','groep 3']){
  const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  // geluid werkt niet: afspelen mislukt altijd (ook als een bestand wel binnenkomt)
  await c.addInitScript(()=>{ HTMLMediaElement.prototype.play=function(){ return Promise.reject(new Error('geen geluid')) } });
  await c.addInitScript(k=>{ window.EON_ENDPOINT=''; localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:k,niv:1,max:1,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{}})) },klas);
  await c.route(/\/stem\/|supabase|unsplash|script\.google/,r=>r.abort());
  const p=await c.newPage(); p.on('pageerror',e=>fout.push('paginafout: '+e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800);
  await p.evaluate(()=>startInstap()); await p.waitForTimeout(300);
  // zorg voor een luistervraag
  for(let i=0;i<60&&!(await p.evaluate(()=>isLuistervraag(Q.it)));i++){ await p.evaluate(()=>{ SES.blok[0]=maakItem(LDS.find(l=>l.dom==='K'&&l.niv===SES.k).id,{trede:3,bron:'instap'}); toonItem(SES.blok[0]) }); await p.waitForTimeout(50) }
  const voor=await p.evaluate(()=>({it:Q.it.ld,res:SES.res.length,i:SES.i,luister:isLuistervraag(Q.it)}));
  if(!voor.luister) fout.push('geen luistervraag gevonden in de instaptoets van groep 3');
  await p.evaluate(()=>spreek('Show me your nose.')); await p.waitForSelector('#luisterOver',{timeout:20000}).catch(()=>fout.push('geen knop Ik hoor niets na mislukt geluid'));
  if(await p.$('#luisterOver')){ await p.click('#luisterOver'); await p.waitForTimeout(400);
    const na=await p.evaluate(()=>({it:Q.it.ld,res:SES.res.length,i:SES.i,luister:isLuistervraag(Q.it),knop:!!document.querySelector('#luisterOver')}));
    if(na.res!==voor.res||na.i!==voor.i) fout.push('overgeslagen vraag telt mee ('+JSON.stringify([voor,na])+')');
    if(klas==='groep 6'&&na.luister) fout.push('vervanger is weer een luistervraag: '+na.it);
    if(klas==='groep 3'){ for(let i=0;i<2;i++) await p.evaluate(()=>{ if(typeof SES!=='undefined'&&SES) luisterOverslaan() }); await p.waitForTimeout(300);
      const s=await p.evaluate(()=>[scherm,!!SES]); if(s[0]==='quiz'||s[1]) fout.push('groep 3: na 3 keer overslaan stopt de instaptoets niet ('+s+')') }
    if(na.knop) fout.push('knop blijft staan bij de nieuwe vraag') }
  // een gewone vraag krijgt geen knop
  if(klas==='groep 6'){ await p.evaluate(()=>{ if(!isLuistervraag(Q.it)) stemMislukt() }); if(await p.$('#luisterOver')) fout.push('knop bij een vraag zonder luisteren') }
  await c.close() }
  // knop na 8 seconden zonder geluid (ook als afspelen blijft wachten), direct onder Luister nog een keer; instaptoets: na 2 keer
  // overslaan geen luistervragen meer en geen niveau voor Luisteren; vervanger volgens de toetsregels (tweede controle 2-1-2027)
  { const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    await c.addInitScript(()=>{ HTMLMediaElement.prototype.play=function(){ return new Promise(()=>{}) }; try{ speechSynthesis.speak=()=>{} }catch(e){} window.EON_ENDPOINT='';
      localStorage.setItem('engniveau-v1',JSON.stringify({id:'T3',code:'X',naam:'Test',klas:'groep 6',niv:3,max:3,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{}})) });
    await c.route(/\/stem\/|supabase/,r=>r.abort()); const p=await c.newPage(); p.on('pageerror',e=>fout.push('paginafout: '+e.message));
    await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800);
    await p.evaluate(()=>{ startInstap(); const l=LDS.find(l=>l.dom==='K'&&l.niv===SES.k&&toetsLds(SES.k,'K').includes(l)); const it=maakItem(l.id,{trede:3,bron:'instap'}); SES.blok[SES.bi]=it; toonItem(it) });
    await p.waitForTimeout(9000);
    const k=await p.evaluate(()=>{ const b=document.querySelector('#luisterOver'); return {er:!!b,onder:!!(b&&b.previousElementSibling&&b.previousElementSibling.classList.contains('dicteeknop')),dk:!!document.querySelector('.dicteeknop')} });
    if(!k.er) fout.push('na 8 seconden zonder geluid nog geen knop Ik hoor niets');
    else if(k.dk&&!k.onder) fout.push('knop Ik hoor niets staat niet onder Luister nog een keer');
    const r=await p.evaluate(async()=>{ const w=ms=>new Promise(k=>setTimeout(k,ms)); const vervangers=[];
      for(let i=0;i<2;i++){ const l=LDS.find(l=>l.dom==='K'&&l.niv===SES.k); const it=maakItem(l.id,{trede:3,bron:'instap'}); SES.blok[SES.bi]=it; Q={it,keuze:null,klaar:false}; luisterOverslaan(); await w(50); vervangers.push(Q.it.ld) }
      const doms=[]; for(let i=0;i<12;i++){ instapVraag(); doms.push(SES.blok[SES.bi].dom||LD[SES.blok[SES.bi].ld].dom) }
      SES.log=SES.log.concat(Array.from({length:6},()=>({niv:SES.k,dom:'W',goed:true}))); instapKlaar(SES.k); await w(100);
      return {geen:!!(S.plaatsing&&S.plaatsing.zonderGeluid),K:S.plaatsing&&S.plaatsing.profiel&&('K' in S.plaatsing.profiel),doms,vervangers,
        oefen:vervangers.filter(id=>LD[id]&&LD[id].oefen)} });
    if(r.doms.includes('K')) fout.push('instaptoets: na 2 keer overslaan toch weer luistervragen ('+r.doms.join(',')+')');
    if(r.K||!r.geen) fout.push('instaptoets zonder geluid: Luisteren krijgt toch een niveau');
    if(r.oefen.length) fout.push('vervanger is een oefenleerdoel dat niet in een toets mag: '+r.oefen.join(','));
    await c.close() }
  // geluid werkt wel (losse new Audio(), buiten de pagina): dan na 8 seconden GEEN knop (keuring 16 PR 173)
  { const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    await c.addInitScript(()=>{ HTMLMediaElement.prototype.play=function(){ const a=this; setTimeout(()=>{ try{ Object.defineProperty(a,'paused',{value:false,configurable:true}) }catch(e){} a.dispatchEvent(new Event('playing')) },200); return Promise.resolve() }; window.EON_ENDPOINT='';
      localStorage.setItem('engniveau-v1',JSON.stringify({id:'T4',code:'X',naam:'Test',klas:'groep 6',niv:3,max:3,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{}})) });
    await c.route(/supabase/,r=>r.abort()); const p=await c.newPage(); p.on('pageerror',e=>fout.push('paginafout: '+e.message));
    await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800);
    await p.evaluate(()=>{ startInstap(); const l=LDS.find(l=>l.dom==='K'&&l.niv===SES.k); const it=maakItem(l.id,{trede:3,bron:'instap'}); SES.blok[SES.bi]=it; toonItem(it); spreekDictee() });
    await p.waitForTimeout(9000);
    if(await p.$('#luisterOver')) fout.push('knop Ik hoor niets terwijl het geluid speelt (losse Audio)');
    await c.close() }
  // niveautoets: alle luistervragen overgeslagen, de rest goed -> Luisteren telt niet als 0%, geen niveau, niets terug (tweede controle 2-1-2027)
  { const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    await c.addInitScript(()=>{ HTMLMediaElement.prototype.play=function(){ return Promise.reject(new Error('geen geluid')) }; window.EON_ENDPOINT='';
      localStorage.setItem('engniveau-v1',JSON.stringify({id:'T2',code:'X',naam:'Test',klas:'groep 7',niv:5,max:5,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{}})) });
    await c.route(/\/stem\/|supabase/,r=>r.abort()); const p=await c.newPage(); p.on('pageerror',e=>fout.push('paginafout: '+e.message));
    await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800);
    const r=await p.evaluate(async()=>{ const w=ms=>new Promise(k=>setTimeout(k,ms));
      LDS.filter(l=>l.niv===5).forEach(l=>{ S.ld[l.id]=Object.assign({},ldS(l.id),{b:90}) });
      startToets(5); await w(200); let over=0;
      for(let g=0;g<200&&SES&&SES.soort==='toets'&&SES.i<SES.n;g++){ const it=SES.items[SES.i];
        if(isLuistervraag(it)){ Q={it,keuze:null,klaar:false}; luisterOverslaan(); over++; await w(30); continue }
        SES.antw.push({it,res:{goed:true}}); SES.res.push({goed:true}); SES.i++ }
      eindeToets(); await w(300);
      return {over,toetsen:S.toetsen.length,dipl:!!S.diplomas[5],laag:LDS.filter(l=>l.niv===5&&ldS(l.id).b<=75).length,tekst:document.body.innerText.slice(0,400)} });
    if(!r.over) fout.push('niveautoets: geen luistervraag om over te slaan');
    if(!/niet maken, want het geluid werkte niet/.test(r.tekst)) fout.push('niveautoets: geen melding dat Luisteren niet te maken was: '+r.tekst.slice(0,120));
    if(r.dipl) fout.push('niveautoets: niveau gehaald zonder Luisteren');
    if(r.laag) fout.push('niveautoets: '+r.laag+' leerdoelen teruggezet na overslaan');
    if(r.toetsen) fout.push('niveautoets: toets als gemaakt bewaard');
    await c.close() }
  await b.close();
  if(fout.length){ console.log('FOUT luistervraag overslaan:\n'+fout.join('\n')); process.exit(1) }
  console.log('OK: luistervraag overslaan als het geluid niet werkt; telt niet mee, vervanger zonder luisteren.') })();
