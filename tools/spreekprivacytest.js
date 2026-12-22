// Engels op Niveau © 2026 Op Niveau. Privacy bij spreken (22-12, thread 19): de herkende tekst gaat nooit mee als gegeven antwoord.
// Alleen het doel (bij goed) of 'bijna' / 'fout'. Start eerst een webserver (python3 -m http.server 8765), draai dan: node tools/spreekprivacytest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage();
  await p.route(/unsplash|script\.google|elevenlabs|supabase|google|op-niveau/,r=>r.abort());
  await p.goto(URL); await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{
    const id=Object.keys(LD).find(k=>LD[k].zeg&&LD[k].niv>=3);
    const uit=[]; if(typeof S==='undefined'||!S) S={ld:{}};
    for(const [tekst,alts] of [['my name is Anna Jansen',null],['__DOEL__',null],['__BIJNA__',null]]){
      const it=maakItem(id,{seed:3,trede:3,vorm:'zeg'}); it.vorm='zeg'; it.zeg=it.zeg||LD[id].zeg(it.v);
      const doel=it.zeg.doel, woorden=doel.split(' ');
      const t=tekst==='__DOEL__'?doel:tekst==='__BIJNA__'?woorden.map((w,i)=>i===0&&woorden.length>2?'xyz':w).join(' '):tekst;
      Q={it,keuze:null,klaar:false,start:Date.now(),zegTekst:t,zegAlts:[t]};
      const res=nakijk(); uit.push({t,doel,goed:res.goed,gegeven:res.gegeven});
    }
    return {id,uit};
  });
  ok(!!r.id,'er is een spreekvraag ('+r.id+')');
  const [vrij,goed,bijna]=r.uit;
  ok(!/anna|jansen|name/i.test(String(vrij.gegeven)),'vrije spraak gaat niet mee als antwoord (gegeven: '+vrij.gegeven+')');
  ok(['bijna','fout'].includes(vrij.gegeven),'fout antwoord wordt "bijna" of "fout"');
  ok(goed.goed&&goed.gegeven===goed.doel,'goed antwoord bewaart alleen het doel');
  ok(bijna.goed||['bijna','fout'].includes(bijna.gegeven),'bijna-antwoord bewaart geen herkende tekst (gegeven: '+bijna.gegeven+')');
  await b.close();
  if(fouten){ console.log('✗ spreekprivacytest: '+fouten+' fouten'); process.exit(1) }
  console.log('Spreken en privacy: alles goed');
})();
