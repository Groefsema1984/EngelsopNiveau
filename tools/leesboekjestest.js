// Engels op Niveau © 2026 Op Niveau. Test de leesboekjes (src/inhoud/h5-leesboekjes.js en src/leesboekjes.js).
// Deel 1 controleert de inhoud (zonder browser), deel 2 leest in de browser een boekje.
// Start eerst een webserver in de map van de repo: python3 -m http.server 8765. Draai dan: node tools/leesboekjestest.js [poort]
const fs=require('fs'), path=require('path'), vm=require('vm');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const ctx={}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src','inhoud','h5-leesboekjes.js'),'utf8')+';this.L=LEESBOEKJES;',ctx);
const L=ctx.L, prob=[], ids=new Set();
// woorden per band: kort voor A1, langer voor B2 (richtlijn graded readers, ingekort tot één leesmoment)
const GRENS={A1:[80,200],A2:[150,300],B1:[200,400],B2:[250,500]};
L.forEach(b=>{
  if(ids.has(b.id)) prob.push(b.id+': dubbele id'); ids.add(b.id);
  ['titel','nl','beeld','erk'].forEach(k=>{ if(!b[k]) prob.push(b.id+': '+k+' ontbreekt') });
  const n=b.alineas.join(' ').split(/\s+/).filter(w=>/[A-Za-z]/.test(w)).length, g=GRENS[b.erk];
  if(!g) prob.push(b.id+': onbekende band '+b.erk); else if(n<g[0]||n>g[1]) prob.push(b.id+': '+n+' woorden, buiten '+g.join('-'));
  if(b.woordjes.length<4) prob.push(b.id+': minstens 4 moeilijke woorden');
  const tekst=b.alineas.join(' ').toLowerCase();
  b.woordjes.forEach(([w,nl])=>{ if(!nl) prob.push(b.id+': '+w+' zonder vertaling'); if(!tekst.includes(w.toLowerCase().split(' ')[0].slice(0,5))) prob.push(b.id+': '+w+' staat niet in de tekst') });
});
ok(!prob.length,`inhoud: ${L.length} leesboekjes, lengte past bij de band, moeilijke woorden staan in de tekst`+(prob.length?'\n   '+prob.join('\n   '):''));
ok(['A1','A2','B1','B2'].every(x=>L.filter(b=>b.erk===x).length>=2),'minstens 2 boekjes per band (A1, A2, B1, B2)');
const {chromium}=require('playwright');
const URL=`http://127.0.0.1:${process.argv[2]||8765}/index.html`;
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:1000}});
  await c.addInitScript(()=>{ window.EON_ENDPOINT=''; localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',niv:7,max:7,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{}})) });
  await c.route(/unsplash|supabase|script\.google/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  let r=await p.evaluate(()=>{ go('home'); const k=!!document.querySelector(`button.verder[onclick="go('leesboekjes')"]`); S.niv=3; go('home'); const jong=!!document.querySelector(`button.verder[onclick="go('leesboekjes')"]`); S.niv=7; return {k,jong} });
  ok(r.k&&!r.jong,'dashboard: knop Leesboekjes vanaf groep 7, niet daarvoor');
  r=await p.evaluate(()=>{ go('leesboekjes'); const open=[...document.querySelectorAll('details.lbband[open] summary')].map(x=>x.textContent); lbOpen('lb-a2-bus'); return {open,lang:document.querySelector('#lbTekst').getAttribute('lang'),knoppen:document.querySelectorAll('fieldset.schrcrit button').length} });
  ok(r.open.length===1&&/^A2/.test(r.open[0])&&r.lang==='en'&&r.knoppen===3,'groep 9 krijgt band A2 open, tekst met lang="en", drie knoppen na het lezen');
  r=await p.evaluate(()=>{ lbKlaar(2); lbOpen('lb-a2-bus'); lbKlaar(1); return {lb:S.lb['lb-a2-bus'],w:S.lbW,scherm,geenTekst:!JSON.stringify(S).includes('Hillside')} });
  ok(r.lb&&r.lb.join()==='2,1'&&r.w===434&&r.scherm==='leesboekjes'&&r.geenTekst,'woordenteller telt op, alleen getallen bewaard ('+r.w+' woorden)');
  r=await p.evaluate(()=>{ S.lb={}; S.lbBand=null; S.lbNiv=null; lbOpen('lb-a2-bus'); lbKlaar(2); const na2=S.lbBand; go('leesboekjes'); const open=document.querySelector('details.lbband[open] summary').textContent;
    lbOpen('lb-a1-hoed'); lbKlaar(2); const a1=S.lbBand; lbOpen('lb-a1-hoed'); lbKlaar(0); const een=S.lbBand; lbOpen('lb-a1-pip'); lbKlaar(0); return {na2,open,a1,een,alles:S.lbBand} });
  ok(r.na2==='A1'&&/^A1/.test(r.open)&&r.a1==='A1'&&r.een==='A1'&&r.alles==='A2','oordeel telt: te moeilijk = band lager (niet onder A1), makkelijk = band hoger pas als alle boekjes van de band gelezen zijn');
  r=await p.evaluate(()=>{ S.lb={}; S.lbBand='B1'; S.lbNiv=S.niv; lbOpen('lb-a1-hoed'); lbKlaar(0); lbOpen('lb-a1-pip'); lbKlaar(0); const b1=S.lbBand; S.lbBand='A1'; S.lbNiv=S.niv; lbOpen('lb-b2-signaal'); lbKlaar(2); return {b1,a1:S.lbBand} });
  ok(r.b1==='B1'&&r.a1==='A1','B1-leerling gaat na makkelijke A1-boekjes niet omlaag; A1-leerling gaat na een te moeilijk B2-boekje niet omhoog');
  r=await p.evaluate(()=>{ const uit={}; let t='';
    const _m=window.melding; window.melding=x=>{ t=x; try{ return _m&&_m(x) }catch(e){} };
    S.lb={}; S.niv=4; S.lbBand='A1'; S.lbNiv=S.niv; lbOpen('lb-b1-trein'); lbKlaar(0); uit.e=[S.lbBand,t];
    S.lb={}; S.niv=10; S.lbBand='B1'; S.lbNiv=S.niv; lbOpen('lb-a1-hoed'); lbKlaar(2); uit.c=lbBandNu();
    S.lb={}; S.niv=11; S.lbBand='A2'; S.lbNiv=9; uit.d=lbBandNu();
    S.lb={}; S.niv=5; S.lbBand=null; S.lbNiv=null; lbOpen('lb-b1-trein'); lbKlaar(0); S.niv=6; uit.f=lbBandNu();
    S.lb={'lb-b2-signaal':[1,0]}; S.niv=7; S.lbBand='A2'; S.lbNiv=7; t=''; lbOpen('lb-b2-vuurtoren'); lbKlaar(0); uit.g=t; window.melding=_m; return uit });
  ok(r.e[0]==='B1'&&!/alle boekjes/.test(r.e[1]),'één B1-boekje makkelijk: band B1, geen tip "alle boekjes gelezen"');
  ok(r.c==='A1','B1-leerling vindt een A1-boekje te moeilijk: band A1');
  ok(r.d==='B2','niveau 11 met oude band A2: band B2');
  ok(r.f==='B1','B1 makkelijk op niveau 5, dan niveau 6: band blijft B1');
  ok(/alle boekjes van B2 gelezen\. Lees ze nog eens/.test(r.g),'laatste B2-boekje makkelijk: tip noemt dat alles gelezen is');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nLeesboekjes: alles goed'); process.exit(fouten?1:0);
})();
