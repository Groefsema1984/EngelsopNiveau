// Engels op Niveau © 2026 Op Niveau. Privacy bij spreken (22-12, thread 19): de herkende tekst gaat nooit mee als gegeven antwoord.
// Alleen het doel (bij goed) of 'bijna' / 'fout'. Gecontroleerd: nakijk(), de foutenbank (S.fb), de outbox en de opschoning van oude gegevens.
// Start eerst een webserver (python3 -m http.server 8765), draai dan: node tools/spreekprivacytest.js [poort]
const {chromium}=require('playwright');
const POORT=process.argv[2]||'8765';
const URL='http://127.0.0.1:'+POORT+'/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const VRIJ='my name is Anna Jansen';
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage();
  await p.route(/unsplash|script\.google|elevenlabs|supabase|google|op-niveau/,r=>r.abort());
  await p.goto(URL); await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>/Engels/i.test(document.title)),'de app van Engels draait op poort '+POORT);
  const r=await p.evaluate((VRIJ)=>{
    const id=Object.keys(LD).find(k=>LD[k].zeg&&LD[k].niv>=3);
    const uit=[]; if(typeof S==='undefined'||!S) S=nieuweStaat(); S.demo=false; demoModus=false;
    if(typeof SES==='undefined'||!SES) SES={soort:'oefen',start:Date.now()};
    for(const [tekst,seed] of [[VRIJ,3],['__DOEL__',4],['__BIJNA__',5]]){
      const it=maakItem(id,{seed,trede:3,vorm:'zeg'}); it.vorm='zeg'; it.trede=3; it.zeg=it.zeg||LD[id].zeg(it.v);
      const doel=it.zeg.doel, woorden=doel.split(' ');
      const t=tekst==='__DOEL__'?doel:tekst==='__BIJNA__'?woorden.map((w,i)=>i===0&&woorden.length>2?'xyz':w).join(' '):tekst;
      Q={it,keuze:null,klaar:false,start:Date.now(),t0:Date.now()-8000,zegTekst:t,zegAlts:[t]};
      const res=nakijk(); uit.push({t,doel,goed:res.goed,gegeven:res.gegeven});
      try{ verwerk(it,res) }catch(e){ try{ foutenbank(it,res) }catch(e2){} }
    }
    return {id,uit,fb:JSON.stringify(S.fb),ob:JSON.stringify(outbox())};
  },VRIJ);
  ok(!!r.id,'er is een spreekvraag ('+r.id+')');
  const [vrij,goed,bijna]=r.uit;
  ok(!/anna|jansen|name/i.test(String(vrij.gegeven)),'vrije spraak gaat niet mee als antwoord (gegeven: '+vrij.gegeven+')');
  ok(['bijna','fout'].includes(vrij.gegeven),'fout antwoord wordt "bijna" of "fout"');
  ok(goed.goed&&goed.gegeven===goed.doel,'goed antwoord bewaart alleen het doel');
  ok(bijna.goed||['bijna','fout'].includes(bijna.gegeven),'bijna-antwoord bewaart geen herkende tekst (gegeven: '+bijna.gegeven+')');
  ok(!/anna|jansen/i.test(r.fb),'de foutenbank bevat geen herkende tekst');
  ok(!/anna|jansen/i.test(r.ob),'de outbox (events naar de server) bevat geen herkende tekst');
  // opschoning: gegevens van vóór 22-12 met herkende tekst
  const s=await p.evaluate(({VRIJ,id})=>{
    const st=JSON.parse(localStorage.getItem(KEY)||'null')||nieuweStaat();
    st.fb=st.fb||{}; st.fb[id]={ld:id,niv:LD[id].niv,dom:LD[id].dom,vorm:'zeg',gegeven:VRIJ,juist:'x',opgelost:false,u:Date.now()};
    localStorage.setItem(KEY,JSON.stringify(st));
    localStorage.setItem(OUTBOX,JSON.stringify([{t:'fout',leerdoel:id,type:'Spiegelvraag',gegeven:VRIJ,juist:'x',eid:'oud1'}]));
    localStorage.removeItem('engniveau-spraakschoon-1');
    return true;
  },{VRIJ,id:r.id});
  await p.reload(); await p.waitForTimeout(1500);
  const na=await p.evaluate(()=>({st:localStorage.getItem(KEY)||'',ob:localStorage.getItem(OUTBOX)||'',s:JSON.stringify((typeof S!=='undefined'&&S&&S.fb)||{})}));
  ok(s&&!/anna|jansen/i.test(na.s),'opschoning: oude spraaktekst is weg uit de foutenbank in het geheugen');
  ok(!/anna|jansen/i.test(na.st),'opschoning: oude spraaktekst is weg uit de bewaarde staat');
  ok(!/anna|jansen/i.test(na.ob),'opschoning: oude spraaktekst is weg uit de outbox');
  // thuis standaard uit (besluit Sander 22-12): aan alleen als de ouder het aanzet (steun.spreken)
  const th=await p.evaluate(()=>{ const k=JSON.stringify(S); const o={};
    Object.assign(S,{id:'G1',gezin:true,demo:false,micUit:false,klasinst:undefined,toegang:{ok:true,tot:0},spreekOuder:undefined}); o.dev=DEV; o.uit=micToegestaan();
    steunVanServer({lezen:false,rekenen:false,spreken:true}); o.aan=micToegestaan();
    S.micUit=true; o.kindUit=micToegestaan(); S.micUit=false;
    steunVanServer({lezen:false,rekenen:false,spreken:false}); o.weer=micToegestaan();
    Object.assign(S,{gezin:false,toegang:null,id:''}); o.zonder=micToegestaan();
    S=Object.assign(nieuweStaat(),JSON.parse(k)); return o });
  ok(th.dev||(th.uit===false),'thuis met ouderaccount: spreken staat standaard uit');
  ok(th.aan===true,'de ouder zet spreken aan in het portaal: dan staat het aan');
  ok(th.kindUit===false,'het kind kan spreken zelf altijd uitzetten');
  ok(th.dev||(th.weer===false),'zet de ouder het weer uit, dan staat het uit');
  ok(th.dev||(th.zonder===false),'zonder ouderaccount en zonder school: uit');
  await b.close();
  if(fouten){ console.log('✗ spreekprivacytest: '+fouten+' fouten'); process.exit(1) }
  console.log('Spreken en privacy: alles goed');
})();
