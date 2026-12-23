// Engels op Niveau © 2026 Op Niveau. Test woordfamilies, woordenschatmeter en de teller "Jouw woordenschat" (src/woordfamilies.js,
// src/inhoud/h4-woordfamilies.js). Start eerst een webserver (python3 -m http.server 8765), draai dan: node tools/woordenschattest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:1000}});
  await c.addInitScript(()=>{ window.EON_ENDPOINT=''; if(!localStorage.getItem('engniveau-v1')) localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'havo 5',niv:11,max:11,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:[],tijd:0,upd:Date.now(),aantal:0,goed:0,plaatsing:{niv:11}})) });
  await c.route(/unsplash|script\.google|elevenlabs|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  // ---- inhoud woordfamilies ----
  let r=await p.evaluate(()=>{
    const prob=[], kern=new Set(), per={};
    WT_FAMILIES.forEach(f=>{ const vs=f.vormen.map(v=>v.w.toLowerCase()), k=vs[0]; per[f.niv]=(per[f.niv]||0)+1;
      if(kern.has(k)) prob.push('kernwoord dubbel: '+k); kern.add(k);
      if(vs.length<2) prob.push(k+': minder dan 2 vormen');
      if(new Set(vs).size!==vs.length) prob.push(k+': dezelfde vorm twee keer');
      f.vormen.forEach(v=>{ if(!v.w||!v.s||!v.b||/\s/.test(v.w)) prob.push(k+': vorm onvolledig of met spatie ('+v.w+')');
        if(!String(v.s).split(/\s*,\s*/).every(x=>['ww','zn','bn','bw'].includes(x))) prob.push(k+': onbekende woordsoort '+v.s);
        if(/\bhang(en|t)?\b|\bhing\b|afhang|samenhang/i.test(v.b)) prob.push(k+': hangen in de betekenis') });
      if(f.zinnen.length<2) prob.push(k+': minder dan 2 zinnen');
      const ant=[];
      f.zinnen.forEach(z=>{ const m=z.match(/\{[^}]*\}/g); if(!m||m.length!==1){ prob.push(k+': zin zonder of met meer dan één gat'); return }
        const a=m[0].slice(1,-1).toLowerCase(); ant.push(a); if(!vs.includes(a)) prob.push(k+': antwoord '+a+' is geen vorm uit de familie');
        if(/\}[a-z]/i.test(z)) prob.push(k+': letters direct na het gat ('+z.slice(0,40)+')');
        if(/\b(hang|hangs|hanging|hung)\b/i.test(z)) prob.push(k+': hang in de zin') });
      if(ant.length===2&&ant[0]===ant[1]) prob.push(k+': beide zinnen vragen dezelfde vorm') });
    return {prob,n:WT_FAMILIES.length,per};
  });
  ok(!r.prob.length,'woordfamilies: elke familie compleet, één gat per zin, antwoord uit de familie'+(r.prob.length?'\n   '+r.prob.slice(0,20).join('\n   '):''));
  ok(r.n>=280,`ongeveer 300 woordfamilies (${r.n}: ${JSON.stringify(r.per)})`);
  // ---- woordtrainer: genoeg woorden per band ----
  r=await p.evaluate(()=>{ const t=wtTelling(); return {t,n:wtAlle().length} });
  ok(r.n>=3500,`woordtrainer: ± 3.500 woorden (${r.n})`);
  ok(r.t.B1.n>=750&&r.t.B2.n>=700&&r.t.C1.n>=600,`B1 ${r.t.B1.n}, B2 ${r.t.B2.n}, C1 ${r.t.C1.n}`);
  // ---- scherm Woorden leren: teller, meter, families ----
  r=await p.evaluate(()=>{ go('woorden'); const t=document.querySelector('#app').textContent; return {teller:/Jouw woordenschat/.test(t),doel:/Doel examen havo: 3\.000/.test(t),meter:!!document.querySelector('button[onclick="wmStart()"]'),fam:!!document.querySelector('button[onclick="wfStart()"]'),doelband:/B2 · jouw doel/.test(t)} });
  ok(r.teller&&r.doel,'teller "Jouw woordenschat" met examendoel havo 3.000');
  ok(r.meter&&r.fam,'knoppen woordenschatmeter en woordfamilies');
  ok(r.doelband,'havo 5: doel bij "Hoeveel woorden ken je?" is B2');
  // ---- woordfamilies: een ronde ----
  r=await p.evaluate(()=>{
    wfStart(); const n=WFR.rij.length, soorten=[]; let goedFb=0, uitleg=0, foutGedaan=false;
    for(let s=0;s<30&&WFR;s++){ const k=WFR.rij[WFR.i]; soorten.push(k.soort); go('wfKaart');
      if(k.soort==='typ'){ document.getElementById('wfIn').value=' '+k.a.toUpperCase()+' '; wfTyp() }
      else { let pos=k.volg.findIndex(w=>w.toLowerCase()===k.a.toLowerCase()); if(!foutGedaan){ pos=k.volg.findIndex(w=>w.toLowerCase()!==k.a.toLowerCase()); foutGedaan=true }
        document.querySelectorAll('#wfScherm .optie')[pos].click(); }
      const fb=document.getElementById('wfFb').textContent; if(/Goed/.test(fb)) goedFb++; if(/dat past hier niet/.test(fb)) uitleg++;
      if(!/De familie:/.test(fb)) return {fout:'geen familie in feedback'}
      wfVolgende() }
    let drie=false; for(let i=2;i<soorten.length;i++) if(soorten[i]==='kies'&&soorten[i-1]==='kies'&&soorten[i-2]==='kies') drie=true;
    return {n,goedFb,uitleg,drie,scherm,st:Object.keys(S.wf).length,typ:soorten.filter(x=>x==='typ').length};
  });
  ok(r.n===10&&r.scherm==='uitslag'&&r.goedFb===9&&r.st===10,'woordfamilies: ronde van 10 zinnen, goed/fout klopt, alleen getallen per kernwoord bewaard '+JSON.stringify(r));
  ok(r.uitleg===1,'woordfamilies: foute keuze krijgt eigen uitleg (woordsoort en betekenis)');
  ok(!r.drie&&r.typ>=3,'woordfamilies: elke derde zin zelf typen, nooit drie keer achter elkaar kiezen');
  // elke familie: de opties bevatten precies één goed antwoord
  r=await p.evaluate(()=>{ const slecht=[]; WT_FAMILIES.forEach(f=>f.zinnen.forEach(z=>{ const a=z.match(/\{([^}]*)\}/)[1].toLowerCase(); if(f.vormen.filter(v=>v.w.toLowerCase()===a).length!==1) slecht.push(z) })); return slecht });
  ok(!r.length,'woordfamilies: precies één goede vorm per zin');
  // ---- woordenschatmeter ----
  r=await p.evaluate(()=>{
    S.wt={}; wmStart(); const n=WM.rij.length, banden={}; WM.rij.forEach(k=>banden[k.band]=(banden[k.band]||0)+1);
    const soorten=WM.rij.map(k=>k.soort); let drie=false; for(let i=2;i<soorten.length;i++) if(soorten.slice(i-2,i+1).every(x=>x==='kies')) drie=true;
    // A1, A2 en B1 alles goed, B2 half, C1 niets (weet ik niet)
    for(let s=0;s<60&&WM;s++){ const k=WM.rij[WM.i]; go('wmKaart'); const goed=k.band==='A1'||k.band==='A2'||k.band==='B1'||(k.band==='B2'&&WM.rij.slice(0,WM.i).filter(x=>x.band==='B2').length%2===0);
      if(k.soort==='typ'){ document.getElementById('wmIn').value=goed?k.e.w:'qqqq'; wmTyp(!goed&&k.band==='C1') }
      else wmAntwoord(goed?0:(k.band==='C1'?-1:1)) }
    return {n,banden,drie,m:S.wtMeter,scherm,teller:wtWoordenschat(),txt:document.querySelector('#app').textContent};
  });
  ok(r.n===40&&Object.values(r.banden).every(x=>x===8),'meter: 40 woorden, 8 per band');
  ok(!r.drie,'meter: nooit drie keer achter elkaar kiezen');
  ok(r.m&&r.m.band==='B2'&&r.m.n>1500&&r.m.n<3000,'meter: schatting en startband B2 '+JSON.stringify(r.m));
  ok(r.m&&Object.keys(r.m).sort().join()==='b,band,d,n'&&Object.values(r.m.b).every(x=>typeof x==='number'),'meter: alleen getallen bewaard');
  ok(r.scherm==='uitslag'&&/Je kent ± /.test(r.txt)&&r.teller===r.m.n,'meter: uitslag "Je kent ± N woorden", teller gelijk');
  // trainer begint bij B2 en slaat A1 t/m B1 over
  r=await p.evaluate(()=>{ const nw=wtNieuweWoorden(); return {eerste:nw.slice(0,30).map(e=>e.band),n:nw.length} });
  ok(r.eerste.every(b=>b==='B2'),'na de meter: nieuwe woorden beginnen bij B2 '+r.eerste.slice(0,5).join(','));
  // zwakke leerling: stopt vroeg
  r=await p.evaluate(()=>{ wmStart(); let vragen=0; for(let s=0;s<60&&WM;s++){ vragen++; const k=WM.rij[WM.i]; go('wmKaart'); if(k.soort==='typ') wmTyp(true); else wmAntwoord(-1) } return {vragen,m:S.wtMeter} });
  ok(r.vragen===8&&r.m.band==='A1'&&r.m.n===0,'meter: kent iemand bijna niets, dan stopt hij na de eerste band');
  // teller groeit met geleerde woorden
  r=await p.evaluate(()=>{ const voor=wtWoordenschat(); wtAlle().filter(e=>e.band==='C1').slice(0,50).forEach(e=>S.wt[e.w.toLowerCase()]=[3,wtDag()+7]); return {voor,na:wtWoordenschat()} });
  ok(r.na===r.voor+50,`teller groeit met gekende woorden (${r.voor} → ${r.na})`);
  // niveau 7: geen families
  r=await p.evaluate(()=>{ const o=S.niv; S.niv=7; go('woorden'); const f=!!document.querySelector('button[onclick="wfStart()"]'); S.niv=o; return f });
  ok(!r,'woordfamilies pas vanaf niveau 9');
  r=await p.evaluate(()=>{ S.niv=9; S.wt={}; S.wtMeter=null; const leeg=wtFreqTelling(); wtAlle().filter(e=>wtFreqBand(e.w)===1).slice(0,100).forEach(e=>S.wt[e.w.toLowerCase()]=[3,9e9]); const na=wtFreqTelling(); go('woorden'); return {n:leeg.map(x=>x.n),leeg:leeg.map(x=>x.schat),na:na[0].schat,rij:document.querySelectorAll('.wtfreq .minirij').length} });
  ok(r.n.every(n=>n>=400)&&r.leeg.every(x=>x===0)&&r.na>0&&r.rij===3,`frequentiebanden 1000/2000/3000: ${r.n.join('/')} trainerwoorden, schatting groeit (0 → ${r.na}), drie rijen op het scherm`);
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nWoordenschat: alles goed'); process.exit(fouten?1:0);
})();
