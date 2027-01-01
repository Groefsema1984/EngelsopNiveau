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
  await b.close();
  if(fout.length){ console.log('FOUT luistervraag overslaan:\n'+fout.join('\n')); process.exit(1) }
  console.log('OK: luistervraag overslaan als het geluid niet werkt; telt niet mee, vervanger zonder luisteren.') })();
