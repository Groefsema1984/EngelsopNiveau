// Engels op Niveau © 2026 Op Niveau. Maakt de schermafbeeldingen voor de voorpagina, het PWA-manifest en Google Play opnieuw
// uit de echte app (testmodus, demo-leerling met voortgang). Start eerst: python3 -m http.server 8765, dan: node tools/schermafbeeldingen.js
const {chromium}=require('playwright');
const UIT=process.env.UIT||require('path').join(__dirname,'..');
const URL='http://127.0.0.1:8765/index.html';
(async()=>{
  const b=await chromium.launch();
  async function pagina(w,h,dsf,niv,klas){
    const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dsf});
    await c.addInitScript(([niv,klas])=>{ window.EON_ENDPOINT='';
      if(!localStorage.getItem('engniveau-v1')){ const dag={}; for(let i=0;i<5;i++){ const x=new Date(); x.setDate(x.getDate()-i); dag[x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')]=900 }
        localStorage.setItem('engniveau-v1',JSON.stringify({id:'K1-DEMO',code:'000000',naam:'Sam',klas,niv,max:niv,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:Object.fromEntries(Array.from({length:niv-1},(_,i)=>[i+1,{score:80+((i*7)%17),tijd:Date.now()-(niv-i)*2e9}])),badges:[],dag,week:{},tijd:5400,upd:Date.now()})) } },[niv,klas]);
    await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
    const p=await c.newPage(); await p.goto(URL); await p.waitForTimeout(700);
    // voortgang opbouwen: per domein een aantal goede antwoorden, één domein wat minder
    await p.evaluate(()=>{ melding=()=>{}; const aantal={K:26,W:30,L:22,G:16,M:12};
      for(const d of domsVan(S.niv)){ startOefen({modus:'domein',dom:d.id,n:aantal[d.id]}); for(let k=0;k<aantal[d.id];k++){ const it=Q.it; onthoudBegin(it); const g=k%5!==3; verwerk(it,{goed:g,zeker:g,gegeven:'',juist:''}); SES.res.push(g); SES.recent.push(it.ld); if(k<aantal[d.id]-1) volgendeItem() } }
      S.week[weekId()]=(S.week[weekId()]||0)+4200; oefenActief=false; bewaar(false); go('home') });
    await p.waitForTimeout(400); return p;
  }
  const sluit=async p=>{ await p.evaluate(()=>{ document.querySelectorAll('.melding,#melding,#syncStatus,.sync').forEach(x=>x.remove()) }); await p.waitForTimeout(150) };
  async function leesvraag(p){ await p.evaluate(()=>{ const l=LDS.find(x=>x.niv===S.niv&&x.dom==='L'&&x.tekst); startOefen({modus:'ld',ld:l.id,n:10}); toonItem(maakItem(l.id,{trede:3,vorm:'mc'})) }); await p.waitForTimeout(400); await sluit(p) }
  async function fout(p){ await p.evaluate(()=>{ const l=LDS.filter(x=>x.niv===S.niv&&x.dom==='G'&&x.opties)[1]; startOefen({modus:'ld',ld:l.id,n:10}); toonItem(maakItem(l.id,{trede:3,vorm:'mc'})) }); await p.waitForTimeout(300);
    await p.evaluate(()=>{ const it=Q.it; kiesOptie((it.opties||[]).findIndex(o=>!o.goed)) });
    await p.locator('button:has-text("Controleer"),button:has-text("Nakijken"),#indienen').first().click().catch(()=>p.evaluate(()=>indienen()));
    await p.waitForTimeout(500); await sluit(p) }
  const shot=(p,f,opt={})=>p.screenshot(Object.assign({path:UIT+'/'+f,type:'jpeg',quality:86},opt));
  // voorpagina: 960x640 (dsf 1)
  let p=await pagina(960,640,1,9,'klas 3 havo');
  await sluit(p); await p.evaluate(()=>scrollTo(0,300)); await shot(p,'voorpagina/dashboard.jpg'); await p.evaluate(()=>scrollTo(0,0));
  await leesvraag(p); await p.evaluate(()=>{ const o=document.querySelector('.optie'); if(o) scrollTo(0,o.getBoundingClientRect().top+scrollY-innerHeight+150) }); await shot(p,'voorpagina/lezen.jpg');
  await fout(p); await p.evaluate(()=>{ const o=document.querySelector('.optie'); if(o) scrollTo(0,o.getBoundingClientRect().top+scrollY-150) }); await shot(p,'voorpagina/uitleg.jpg');
  await p.evaluate(()=>{ oefenActief=false; go('oefentoets') }); await p.waitForTimeout(300); await sluit(p); await shot(p,'voorpagina/oefentoets.jpg');
  await p.evaluate(()=>{ go('ouders') }); await p.waitForTimeout(300); await sluit(p); await shot(p,'voorpagina/ouders.jpg');
  await p.evaluate(()=>{ go('niveaus') }); await p.waitForTimeout(300); await sluit(p); await p.evaluate(()=>{ const k=document.querySelectorAll('.levelkaart')[6]; if(k) scrollTo(0,k.getBoundingClientRect().top+scrollY-140) }); await shot(p,'voorpagina/niveaus.jpg');
  await p.context().close();
  // manifest: breed 1280x800, smal 412x915
  p=await pagina(1280,800,1,7,'groep 8'); await sluit(p); await shot(p,'screenshots/breed-1.jpg'); await leesvraag(p); await shot(p,'screenshots/breed-2.jpg'); await p.context().close();
  p=await pagina(412,915,1,7,'groep 8'); await sluit(p); await shot(p,'screenshots/smal-1.jpg'); await leesvraag(p); await shot(p,'screenshots/smal-2.jpg'); await p.context().close();
  // Google Play: telefoon 1082x1922 (541x961 @2), tablet 2560x1600 (1280x800 @2)
  p=await pagina(541,961,2,10,'klas 4 havo'); await sluit(p); await shot(p,'play/store/telefoon-1.jpg'); await leesvraag(p); await shot(p,'play/store/telefoon-2.jpg'); await fout(p); await shot(p,'play/store/telefoon-3.jpg'); await p.context().close();
  p=await pagina(1280,800,2,10,'klas 4 havo'); await leesvraag(p); await shot(p,'play/store/tablet-2.jpg'); await p.evaluate(()=>{ oefenActief=false; go('oefentoets') }); await p.waitForTimeout(300); await sluit(p); await shot(p,'play/store/tablet-3.jpg'); await p.context().close();
  await b.close(); console.log('klaar');
})();
