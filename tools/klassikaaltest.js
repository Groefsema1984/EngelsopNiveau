// Engels op Niveau © 2026 Op Niveau. Test klassikaal oefenen op het digibord (src/klassikaal.js).
// Start eerst een webserver in de map van de repo: python3 -m http.server 8765. Draai dan: node tools/klassikaaltest.js [poort]
const {chromium}=require('playwright');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const URL=`http://127.0.0.1:${process.argv[2]||8765}/index.html`;
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1280,height:900}});
  await c.route(/unsplash|supabase|script\.google/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'#klassikaal'); await p.waitForTimeout(800);
  let r=await p.evaluate(()=>({scherm,n:document.querySelectorAll('.klthema').length,niv:klThemas().every(t=>t.niv<=4),pics:klThemas().every(t=>t.lijst.every(e=>e.pic)),geenS:!S||!S.naam}));
  ok(r.scherm==='klassikaal'&&r.n>=12&&r.niv&&r.pics&&r.geenS,`#klassikaal opent zonder inlog: ${r.n} thema's, alleen niveau 1-4 en alleen woorden met plaatje`);
  r=await p.evaluate(()=>{ const fout=[]; klThemas().forEach((t,i)=>{ if(klRaadPool(t).length<6) return; for(let k=0;k<3;k++){ klStart(i,'raad'); for(let n=0;n<KL.rij.length;n++){ const e=KL.rij[KL.pos], o=KL.opties, pics=new Set(o.map(x=>x.pic));
      if(o.length!==4||o.filter(x=>x.w===e.w).length!==1||pics.size!==4||KL_GEEN_PLAATJE.includes(e.w)) fout.push(t.naam+': '+e.w); KL.pos++; if(KL.pos<KL.rij.length) klZet() } } }); return fout });
  ok(!r.length,'Wat hoor je?: altijd 4 plaatjes, precies één goed, geen twee dezelfde plaatjes'+(r.length?': '+r.slice(0,5).join(' | '):''));
  r=await p.evaluate(()=>{ const fout=new Set(); klThemas().forEach((t,i)=>{ if(klRaadPool(t).length<6) return; for(let k=0;k<200;k++){ klStart(i,'raad'); for(let n=0;n<KL.rij.length;n++){ const o=KL.opties; if(o.length!==4) fout.add(t.naam+': maar '+o.length+' plaatjes');
      for(let x=0;x<o.length;x++) for(let y=x+1;y<o.length;y++) if(klSamen(o[x].w,o[y].w)) fout.add(t.naam+': '+o[x].w+'/'+o[y].w); KL.pos++; if(KL.pos<KL.rij.length) klZet() } } }); return [...fout] });
  ok(!r.length,'Wat hoor je?: 200 rondes per thema, op elke positie nooit twee plaatjes die op elkaar lijken (KL_SAMEN)'+(r.length?': '+r.slice(0,6).join(' | '):''));
  r=await p.evaluate(()=>{ const i=klThemas().findIndex(t=>t.lijst.some(e=>e.w==='twelve')); klStart(i,'leer'); while(KL.rij[KL.pos].w!=='twelve') KL.pos++; go('klassikaalBord'); return !document.querySelector('.klplaatje') });
  ok(r,'Woorden leren: twelve zonder plaatje (🥚 laat het woord niet zien)');
  r=await p.evaluate(()=>{ klStart(0,'raad'); const goedJ=KL.opties.findIndex(o=>o.w===KL.rij[0].w); klKies((goedJ+1)%4); const fout=document.querySelectorAll('.klop.fout').length, goed=document.querySelectorAll('.klop.goed').length; klKies(goedJ); return {fout,goed,teller:KL.goed} });
  ok(r.fout===1&&r.goed===1&&r.teller===0,'na een tik: fout plaatje rood, goed plaatje groen, tweede tik telt niet');
  r=await p.evaluate(()=>{ klStart(1,'leer'); const w=document.querySelector('.klgroot').getAttribute('lang'); for(let i=0;i<40&&!KL.klaar;i++) klVolgende(); return {w,klaar:KL.klaar,tekst:/Klaar/.test(document.querySelector('#app').textContent)} });
  ok(r.w==='en'&&r.klaar&&r.tekst,'Woorden leren: woord met lang="en", na het laatste woord een eindscherm');
  r=await p.evaluate(()=>{ KL=null; go('docentLogin'); return !!document.querySelector(`button[onclick="go('klassikaal')"]`) });
  ok(r,'docentscherm: knop naar klassikaal oefenen');
  r=await p.evaluate(()=>{ const v=localStorage.getItem('engniveau-v1'); return !v||!/klassikaal|KL/.test(v) });
  ok(r,'er wordt niets bewaard');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nKlassikaal: alles goed'); process.exit(fouten?1:0);
})();
