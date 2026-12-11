// Engels op Niveau © 2026 Op Niveau. Maakt de schermafbeeldingen voor het blok "Zo werken de vragen" op de voorpagina
// (voorpagina/vraag-*.jpg, 960x640) uit de echte app. Start eerst: python3 -m http.server 8765, dan: node tools/vraagschermen.js
const {chromium}=require('playwright');
const UIT=process.env.UIT||require('path').join(__dirname,'..');
const URL='http://127.0.0.1:8765/index.html';
// [bestand, leerdoel, vorm, niveau, klas]
const VRAGEN=[
  ['vraag-luisteren','K1.woorden','mc',1,'groep 3'],
  ['vraag-letters','W4.dierentuin.vertalen','volgorde',4,'groep 6'],
  ['vraag-koppelen','M3.reageren','koppel',3,'groep 5'],
  ['vraag-fout','G5.foutwoord','tik',5,'groep 7'],
  ['vraag-bouwen','G6.bouw','volgorde',6,'groep 8'],
  ['vraag-dictee','K5.gatdictee','open',5,'groep 7'],
  ['vraag-citeren','L10.citeren','open',10,'klas 4 havo']
];
(async()=>{
  const b=await chromium.launch();
  async function pagina(niv,klas){
    const c=await b.newContext({viewport:{width:960,height:640},deviceScaleFactor:1});
    await c.addInitScript(([niv,klas])=>{ window.EON_ENDPOINT='';
      localStorage.setItem('engniveau-v1',JSON.stringify({id:'K1-DEMO',code:'000000',naam:'Sam',klas,niv,max:niv,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0})) },[niv,klas]);
    await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
    const p=await c.newPage(); await p.goto(URL); await p.waitForTimeout(700); return p;
  }
  const sluit=async p=>{ await p.evaluate(()=>{ document.querySelectorAll('.melding,#melding,#syncStatus,.sync').forEach(x=>x.remove()) }); await p.waitForTimeout(200) };
  const shot=(p,f)=>p.screenshot({path:UIT+'/voorpagina/'+f+'.jpg',type:'jpeg',quality:86});
  for(const [f,id,vorm,niv,klas] of VRAGEN){
    const p=await pagina(niv,klas);
    const echt=await p.evaluate(([id,vorm])=>{ melding=()=>{}; startOefen({modus:'ld',ld:id,n:10}); const it=maakItem(id,{trede:3,vorm,seed:2026}); toonItem(it); return it.vorm },[id,vorm]);
    if(echt!==vorm) console.log('let op:',id,'gaf vorm',echt);
    await sluit(p);
    // bij lange vragen (tekst erboven) naar de vraag zelf scrollen
    await p.evaluate(()=>{ const v=document.querySelector('#qbody .vraag'); if(v&&document.querySelector('#qbody .tekst, .leestekst, .tekstblok')&&v.getBoundingClientRect().top>300) scrollTo(0,v.getBoundingClientRect().top+scrollY-120) });
    // koppelen: één paar alvast gemaakt, zodat te zien is hoe het werkt
    if(vorm==='koppel') await p.locator('#qbody button').first().click().catch(()=>{});
    await p.waitForTimeout(200); await shot(p,f); await p.context().close();
  }
  // spreekkaart (begin) en schrijven (drie antwoorden vergelijken)
  let p=await pagina(6,'groep 8');
  await p.evaluate(()=>{ melding=()=>{}; const s=SPREEKKAARTEN.find(x=>x.niv===6)||SPREEKKAARTEN[0]; skStart(s.id) }); await sluit(p); await shot(p,'vraag-spreken'); await p.context().close();
  p=await pagina(7,'klas 1 vwo');
  await p.evaluate(()=>{ melding=()=>{}; startOefen({modus:'ld',ld:'G7.schrijven',n:10}); toonItem(maakItem('G7.schrijven',{trede:3,vorm:'v3',seed:2026})) }); await sluit(p); await shot(p,'vraag-schrijven'); await p.context().close();
  await b.close(); console.log('klaar');
})();
