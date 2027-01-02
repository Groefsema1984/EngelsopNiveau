// Engels op Niveau © 2026 Op Niveau. Test "Zeg het hardop" (grote ronde 22-12): microfoon uit -> na een spreekopdracht als meerkeuze
// een kaartje met voorbeeld en checklist. Niet in toetsen, niet als de microfoon aan staat, en het telt niet mee voor het niveau.
// Start eerst een webserver (python3 -m http.server 8765), draai dan: node tools/hardoptest.js [poort]
const {chromium}=require('playwright');
const URL='http://127.0.0.1:'+(process.argv[2]||'8765')+'/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/unsplash|script\.google|elevenlabs|supabase|google|op-niveau/,r=>r.abort());
  await p.goto(URL); await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{
    S=nieuweStaat(); Object.assign(S,{id:'T1',code:'X',klas:'groep 7',niv:5,max:5}); SES={soort:'oefen',res:[],items:[],i:0};
    const id=Object.keys(LD).find(k=>LD[k].zeg&&LD[k].dom==='M'&&LD[k].opties&&LD[k].niv>=3);
    const maak=(bron,seed=3)=>{ const it=maakItem(id,{seed,trede:3,vorm:'mc',bron}); it.seed=seed; return it };
    const proef=(it,mic)=>{ document.querySelectorAll('#qfb,#qknoppen').forEach(x=>x.remove());
      document.body.insertAdjacentHTML('beforeend','<div id="qfb"></div><div id="qknoppen"></div>');
      S.micUit=!mic; S.gezin=mic; S.klasinst=mic?{microfoon:true}:{microfoon:false}; Q={it,keuze:null,klaar:true};
      const ldVoor=JSON.stringify(S.ld[it.ld]||null);
      toonFeedback(it,{goed:true}); const k=document.querySelector('#qfb .hardop');
      return {kaart:!!k,tekst:k?k.textContent:'',vinkjes:k?k.querySelectorAll('input[type=checkbox]').length:0,legend:!!(k&&k.querySelector('fieldset legend')),status:!!(k&&k.querySelector('[role=status]')),ldGelijk:JSON.stringify(S.ld[it.ld]||null)===ldVoor} };
    const a=proef(maak('oefen'),false), c=proef(maak('toets'),false), d=proef(maak('oefen'),true);
    const e=proef(maak('instap'),false), f=proef(maak('spiegel'),false), g=proef(maak('oefen',4),false), h=proef(maak('oefen',5),false);
    let vaak=0; for(let sd=1;sd<=30;sd++) if(proef(maak('oefen',sd),false).kaart) vaak++;
    const n0=S.hardop||0;
    proef(maak('oefen'),false); const klaar=()=>[...document.querySelectorAll('#qfb .hardop button')].find(x=>/Klaar/.test(x.textContent));
    klaar().click(); const leeg=(S.hardop||0)-n0; const mLeeg=document.querySelector('#qfb .hardopmelding').textContent;
    document.querySelector('#qfb .hardopvink input').click(); klaar().click();
    const act=document.activeElement;
    // de knop "Luister naar het voorbeeld" leest de zin die het kind moet zeggen, niet de vraag van de ander (tweede controle 2-1-2027)
    const gezegd=[]; const sp0=window.spreek; window.spreek=t=>gezegd.push(t); const hv=[]; 
    for(const lid of Object.keys(LD).filter(k=>LD[k].zeg&&LD[k].opties)){ const it=maakItem(lid,{seed:3,trede:3,vorm:'mc',bron:'oefen'}); let z; try{ z=LD[lid].zeg(it.v) }catch(e){ continue }
      if(!z||!z.doel) continue; Q={it,hardop:z}; gezegd.length=0; hardopVoorbeeld(); if(gezegd[0]!==z.doel) hv.push(lid+': '+gezegd[0]+' / '+z.doel) }
    window.spreek=sp0;
    return {id,a,c,d,e,f,g,h,vaak,leeg,mLeeg,teller:(S.hardop||0)-n0,focusStatus:!!(act&&act.getAttribute('role')==='status'&&/Goed bezig/.test(act.textContent)),doel:LD[id].zeg(maak('oefen').v).doel,hv};
  });
  ok(!!r.id,'spreekleerdoel gevonden ('+r.id+')');
  ok(r.a.kaart&&r.a.vinkjes===3,'microfoon uit: kaartje "Zeg het hardop" met 3 vinkjes');
  ok(r.a.tekst.includes(r.doel),'het kaartje toont wat je moet zeggen');
  ok(r.a.ldGelijk,'het kaartje verandert de voortgang van het leerdoel niet');
  ok(!r.c.kaart,'niet in een toets');
  ok(!r.d.kaart,'niet als de microfoon aan staat');
  ok(!r.e.kaart&&!r.f.kaart,'niet in de instaptoets en niet bij een spiegelvraag');
  ok(!r.g.kaart&&!r.h.kaart&&r.vaak>=8&&r.vaak<=12,'ongeveer 1 op de 3 opgaven krijgt het kaartje ('+r.vaak+' van 30)');
  ok(r.a.legend&&r.a.status,'vinkjes in een fieldset met legend, melding met role=status');
  ok(r.leeg===0&&/vink/.test(r.mLeeg),'Klaar zonder vinkje telt niet en zegt wat je moet doen');
  ok(r.teller===1,'Klaar met een vinkje telt alleen een getal');
  ok(r.focusStatus,'na Klaar staat de focus op de bevestiging (schermlezer hoort hem)');
  ok(!r.hv.length,'Luister naar het voorbeeld leest de zin die je moet zeggen '+r.hv.slice(0,3).join(' | '));
  ok(!errs.length,'geen fouten in de pagina '+errs.join(' | '));
  await b.close();
  if(fouten){ console.log('✗ hardoptest: '+fouten+' fouten'); process.exit(1) }
  console.log('Hardop spreken: alles goed');
})();
