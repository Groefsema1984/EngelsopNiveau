// Engels op Niveau © 2026 Op Niveau. Browsertest van de taal-app met de nagebootste server (gs-mock.js).
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/apptest.js
const {chromium}=require('playwright');
const path=require('path');
const {maakServer}=require('./gs-mock.js');
const {props,bladen,ctx,post}=maakServer(path.join(__dirname,'..','server','Code.gs'));
props.DOCENT_CODE='geheim'; props.INSCHRIJFCODE='WELKOM-2026'; ctx.setup();
const acc=post({actie:'nieuw2',inschrijfcode:'WELKOM-2026',naam:'Anna Proef',klas:'klas 1 vwo'});
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1180,height:820}}); await c.addInitScript(()=>{ window.EON_ENDPOINT='' }); const p=await c.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  let posts=0, kapot=false;
  await c.route(/script\.google\.com/,async r=>{ posts++; if(kapot) return r.fulfill({status:200,contentType:'text/html',body:'<html><body>Autorisatie is vereist om deze actie uit te voeren.</body></html>'}); const j=post(JSON.parse(r.request().postData())); await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(j)}) });
  await c.route(/unsplash/,r=>r.abort());
  const dk=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
  const dag={}; for(let i=0;i<4;i++){ const x=new Date(); x.setDate(x.getDate()-i); dag[dk(x)]=600 }
  await c.addInitScript(()=>{ window.EON_ENDPOINT='https://script.google.com/macros/s/TEST/exec' });
  await p.addInitScript(([acc,dag])=>{ if(!localStorage.getItem('engniveau-v1')) localStorage.setItem('engniveau-v1',JSON.stringify({id:acc.id,code:acc.code,naam:'Anna Proef',klas:'klas 1 vwo',niv:7,max:7,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag,week:{},tijd:2400,upd:Date.now()})) },[acc,dag]);
  await p.goto(URL); await p.waitForTimeout(800);
  const wk=await p.locator('.weekkaart').innerText().catch(()=>'');
  ok(/Op weg naar Niveau 8/.test(wk)&&/4 oefendagen/.test(wk)&&!/Weekdoel/.test(wk),'dashboard toont progressiemeter en dagenteller: '+wk.replace(/\n+/g,' | ').slice(0,140));
  if(process.env.FOTO) await p.locator('.weekkaart').screenshot({path:process.env.FOTO+'/home.png'});
  await p.evaluate(()=>{ startOefen({modus:'slim'}); for(let k=0;k<10;k++){ const it=Q.it; onthoudBegin(it); verwerk(it,{goed:true,zeker:true,gegeven:'',juist:''}); SES.res.push(true); SES.recent.push(it.ld); if(k<9) volgendeItem() } eindeSessie() });
  await p.waitForTimeout(300);
  const uit=await p.locator('#app').innerText();
  ok(/Op weg naar Niveau 8: \d+%/.test(uit)&&/oefendag/.test(uit),'uitslag na een ronde toont progressiemeter en dagenteller');
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/uitslag.png'});
  await p.waitForTimeout(2500);
  ok(posts>=1&&bladen.Data.getLastRow()===2,'staat na de ronde naar de server ('+posts+' verzoeken)');
  await p.evaluate(()=>{ event({t:'fout',niveau:7,domein:'S',leerdoel:LDS.find(l=>l.niv===7).id,opgave:'x',type:'open',trede:3,gegeven:'1',juist:'2',zeker:true,misc:'Werkwoord tegenwoordige tijd: t vergeten of te veel'}); sync() });
  await p.waitForTimeout(1500);
  ok(bladen.Foutenlog.getLastRow()===2&&await p.evaluate(()=>outbox().length)===0,'fout komt in de Foutenlog, wachtrij leeg');
  await c.setOffline(true); await p.waitForTimeout(300);
  await p.evaluate(()=>{ event({t:'signaal',soort:'test'}) }); await p.waitForTimeout(300);
  ok(/Offline/.test(await p.locator('#syncStatus').innerText()),'offline-melding: '+await p.locator('#syncStatus').innerText());
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/offline.png'});
  await c.setOffline(false); await p.waitForTimeout(3000);
  ok(await p.evaluate(()=>outbox().length)===0,'weer online: alles verstuurd');
  await p.evaluate(()=>{ const l=outbox(); l.push({t:'signaal',soort:'oud',eid:'oud1',tijd:Date.now()-2*864e5}); zetOutbox(l); syncStatus='fout'; toonSync() });
  ok(/nog niet verstuurd/.test(await p.locator('#syncStatus').innerText()),'waarschuwing na een dag niet verstuurd');
  ok(await p.evaluate(()=>document.fonts.check('700 16px Montserrat')&&document.fonts.check('400 16px Lexend')),'Montserrat en Lexend uit de huisstijl geladen');
  // server geeft een HTML-foutpagina (bijv. implementatie of toestemming): de reden is te lezen op het accountscherm
  kapot=true; await p.evaluate(()=>{ go('account') }); await p.click('button:has-text("Nu opslaan")'); await p.waitForTimeout(800);
  ok(/Reden: De server gaf geen geldig antwoord/.test(await p.locator('#app').innerText()),'reden van een mislukte opslag staat op het accountscherm');
  kapot=false; await p.evaluate(()=>{ zetOutbox([]); syncNietVoor=0 });
  // docent
  const p2=await c.newPage(); p2.on('pageerror',e=>errs.push('docent: '+e.message));
  await p2.goto(URL+'#docent'); await p2.waitForTimeout(500);
  await p2.evaluate(async()=>{ DOC.code='geheim'; DOC.data=await api('overzicht',{docentcode:'geheim'}); go('docent') });
  await p2.waitForTimeout(300);
  const tb=await p2.locator('.kaart',{hasText:'Terugblik van vandaag'}).innerText().catch(()=>'');
  ok(/Werkwoord tegenwoordige tijd/.test(tb),'docent: terugblik van vandaag');
  ok(!(await p2.locator('.servermelding').count()),'geen melding over een oude server');
  await p2.click('button:has-text("Op het bord")'); await p2.waitForTimeout(200); await p2.click('#bord >> text=Toon de uitwerking');
  const bord=await p2.locator('#bord').innerText();
  ok(/Antwoord:/.test(bord),'bordweergave met uitwerking');
  if(process.env.FOTO) await p2.screenshot({path:process.env.FOTO+'/bord.png'});
  // master-ontwikkelaarscode: in een schone browser (testhash), daarna ontwikkelaarsmodus én docentscherm via de server
  const MC='test-master-code-1234', mz='00112233445566778899aabbccddeeff';
  const mh=require('crypto').pbkdf2Sync(MC,Buffer.from(mz,'hex'),310000,32,'sha256').toString('hex');
  const klaar=async(pg,f)=>{ for(let i=0;i<120;i++){ try{ if(await pg.evaluate(f)) return true }catch(e){} await pg.waitForTimeout(250) } return false };   // de pagina laadt zichzelf opnieuw na het narekenen
  props.MASTER_CODE=MC;
  const c3=await b.newContext({viewport:{width:1024,height:768},serviceWorkers:'block'}); await c3.route(/\/app\.[0-9a-f]+\.js/,async r=>{ const a=await r.fetch(), t=await a.text(); await r.fulfill({response:a,body:t.replace(/(GS_MASTER = \{ zout:')[0-9a-f]+('.*?hash:')[0-9a-f]+'/,(_,x,y)=>x+mz+y+mh+"'")}) });   // testcode in plaats van de echte: ook het narekenen na herladen loopt echt
   await c3.route(/script\.google\.com/,async r=>{ const j=post(JSON.parse(r.request().postData())); await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(j)}) });
  await c3.addInitScript(()=>{ window.EON_ENDPOINT='https://script.google.com/macros/s/TEST/exec' }); const p3=await c3.newPage(); p3.on('pageerror',e=>errs.push('master: '+e.message));
  await p3.goto(URL+'#docent'); await p3.waitForTimeout(400);
  await p3.evaluate(([z,h])=>{ GS_MASTER.zout=z; GS_MASTER.hash=h },[mz,mh]);
  await p3.fill('#dCode','Fout-Code-0000-xx'); await p3.click('button:has-text("Inloggen")'); await p3.waitForTimeout(2500);
  ok(await p3.evaluate(()=>!gsMaster()&&!DEV),'master: foute code ontgrendelt niets');
  await p3.evaluate(([z,h])=>{ GS_MASTER.zout=z; GS_MASTER.hash=h },[mz,mh]);
  await p3.fill('#dCode',' Test-Master-Code-1234'); await p3.click('button:has-text("Inloggen")');
  await klaar(p3,()=>typeof DEV!=='undefined'&&DEV&&gsMaster()&&S&&S.dev);
  ok(await p3.evaluate(()=>DEV&&gsMaster()&&S&&S.dev&&S.niv===12),'master: ontwikkelaarsmodus staat aan, niveau 12');
  ok(/Docentendashboard/.test(await p3.locator('#app').innerText()),'master: docentendashboard via de server geopend');
  ok(await p3.evaluate(mc=>!JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]).toLowerCase().includes(mc),MC),'master: de code staat nergens leesbaar in de opslag (P09)');
  ok(await p3.evaluate(()=>gsOpslag(o=>o.get('m')).then(s=>s instanceof CryptoKey&&!s.extractable)),'master: de bewaarde sleutel is niet uit te lezen');
  const p4=await c3.newPage(); await p4.goto(URL).catch(()=>{}); await klaar(p4,()=>typeof DEV!=='undefined'&&DEV&&S);
  ok(await p4.evaluate(()=>DEV&&S.max===NIVEAUS.length),'master: nieuw tabblad (andere app op hetzelfde adres) meteen open');
  // devUit herlaadt de pagina: wacht op het nieuwe laden (op een trage CI-runner was 500 ms soms te kort)
  await Promise.all([p4.waitForNavigation({waitUntil:'load'}),p4.evaluate(()=>{ window.confirm=()=>true; devUit() })]); await p4.waitForFunction(()=>typeof DEV!=='undefined');
  ok(await p4.evaluate(()=>!DEV&&gsMaster()),'master: ontwikkelaarsmodus verlaten blijft uit, master blijft bewaard');
  // alleen de vlaggen zetten (zonder sleutel) opent niets; de oude leesbare 'gs-master' wordt gewist
  { const c5=await b.newContext({serviceWorkers:'block'}); const p5=await c5.newPage(); await p5.goto(URL); await p5.evaluate(()=>{ localStorage.setItem('opn-master-sleutel','aan'); sessionStorage.setItem('opn-master-ok','1'); localStorage.setItem('gs-master','oude-code') }); await p5.reload().catch(()=>{});
    ok(await klaar(p5,()=>typeof DEV!=='undefined'&&!gsMaster()&&!localStorage.getItem('opn-master-sleutel')&&!localStorage.getItem('gs-master')),'master: vlaggen zonder sleutel gaan meteen op slot, en de oude leesbare code is weg'); await c5.close(); }
  { // P09 herkeuring: de ontwikkelaarsvlag of vervalste master-vlaggen openen zonder code niets, ook niet na herladen
    const c6=await b.newContext({serviceWorkers:'block'}); await c6.route(/supabase|script\.google|unsplash/, r=>r.abort()); const p6=await c6.newPage(); await p6.goto(URL);
    await p6.evaluate(()=>{ localStorage.setItem(DEV_VLAG,'1') }); await p6.reload().catch(()=>{}); await p6.waitForTimeout(1500);
    const a=await p6.evaluate(()=>typeof DEV!=='undefined'&&DEV);
    await p6.evaluate(()=>{ localStorage.setItem(DEV_VLAG,'1'); localStorage.setItem('opn-master-sleutel','aan'); sessionStorage.setItem('opn-master-ok','1') }); await p6.reload().catch(()=>{});
    const dicht=await klaar(p6,()=>typeof DEV!=='undefined'&&!gsMaster()&&!localStorage.getItem('opn-master-sleutel')); await p6.reload().catch(()=>{}); await p6.waitForTimeout(1500);
    const b2=await p6.evaluate(()=>typeof DEV!=='undefined'&&DEV);
    ok(!a&&dicht&&!b2,'master: de ontwikkelaarsvlag of vervalste vlaggen zonder code geven geen ontwikkelaarsmodus'); await c6.close(); }
  await c3.close(); delete props.MASTER_CODE;
  // Engels: luisteren (voorgelezen, tekst niet in beeld), lezen (Engelse tekst met lang="en") en spreken (zegScore)
  ok(await p.evaluate(()=>LDS.filter(l=>l.dom==='K').length>=30&&[1,2,3,4,5,6,7,8,9,10,11,12].every(n=>ldsVan(n,'K').length>=3)),'luisteren: op elk niveau minstens 3 leerdoelen');
  await p.evaluate(()=>{ window._gesproken=[]; spreek=t=>window._gesproken.push(t); /* geen vorige ronde: anders kan de motor eerst een tussenvraag van een ander leerdoel geven (nooit 3x meerkeuze, leerroute 28-12) */ SES=null; startOefen({modus:'ld',ld:'K6.verhaal',niv:6}) }); await p.waitForTimeout(700);
  ok(await p.evaluate(()=>!!document.querySelector('.dicteeknop')&&!document.querySelector('#qbody .leestekst')&&window._gesproken.length===1&&window._gesproken[0].length>100),'luisteren: fragment wordt voorgelezen, tekst niet in beeld');
  await p.evaluate(()=>{ SES=null; startOefen({modus:'ld',ld:'L9.letterlijk',niv:9}) }); await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!!document.querySelector('#qbody .leestekst [lang="en"]')),'lezen: Engelse tekst staat in beeld met lang="en"');
  ok(await p.evaluate(()=>zegScore("I'm fine, thanks","I am fine thanks")===1&&zegScore('I like cats','I like dogs')<ZEG_GRENS&&ldsVan(1,'L').length===0&&ldsVan(1,'G').length===0),'spreken: herkende zin wordt goed vergeleken; niveau 1 heeft geen lezen of schrijven');
  ok(await p.evaluate(()=>{ const k={id:S.id,gezin:S.gezin,inst:S.klasinst}; S.id='X1'; S.gezin=null; S.klasinst={}; const uit=micToegestaan(); S.klasinst={microfoon:true}; const aan=micToegestaan(); S.id=k.id; S.gezin=k.gezin; S.klasinst=k.inst; return uit===false&&aan===true }),'microfoon: op school uit tot de school hem aanzet');
  // instaptoets: 20 vragen uit alle vijf domeinen, elke vraag wordt getoond; alles goed = omhoog, alles fout = laagste niveau
  const instap=await p.evaluate(()=>{ const kopie=JSON.parse(JSON.stringify(S)); const uit=[];
    for(const goed of [true,false]){ S.klas='groep 7'; const doms=new Set(); startInstap(); let n=0;
      while(n<INSTAP_N){ doms.add(Q.it.dom); if(!(itemHtml(Q.it)||'').length) return 'lege vraag '+Q.it.ld; instapAntwoord({goed,zeker:true}); n++ }
      uit.push([n,doms.size,S.plaatsing.niv,STARTNIVEAU_KLAS['groep 7']]) }
    S=kopie; bewaar(false); go('home'); return uit });
  ok(Array.isArray(instap)&&instap[0][0]===20&&instap[0][1]===5&&instap[0][2]>instap[0][3]&&instap[1][2]===1,'instaptoets Engels: '+JSON.stringify(instap)+' alles goed '+(instap[0]&&instap[0][2])+' (start '+(instap[0]&&instap[0][3])+'), alles fout '+(instap[1]&&instap[1][2]));
  ok(await p.evaluate(()=>{ for(const id of ['G10.opencloze','G11.transformatie']) for(let z=1;z<25;z++){ const it=maakItem(id,{seed:z,vorm:'open'}); if(it.vorm==='open'&&/Kies uit/.test(it.vraag)) return false } return true }),'open cloze en key word transformation: typen zonder keuzes erbij, zoals op het examen');
  const thuis=await p.evaluate(()=>{ const n=S.niv, uit=[]; for(const v of [3,9]){ S.niv=v; go('ouders'); const k=document.querySelector('.engthuis'); uit.push(k?k.querySelectorAll('li').length:0, k?/ondertiteling/.test(k.textContent):false, k?!/\bje kind\b/.test(k.textContent):false) } S.niv=n; go('home'); return uit });
  ok(thuis.join()==='4,true,true,4,true,true','ouderkaart Engels thuis: 4 tips voor basisschool en voortgezet, met u-vorm');
  ok(!errs.length,'geen JavaScript-fouten'+(errs.length?': '+errs.join(' / '):''));
  await b.close();
  console.log(fouten?`\n${fouten} test(s) mislukt`:'\nAlle apptests geslaagd'); process.exit(fouten?1:0);
})();
