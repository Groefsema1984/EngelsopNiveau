// Engels op Niveau © 2026 Op Niveau. Test van de samenvatting voor de gedeelde docentweergave (Rekenen: Signalen per vak):
// oefentijd telt alle apparaten op (S.tpa) en de signalen Vastgelopen, Herhalen te laat en Zeker én fout hebben vaste kolomnamen.
// Start eerst: python3 -m http.server 8765, dan: node tools/signaaltest.js
const {chromium}=require('playwright');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const POORT=process.env.POORT||'8765';
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:'+POORT+'/index.html'); await p.waitForTimeout(800);
  const r=await p.evaluate(()=>{
    S=devStaat(4); const d=vandaag(); const gisteren=(()=>{ const x=new Date(); x.setDate(x.getDate()-1); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0') })();
    S.tpa={a1:{[d]:1800},a2:{[d]:1200,[gisteren]:600}}; S.dag={[d]:1800}; S.tijd=1800; S.week={};
    const nu=Date.now(); S.vast={4:nu-3*864e5,3:nu-30*864e5};
    const [k1,k2]=Object.keys(LD); S.fb={[k1]:{ld:k1,zf:true,dueT:nu-9*864e5,keer:1},[k2]:{ld:k2,zf:false,dueT:nu-864e5,keer:1}};
    return {sam:samenvattingRij(),maandag:new Date().getDay()===1};
  });
  ok(r.sam['Oefentijd totaal (min)']===60,'totaal telt beide apparaten op: '+r.sam['Oefentijd totaal (min)']+' min (verwacht 60)');
  ok(r.sam['Oefentijd deze week (min)']===(r.maandag?50:60),'deze week: '+r.sam['Oefentijd deze week (min)']+' min');
  ok(r.sam['Oefentijd 4 weken (min)']===60,'4 weken: '+r.sam['Oefentijd 4 weken (min)']+' min');
  ok(r.sam['Vastgelopen']===1,'vastgelopen telt alleen de laatste 14 dagen');
  ok(r.sam['Herhalen te laat']===1,'herhalen te laat: alleen de fout van 9 dagen geleden ('+r.sam['Herhalen te laat']+')');
  ok(r.sam['Zeker én fout (open)']===1,'zeker-fout-kolom met vaste naam');
  ok(Object.keys(r.sam).length<=40,'samenvatting past binnen 40 velden (server)');
  ok(!errs.length,'geen fouten op de pagina '+errs.join(' | '));
  await b.close(); console.log(fouten?fouten+' fout(en)':'signaaltest: alles goed'); process.exit(fouten?1:0);
})();
