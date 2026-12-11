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
    ex.forEach(t=>{ const w=t.tekst.join(' ').replace(/<[^>]+>/g,' ').split(/\s+/).length; if(!t.fictie&&w<(t.niv===9?150:t.niv===10?300:350)) prob.push(t.titel+': te kort ('+w+' woorden)');
      t.vragen.forEach(q=>{ const f=q.slice(3).filter(x=>!/^uitleg:/.test(x)); if(f.length!==3) prob.push(t.titel+': 4 keuzes nodig'); f.forEach(x=>{ if(!x.includes('§')) prob.push(t.titel+': foute keuze zonder uitleg: '+x.slice(0,40)) }) }) });
    const per={}; ex.forEach(t=>per[t.niv]=(per[t.niv]||0)+1);
    let lang=0,n=0; ex.forEach(t=>t.vragen.forEach(q=>{ const o=q.slice(2).map(x=>x.split('§')[0].length); n++; if(o[0]>Math.max(...o.slice(1))) lang++ }));
    return {prob,per,lang:lang/n,lit:!!LD['L11.begrippen']&&!!LD['L12.begrippen']} });
  ok(!r.prob.length,'examenteksten: lang genoeg, 4 keuzes, uitleg bij elke foute keuze'+(r.prob.length?'\n   '+r.prob.join('\n   '):''));
  ok(r.per[9]>=4&&r.per[10]>=4&&r.per[11]>=5&&r.per[12]>=5,'examenteksten per niveau: '+JSON.stringify(r.per));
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
  r=await p.evaluate(()=>{ const knop=document.querySelectorAll('.extekst .exlees').length, vr=document.querySelectorAll('.ltvraag>.exlees').length, heel=!!document.querySelector('.exlees-rij button'), balk=!!document.querySelector('.extekst .luisterbalk');
    const st=voorleesStukken(document.getElementById('exa-0-0'),''), sv=voorleesStukken(document.getElementById('exq-0-1'),'');
    return {knop,vr,nv:EX.vragen[0].length,heel,balk,alinea:EX.teksten[0].tekst.length,en:st.length===1&&st[0].taal==='en'&&!/🔊|^\d/.test(st[0].t),vraag:sv.length>=1&&sv.some(x=>x.taal==='nl')} });
  ok(r.heel&&r.balk&&r.knop===r.alinea&&r.vr===r.nv&&r.en&&r.vraag,'voorlezen: hele tekst, elke alinea (Engels, zonder nummer) en elke vraag, met meeloopbalk '+JSON.stringify(r));
  r=await p.evaluate(()=>{ EX.vragen[0].forEach((v,qi)=>{ if(EX.antw['0-'+qi]!=null) return; if(v.items) v.items.forEach((it,i)=>exWN(0,qi,i,it.wel)); else if(v.antw){ document.getElementById('exc-0-'+qi).value=v.antw[0]; exCiteer(0,qi) } else exKies(0,qi,0) }); go('exTekst'); document.querySelector('.voet .knop').click(); return {scherm,u:EX.uitslag,st:S.examtr} });
  ok(r.scherm==='exUitslag'&&r.u.n>=6&&r.u.goed===r.u.n-1&&Object.keys(r.st).length===1,'uitslag: alles goed op één na, score per tekst bewaard');
  r=await p.evaluate(()=>{ const kaart=document.querySelector('.exwoorden'), w=(EX.woorden||[]).map(e=>e.w), nieuw=wtNieuweWoorden().slice(0,w.length).map(e=>e.w);
    return {n:w.length,kaart:!!kaart&&/staan klaar/.test(kaart.textContent),ex:S.wtEx.length,eerst:JSON.stringify(nieuw)===JSON.stringify(w),thema:wtAlle().filter(e=>w.includes(e.w)).every(e=>/^Examenwoorden/.test(e.thema))} });
  ok(r.n===10&&r.kaart&&r.ex===10&&r.eerst&&r.thema,'examenwoorden: na de tekst staan 10 woorden uit die tekst vooraan in Woorden leren');
  r=await p.evaluate(()=>{ const ex=WT_THEMAS.filter(t=>/^ex-/.test(t.id)), titels=TEKSTEN_EN.filter(t=>t.examen).map(t=>t.titel), eigen=new Set(wtAlle().filter(e=>/^Examenwoorden/.test(e.thema)).map(e=>e.w));
    return {thema:ex.length,zonder:titels.filter(x=>!ex.find(t=>t.tekst===x)),los:ex.filter(t=>!titels.includes(t.tekst)).map(t=>t.id),n:eigen.size,minst:Math.min(...ex.map(t=>t.w.length))} });
  ok(!r.zonder.length&&!r.los.length&&r.minst>=10,'examenwoorden: bij elke examentekst een woordenlijst van minstens 10 woorden ('+r.n+' woorden, '+r.thema+' lijsten)'+(r.zonder.length||r.los.length?' '+JSON.stringify(r):''));
  // oefenexamen: 3 teksten, pas aan het eind nakijken
  r=await p.evaluate(()=>{ exStart(12,'examen'); const n=EX.teksten.length, fic=EX.teksten.filter(t=>t.fictie).length; exKies(0,0,1); const fbMeteen=!!document.querySelector('#exq-0-0 .fb');
    for(let ti=0;ti<n;ti++){ EX.vragen[ti].forEach((v,qi)=>{ if(EX.antw[ti+'-'+qi]!=null) return; if(v.items) v.items.forEach((it,i)=>exWN(ti,qi,i,it.wel)); else if(v.antw){ document.getElementById('exc-'+ti+'-'+qi).value=v.antw[0]; exCiteer(ti,qi) } else exKies(ti,qi,0) }); exVolgende() }
    return {n,fic,fbMeteen,scherm,examen:!!S.examtr.examen12} });
  ok(r.n===3&&r.fic===1&&!r.fbMeteen&&r.scherm==='exUitslag'&&r.examen,'oefenexamen: 3 teksten (1 verhaal of gedicht), nakijken pas aan het eind');
  r=await p.evaluate(()=>{ go('exTerug'); return document.querySelectorAll('.ltvraag .fb').length });
  ok(r>=15,'terugkijken: alle vragen met uitleg');
  // literatuur en leesdossier
  r=await p.evaluate(()=>{ const prob=[], soorten={}; Object.entries(EXVRAGEN).forEach(([titel,qq])=>{ if(!TEKSTEN_EN.find(t=>t.examen&&t.titel===titel)) prob.push('geen tekst: '+titel);
      qq.forEach(q=>{ soorten[q[0]]=(soorten[q[0]]||0)+1; if(q[0]==='welniet'){ if(q[2].length<3||q[2].some(x=>x.length<3||typeof x[1]!=='boolean'||!x[2])) prob.push(titel+': welniet onvolledig'); if(!q[2].some(x=>x[1])||!q[2].some(x=>!x[1])) prob.push(titel+': welniet alles hetzelfde') }
        else if(q[0]==='citeer'){ const t=TEKSTEN_EN.find(t=>t.titel===titel).tekst.join(' ').replace(/<[^>]+>/g,' ').toLowerCase(); q[2].forEach(a=>{ if(!t.includes(a.toLowerCase())) prob.push(titel+': citaat niet in tekst: '+a) }); if(!q[3]) prob.push(titel+': citeer zonder uitleg') }
        else { const f=q.slice(3); if(f.length!==3||f.some(x=>!x.includes('§'))) prob.push(titel+': meerkeuze zonder 4 keuzes of uitleg') } }) });
    return {prob,soorten,en:Object.values(EXVRAGEN).flat().filter(q=>/^EN:/.test(q[1])).length} });
  ok(!r.prob.length&&r.soorten.welniet>=5&&r.soorten.citeer>=5&&r.soorten.gat>=4&&r.soorten.alinea>=4&&r.en>=4,'examenvraagsoorten: citeren, open plek, wel/niet, alinea en Engelse vragen bij vwo '+JSON.stringify(r));
  r=await p.evaluate(()=>{ const t=TEKSTEN_EN.find(x=>x.titel==='Who owns the Moon?'); exStart(12,'oefen',t.id); const vv=EX.vragen[0], wi=vv.findIndex(v=>v.items), ci=vv.findIndex(v=>v.antw), ei=vv.findIndex(v=>v.en);
    exWN(0,wi,0,true); const half=!EX.klaar['0-'+wi]; vv[wi].items.forEach((it,i)=>{ if(i) exWN(0,wi,i,!it.wel) }); const wnFout=!!document.querySelector('#exq-0-'+wi+' .fb.fout')&&!!document.querySelector('#exq-0-'+wi+' .exwn-fb');
    document.getElementById('exc-0-'+ci).value='"Their  argument is'; exCiteer(0,ci); const cGoed=!!document.querySelector('#exq-0-'+ci+' .fb.goed');
    const en=document.querySelector('#exq-0-'+ei+' p').getAttribute('lang')==='en';
    return {half,wnFout,cGoed,en} });
  ok(r.half&&r.wnFout&&r.cGoed&&r.en,'wel/niet pas nakijken als alles is ingevuld, citeren vergeeft hoofdletters en leestekens, Engelse vraag als Engels '+JSON.stringify(r));
  r=await p.evaluate(()=>{ go('exTaal'); const rijen=document.querySelectorAll('.ettabel tr').length; etStart(); const qs=ET.rij;
    const dicht=qs.every(q=>q.opts.every(o=>o===q.doel||!((q.doel.near||[]).includes(o.w)||(o.near||[]).includes(q.doel.w))));
    const j=qs[0].opts.findIndex(o=>o!==qs[0].doel); etKies(j); const fb=(document.querySelector('.fb.fout')||{}).textContent||'';
    for(let i=0;i<10;i++){ if(ET.keus==null) etKies(ET.rij[ET.i].opts.indexOf(ET.rij[ET.i].doel)); etVerder() }
    return {rijen,n:qs.length,toon:qs.filter(q=>q.soort==='toon').length,dicht,fb:/betekent/.test(fb),klaar:/9 van de 10/.test(document.querySelector('#app').textContent),st:S.examtr.taal&&S.examtr.taal.b} });
  ok(r.rijen>=22&&r.n===10&&r.toon>=3&&r.dicht&&r.fb&&r.klaar&&r.st===90,'examentaal: lijst, 10 fragmenten (functie en toon), geen bijna-goede foute keuzes, uitleg bij fout '+JSON.stringify(r));
  r=await p.evaluate(()=>{ go('literatuur'); document.querySelector('#ldTitel').value='Holes'; document.querySelector('#ldSchrijver').value='Louis Sachar'; document.querySelector('#ldR0').value='A boy digs holes.'; ldToevoegen();
    return {tijd:document.querySelectorAll('.kaart details').length,boek:(document.querySelector('.ldlijst li b')||{}).textContent,lok:localStorage.getItem('engniveau-leesdossier').includes('Holes'),S:S.leesdossier,geenTitel:!JSON.stringify(S).includes('Holes')} });
  ok(r.tijd>=7&&r.boek==='Holes'&&r.lok&&r.S===1&&r.geenTitel,'leesdossier: boek op dit apparaat, in de voortgang alleen het aantal');
  r=await p.evaluate(()=>{ ldWeg(0); return ldLijst().length });
  ok(r===0,'boek weghalen');
  r=await p.evaluate(()=>{ go('home'); return {ex:!!document.querySelector('button.verder[onclick*=examen]'),lit:!!document.querySelector('button.verder[onclick*=literatuur]')} });
  ok(r.ex&&r.lit,'dashboard: knoppen Examentraining en Literatuur');
  // proefexamen: 10 teksten per niveau 10-12, klok met pauze, tekstnummers, cijferindicatie, uitslag per soort
  r=await p.evaluate(()=>{ go('examen'); const knop=[...document.querySelectorAll('button.proefknop')].map(x=>x.textContent); return {knop,per:[10,11,12].map(n=>exTeksten(n).length)} });
  ok(r.knop.length===3&&r.per.every(n=>n>=10)&&/120 min/.test(r.knop[0])&&/150 min/.test(r.knop[2]),'proefexamen: knop bij gt/mavo (120 min), havo en vwo (150 min), 10 teksten per niveau '+JSON.stringify(r));
  r=await p.evaluate(async()=>{ exStart(11,'proef'); const n=EX.teksten.length, nv=EX.vragen.reduce((x,v)=>x+v.length,0), eerstFic=EX.teksten[0].fictie, klok=(document.getElementById('exklok')||{}).textContent, nav=document.querySelectorAll('.exnav button').length, wissel=!!document.querySelector('.exwissel');
    exKies(0,0,0); const fbMeteen=!!document.querySelector('#exq-0-0 .fb');
    const o1=EX.over; exPauze(); const pauzeTxt=/pauze/i.test(document.querySelector('#app').textContent)&&!document.querySelector('.extekst'); await new Promise(r=>setTimeout(r,1300)); const stil=EX.over===o1; exPauze(); await new Promise(r=>setTimeout(r,1300)); const loopt=EX.over<o1;
    exNaar(3); const naar=EX.ti===3&&!!document.querySelector('.exnav button.nu');
    let goed=0; for(let ti=0;ti<n;ti++) EX.vragen[ti].forEach((v,qi)=>{ const k=ti+'-'+qi; if(qi%2){ if(v.items) v.items.forEach((it,i)=>exWN(ti,qi,i,!it.wel)); else if(v.antw){ EX.antw[k]='xx yy' } else exKies(ti,qi,v.opts.findIndex(o=>!o.goed)) } else { if(v.items) v.items.forEach((it,i)=>exWN(ti,qi,i,it.wel)); else if(v.antw){ EX.antw[k]=v.antw[0] } else exKies(ti,qi,0) } });
    exNaar(n-1); exVolgende(); const u=EX.uitslag, txt=document.querySelector('#app').textContent;
    return {n,nv,eerstFic,klok,nav,wissel,fbMeteen,pauzeTxt,stil,loopt,naar,scherm,cijfer:u.cijfer,goed:u.goed,un:u.n,ind:/Cijferindicatie/.test(txt)&&txt.includes(u.cijfer),soort:document.querySelectorAll('.minirij').length,best:!!S.examtr.proef11,klokWeg:EX_KLOK===null} });
  ok(r.n===10&&r.nv>=45&&r.nv<=50&&!r.eerstFic&&/^2:\d\d:\d\d$/.test(r.klok)&&r.nav===10&&r.wissel,'proefexamen havo: 10 teksten, '+r.nv+' vragen, klok '+r.klok+', tekstnummers, Tekst/Vragen-knoppen');
  ok(!r.fbMeteen&&r.pauzeTxt&&r.stil&&r.loopt&&r.naar,'proefexamen: geen uitleg tijdens het maken, pauze zet klok stil en verbergt de tekst, springen naar een tekst');
  ok(r.scherm==='exUitslag'&&r.ind&&r.cijfer===(Math.round(10+90*r.goed/r.un)/10).toFixed(1).replace('.',',')&&r.soort>=4&&r.best&&r.klokWeg,'proefexamen: cijferindicatie '+r.cijfer+' ('+r.goed+'/'+r.un+'), uitslag per soort, bewaard, klok gestopt');
  r=await p.evaluate(()=>{ exStart(10,'proef'); const nv=EX.vragen.reduce((x,v)=>x+v.length,0), m=EX.minuten; EX.na=true; EX=null; return {nv,m} });
  ok(r.nv===40&&r.m===120,'proefexamen gt/mavo: 40 vragen in 120 minuten');
  await p.setViewportSize({width:390,height:800});
  r=await p.evaluate(()=>{ exStart(12,'proef'); const w=document.querySelector('.exwissel'), zicht=getComputedStyle(w).display!=='none'; window.scrollTo(0,0); exGa('v'); return {zicht} });
  await p.waitForTimeout(700);
  r.scroll=await p.evaluate(()=>{ const y=window.scrollY; EX.na=true; EX=null; return y });
  ok(r.zicht&&r.scroll>200,'telefoon: knoppen Tekst en Vragen zichtbaar, Vragen springt naar de vragen '+JSON.stringify(r));
  await p.setViewportSize({width:1100,height:1000});
  r=await p.evaluate(()=>{ S.niv=7; go('examen'); const t=document.querySelector('#app').textContent; S.niv=11; return /bovenbouw/.test(t) });
  ok(r,'onderbouw: uitleg in plaats van examentraining');
  r=await p.evaluate(()=>{ S.niv=9; go('examen'); const e=(document.querySelector('.ltkaart.eigen .eyebrow')||{}).textContent||'', n=document.querySelectorAll('button.verder[onclick^=exStart]').length; S.niv=11; return {e,n} });
  ok(/vmbo-basis/.test(r.e)&&r.n>=18,'vmbo basis en kader: eigen blok met korte examenteksten '+JSON.stringify(r));
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nExamentraining: alles goed'); process.exit(fouten?1:0);
})();
