// ===== Kijk- en luistertoetsen per leerjaar: scherm, afspelen met meerdere stemmen en nakijken =====
// Inhoud: src/inhoud/f1-luistertoetsen.js. Twee manieren:
//  - Toets: zoals op school en bij Cambridge. Eerst de vragen lezen, dan hoor je het fragment twee keer, met een korte pauze ertussen.
//    Pas aan het eind zie je wat goed en fout was.
//  - Oefenen: zo vaak luisteren als je wilt, eventueel langzamer, en na elk fragment meteen nakijken met de tekst erbij.
// Elke regel is vooraf opgenomen met de stem van de spreker (stem/lt/, tools/stem/luistertoets.mjs). Ontbreekt een opname,
// dan de stem Aoede van de server (zelfde als bij het voorlezen) en als laatste de stem van het apparaat.
const LTO={lijst:null,laden:null};
function ltOpnamesLaden(){
  if(LTO.laden) return LTO.laden;
  if(typeof fetch!=='function'||!/^https?:/.test(location.protocol)){ LTO.lijst=new Set(); return LTO.laden=Promise.resolve() }
  LTO.laden=fetch(OPNAME_MAP+'lt/index.json').then(r=>r.ok?r.json():null).then(j=>{ LTO.lijst=new Set(j&&Array.isArray(j.k)?j.k:[]) }).catch(()=>{ LTO.lijst=new Set(); LTO.laden=null });
  return LTO.laden;
}
let LT=null;
// luistertoetsen en kijk-en-luistertoetsen (src/inhoud/g2-kijkfragmenten.js)
const ltKijk=()=>typeof KIJKTOETSEN!=='undefined'?KIJKTOETSEN:[];
const ltAlle=()=>LUISTERTOETSEN.concat(ltKijk());
// antwoordtekst zonder de uitleg na § (bij elke foute keuze staat na § waarom die niet klopt)
const ltOpt=(q,i)=>String(q.o[i]).split('§')[0];
const ltOptUitleg=(q,i)=>String(q.o[i]).split('§')[1]||'';
const LT_PAUZE=5;   // seconden tussen de eerste en de tweede keer
const ltWacht=ms=>new Promise(ok=>setTimeout(ok,ms));
const ltVragen=t=>t.fragmenten.reduce((n,f)=>n+f.vragen.length,0);
const ltAccenten=t=>[...new Set(t.fragmenten.flatMap(f=>Object.values(f.wie).map(s=>s.slice(0,2))))].map(a=>LT_ACCENT[a]);
// geschatte duur in minuten: twee keer luisteren, de vragen lezen en beantwoorden
function ltMinuten(t){ const tekens=t.fragmenten.reduce((n,f)=>n+ltRegels(f).reduce((m,r)=>m+r.t.length,0),0); return Math.max(5,Math.round((2*tekens/(14*t.tempo)+t.fragmenten.length*(LT_PAUZE+15)+ltVragen(t)*20)/60)) }
// de toets die bij de klas past: eerst een exacte klas, dan het begin ("klas 3" past bij "klas 3 vmbo-kb"), anders het niveau
function ltVoorKlas(klas,niv){
  const k=String(klas||'');
  return LUISTERTOETSEN.find(t=>t.klassen.includes(k))||LUISTERTOETSEN.find(t=>t.klassen.some(p=>k.startsWith(p+' ')))||
    (niv?LUISTERTOETSEN.slice().sort((a,b)=>Math.abs(a.niv-niv)-Math.abs(b.niv-niv))[0]:null);
}
const ltLaatste=id=>((typeof S!=='undefined'&&S&&S.toetsen)||[]).filter(t=>(t.soort==='Luistertoets'||t.soort==='Kijktoets')&&t.examen===id).slice(-1)[0];
function ltKaart(t,eigen){
  const l=ltLaatste(t.id);
  return `<div class="kaart ltkaart${eigen?' eigen':''}${t.kijk?' kijk':''}"><span class="eyebrow" style="color:var(--knop)">${esc(t.voor)} · ${esc(t.ref)}</span><h2 style="margin:6px 0">${esc(t.naam)}</h2>
   <p class="zacht klein" style="margin:0 0 6px">${t.fragmenten.length} fragmenten · ${ltVragen(t)} vragen · ongeveer ${ltMinuten(t)} minuten${t.taal==='en'?' · vragen in het Engels':''}</p>
   <p class="klein" style="margin:0">Stemmen: ${ltAccenten(t).map(esc).join(', ')}${l?` · vorige keer <b>${l.totaal}%</b> (${datumKort(l.tijd)})`:''}</p>
   <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="ltStart('${t.id}','toets')">Start de toets</button><button class="knop zacht" onclick="ltStart('${t.id}','oefen')">Oefenen</button></div></div>`;
}
SCHERMEN.luistertoets=function(){
  const eigen=S?ltVoorKlas(S.klas,S.niv):null; const rest=LUISTERTOETSEN.filter(t=>t!==eigen);
  return `<div class="wrap smal"><div class="top"><h1>Luistertoetsen</h1></div>
   <p>Zoals de kijk- en luistertoetsen op de middelbare school en de luisterdelen van Cambridge: je hoort gesprekken, berichten, interviews en verhalen in het Engels, met verschillende stemmen en accenten. Bij elke toets hoort een ERK-niveau.</p>
   <div class="kaart ltuitleg"><div><b>🎧 Toets</b><p class="klein">Eerst lees je de vragen. Daarna hoor je het fragment twee keer. Aan het eind zie je je score en wat je kunt verbeteren.</p></div><div><b>🔁 Oefenen</b><p class="klein">Luister zo vaak als je wilt, ook langzamer. Na elk fragment kijk je meteen na en lees je wat er gezegd werd.</p></div></div>
   ${eigen?`<h2 class="sectie">Voor jouw klas</h2>${ltKaart(eigen,true)}`:''}
   <h2 class="sectie">🎬 Kijken en luisteren</h2><p class="klein zacht">Bij deze fragmenten zie je ook iets: een bord, een kaart, een schema of een dia. Combineer wat je ziet met wat je hoort.</p>${ltKijk().map(t=>ltKaart(t)).join('')}
   <h2 class="sectie">Basisschool</h2>${rest.filter(t=>t.niv<=6).map(t=>ltKaart(t)).join('')}
   <h2 class="sectie">Voortgezet onderwijs</h2>${rest.filter(t=>t.niv>6).map(t=>ltKaart(t)).join('')}
   <p class="zacht klein">De toetsen zijn in de stijl van Cito en Cambridge gemaakt door Op Niveau. Het zijn geen officiële Cito- of Cambridge-toetsen. Wij rekenen met 70% goed als indicatie voor het niveau.</p></div>`;
};
function ltStart(id,modus){
  const t=ltAlle().find(x=>x.id===id); if(!t) return;
  try{ ontgrendelAudio() }catch(e){}
  const volg={}; t.fragmenten.forEach((f,fi)=>f.vragen.forEach((q,qi)=>{ if(q.o) volg[fi+'-'+qi]=shuffle(q.o.map((_,i)=>i)) }));
  LT={t,modus,fi:0,antw:{},nagekeken:{},volg,fase:'lezen',keer:0,timer:0,start:Date.now(),langzaam:false};
  ltOpnamesLaden(); go('ltFragment');
}
const ltSleutelQ=(fi,qi)=>fi+'-'+qi;
function ltNorm(x){ return String(x==null?'':x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[£$€]/g,'').replace(/,/g,'.').replace(/:/g,'.').replace(/[^a-z0-9. ]/g,' ').replace(/\s+/g,' ').trim().replace(/\.$/,'') }
function ltGoed(q,a){ if(a==null||a==='') return false; if(q.o) return a===0; const n=ltNorm(a); return q.a.some(x=>ltNorm(x)===n) }
const ltNaam=(f,naam)=>`<b class="ltspreker">${esc(naam)}</b>`;
function ltTranscript(f){ const b=[]; ltRegels(f).forEach(r=>{ const l=b[b.length-1]; if(l&&l.naam===r.naam) l.t+=' '+r.t; else b.push({naam:r.naam,t:r.t}) }); return `<div class="lttekst" lang="en">${b.map(r=>`<p>${ltNaam(f,r.naam)} ${esc(r.t)}</p>`).join('')}</div>` }
function ltVraagHtml(fi,qi,q,t,na){
  const k=ltSleutelQ(fi,qi), a=LT.antw[k], en=t.taal==='en'?' lang="en"':'';
  const goed=na?ltGoed(q,a):null;
  const voor=t.taal==='nl'&&t.niv<=4&&!na?` <button type="button" class="knop zacht klein ltvoor" onclick="ltLeesVraag(${fi},${qi})" aria-label="Lees de vraag voor">🔊</button>`:'';
  let h=`<li class="ltvraag${na?(goed?' goed':' fout'):''}" id="ltq-${k}"><p class="ltv"${en}>${esc(q.v)}${voor}</p>`;
  if(q.o){ h+=`<div class="opties">${LT.volg[k].map((i,pos)=>{ const cls=na?(i===0?' goed':(a===i?' fout':'')):(a===i?' kies':''); return `<button type="button" class="optie${cls}" ${na?'disabled':''} onclick="ltKies('${k}',${i})"><span class="l">${keuzeLabels('',LT.volg[k].map(n=>ltOpt(q,n)))[pos]}</span><span${en}>${esc(ltOpt(q,i))}</span></button>` }).join('')}</div>` }
  else h+=`<input type="text" id="lti-${k}" class="ltopen${na?(goed?' goed':' fout'):''}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Jouw antwoord" value="${esc(a||'')}" ${na?'disabled':''} oninput="LT.antw['${k}']=this.value">`;
  if(na) h+=`<div class="fb ${goed?'goed':'fout'}">${goed?'✓ Goed. ':`✗ ${q.o?(typeof a==='number'&&ltOptUitleg(q,a)?esc(ltOptUitleg(q,a))+' ':''):`Goed antwoord: <b>${esc(q.a[0])}</b>. `}`}${esc(q.u)}</div>`;
  return h+'</li>';
}
SCHERMEN.ltFragment=function(){
  if(!LT) return SCHERMEN.luistertoets();
  const t=LT.t, fi=LT.fi, f=t.fragmenten[fi], na=!!LT.nagekeken[fi], laatste=fi===t.fragmenten.length-1;
  const sprekers=Object.entries(f.wie).map(([n,s])=>`<span class="chip klein">${esc(n)} · ${esc(LT_ACCENT[s.slice(0,2)])}</span>`).join(' ');
  const knoppen=LT.modus==='oefen'
    ? (na?`<button class="knop" onclick="ltVolgende()">${laatste?'Bekijk je uitslag':'Volgende fragment'}</button>`:`<button class="knop" onclick="ltNakijken()">Kijk na</button>`)
    : `<button class="knop" id="ltVerder" onclick="ltVolgende()" ${LT.fase==='klaar'?'':'disabled'}>${laatste?'Lever in':'Volgende fragment'}</button>`;
  return `<div class="wrap smal" id="ltScherm"><div class="top"><button class="terug" onclick="ltStoppen()">← Stoppen</button><h1>${esc(t.naam)}</h1><span class="chip">${LT.modus==='oefen'?'Oefenen':'Toets'} · fragment ${fi+1} van ${t.fragmenten.length}</span></div>
   <div class="kaart ltfragment"><div class="ltkop">${f.scene?'':`<span class="ltbeeld" aria-hidden="true">${f.beeld}</span>`}<div><span class="eyebrow" style="color:var(--knop)">${esc(f.titel)}</span><p class="ltsituatie">${esc(f.situatie)}</p><div class="ltsprekers">${sprekers}</div></div></div>
    ${f.scene?ltScene(f):''}
    <p class="ltstatus" id="ltStatus" aria-live="polite"></p>
    <div class="luisterbalk" role="progressbar" aria-label="Fragment" aria-valuemin="0" aria-valuemax="100"><span></span></div>
    <div class="ltbedien" id="ltBedien"></div>
    <ol class="ltvragen">${f.vragen.map((q,qi)=>ltVraagHtml(fi,qi,q,t,na)).join('')}</ol>
    ${na?`<details class="ltdetails" open><summary>Lees wat je hoorde</summary>${ltTranscript(f)}</details>${ltTips(f)}`:''}
    <div class="voet">${knoppen}</div></div></div>`;
};
function ltTips(f){
  const fout=[...new Set(f.vragen.filter((q,qi)=>!ltGoed(q,LT.antw[ltSleutelQ(LT.fi,qi)])).map(q=>q.s))];
  return fout.length?`<div class="kaart lttip"><b>Tip voor de volgende keer</b>${fout.map(s=>`<p class="klein"><b>${esc(LT_VAARDIGHEDEN[s].naam)}:</b> ${esc(LT_VAARDIGHEDEN[s].tip)}</p>`).join('')}</div>`:'';
}
// groep 3 t/m 6: de vraag en de antwoorden voorlezen (Nederlands), niet terwijl het fragment speelt
function ltLeesVraag(fi,qi){
  if(!LT||/^speel/.test(LT.fase)) return; const q=LT.t.fragmenten[fi].vragen[qi], k=ltSleutelQ(fi,qi);
  const opties=q.o?LT.volg[k].map(i=>ltOpt(q,i).replace(/\p{Extended_Pictographic}\uFE0F?/gu,'').trim()):[];
  try{ ontgrendelAudio() }catch(e){} stopVoorlezen(); speelStukken([{taal:'nl',t:q.v+(opties.length?' '+opties.join('. ')+'.':'')}]);
}
function ltKies(k,i){
  if(!LT||LT.nagekeken[LT.fi]) return; LT.antw[k]=i;
  const li=document.getElementById('ltq-'+k); if(!li) return;
  li.querySelectorAll('.optie').forEach((b,pos)=>b.classList.toggle('kies',LT.volg[k][pos]===i));
}
// status en knoppen bij het fragment (zonder het scherm opnieuw te tekenen, dan loopt het geluid door)
function ltToon(){
  if(!LT||scherm!=='ltFragment') return;
  const st=document.getElementById('ltStatus'), bd=document.getElementById('ltBedien'), vk=document.getElementById('ltVerder');
  const f=LT.fase, oefen=LT.modus==='oefen', n=LT.t.fragmenten[LT.fi].vragen.length;
  const tekst={lezen:`📖 Lees eerst ${n===1?'de vraag':`de ${n} vragen`}${LT.t.fragmenten[LT.fi].scene?' en bekijk het beeld':''}.${oefen?'':` Het fragment start over <b id="ltTel">${LT.tel||''}</b> seconden.`}`,
    speel1:oefen?'🎧 Luister…':'🎧 Je hoort het fragment. (1e keer)',pauze:`⏸ Je hoort het fragment nog een keer over <b id="ltTel">${LT.tel||''}</b> seconden.`,
    speel2:'🎧 Je hoort het fragment nog een keer. (2e keer)',klaar:oefen?'Beantwoord de vragen. Je mag het fragment zo vaak beluisteren als je wilt.':'Je hebt het fragment twee keer gehoord. Controleer je antwoorden.'}[f]||'';
  if(st) st.innerHTML=tekst;
  if(bd){
    if(oefen&&!LT.nagekeken[LT.fi]) bd.innerHTML=(f==='speel1'?`<button class="knop zacht klein" onclick="ltStopLuisteren()">⏹ Stop</button>`:`<button class="knop klein" onclick="ltLuister()">▶ ${f==='lezen'?'Start het fragment':'Luister nog eens'}</button>`)+
      `<button class="knop zacht klein${LT.langzaam?' aan':''}" onclick="LT.langzaam=!LT.langzaam;ltToon()">${LT.langzaam?'🐢 Langzaam':'🐇 Gewoon tempo'}</button>`;
    else if(oefen) bd.innerHTML=`<button class="knop zacht klein" onclick="ltLuister()">▶ Luister nog eens</button>`;
    else bd.innerHTML=f==='lezen'?`<button class="knop klein" onclick="ltNuStarten()">Ik heb de vragen gelezen</button>`:'';
  }
  if(vk) vk.disabled=f!=='klaar';
}
function ltFragmentGeladen(){
  if(!LT) return;
  clearInterval(LT.timer); LT.fase=LT.nagekeken[LT.fi]?'klaar':'lezen'; LT.keer=0;
  if(LT.modus==='toets'){
    const n=LT.t.fragmenten[LT.fi].vragen.length; LT.tel=Math.min(30,Math.max(10,n*(LT.t.niv<=4?6:8)));
    LT.timer=setInterval(()=>{ if(!LT||scherm!=='ltFragment'){ clearInterval(LT&&LT.timer); return } LT.tel--; const el=document.getElementById('ltTel'); if(el) el.textContent=LT.tel; if(LT.tel<=0) ltNuStarten() },1000);
  }
  ltToon();
}
function ltNuStarten(){ if(!LT||LT.fase!=='lezen') return; clearInterval(LT.timer); try{ ontgrendelAudio() }catch(e){} ltRonde(1) }
async function ltRonde(keer){
  if(!LT) return; const mijn=LT; LT.fase=keer===1?'speel1':'speel2'; ltToon();
  const ok=await ltSpeelFragment(LT.t.fragmenten[LT.fi]);
  if(LT!==mijn||scherm!=='ltFragment'||!ok) return;
  if(LT.modus==='oefen'||keer===2){ LT.fase='klaar'; ltToon(); return }
  LT.fase='pauze'; LT.tel=LT_PAUZE; ltToon();
  LT.timer=setInterval(()=>{ if(LT!==mijn||scherm!=='ltFragment'){ clearInterval(mijn.timer); return } LT.tel--; const el=document.getElementById('ltTel'); if(el) el.textContent=LT.tel; if(LT.tel<=0){ clearInterval(LT.timer); ltRonde(2) } },1000);
}
// oefenen: zo vaak luisteren als je wilt
function ltLuister(){ if(!LT||LT.modus!=='oefen') return; stopVoorlezen(); try{ ontgrendelAudio() }catch(e){} ltRonde(1) }
function ltStopLuisteren(){ stopVoorlezen(); if(LT){ LT.fase='klaar'; ltToon() } }
function ltNakijken(){
  if(!LT) return; const f=LT.t.fragmenten[LT.fi];
  const leeg=f.vragen.filter((q,qi)=>{ const a=LT.antw[ltSleutelQ(LT.fi,qi)]; return a==null||a==='' }).length;
  if(leeg&&!LT.leegGemeld){ LT.leegGemeld=true; melding(`Je hebt ${leeg===1?'een vraag':leeg+' vragen'} nog niet beantwoord. Tik nog een keer op Kijk na om toch na te kijken.`); return }
  LT.leegGemeld=false; stopVoorlezen(); LT.nagekeken[LT.fi]=true; go('ltFragment');
}
function ltVolgende(){
  if(!LT) return;
  if(LT.modus==='toets'&&LT.fase!=='klaar') return;
  stopVoorlezen(); clearInterval(LT.timer);
  if(LT.fi<LT.t.fragmenten.length-1){ LT.fi++; LT.leegGemeld=false; go('ltFragment'); return }
  ltKlaar();
}
function ltStoppen(){ stopVoorlezen(); if(LT) clearInterval(LT.timer); LT=null; go('luistertoets') }
// ----- afspelen: regel voor regel met de stem van de spreker -----
function ltSpeelUrl(src,rate){
  return new Promise(klaar=>{
    let af=false; const k=x=>{ if(af) return; af=true; OPNAME.klaar=null; klaar(x) }; OPNAME.klaar=k;
    try{ const a=OPNAME.el||(OPNAME.el=new Audio()); STEM.audio=a; if(LBALK.aan&&LBALK.bron) LBALK.bron.audio=a;
      a.onended=()=>k(true); a.onerror=()=>k(false); a.src=src;
      try{ a.preservesPitch=true; a.defaultPlaybackRate=rate; a.playbackRate=rate }catch(e){}
      const p=a.play(); if(p&&p.catch) p.catch(()=>k(false));
    }catch(e){ k(false) }
  });
}
const LT_MAN=new Set(['gbM','gbM2','usM','auM','inM']);
function ltApparaat(r,rate){
  return new Promise(klaar=>{
    if(typeof speechSynthesis==='undefined') return klaar(false);
    let af=false; const k=x=>{ if(af) return; af=true; clearTimeout(tm); OPNAME.klaar=null; klaar(x) }; OPNAME.klaar=k;
    const tm=setTimeout(()=>k(true),4000+r.t.length*150);
    const lang=(LT_STEMMEN[r.stem]||'en-GB').slice(0,5), u=new SpeechSynthesisUtterance(r.t);
    const v=(speechSynthesis.getVoices()||[]).filter(x=>String(x.lang).replace('_','-')===lang); u.lang=lang;
    if(v.length) try{ u.voice=v[LT_MAN.has(r.stem)?v.length-1:0] }catch(e){} else if(_stemmen.en) try{ u.voice=_stemmen.en }catch(e){}
    u.rate=rate; u.pitch=LT_MAN.has(r.stem)?.8:1.1;
    if(LBALK.aan&&LBALK.bron){ LBALK.bron.start=performance.now(); LBALK.bron.duur=Math.max(600,r.t.length*70/rate) }
    u.onend=()=>k(true); u.onerror=()=>k(false); speechSynthesis.speak(u);
  });
}
function ltSpeelFragment(f){ return ltSpeelRegels(ltRegels(f),LT.t.tempo,LT.modus==='oefen'&&LT.langzaam?.85:1) }
// ook gebruikt door de gesprekken (gesprek.js): regels {stem, t, naam}, tempo zoals opgenomen, traag = extra vertraging
async function ltSpeelRegels(regels,tempo,traag){
  const beurt=++OPNAME.beurt; STEM.bezig=true; traag=traag||1;
  luisterStart(regels.reduce((n,r)=>n+r.t.length,0));
  if(window.LT_TEST_SNEL){ await ltWacht(30); luisterStop(true); STEM.bezig=false; return beurt===OPNAME.beurt }
  await ltOpnamesLaden(); if(beurt!==OPNAME.beurt) return false;
  for(let i=0;i<regels.length;i++){
    const r=regels[i]; if(i) await ltWacht(regels[i-1].naam!==r.naam?450:200);
    if(beurt!==OPNAME.beurt) return false;
    luisterZin(r.t.length,{}); ltSpreker(r.naam);
    const k=ltSleutel(r.stem,tempo,r.t); let ok=false;
    if(LTO.lijst&&LTO.lijst.has(k)) ok=await ltSpeelUrl(OPNAME_MAP+'lt/'+k+'.mp3',traag);
    if(beurt!==OPNAME.beurt) return false;
    if(!ok){ const url=await aoedeServer(r.t,'en'); if(beurt!==OPNAME.beurt) return false; if(url){ luisterZin(r.t.length,{}); ok=await ltSpeelUrl(url,tempo*traag) } }
    if(beurt!==OPNAME.beurt) return false;
    if(!ok){ await ltWacht(1500); if(beurt!==OPNAME.beurt) return false; const url=await aoedeServer(r.t,'en'); if(beurt!==OPNAME.beurt) return false; if(url) ok=await ltSpeelUrl(url,tempo*traag) }
    if(beurt!==OPNAME.beurt) return false;
    if(!ok){ STEM.bezig=false; STEM.audio=null; luisterStop(false); ltSpreker(null); try{ melding('Voorlezen lukt nu even niet. Probeer het zo nog eens.',4000) }catch(e){} return false }   // nooit de computerstem
    luisterZinKlaar();
  }
  STEM.bezig=false; STEM.audio=null; luisterStop(true); ltSpreker(null); return true;
}
// ----- kijken: de plek, de personen (wie praat licht op) en wat je ziet (bord, kaart, schema, dia) -----
function ltScene(f){
  const sc=f.scene;
  return `<div class="kjtoneel" aria-label="Wat je ziet"><span class="kjplek" aria-hidden="true">${sc.plek||f.beeld}</span>
   <div class="kjpersonen">${Object.entries(sc.personen||{}).map(([n,e])=>`<div class="kjpersoon" data-naam="${esc(n)}"><span class="kjgezicht" aria-hidden="true">${e}</span><span class="kjnaam">${esc(n)}</span></div>`).join('')}</div>
   <div class="kjinfo">${(sc.info||[]).map(b=>`<div class="kjbord" lang="en"><b>${esc(b.kop)}</b>${b.regels.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div></div>`;
}
function ltSpreker(naam){ try{ document.querySelectorAll('.kjpersoon').forEach(p=>p.classList.toggle('spreekt',naam!=null&&p.dataset.naam===naam)) }catch(e){} }
// ----- uitslag -----
function ltKlaar(){
  const t=LT.t, per={}; let goed=0, n=0;
  t.fragmenten.forEach((f,fi)=>f.vragen.forEach((q,qi)=>{ const g=ltGoed(q,LT.antw[ltSleutelQ(fi,qi)]); n++; if(g) goed++; per[q.s]=per[q.s]||[0,0]; per[q.s][1]++; if(g) per[q.s][0]++ }));
  const totaal=Math.round(100*goed/Math.max(1,n)); const perV={}; Object.keys(per).forEach(s=>perV[s]=Math.round(100*per[s][0]/per[s][1]));
  LT.uitslag={totaal,goed,n,perV};
  try{ if(typeof S!=='undefined'&&S&&S.naam){ const r={eid:eid(),tijd:Date.now(),soort:t.kijk?'Kijktoets':'Luistertoets',examen:t.id,niveau:t.niv,totaal,perDomein:{K:totaal},perVaardigheid:perV,modus:LT.modus,geslaagd:totaal>=70,duurMin:Math.round((Date.now()-LT.start)/60000),terug:[]};
    S.toetsen=(S.toetsen||[]).concat([r]); event(Object.assign({t:'toets'},r)); bewaar() } }catch(e){}
  go('ltUitslag');
}
SCHERMEN.ltUitslag=function(){
  if(!LT||!LT.uitslag) return SCHERMEN.luistertoets();
  const t=LT.t, u=LT.uitslag, lijst=t.kijk?ltKijk():LUISTERTOETSEN, i=lijst.indexOf(t), hoger=lijst.find(x=>x.niv>t.niv), lager=lijst.slice().reverse().find(x=>x.niv<t.niv);
  const zwak=Object.keys(u.perV).filter(s=>u.perV[s]<70).sort((a,b)=>u.perV[a]-u.perV[b]);
  const kop=u.totaal>=85?`Sterk! Luisteren op ${t.ref}-niveau gaat je goed af.`:u.totaal>=70?`Goed. Je luistert op ${t.ref}-niveau.`:u.totaal>=50?`Bijna. Op ${t.ref}-niveau valt nog wat te winnen.`:`Dit niveau is nog pittig. Oefen eerst een niveau lager.`;
  return `<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">${esc(t.naam)} · ${esc(t.ref)}${LT.modus==='oefen'?' · oefenen':''}</span>
   <div class="cijfer ${u.totaal>=70?'vold':''}">${u.totaal}%</div><h2>${esc(kop)}</h2><p class="zacht">${u.goed} van de ${u.n} vragen goed.</p>
   <div style="text-align:left;margin:16px auto;max-width:440px"><span class="eyebrow">Per vaardigheid</span>${Object.keys(u.perV).map(s=>`<div class="minirij"><span>${esc(LT_VAARDIGHEDEN[s].naam)}</span>${balk(u.perV[s],'#1b8fb0')}<b>${u.perV[s]}%</b></div>`).join('')}</div>
   ${zwak.length?`<div class="kaart lttip" style="text-align:left"><b>Zo word je beter</b>${zwak.slice(0,2).map(s=>`<p class="klein"><b>${esc(LT_VAARDIGHEDEN[s].naam)}:</b> ${esc(LT_VAARDIGHEDEN[s].tip)}</p>`).join('')}</div>`:''}
   <p class="zacht klein">Een indicatie: wij rekenen met 70% goed voor het ERK-niveau. Het is geen officiële Cito- of Cambridge-uitslag.</p>
   <div class="voet" style="justify-content:center;flex-wrap:wrap">${LT.modus==='toets'?`<button class="knop" onclick="go('ltTerugkijk')">Bekijk antwoorden en tekst</button>`:''}${u.totaal>=80&&hoger?`<button class="knop zacht" onclick="ltStart('${hoger.id}','toets')">Probeer ${esc(hoger.ref)}</button>`:''}${u.totaal<50&&lager?`<button class="knop zacht" onclick="ltStart('${lager.id}','oefen')">Oefen ${esc(lager.ref)}</button>`:''}<button class="knop zacht" onclick="LT=null;go('luistertoets')">Naar de luistertoetsen</button></div></div></div>`;
};
// na de toets: alle vragen met het goede antwoord, de uitleg en de tekst
SCHERMEN.ltTerugkijk=function(){
  if(!LT) return SCHERMEN.luistertoets();
  const t=LT.t;
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('ltUitslag')">← Uitslag</button><h1>Antwoorden</h1></div>
   ${t.fragmenten.map((f,fi)=>`<div class="kaart ltfragment" style="margin-top:14px"><div class="ltkop">${f.scene?'':`<span class="ltbeeld" aria-hidden="true">${f.beeld}</span>`}<div><span class="eyebrow" style="color:var(--knop)">${fi+1}. ${esc(f.titel)}</span><p class="ltsituatie">${esc(f.situatie)}</p></div></div>${f.scene?ltScene(f):''}
     <ol class="ltvragen">${f.vragen.map((q,qi)=>ltVraagHtml(fi,qi,q,t,true)).join('')}</ol>
     <details class="ltdetails"><summary>Lees wat je hoorde</summary>${ltTranscript(f)}</details>
     <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="ltLuisterTerug(${fi})">▶ Luister nog eens</button></div></div>`).join('')}
   <div class="voet" style="justify-content:center"><button class="knop" onclick="LT=null;go('luistertoets')">Naar de luistertoetsen</button></div></div>`;
};
function ltLuisterTerug(fi){ if(!LT) return; stopVoorlezen(); try{ ontgrendelAudio() }catch(e){} const oud=LT.modus; LT.modus='oefen'; ltSpeelFragment(LT.t.fragmenten[fi]).then(()=>{ if(LT) LT.modus=oud }) }
// na het tekenen van het fragmentscherm: lezen, aftellen en afspelen starten
const _ltGo=go;
go=function(naam,p){ _ltGo(naam,p); if(naam==='ltFragment') ltFragmentGeladen() };
