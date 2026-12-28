// Woorden zelf typen (keuring 16, ronde 27-12): een goed Engels woord telt goed, de spelling blijft streng.
// - W*.vertalen: lidwoord (bij een zelfstandig naamwoord) en to (bij een werkwoord) mogen, Amerikaanse spelling mag, vaste extra's (school uniform, misty ...) tellen goed;
//   geen foute keuze in dezelfde vraag die ook goed zou tellen; het antwoord staat nooit al in de vraag; geen plaatje bij de vraag.
// - W*.context: alleen de rest van het woord (na de gegeven beginletter) telt goed.
// - woordtrainer en woordenschatmeter (wtIsGoed): synoniemen met dezelfde betekenis, lidwoord, Amerikaanse spelling.
// Draai na het bouwen: node tools/woordgoedtest.js
const fs=require('fs'),vm=require('vm'),pad=require('path').join(__dirname,'..');
const html=fs.readFileSync(pad+'/index.html','utf8'); const app=html.match(/app\.[0-9a-f]+\.js/)[0];
const leeg={classList:{add(){},remove(){},contains(){return false}},style:{},setAttribute(){},appendChild(){}};
let waarde='';
const ctx={console,Math,Date,JSON,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},navigator:{},location:{search:'',hash:'',href:''},history:{replaceState(){}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{addEventListener(){},querySelector(q){ return q==='#antw'?{get value(){return waarde}}:null },querySelectorAll(){return []},
    getElementById(){return null},createElement(){return leeg},body:leeg,documentElement:leeg,visibilityState:'visible'}};
