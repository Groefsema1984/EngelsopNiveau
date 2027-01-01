// Kwaliteitsronde 28-12 Engels (scan, speelronde en panel van Onderwijskwaliteit): dictee met hoofdletter vooraan,
// Amerikaanse spelling bij luisteren, groep 3-4 zonder drie keer dezelfde zin, hele goede zin telt goed, Andere uitleg
// is niet de regel, geen @ in keuzes, synoniemen en lidwoorden bij woordenschat. Draai na het bouwen: node tools/ronde28test.js
const fs=require('fs'),vm=require('vm'),pad=require('path').join(__dirname,'..');
const html=fs.readFileSync(pad+'/index.html','utf8'); const app=html.match(/app\.[0-9a-f]+\.js/)[0];
const leeg={classList:{add(){},remove(){},contains(){return false}},style:{},setAttribute(){},appendChild(){}};
const ctx={console,Math,Date,JSON,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},navigator:{},location:{search:'',hash:'',href:''},history:{replaceState(){}},
  btoa,atob,localStorage:(()=>{const m={};return {getItem(k){return k in m?m[k]:null},setItem(k,v){m[k]=String(v)},removeItem(k){delete m[k]}}})(),matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{addEventListener(){},querySelector(){return null},querySelectorAll(){return []},getElementById(){return null},
    createElement(){return leeg},body:leeg,documentElement:leeg,visibilityState:'visible'}};
