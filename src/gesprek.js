// ===== Gesprekken en spreekkaarten: spreken en gesprekken voeren, zonder AI (stap 3 van "Engels volledig") =====
// Inhoud: src/inhoud/f5-gesprekken.js. Twee onderdelen:
//  - Gesprek: een personage zegt iets met een eigen stem. Jij ziet wat je wilt zeggen (in het Nederlands) en kiest of zegt
//    het passende Engelse antwoord. Een fout antwoord krijgt eigen uitleg en je probeert het opnieuw. Aan het eind hoor je
//    het hele gesprek terug, met twee stemmen.
//  - Spreekkaart: zoals bij een mondeling of Cambridge Speaking. De examinator stelt vragen, jij antwoordt hardop binnen de tijd.
//    Opnemen kan als de microfoon mag; de opname blijft op dit apparaat en wordt nooit verstuurd. Daarna luister je terug,
//    hoor je een voorbeeldantwoord en vink je de checklist af.
// Opslag: S.gesp = {id:{u:tijd, b:beste score}}. Geen namen, geen opnames, alleen getallen.
const gspStaat=()=>{ if(!S.gesp||typeof S.gesp!=='object') S.gesp={}; return S.gesp };
const gspMicKan=()=>typeof micAan==='function'&&micAan();
const gspOpnemenKan=()=>typeof navigator!=='undefined'&&navigator.mediaDevices&&typeof MediaRecorder!=='undefined'&&typeof micToegestaan==='function'&&micToegestaan();
function gspRegel(stem,t,naam){ return {stem,t,naam:naam||''} }
function gspSpeel(regels,niv){ stopVoorlezen(); try{ ontgrendelAudio() }catch(e){} return ltSpeelRegels(regels,gespTempo(niv),1) }
function gspBewaar(id,score){ const st=gspStaat(), oud=st[id]; st[id]={u:Date.now(),b:Math.max(score,oud&&oud.b||0)}; bewaar() }

// ----- overzicht -----
SCHERMEN.gesprekken=function(){
  const n=S&&S.niv||5, st=gspStaat();
  if(n<3) return `<div class="wrap smal"><div class="top"><h1>Spreken</h1></div><div class="kaart"><p>Gesprekken voeren begint vanaf groep 5. In groep 3 en 4 oefen je spreken door te luisteren en na te zeggen, bij Spreken op je dashboard.</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="go('home')">Naar het dashboard</button></div></div></div>`;
  const label=x=>x.niv>n+1?' · pittig':x.niv<n-2?' · makkelijk':'';
  const kaart=(x,klik,soort)=>{ const r=st[x.id]; return `<button class="verder" onclick="${klik}"><b>${x.beeld} ${esc(x.titel)}</b><small>${esc(x.ref)} · niveau ${x.niv}${label(x)}${soort?' · '+esc(soort):''}${r?` · beste ${r.b}%`:''}</small><span>›</span></button>` };
  const pas=l=>l.filter(x=>x.niv<=n+1), meer=l=>l.filter(x=>x.niv>n+1);
  const gl=GESPREKKEN, sk=n>=5?SPREEKKAARTEN:[];
  return `<div class="wrap smal"><div class="top"><h1>Spreken</h1></div>
   <p>Oefen echte gesprekken: een personage praat tegen je en jij antwoordt. ${gspMicKan()?'Je kunt je antwoord kiezen of hardop zeggen.':'Je kiest wat je terugzegt. Zeg het daarna ook hardop: zo onthoud je het het best.'}</p>
   <div class="kaart"><h3 class="kaartkop">Gesprekken</h3>${pas(gl).map(g=>kaart(g,`gspStart('${g.id}')`)).join('')||'<p class="zacht">Nog geen gesprekken op jouw niveau.</p>'}
    ${meer(gl).length?`<details class="ltdetails"><summary>Moeilijkere gesprekken</summary>${meer(gl).map(g=>kaart(g,`gspStart('${g.id}')`)).join('')}</details>`:''}</div>
   ${sk.length?`<div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Spreekkaarten</h3><p class="zacht klein">Zoals bij een mondeling: de examinator stelt vragen en jij praat zelf, binnen de tijd.</p>${pas(sk).map(s=>kaart(s,`skStart('${s.id}')`,s.deel)).join('')}
    ${meer(sk).length?`<details class="ltdetails"><summary>Moeilijkere spreekkaarten</summary>${meer(sk).map(s=>kaart(s,`skStart('${s.id}')`,s.deel)).join('')}</details>`:''}</div>`:''}
   <div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Zo word je beter in spreken</h3><ul class="klein"><li>Zeg niet alleen yes of no: geef altijd een stukje extra.</li><li>Weet je een woord niet? Omschrijf het: <i lang="en">It's a thing you use to…</i></li><li>Even nadenken mag. Zeg dan <i lang="en">Let me think…</i> of <i lang="en">Well…</i></li><li>Fouten maken hoort erbij. Doorpraten is belangrijker dan perfect zijn.</li></ul></div></div>`;
};

