// Werkwoordstijden (melding Sander 27-12): Andere uitleg na een fout = de stappen van het schema, knop "Tijden" bij het oefenen,
// en bij want/know/like/need eerst de stap "is het een actie?". Draai na het bouwen: node tools/tijdentest.js
const fs=require('fs'),vm=require('vm'),pad=require('path').join(__dirname,'..');
const html=fs.readFileSync(pad+'/index.html','utf8'); const app=html.match(/app\.[0-9a-f]+\.js/)[0];
const leeg={classList:{add(){},remove(){},contains(){return false}},style:{},setAttribute(){},appendChild(){}};
const ctx={console,Math,Date,JSON,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},navigator:{},location:{search:'',hash:'',href:''},history:{replaceState(){}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{addEventListener(){},querySelector(){return null},querySelectorAll(){return []},getElementById(){return null},
    createElement(){return leeg},body:leeg,documentElement:leeg,visibilityState:'visible'}};
ctx.globalThis=ctx; vm.createContext(ctx);
try{ vm.runInContext(fs.readFileSync(pad+'/'+app,'utf8'),ctx) }catch(e){}
const r=vm.runInContext(`(function(){
  const fout=[]; let n=0, statief=0;
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').trim();
  for(const ld of LDS.filter(l=>typeof l.schema==='function')){
    for(let s=1;s<40;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'mc'}) }catch(e){ continue } if(!it||!it.v) continue; const st=ld.schema(it.v); if(!st) continue; n++;
      const a=kaal(ld.anders(it.v)); if(!/^Zo vind je de goede vorm/.test(a)) fout.push(ld.id+': Andere uitleg zonder stappen');
      if(a===kaal(ld.uitleg)) fout.push(ld.id+': Andere uitleg gelijk aan de uitleg');
      if(st.length&&(a.match(/→/g)||[]).length!==st.length) fout.push(ld.id+': niet elke stap in de uitleg');
      // keuring 16 27-12: "Het onderwerp is now I" mag niet: het onderwerp bevat geen signaal- of uitroepwoord
      if(SCHEMA_EN.ontleed){ const o=SCHEMA_EN.ontleed(it.v).ond||''; if(/\\b(now|oh|yesterday|today|every|always|look|listen|right)\\b/i.test(o)) fout.push(ld.id+': onderwerp "'+o+'" bevat een signaalwoord') }
      const q=kaal(it.vraag); if(ld.id==='G7.simplecont'&&/\\((know|want|like|need|love)\\)/.test(q)){ statief++;
        if(!/actie/.test(st[0].vraag)) fout.push(ld.id+': geen stap "is het een actie?" bij '+q) } } }
  if(n<50) fout.push('maar '+n+' schemavragen');
  if(statief<1) fout.push('geen want/know-zin gevonden in G7.simplecont');
  const k5=tijdenKaartHtml(5), k9=tijdenKaartHtml(9);
  if(!/Present continuous/.test(k5)||/Present perfect/.test(k5)) fout.push('tijdenkaart groep 7 toont de verkeerde tijden');
  if(!/Present perfect/.test(k9)||!/Past continuous/.test(k9)) fout.push('tijdenkaart niveau 9 mist tijden');
  if(!/geen -ing, ook niet bij now/.test(k5)) fout.push('tijdenkaart mist want/know');
  ['G5.simple','G6.past','G7.simplecont','G8.pastcont','G9.perfect'].forEach(id=>{ if(!TIJD_LDS.has(id)) fout.push(id+' heeft geen knop Tijden') });
  if(TIJD_LDS.has('G9.modaal')) fout.push('G9.modaal hoort geen knop Tijden te hebben');
  if(typeof S==='undefined'||!S) S={}; SES={soort:'oefen'}; if(!/Tijden/.test(regelkaartKnop({ld:'G7.simplecont',sub:'werkwoorden',niv:7}))) fout.push('knop Tijden verschijnt niet bij oefenen');
  SES={soort:'toets'}; if(/Tijden/.test(regelkaartKnop({ld:'G7.simplecont',sub:'werkwoorden',niv:7}))) fout.push('knop Tijden verschijnt bij een toets');
  SES=null;
  return {n,statief,fout} })()`,ctx);
if(r.fout.length){ console.log('FOUT tijden ('+r.fout.length+'):\n'+r.fout.slice(0,30).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' schemavragen met uitleg in stappen, '+r.statief+' want/know-vragen met de stap "is het een actie?", knop Tijden alleen bij oefenen.');