ctx.zet=v=>{ waarde=v };
ctx.globalThis=ctx; vm.createContext(ctx);
try{ vm.runInContext(fs.readFileSync(pad+'/'+app,'utf8'),ctx) }catch(e){}
const r=vm.runInContext(`(function(){
  if(typeof Q==='undefined'||!Q) Q={};
  const fout=[]; let n=0;
  const goed=(it,t)=>{ Q.it=it; zet(t); return nakijk().goed };
  const vind=(id,w)=>{ for(let s=1;s<4000;s++){ let it; try{ it=maakItem(id,{seed:s,trede:3,vorm:'open'}) }catch(e){ continue }
    if(it&&it.vorm==='open'&&it.v&&it.v.e&&it.v.e.w===w) return it } return null };
  // 1) vaste gevallen uit de keuring
  const GEVAL=[['W6.wonen.vertalen','neighbourhood',['neighborhood','the neighbourhood','a neighbourhood']],
    ['W7.school.vertalen','uniform',['school uniform','a uniform']],['W8.werk.vertalen','interview',['job interview','an interview']],
    ['W6.seizoenen.vertalen','forecast',['weather forecast']],['W6.seizoenen.vertalen','foggy',['misty']],
    ['W6.vriendschap.vertalen','tease',['bully','to tease']],['W5.karakter.vertalen','honest',['fair']],['W5.karakter.vertalen','rude',['impolite']],
    ['W5.school.vertalen','science',['physics']],['W8.werk.vertalen','earn',['deserve','to earn']],['W5.winkel.vertalen','price',['prize']],
['W5.school.vertalen','break',['playtime']]];
  for(const [id,w,ok] of GEVAL){ if(!LD[id]){ fout.push(id+' bestaat niet'); continue } const it=vind(id,w); if(!it){ fout.push(id+' '+w+': geen typvraag gevonden'); continue }
    for(const t of [w].concat(ok)) if(!goed(it,t)) fout.push(id+' "'+t+'" telt fout bij '+w);
    for(const t of ['dog','xyz',w.slice(0,-1)+'q']) if(goed(it,t)) fout.push(id+' "'+t+'" telt goed bij '+w) }
  // 2) alle vertaalvragen: lidwoord/to-vorm van het eigen antwoord goed, geen foute keuze die ook goed telt, geen plaatje, antwoord niet in de vraag
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').trim();
  for(const ld of LDS.filter(l=>l.dom==='W'&&/[.]vertalen$/.test(l.id))){
    for(let s=1;s<60;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3}) }catch(e){ continue } if(!it||!it.v||!it.v.e) continue; n++;
      const e=it.v.e, delen=String(e.bet).split(/,\\s*|\\s*\\/\\s*|\\s*;\\s*/).map(x=>x.trim().toLowerCase());
      if(delen.includes(String(e.w).toLowerCase())) fout.push(ld.id+': antwoord '+e.w+' staat al in de vraag');
      if(/<span class="plaatje"|<i class="ik|[\\u{1F300}-\\u{1FAFF}\\u2600-\\u27BF]/u.test(String(it.vraag))) fout.push(ld.id+': plaatje bij de vraag: '+kaal(it.vraag));
      const alle=[e.w].concat(ld.alt?ld.alt(it.v):[]).map(x=>normTekst(x));
      (it.v.f||[]).forEach(f=>{ if(alle.includes(normTekst(f))) fout.push(ld.id+': foute keuze '+f+' telt ook goed bij '+e.w) });
      // ronde 28-12: "to" alleen bij een werkwoord; the/a/an alleen bij een zelfstandig naamwoord ("to guest", "a excited" fout)
      if(it.vorm==='open'){ const ww=WOORD_IS_WERKWOORD(e)||WOORD_NL_WW(e);
        if(ww&&!/^to /.test(e.w)&&!goed(it,'to '+e.w)) fout.push(ld.id+' "to '+e.w+'" telt fout');
        if(!ww&&/^(to|the|a|an) /.test(String(e.w))===false&&goed(it,'to '+e.w)) fout.push(ld.id+' "to '+e.w+'" telt goed, maar '+e.w+' is geen werkwoord');
        if(ww&&!/^(the|a|an|to) /.test(e.w)&&goed(it,'the '+e.w)) fout.push(ld.id+' "the '+e.w+'" telt goed, maar '+e.w+' is een werkwoord') }
    } }
  // ook betekenis: het antwoord staat niet al in de vraag
  for(const ld of LDS.filter(l=>l.dom==='W'&&/[.]betekenis$/.test(l.id))) for(let s=1;s<40;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3}) }catch(e){ continue }
    if(!it||!it.v||!it.v.e) continue; const e=it.v.e; if(String(e.bet).split(/,\\s*|\\s*\\/\\s*|\\s*;\\s*/).map(x=>x.trim().toLowerCase()).includes(String(e.w).toLowerCase())) fout.push(ld.id+': '+e.w+' betekent '+e.w) }
  // 3) context: alleen de rest van het woord
  { const it=vind('W7.school.context','timetable')||vind('W5.school.context','timetable'); if(!it) fout.push('context: geen typvraag met timetable gevonden');
    else { for(const t of ['timetable','imetable']) if(!goed(it,t)) fout.push('context "'+t+'" telt fout'); if(goed(it,'table')) fout.push('context "table" telt goed') } }
  // 4) woordtrainer en woordenschatmeter: alleen nagekeken synoniemen, lidwoord zonder betekeniswissel, Amerikaanse spelling
  const kaart=w=>wtAlle().find(x=>x.w.toLowerCase()===w.toLowerCase());
  const WT=[['scared','afraid',1],['afraid','scared',1],['the Netherlands','Netherlands',1],['cat','a cat',1],['neighbour','neighbor',1],['apologise','apologize',1],
    ['cat','dog',0],['neighbour','neighbur',0],['sofa','bank',0],['weather','again',0],['where','true',0],['true','where',0],['voice','vote',0],['face','sight',0],['slow','slowly',0],['proud','pride',0],
    ['a cold','cold',0],['a few','few',0],['a little','little',0],['few','a few',0],['little','a little',0]];
  for(const [w,t,moet] of WT){ const e=kaart(w); if(!e){ if(moet) fout.push('woordtrainer: geen kaart '+w); continue } if(!!wtIsGoed(e,wtNorm(t))!==!!moet) fout.push('woordtrainer: "'+t+'" bij '+w+(moet?' telt fout':' telt goed')) }
  // geen automatische koppeling: alleen het kaartwoord en WT_SYN tellen goed (op lidwoord en spelling na)
  let dubbel=0; const alle=wtAlle(); for(const e of alle){ const syn=(WT_SYN[e.w.toLowerCase()]||[]).map(x=>x.toLowerCase()); dubbel+=syn.length;
    for(const x of alle){ if(x===e) continue; const k=x.w.toLowerCase(); if(k===e.w.toLowerCase()||syn.includes(k)) continue; if(amENVarianten(e.w.toLowerCase()).includes(k)) continue;
      if(wtIsGoed(e,wtNorm(x.w))&&wtNorm(x.w).replace(/^(the|a|an) /,'')!==wtNorm(e.w).replace(/^(the|a|an) /,'')) fout.push('woordtrainer: kaart '+x.w+' telt goed bij '+e.w) } }
  return {n,dubbel,fout};
})()`,ctx);
if(r.fout.length){ console.log('FOUT woorden typen ('+r.fout.length+'):\n'+r.fout.slice(0,40).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' vertaalvragen en '+r.dubbel+' nagekeken synoniemen in de woordtrainer; goede Engelse woorden tellen goed, spelling blijft streng.');