// ----- gesprek -----
let GSP=null;
function gspStart(id){
  const g=GESPREKKEN.find(x=>x.id===id); if(!g) return;
  try{ ontgrendelAudio() }catch(e){}
  GSP={g,i:0,log:[],eerste:0,fouten:{},fase:'luister',keuzes:null,fb:'',start:Date.now()};
  go('gesprek'); gspBeurt();
}
function gspKeuzes(b){ return shuffle(b.k.map((x,j)=>{ const [t,fb]=x.split('§'); return {t,fb:fb||'',goed:j===0} })) }
function gspBeurt(){
  if(!GSP) return; const g=GSP.g, b=g.beurten[GSP.i];
  GSP.log.push({wie:'p',t:b.p}); GSP.fase='luister'; GSP.keuzes=gspKeuzes(b); GSP.fb=''; GSP.mis=new Set(); gspToon();
  const mijn=GSP; gspSpeel([gspRegel(g.partner.stem,b.p,g.partner.naam)],g.niv).then(()=>{ if(GSP!==mijn||GSP.fase!=='luister') return; GSP.fase='kies'; gspToon() });
}
function gspNuKiezen(){ if(!GSP||GSP.fase!=='luister') return; stopVoorlezen(); GSP.fase='kies'; gspToon() }
function gspHerhaal(){ if(!GSP) return; const g=GSP.g, b=g.beurten[GSP.i]; if(b) gspSpeel([gspRegel(g.partner.stem,b.p,g.partner.naam)],g.niv) }
function gspKies(j){
  if(!GSP||GSP.fase!=='kies') return; const k=GSP.keuzes[j]; if(!k) return;
  if(!k.goed){ GSP.mis.add(j); GSP.fouten[GSP.i]=true; GSP.fb=k.fb; gspToon(); return }
  if(!GSP.fouten[GSP.i]) GSP.eerste++;
  const g=GSP.g; GSP.log.push({wie:'j',t:k.t}); GSP.fase='zeg'; GSP.fb=''; gspToon();
  const mijn=GSP;
  gspSpeel([gspRegel(g.jij,k.t,'')],g.niv).then(()=>{ if(GSP!==mijn) return; gspVolgende() });
}
function gspVolgende(){
  if(!GSP) return; GSP.i++;
  if(GSP.i<GSP.g.beurten.length) return gspBeurt();
  const g=GSP.g; GSP.log.push({wie:'p',t:g.slot}); GSP.fase='slot'; gspToon();
  const mijn=GSP; gspSpeel([gspRegel(g.partner.stem,g.slot,g.partner.naam)],g.niv).then(()=>{ if(GSP!==mijn) return; gspKlaar() });
}
function gspKlaar(){
  if(!GSP||GSP.fase==='klaar') return; stopVoorlezen();
  const n=GSP.g.beurten.length; GSP.score=Math.round(100*GSP.eerste/n); GSP.fase='klaar';
  try{ gspBewaar(GSP.g.id,GSP.score) }catch(e){}
  gspToon();
}
function gspTerugluisteren(){
  if(!GSP) return; const g=GSP.g, r=[];
  g.beurten.forEach(b=>{ r.push(gspRegel(g.partner.stem,b.p,g.partner.naam)); r.push(gspRegel(g.jij,b.k[0].split('§')[0],'')) });
  r.push(gspRegel(g.partner.stem,g.slot,g.partner.naam)); gspSpeel(r,g.niv);
}
function gspStoppen(){ stopVoorlezen(); try{ if(GSP_HERK) GSP_HERK.abort() }catch(e){} GSP=null; go('gesprekken') }
// hardop zeggen: de spraakherkenning vergelijkt wat je zei met alle keuzes
let GSP_HERK=null;
function gspZeg(){
  if(!GSP||GSP.fase!=='kies'||!Spraak) return; stopVoorlezen();
  try{ if(GSP_HERK) GSP_HERK.abort() }catch(e){}
  const r=new Spraak(); GSP_HERK=r; r.lang='en-GB'; r.interimResults=false; r.maxAlternatives=5; r.continuous=false;
  const st=$('#gspStatus'), kn=$('#gspZegKnop'); if(kn){ kn.disabled=true; kn.textContent='🎙️ Ik luister…' } if(st) st.textContent='Spreek nu.';
  r.onresult=e=>{
    const alts=[...e.results[0]].map(x=>x.transcript); if(!GSP||GSP.fase!=='kies') return;
    const score=GSP.keuzes.map(k=>Math.max(...alts.map(a=>zegScore(a,k.t))));
    const best=score.indexOf(Math.max(...score)), k=GSP.keuzes[best];
    if(k.goed&&score[best]>=ZEG_GRENS-1e-9){ melding('Goed gezegd!'); gspKies(best); return }
    if(!k.goed&&score[best]>=ZEG_GRENS-1e-9){ gspKies(best); return }
    if(st) st.textContent=`Ik hoorde: "${alts[0]||''}". Dat herkende ik niet goed. Probeer het nog een keer, of kies hieronder.`;
  };
  r.onerror=e=>{ if(st) st.textContent=e.error==='no-speech'?'Ik hoorde niets. Probeer het nog een keer, iets harder.':'Dat lukte niet. Kies je antwoord hieronder.';
    if(e.error==='not-allowed'||e.error==='service-not-allowed'){ S.micUit=true; S.micUitT=Date.now(); bewaar(false) } };
  r.onend=()=>{ const kn2=$('#gspZegKnop'); if(kn2){ kn2.disabled=false; kn2.textContent='🎤 Zeg het' } };
  try{ r.start() }catch(e){ if(st) st.textContent='Dat lukte niet. Kies je antwoord hieronder.' }
}
function gspToon(){ if(scherm==='gesprek') go('gesprek') }
const gspBel=(x,g)=>x.wie==='p'?`<div class="gspbel gspp"><b>${esc(g.partner.naam)}</b><span lang="en">${esc(x.t)}</span></div>`:`<div class="gspbel gspj"><b>Jij</b><span lang="en">${esc(x.t)}</span></div>`;
SCHERMEN.gesprek=function(){
  if(!GSP) return SCHERMEN.gesprekken();
  const g=GSP.g, b=g.beurten[GSP.i];
  const kop=`<div class="top"><button class="terug" onclick="gspStoppen()">← Stoppen</button><h1>${g.beeld} ${esc(g.titel)}</h1></div>`;
  if(GSP.fase==='klaar'){
    const s=GSP.score, zin=s===100?'Perfect! Je wist steeds meteen wat je moest zeggen.':s>=75?'Goed gedaan! Bijna alles in één keer goed.':s>=50?'Netjes. Speel het nog een keer, dan gaat het vlotter.':'Dit gesprek is nog lastig. Speel het nog een keer en lees de uitleg goed.';
    return `<div class="wrap smal">${kop}<div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">${esc(g.ref)} · niveau ${g.niv}</span><div class="cijfer ${s>=70?'vold':''}">${s}%</div><h2>${esc(zin)}</h2>
     <p class="zacht">${GSP.eerste} van de ${g.beurten.length} beurten in één keer goed.</p>
     <div class="gsplog" style="text-align:left">${GSP.log.map(x=>gspBel(x,g)).join('')}</div>
     <p class="klein">Tip: lees het gesprek hardop, samen met iemand. Jij bent <b>Jij</b>, de ander is ${esc(g.partner.naam)}.</p>
     <div class="voet" style="justify-content:center;flex-wrap:wrap"><button class="knop zacht" onclick="gspTerugluisteren()">▶ Luister het hele gesprek</button><button class="knop zacht" onclick="gspStart('${g.id}')">Nog een keer</button><button class="knop" onclick="GSP=null;go('gesprekken')">Naar Spreken</button></div></div></div>`;
  }
  const keuze=GSP.fase==='kies'&&b?`<div class="kaart gspbeurt"><span class="eyebrow">Wat zeg je terug?</span><p class="gspdoel">${esc(b.n)}</p>
     ${gspMicKan()?`<div class="zegblok"><button type="button" class="knop zegknop" id="gspZegKnop" onclick="gspZeg()">🎤 Zeg het</button><p class="zacht klein" id="gspStatus">Zeg je antwoord hardop in het Engels, of kies hieronder.</p></div>`:''}
     <div class="gspkeuzes">${GSP.keuzes.map((k,j)=>`<button class="optie${GSP.mis.has(j)?' fout':''}" lang="en" ${GSP.mis.has(j)?'disabled':''} onclick="gspKies(${j})">${esc(k.t)}</button>`).join('')}</div>
     ${GSP.fb?`<div class="fb fout" role="status"><b>Niet passend.</b> ${esc(GSP.fb)} Probeer het nog een keer.</div>`:''}</div>`:'';
  const wacht=GSP.fase==='luister'?`<div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="gspNuKiezen()">Ik heb het gehoord</button></div>`:'';
  return `<div class="wrap smal">${kop}
   <div class="kaart"><p class="ltsituatie"><b>Situatie:</b> ${esc(g.situatie)}</p><p class="zacht klein"><b>Doel:</b> ${esc(g.doel)}</p>
    <div class="gspvoortgang">Beurt ${Math.min(GSP.i+1,g.beurten.length)} van ${g.beurten.length}</div></div>
   <div class="gsplog" aria-live="polite">${GSP.log.map(x=>gspBel(x,g)).join('')}</div>
   ${wacht}${keuze}
   ${GSP.fase==='kies'?`<div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="gspHerhaal()">▶ Nog eens horen</button></div>`:''}</div>`;
};

