// Engels op Niveau © 2026 Op Niveau. Test woordtrainer (src/woordtrainer.js, src/inhoud/f2-f4) en de valkuilen voor Nederlanders.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/woordtrainertest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:1000}});
  await c.addInitScript(()=>{ window.EON_ENDPOINT=''; if(!localStorage.getItem('engniveau-v1')) localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test Leerling',klas:'klas 1 havo',niv:7,max:7,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await c.route(/unsplash|script\.google|elevenlabs|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  // inhoud
  let r=await p.evaluate(()=>{
    const prob=[], ids=new Set();
    WT_THEMAS.forEach(t=>{ if(ids.has(t.id)) prob.push('dubbele id '+t.id); ids.add(t.id);
      if(!['A1','A2','B1','B2','C1'].includes(t.band)) prob.push(t.id+': onbekende band');
      t.w.forEach(x=>{ const d=x.split('|'); if(d.length!==3) prob.push(t.id+': '+x.slice(0,40)+' heeft geen 3 velden'); else { if(!d[2].includes('~')) prob.push(t.id+': zin zonder ~ bij '+d[0]); if(d[1]!==d[1].trim()||!d[1]) prob.push(t.id+': betekenis leeg bij '+d[0]) }
        if(/\bhang(en|t)?\b|blijven hangen/i.test(d[1]||'')) prob.push(t.id+': het woord hangen (afspraak: onthouden) bij '+d[0])
        { const m=(d[2]||'').match(/~(ing|ed|ies|es)\b/); if(m&&(/e$/.test(d[0])&&/^(ing|ed)$/.test(m[1])||/y$/.test(d[0])&&m[1]==='ies')) prob.push(t.id+': '+d[0]+' + '+m[1]+' geeft een verkeerde vorm in de zin') }
        if(/^to /.test(d[0])&&!/^~/.test(d[2]||'')) prob.push(t.id+': '+d[0]+' begint met to (dan klopt de zin niet)') }) });
    const alle=wtAlle(), band=b=>alle.filter(e=>e.band===b).length;
    return {prob,n:alle.length,tA2:band('A1')+band('A2'),b1:band('B1'),b2:band('B2')+band('C1')};
  });
  ok(!r.prob.length,'woordlijsten: alle regels compleet'+(r.prob.length?'\n   '+r.prob.slice(0,20).join('\n   '):''));
  ok(r.b1>=150&&r.b2>=150,`woorden voor havo/vwo: B1 ${r.b1}, B2 en C1 ${r.b2}`);
  ok(r.tA2>=1300,`ruim 1.300 woorden tot en met A2 (${r.tA2}; totaal ${r.n})`);
  // afleiders: nooit een woord met dezelfde betekenis als foute keuze
  r=await p.evaluate(()=>{ const slecht=[]; const deel=x=>x.bet.toLowerCase().split(/,\s*|\s*\/\s*|\s*;\s*/).map(y=>y.replace(/\(.*?\)/g,'').trim());
    wtAlle().filter(e=>e.band==='A2').slice(0,400).forEach(e=>{ const f=wtAfleiders(e,'bet'); if(f.length<3) slecht.push(e.w+': te weinig afleiders'); if(f.includes(e.bet)) slecht.push(e.w+': goede betekenis als afleider'); if(new Set(f).size!==f.length) slecht.push(e.w+': dubbele afleider') });
    return slecht });
  ok(!r.length,'afleiders: drie verschillende foute keuzes, nooit de goede betekenis'+(r.length?': '+r.slice(0,8).join('; '):''));
  // scherm en een ronde
  r=await p.evaluate(()=>{ go('woorden'); return {menu:(document.querySelector('#menu button.aan')||{}).textContent,start:!!document.querySelector('button[onclick="wtStart()"]'),tekst:document.querySelector('#app').textContent} });
  ok(r.menu==='Woorden'&&r.start&&/jouw doel/.test(r.tekst),'overzicht: menuknop, startknop, doel A2 bij klas 1');
  r=await p.evaluate(()=>{
    wtStart(); const n=WT.rij.length; let intro=0, vragen=0, soorten=new Set();
    for(let stap=0;stap<200&&WT;stap++){
      const k=WT.rij[WT.i];
      if(k.intro){ intro++; wtIntroKlaar(); continue }
      vragen++; soorten.add(k.soort);
      if(k.soort==='typ'){ document.getElementById('wtIn').value=k.e.w; wtTyp() } else { const pos=k.volg.indexOf(0); document.querySelectorAll('#wtScherm .optie')[pos].click() }
      wtVolgende();
    }
    return {n,intro,vragen,soorten:[...soorten],scherm,wt:Object.keys(S.wt).length,vakjes:Object.values(S.wt).map(x=>x[0])};
  });
  ok(r.n===8&&r.intro===8&&r.vragen===8&&r.scherm==='uitslag','eerste ronde: 8 nieuwe woorden, eerst bekijken, dan een vraag');
  ok(r.wt===8&&r.vakjes.every(v=>v===1),'na één keer goed: elk woord in vakje 1 (morgen terug)');
  // morgen: herhalen, vakje 2 = Engels woord kiezen; fout = vandaag nog een keer
  r=await p.evaluate(()=>{
    Object.values(S.wt).forEach(x=>{ x[1]=wtDag() }); Object.values(S.wt).forEach(x=>{ x[0]=2 });
    wtStart(); const eerst=WT.rij[0]; const soort=(WT.rij[0].intro?null:SCHERMEN.wtKaart()&&WT.rij[0].soort);
    // eerste kaart fout
    const k=WT.rij[WT.i]; if(k.intro) wtIntroKlaar(); go('wtKaart'); const kk=WT.rij[WT.i];
    let fout; if(kk.soort==='typ'){ document.getElementById('wtIn').value='xyz'; wtTyp() } else { const pos=kk.volg.indexOf(1); document.querySelectorAll('#wtScherm .optie')[pos].click() }
    const st=S.wt[kk.e.w.toLowerCase()];
    return {soort:kk.soort,vakje:st[0],dag:st[1]===wtDag(),terug:WT.rij.slice(1).some(x=>x.e===kk.e)};
  });
  ok(r.soort==='kies'&&r.vakje===1&&r.dag&&r.terug,'herhalen: vakje 2 = Engels woord kiezen; fout = terug naar vakje 1 en vandaag nog een keer');
  r=await p.evaluate(()=>{ wtStoppen(); Object.values(S.wt).forEach(x=>{ x[0]=3; x[1]=wtDag() }); wtStart(); let k=WT.rij[WT.i]; if(k.intro){ wtIntroKlaar(); k=WT.rij[WT.i] } go('wtKaart'); k=WT.rij[WT.i]; return {soort:k.soort,woord:k.e.w} });
  ok(r.soort==='typ','vakje 3: zelf het Engelse woord typen');
  r=await p.evaluate(w=>{ document.getElementById('wtIn').value='  '+w.toUpperCase()+' '; wtTyp(); return document.getElementById('wtFb').textContent },r.woord);
  ok(/Goed/.test(r),'typen: hoofdletters en spaties maken niet uit');
  // valkuilen voor Nederlanders
  r=await p.evaluate(()=>{ const ids=['G6.nl-vragen','G7.nl-woordvolgorde','G7.nl-voorzetsels','W8.nl-verwarwoorden','G8.nl-perfect','G9.nl-ing']; const out={}; ids.forEach(id=>{ try{ const it=maakItem(id,{trede:3,vorm:'mc',bron:'oefen'}); out[id]=(it.opties||[]).filter(o=>!o.goed).every(o=>o.fb&&o.fb.length>10) }catch(e){ out[id]='fout: '+e.message } }); return out });
  ok(Object.values(r).every(x=>x===true),'valkuilen voor Nederlanders: 6 leerdoelen, elke foute keuze met eigen uitleg '+JSON.stringify(r));
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nWoordtrainer: alles goed'); process.exit(fouten?1:0);
})();