ctx.globalThis=ctx; vm.createContext(ctx);
try{ vm.runInContext(fs.readFileSync(pad+'/'+app,'utf8'),ctx) }catch(e){}
const r=vm.runInContext(`(function(){
  const fout=[]; const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/\[\[|\]\]/g,'').replace(/\s+/g,' ').trim();
  const nk=(ld,it,x)=>[it.antw].concat(ld.alt?ld.alt(it.v)||[]:[]).some(g=>tekstGelijk(x,g,ld));
  // 1. dictee: hoofdletter vooraan goed, Wednesday blijft streng, Amerikaanse spelling goed
  const sp=LD['G5.lastig']; let zagListen=false;
  for(let s=1;s<200;s++){ const it=maakItem('G5.lastig',{seed:s,trede:3,vorm:'open'}); if(!it||!it.v) continue; const w=it.v.w;
    if(!/[A-Z]/.test(w)&&!nk(sp,it,w.charAt(0).toUpperCase()+w.slice(1))) fout.push('G5.lastig: '+w+' met hoofdletter telt fout');
    if(w==='listen') zagListen=true; if(w==='favourite'&&!nk(sp,it,'favorite')) fout.push('G5.lastig: favorite telt fout') }
  const sp4=LD['G4.getallen']; if(sp4) for(let s=1;s<200;s++){ const it=maakItem('G4.getallen',{seed:s,trede:3,vorm:'open'}); if(it&&it.v&&it.v.w==='Wednesday'&&nk(sp4,it,'wednesday')){ fout.push('wednesday zonder hoofdletter telt goed'); break } }
  // 2. Amerikaanse spelling bij luisteren
  for(const id of ['K8.informatie','K10.informatie']){ const ld=LD[id]; if(!ld) continue;
    for(let s=1;s<200;s++){ let it; try{ it=maakItem(id,{seed:s,trede:3,vorm:'open'}) }catch(e){ continue } if(!it||it.vorm!=='open') continue; const a=String(it.antw);
      const am=amENVarianten(a); if(am.length&&!nk(ld,it,am[0])) fout.push(id+': '+am[0]+' telt fout') } }
  // 3. groep 3-4: na een fout niet drie keer dezelfde zin
  for(const ld of LDS.filter(l=>l.niv<=2&&typeof l.opties==='function')) for(let s=1;s<15;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'mc'}) }catch(e){ continue } if(!it||!it.opties) continue;
    const g=it.opties.find(o=>o.goed); const j=kaal(g&&g.t).replace(/[.!?]+$/,'').toLowerCase(); if(!j) continue; const gu=ld.goedUitleg?kaal(ld.goedUitleg(it.v)).toLowerCase():'';
    it.opties.filter(o=>!o.goed).forEach(o=>{ if(kaal(o.fb).toLowerCase().includes(j)&&gu.includes(j)) fout.push(ld.id+': goede antwoord drie keer na een fout') }) }
  // 4. hele goede zin telt goed
  { const ld=LD['G7.vraagwoorden']; for(let s=1;s<60;s++){ const it=maakItem('G7.vraagwoorden',{seed:s,trede:3,vorm:'open'}); if(!it||it.vorm!=='open') continue; const z=ZIN_MET_GAT(it.vraag); if(!z) continue;
      const vol=z.replace('___',it.antw); if(!nk(ld,it,vol)) fout.push('G7.vraagwoorden: hele zin "'+vol+'" telt fout'); if(nk(ld,it,z.replace('___','Zzz'))) fout.push('verkeerde hele zin telt goed'); break } }
  // 5. Andere uitleg is niet de regel boven de vraag
  let zelfde=0, n=0; for(const ld of LDS){ let it; try{ it=maakItem(ld.id,{seed:7,trede:3}) }catch(e){ continue } if(!it||!ld.anders) continue; n++;
    const a=ld.anders(it.v); const t=a==null?'':typeof a==='string'?a:a.tekst; if(kaal(t)===kaal(ld.uitleg)) zelfde++ }
  if(zelfde>n*0.1) fout.push('Andere uitleg gelijk aan de regel bij '+zelfde+' van '+n+' leerdoelen');
  // 6. geen @ voor een keuze, W4.talen niet twee keer dezelfde vraag
  for(const id of ['L10.verbanden','L11.kritisch','L12.verbanden','L12.kritisch']) for(let s=1;s<40;s++){ let it; try{ it=maakItem(id,{seed:s,trede:3,vorm:'mc'}) }catch(e){ continue } if(it&&(it.opties||[]).some(o=>/^@/.test(kaal(o.t)))){ fout.push(id+': @ in een keuze'); break } }
  { const it=maakItem('W4.talen',{seed:3,trede:3,vorm:'mc'}); if((kaal(it.vraag).match(/Welk woord is Engels\\?/g)||[]).length>1) fout.push('W4.talen: vraag twee keer') }
  // 7. woordenschat: arm, synoniemen, to/a/an
  const W=(w)=>{ for(const ld of LDS.filter(l=>/\\.vertalen$/.test(l.id))) for(let s=1;s<150;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'open'}) }catch(e){ continue } if(it&&it.v&&it.v.e&&it.v.e.w===w) return {ld,it} } return null };
  [['customer','client'],['angry','mad'],['exam','examination'],['stairs','staircase'],['device','appliance']].forEach(([w,x])=>{ const r=W(w); if(r&&!nk(r.ld,r.it,x)) fout.push(x+' bij '+w+' telt fout') });
  [['swing','a swing'],['swing','the swing'],['wing','a wing'],['wing','the wing'],['fish','a fish']].forEach(([w,x])=>{ const r=W(w); if(r&&!nk(r.ld,r.it,x)) fout.push(x+' telt fout') });
  [['timetable','to timetable'],['timetable','an timetable'],['guest','to guest'],['excited','a excited']].forEach(([w,x])=>{ const r=W(w); if(r&&nk(r.ld,r.it,x)) fout.push(x+' telt goed') });
  { const r=W('poor'); if(r&&!/niet rijk/.test(kaal(r.it.vraag))) fout.push('arm zonder (niet rijk)') }
  // 8. cultuur via Engelse bron: per niveau 3-12 vier bronvragen, altijd meerkeuze, nooit een bron in een koppelset
  for(let n=3;n<=12;n++){ const ld=LD['M'+n+'.cultuur']; if(!ld){ fout.push('M'+n+'.cultuur ontbreekt'); continue }
    const nb=ld.pool.filter(q=>q.bron).length; if(nb<4) fout.push(ld.id+': '+nb+' bronvragen');
    for(let s=1;s<120;s++){ const it=maakItem(ld.id,{seed:s,trede:3}); if(it.v&&it.v.bron&&it.vorm!=='mc'){ fout.push(ld.id+': bronvraag als '+it.vorm); break }
      if(it.vorm==='koppel'&&it.paren.some(p=>/<br>/.test(p[0]))){ fout.push(ld.id+': bron in een koppelset'); break } } }
  // 9. schrijfopdracht zoals bij Taal: "Dit moet in je tekst", een planvakje per onderdeel, voorbeeld als hulp, check van de vorige keer
  for(const o of SCHRIJFOPDRACHTEN){ SCHR={o,tekst:'',fase:'schrijf',na:null,vink:{},plan:[],start:0}; const h=SCHERMEN.schrijfOpdracht();
    if(!/Dit moet in je tekst/.test(h)) fout.push(o.id+': geen Dit moet in je tekst');
    if((h.match(/class="schrplan"/g)||[]).length!==o.punten.length) fout.push(o.id+': niet één planvakje per onderdeel');
    if(!/als hulp gebruiken/.test(h)) fout.push(o.id+': geen voorbeeld als hulp');
    SCHR.na={n:3,punten:[{t:o.punten[0][0],ok:false}],fouten:[]}; if(!/Check van de app/.test(SCHERMEN.schrijfOpdracht())) fout.push(o.id+': geen check van de vorige keer') }
  SCHR=null;
  // 10. overgeschreven voorbeeld krijgt een melding, een eigen tekst niet
  { const o=SCHRIJFOPDRACHTEN.find(x=>x.model&&schrijfWoorden(x.model)>=30);
    if(!schrijfNakijken(o,o.model).fouten.some(f=>/eigen woorden/.test(f.uitleg))) fout.push('overgeschreven voorbeeld zonder melding');
    if(schrijfNakijken(o,'Hi Jamie, my weekend was great. On Saturday I played football with my brother in the park and we won. On Sunday I visited my grandma. It was fun.').fouten.some(f=>/eigen woorden/.test(f.uitleg))) fout.push('eigen tekst krijgt melding overschrijven') }
  // 11. meldingenrapport 30-12: bij luisteren en tikken is een foute keuze nooit iets wat volgt uit wat je hoort (sneeuw en koud)
  { const SM=SAMEN_TIK;
    for(const ld of LDS.filter(l=>l.tik&&l.niv<=4&&l.dom==='K')) for(let s=1;s<150;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'tik'}) }catch(e){ continue } if(!it||!it.tik) continue;
      const t=it.tik, g=t.goed.map(i=>t.woorden[i]), f=t.woorden.filter((w,i)=>!t.goed.includes(i));
      if(g.some(x=>f.some(y=>SM.some(([a,b])=>a.test(x)&&b.test(y)||b.test(x)&&a.test(y))))){ fout.push(ld.id+': '+g.join(' + ')+' met '+f.join(', ')); break } } }
  // 12. woordjes van school via een link: heen en terug coderen (ook é en –), HTML eruit, typen met varianten, schermen zonder account
  { const l={t:'Unit 4 – Food',w:[['apple','appel'],['to cook','koken'],['café','café'],['<b>x</b>','y'],['crisps / chips','chips']]};
    const d=slDecodeer(slCodeer(l)); if(!d||d.t!==l.t||d.w.length!==5||d.w[2][0]!=='café') fout.push('schoollijst: coderen gaat mis');
    if(d&&/[<>]/.test(JSON.stringify(d))) fout.push('schoollijst: HTML niet weggehaald');
    if(slDecodeer('xx!!')!==null) fout.push('schoollijst: kapotte link geeft geen null');
    if(slLeesRegels('apple = appel\\nbread\\tbrood\\ncheese - kaas\\nzomaar\\nsoup: soep').length!==4) fout.push('schoollijst: regels lezen gaat mis');
    [['cook','to cook'],['To cook','to cook'],['chips','crisps / chips'],['Apple.','apple'],['cafe','café'],["I'm fine, thanks","I'm fine, thanks"]].forEach(([a,e])=>{ if(!slIsGoed(a,e)) fout.push('schoollijst: '+a+' telt fout') });
    [['aple','apple'],['cheese','chees'],['bread','brood']].forEach(([a,e],i)=>{ if(i<2?!slBijna(a,e):slBijna(a,e)) fout.push('schoollijst: bijna '+a) });
    { const L={w:[['big','groot'],['large','groot'],['small','klein']]}; if(slZelfdeNl(L,'groot').length!==2) fout.push('schoollijst: large bij groot telt fout') }
    for(let n=1;n<=60;n++){ const w=Array.from({length:n},(x,i)=>['e'+i,'n'+i]), r=slOverhoorRij(w); let op=0, gek=new Set();
      if(r.length!==2*n) fout.push('schoollijst: rij van '+n+' niet compleet');
      for(const q of r){ op=q.s==='kies'?op+1:0; if(op>2){ fout.push('schoollijst: 3 keer kiezen op rij bij '+n); break } if(q.s==='kies') gek.add(q.w[0]); else if(!gek.has(q.w[0])){ fout.push('schoollijst: typen voor kiezen bij '+n); break } } }
    const S0=S; S=null; try{ localStorage.setItem('engniveau-schoollijsten',JSON.stringify([Object.assign({id:'t1'},d)])); const h=SCHERMEN.schoollijst({});
      if(!/Leren/.test(h)||!/Overhoren/.test(h)) fout.push('schoollijst: scherm zonder account mist knoppen');
      if(!/slMaakLink/.test(SCHERMEN.slMaken())) fout.push('schoollijst: maakscherm mist knop') }catch(e){ fout.push('schoollijst: '+e.message) } S=S0 }
  // 13. kwaliteitscontrole 1-1-2027: volle en korte vorm tellen allebei goed, nooit gelijk aan een foute keuze
  { const zoek=(id,re)=>{ for(let s=1;s<400;s++){ let it; try{ it=maakItem(id,{seed:s,trede:3,vorm:'open'}) }catch(e){ continue } if(it&&it.v&&re.test(it.v.vraag)) return [LD[id],it] } return null };
    [['G11.third',/not \\/ say/,'had not said'],['G9.perfect',/not \\/ see/,'have not seen'],['G11.third',/miss\\) the train/,'would not have missed'],['G11.third',/pass\\) the exam/,"would've passed"],['G5.continuous',/Dad ___/,"'s working"]].forEach(([id,re,x])=>{ const r=zoek(id,re); if(!r) fout.push(id+': vraag niet gevonden'); else if(!nk(r[0],r[1],x)) fout.push(id+': '+x+' telt fout') });
    for(const ld of LDS.filter(l=>/^G\d/.test(l.id)&&Array.isArray(l.pool)&&l.alt)) for(const v of ld.pool){ if(!v||!Array.isArray(v.fout)) continue; const fs=v.fout.map(f=>String(Array.isArray(f)?f[0]:f).toLowerCase()); if((ld.alt(v)||[]).some(a=>fs.includes(String(a).toLowerCase()))){ fout.push(ld.id+': goede vorm gelijk aan foute keuze'); break } }
    const w=W('maths'); if(w&&!nk(w.ld,w.it,'mathematics')) fout.push('mathematics telt fout') }
  // 14. kwaliteitscontrole 1-1-2027, deel 2
  { // hele zin bij een luistergat telt goed, een hele zin met een fout woord niet
    for(const id of ['K5.informatie','K6.gatdictee','K8.gatdictee','G11.indirect']){ const ld=LD[id]; if(!ld) continue; let t=0;
      for(let s=1;s<40&&t<3;s++){ const it=maakItem(id,{seed:s,vorm:'open'}); if(!it||it.vorm!=='open') continue; const z=ZIN_MET_GAT(it.vraag); if(!z) continue; t++;
        const d=z.includes('→')?z.split('→').pop().trim():z; const vol=d.replace('___',it.antw), vol2=/^___/.test(d)?vol.charAt(0).toUpperCase()+vol.slice(1):vol;
        if(!nk(ld,it,vol2)) fout.push(id+': hele zin telt fout: '+vol2); if(nk(ld,it,d.replace('___','banana'))) fout.push(id+': zin met fout woord telt goed') } }
    // were bij where: eigen uitleg
    { const ld=LD['G7.vraagwoorden']; for(let s=1;s<80;s++){ const it=maakItem('G7.vraagwoorden',{seed:s,vorm:'open'}); if(it.antw!=='Where') continue;
        const m=(ld.fouten(it.v)||[]).find(f=>tekstGelijk('were',f[0],ld)); if(!m||!/where/.test(m[1])) fout.push('G7.vraagwoorden: geen eigen uitleg bij were'); break } }
    // Andere uitleg: geen losse pijl, geen opsomming van losse stukjes
    for(const ld of LDS){ if(!ld.anders||!ld.gen) continue; let it; try{ it=maakItem(ld.id,{seed:7,trede:3,vorm:'mc'}) }catch(e){ continue } let a; try{ a=ld.anders(it.v) }catch(e){ continue }
      const k=kaal(a&&a.tekst||a||''); if(/Nog een voorbeeld: ?→|•|Nog een voorbeeld: ?$/.test(k)) fout.push(ld.id+': Andere uitleg zonder zin: '+k.slice(0,60)) }
    // geen koppelvraag waarbij je alleen een woord terugzoekt
    ['M10.klagen','M11.vragen','M12.verduidelijking'].forEach(id=>{ if(LD[id]&&LD[id].koppel) fout.push(id+': heeft nog een koppelvraag') });
    // uitleg bij letters op volgorde noemt geen eerste letter
    { const id=(LDS.find(l=>l.dom==='W'&&/\.context$/.test(l.id)&&l.jongVolg)||{}).id; if(id){ const it=maakItem(id,{seed:3,vorm:'volgorde'}); Q={it}; if(/eerste letter/.test(LD[id].uitleg)) fout.push(id+': uitleg noemt de eerste letter bij letters op volgorde'); Q=null } } }
  return {fout,n,zelfde} })()`,ctx);
if(r.fout.length){ console.log('FOUT ronde 28-12 ('+r.fout.length+'):\n'+r.fout.slice(0,30).join('\n')); process.exit(1) }
console.log('OK ronde 28-12: dictee-hoofdletter, Amerikaanse spelling, groep 3-4 zonder dubbele zin, hele zin goed, Andere uitleg anders ('+r.zelfde+' van '+r.n+' nog gelijk), geen @, synoniemen en lidwoorden.');