// ----- spreekkaart -----
let SK=null;
function skStart(id){
  const s=SPREEKKAARTEN.find(x=>x.id===id); if(!s) return;
  try{ ontgrendelAudio() }catch(e){}
  SK={s,i:-1,fase:'intro',opnames:[],vink:{},timer:null,rest:0,rec:null,stream:null};
  go('spreekkaart');
}
async function skVraag(){
  if(!SK) return; SK.i++; skStopOpname();
  if(SK.i>=SK.s.vragen.length){ SK.fase='terug'; skStopStream(); return go('spreekkaart') }
  SK.fase='vraag'; go('spreekkaart');
  const mijn=SK; await gspSpeel([gspRegel('gbV2',SK.s.vragen[SK.i],'Examiner')],SK.s.niv);
  if(SK!==mijn||SK.fase!=='vraag') return;
  SK.fase='praat'; SK.rest=SK.s.tijd; go('spreekkaart'); skOpnemen();
  clearInterval(SK.timer); SK.timer=setInterval(()=>{ if(!SK) return; SK.rest--; const el=$('#skTijd'); if(el) el.textContent=SK.rest; if(SK.rest<=0) skVraag() },1000);
}
function skHerhaalVraag(){ if(SK&&SK.i>=0) gspSpeel([gspRegel('gbV2',SK.s.vragen[SK.i],'Examiner')],SK.s.niv) }
async function skOpnemen(){
  if(!SK||!SK.opnemen) return;
  try{
    if(!SK.stream) SK.stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(!SK||SK.fase!=='praat') return;
    const delen=[], rec=new MediaRecorder(SK.stream), i=SK.i; SK.rec=rec;
    rec.ondataavailable=e=>{ if(e.data&&e.data.size) delen.push(e.data) };
    rec.onstop=()=>{ if(SK&&delen.length) SK.opnames[i]=URL.createObjectURL(new Blob(delen,{type:rec.mimeType||'audio/webm'})) };
    rec.start();
  }catch(e){ if(SK){ SK.opnemen=false; melding('Opnemen lukt niet op dit apparaat. Praat gewoon hardop.') } }
}
function skStopOpname(){ if(!SK) return; clearInterval(SK.timer); try{ if(SK.rec&&SK.rec.state!=='inactive') SK.rec.stop() }catch(e){} SK.rec=null }
function skStopStream(){ if(SK&&SK.stream){ try{ SK.stream.getTracks().forEach(t=>t.stop()) }catch(e){} SK.stream=null } }
function skBegin(opnemen){ if(!SK) return; SK.opnemen=!!opnemen&&gspOpnemenKan(); skVraag() }
function skSpeelOpname(i){ if(!SK||!SK.opnames[i]) return; stopVoorlezen(); try{ const a=new Audio(SK.opnames[i]); a.play() }catch(e){} }
function skModel(i){ if(SK) gspSpeel([gspRegel('gbM2',SK.s.model[i],'')],SK.s.niv) }
function skVink(j){ if(!SK) return; SK.vink[j]=!SK.vink[j] }
function skKlaar(){
  if(!SK) return; const n=SK.s.punten.length, v=Object.values(SK.vink).filter(Boolean).length;
  try{ gspBewaar(SK.s.id,Math.round(100*v/n)) }catch(e){}
  melding(v===n?'Top! Alles van de checklist gelukt.':`Je vinkte ${v} van de ${n} punten aan. Probeer de rest de volgende keer.`);
  skStoppen();
}
function skStoppen(){ stopVoorlezen(); skStopOpname(); skStopStream(); if(SK) SK.opnames.forEach(u=>{ try{ URL.revokeObjectURL(u) }catch(e){} }); SK=null; go('gesprekken') }
SCHERMEN.spreekkaart=function(){
  if(!SK) return SCHERMEN.gesprekken();
  const s=SK.s, kop=`<div class="top"><button class="terug" onclick="skStoppen()">← Stoppen</button><h1>${s.beeld} ${esc(s.titel)}</h1></div>`;
  if(SK.fase==='intro') return `<div class="wrap smal">${kop}<div class="kaart"><span class="eyebrow" style="color:var(--knop)">${esc(s.deel)} · ${esc(s.ref)}</span>
    <p>${esc(s.opdracht)}</p><p class="zacht klein">Je krijgt ${s.vragen.length} vragen. Na elke vraag heb je ${s.tijd} seconden om te antwoorden. Praat hardop, ook als je alleen bent.</p>
    <span class="eyebrow">Hier let je op</span><ul class="klein">${s.punten.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
    ${gspOpnemenKan()?`<p class="zacht klein">Als je opneemt, kun je jezelf straks terugluisteren. De opname blijft op dit apparaat en wordt nergens naartoe gestuurd.</p>`:''}
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap">${gspOpnemenKan()?`<button class="knop" onclick="skBegin(true)">🎙️ Start en neem op</button><button class="knop zacht" onclick="skBegin(false)">Start zonder opnemen</button>`:`<button class="knop" onclick="skBegin(false)">Start</button>`}</div></div></div>`;
  if(SK.fase==='vraag'||SK.fase==='praat'){
    const q=s.vragen[SK.i];
    return `<div class="wrap smal">${kop}<div class="kaart mid"><span class="eyebrow">Vraag ${SK.i+1} van ${s.vragen.length}</span>
     <p class="gspdoel" lang="en">${esc(q)}</p>
     ${SK.fase==='praat'?`<div class="sktijd"><span id="skTijd">${SK.rest}</span><small>seconden</small></div><p>${SK.opnemen?'🔴 Opname loopt. ':''}Antwoord nu hardop.</p>`:'<p class="zacht">Luister naar de vraag…</p>'}
     <div class="voet" style="justify-content:center;flex-wrap:wrap"><button class="knop zacht klein" onclick="skHerhaalVraag()">▶ Vraag nog eens</button>${SK.fase==='praat'?`<button class="knop" onclick="skVraag()">${SK.i+1<s.vragen.length?'Klaar, volgende vraag':'Klaar'}</button>`:''}</div></div></div>`;
  }
  return `<div class="wrap smal">${kop}<div class="kaart"><h2>Terugkijken</h2><p class="zacht">${SK.opnames.some(Boolean)?'Luister naar jezelf en vergelijk met het voorbeeld. ':'Vergelijk wat je zei met het voorbeeld. '}Een voorbeeld is één goede manier; jouw antwoord mag anders zijn.</p></div>
   ${s.vragen.map((q,i)=>`<div class="kaart" style="margin-top:12px"><span class="eyebrow">Vraag ${i+1}</span><p lang="en"><b>${esc(q)}</b></p>
     <details class="ltdetails"><summary>Voorbeeldantwoord</summary><p lang="en">${esc(s.model[i])}</p></details>
     <div class="voet" style="justify-content:flex-start;flex-wrap:wrap">${SK.opnames[i]?`<button class="knop zacht klein" onclick="skSpeelOpname(${i})">▶ Mijn antwoord</button>`:''}<button class="knop zacht klein" onclick="skModel(${i})">▶ Voorbeeld</button></div></div>`).join('')}
   <div class="kaart" style="margin-top:12px"><h3 class="kaartkop">Checklist: wat lukte?</h3>${s.punten.map((p,j)=>`<label class="skvink"><input type="checkbox" onchange="skVink(${j})" ${SK.vink[j]?'checked':''}> ${esc(p)}</label>`).join('')}
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="skKlaar()">Klaar</button><button class="knop zacht" onclick="skStart('${s.id}')">Nog een keer</button></div></div></div>`;
};
// bij weggaan: stoppen met opnemen en de microfoon vrijgeven
const _gspGo=go;
go=function(naam,p){ if(SK&&naam!=='spreekkaart'){ skStopOpname(); skStopStream() } if(GSP&&naam!=='gesprek'){ try{ if(GSP_HERK) GSP_HERK.abort() }catch(e){} } _gspGo(naam,p);
  if(naam==='gesprek'){ const k=document.querySelector('.gspbeurt')||document.querySelector('.gsplog .gspbel:last-child'); if(k&&k.scrollIntoView) try{ k.scrollIntoView({block:'center'}) }catch(e){} } };
