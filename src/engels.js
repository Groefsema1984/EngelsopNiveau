// ===== Engels op Niveau: spreken met de microfoon (vorm 'zeg') en de ERK-meter per vaardigheid =====
// Spreken: de leerling hoort een Engelse zin of woord, drukt op de microfoon en zegt het na (of geeft antwoord).
// De spraakherkenning van de browser (Chrome, Edge, Safari) zet het gesprokene om in tekst; de app vergelijkt die tekst
// met wat er gezegd moest worden. Let op privacy: de audio gaat naar de spraakdienst van de browsermaker
// (Apple in Safari op iPad en iPhone, Google in Chrome en op Android, Microsoft in Edge).
// Daarom: op school staat de microfoon uit tot de school hem aanzet (klasinstelling 'microfoon' in het docentendashboard).
// Thuis staat hij uit tot de ouder hem in het portaal aanzet (besluit Sander 22-12). De leerling kan hem zelf altijd uitzetten.
// Zonder microfoon krijgt de leerling hetzelfde leerdoel als meerkeuze, met daarna een kaartje "Zeg het hardop" (zie onder).
const Spraak = (typeof window!=='undefined')&&(window.SpeechRecognition||window.webkitSpeechRecognition)||null;
const spraakKan = () => !!Spraak;
function micToegestaan(){
  if(typeof S==='undefined'||!S) return false;
  if(S.micUit) return false;                                         // leerling of ouder zette hem uit
  return micMag();
}
// mag de microfoon aan volgens school of ouder (los van de eigen uitknop van het kind)?
function micMag(){
  if(typeof S==='undefined'||!S) return false;
  if(S.klasinst&&S.klasinst.microfoon!==undefined) return !!S.klasinst.microfoon;   // de school beslist
  if(S.demo||DEV) return true;                                       // demo en testmodus: aan
  // thuis (besluit Sander 22-12, thread 19): standaard uit; aan alleen als de ouder het in het portaal aanzet
  // (steun.spreken van de server bij koppelen en elke sync, zie spreekVanServer hieronder)
  if(S.gezin) return S.spreekOuder===true;
  return false;                                                      // zonder ouderaccount of schoolaccount zonder instelling: uit
}
const micAan = () => spraakKan()&&micToegestaan();
// Accountscherm: het kind kan spreken met de microfoon zelf uit- en weer aanzetten (alleen als school of ouder het toestaat).
function micKaartHtml(){
  if(!S||!spraakKan()) return '';
  if(!micMag()) return `<div class="kaart micKaart"><p style="margin:0"><b>Spreken met de microfoon</b> staat uit.</p><p class="klein zacht" style="margin-bottom:0">${S.school||S.klasinst?'Je docent kan het voor de klas aanzetten.':'Vraag je ouder om hardop spreken aan te zetten.'} Je oefent nu hardop met een kaartje.</p></div>`;
  return `<div class="kaart micKaart"><label class="steunvink"><input type="checkbox" id="micVink" ${S.micUit?'':'checked'} onchange="zetMic(this.checked)"> <b>Spreken met de microfoon</b></label><p class="klein zacht" style="margin-bottom:0">Zet je dit uit, dan krijg je dezelfde opgaven met keuzes, en daarna oefen je hardop.</p></div>`;
}
(function(){ if(typeof SCHERMEN==='undefined'||typeof SCHERMEN.account!=='function') return; const oud=SCHERMEN.account;
  SCHERMEN.account=function(){ const h=oud.apply(this,arguments); try{ return String(h).replace('<h1>Account</h1>','<h1>Account</h1>'+micKaartHtml()) }catch(e){ return h } } })();
// steun.spreken uit het ouderportaal (thread 13): de ouder zet hardop spreken per kind aan of uit. Ontbreekt het veld, dan blijft het uit.
function spreekVanServer(st){ if(!S||!st||typeof st!=='object') return; const nu=st.spreken===true; if(S.spreekOuder===nu) return; S.spreekOuder=nu; try{ localStorage.setItem(KEY,JSON.stringify(S)) }catch(e){} }
(function(){ if(typeof steunVanServer!=='function') return; const oud=steunVanServer; steunVanServer=function(st){ const r=oud.apply(this,arguments); try{ spreekVanServer(st) }catch(e){} return r } })();
// keuring 16 (laag punt): bij samenvoegen met de staat van een ander apparaat telt de nieuwste keuze voor spreken aan/uit,
// ook als de rest van die staat nieuwer is (micUitT = moment van de laatste keuze). mergeStaat zelf (core.js) blijft gelijk.
if(typeof mergeStaat==='function'){ const _mergeStaatMic=mergeStaat;
  mergeStaat=function(p,q){ const m=_mergeStaatMic(p,q); const a=p&&p.micUitT||0, b=q&&q.micUitT||0;
    if(a||b){ const w=a>=b?p:q; m.micUit=!!w.micUit; m.micUitT=Math.max(a,b) } return m } }
function zetMic(aan){ S.micUit=!aan; S.micUitT=Date.now(); bewaar(false); melding(aan?'Spreken met de microfoon staat aan.':'Spreken met de microfoon staat uit. Je krijgt dezelfde opgaven met keuzes, en daarna oefen je hardop.'); if(scherm==='account') go('account') }

// woorden vergelijken: hoeveel woorden van de doelzin zitten (in volgorde) in wat de herkenning hoorde?
const ENGELS_GETAL={'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine','10':'ten','11':'eleven','12':'twelve','20':'twenty'};
function zegNorm(s){
  return String(s||'').toLowerCase().replace(/[’‘`´]/g,"'").replace(/<[^>]+>/g,' ')
    .replace(/\b(\d+)\b/g,(m,x)=>ENGELS_GETAL[x]||x)
    .replace(/\b(i'm)\b/g,'i am').replace(/\b(you're)\b/g,'you are').replace(/\b(it's)\b/g,'it is').replace(/\b(he's)\b/g,'he is').replace(/\b(she's)\b/g,'she is')
    .replace(/\b(don't)\b/g,'do not').replace(/\b(doesn't)\b/g,'does not').replace(/\b(can't)\b/g,'cannot').replace(/\bcan not\b/g,'cannot').replace(/\b(what's)\b/g,'what is').replace(/\b(let's)\b/g,'let us').replace(/\b(i'd)\b/g,'i would').replace(/\b(that's)\b/g,'that is').replace(/\b(isn't)\b/g,'is not')
    .replace(/[^a-z' ]+/g,' ').replace(/\s+/g,' ').trim();
}
function zegScore(gehoord,doel){
  const a=zegNorm(gehoord).split(' ').filter(Boolean), b=zegNorm(doel).split(' ').filter(Boolean); if(!b.length) return 0;
  // langste gemeenschappelijke deelrij (volgorde telt mee, een woord erbij of eraf mag)
  const d=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++) d[i][j]=a[i-1]===b[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);
  return d[a.length][b.length]/b.length;
}
const ZEG_GRENS = .75;   // 75% van de woorden goed herkend = goed (de herkenning maakt zelf ook fouten)

// het leerdoel krijgt de vorm 'zeg' als het een zeg-functie heeft en de microfoon aan staat
const _vormenEngels=vormen;
let _geenZeg=false;
vormen=function(ld){ const v=_vormenEngels(ld); if(ld.zeg&&micAan()&&!_geenZeg) v.push('zeg','zeg','zeg'); return v };
const _maakItemEngels=maakItem;
maakItem=function(id,opt={}){
  const ld=LD[id];
  if(opt.vorm==='zeg'&&(!ld.zeg||!micAan())) opt=Object.assign({},opt,{vorm:ld.opties?'mc':undefined});
  // in de instaptoets en de niveautoets: geen microfoon (dan meerkeuze), want daar moet het voor iedereen gelijk zijn
  _geenZeg=['toets','instap'].includes(opt.bron); let it; try{ it=_maakItemEngels(id,opt) } finally { _geenZeg=false }
  if(it.vorm==='zeg'){ it.zeg=ld.zeg(it.v); it.dictee=it.zeg.horen||''; }
  return it;
};
TREDE_LABEL.zeg='Zeg het in het Engels';
const _itemHtmlEngels=itemHtml;
itemHtml=function(it){
  if(it.vorm!=='zeg') return _itemHtmlEngels(it);
  const z=it.zeg;
  return `${tekstBlok(it)}<div class="vraag">${z.opdracht}</div>${z.toon?`<div class="zegdoel" lang="en">${esc(z.toon)}</div>`:''}${z.nl?`<p class="zacht">${z.nl}</p>`:''}${dicteeKnop(it)}
    <div class="zegblok"><button type="button" class="knop groot zegknop" id="zegKnop" onclick="zegStart()">🎤 Druk en spreek</button>
    <p class="zacht klein" id="zegStatus">Druk op de knop en zeg het hardop in het Engels.</p><div id="zegGehoord" class="zeggehoord" lang="en"></div>
    <button type="button" class="knop zacht klein" onclick="zegOverslaan()">Ik kan nu niet praten</button></div>`;
};
let zegHerkenner=null;
function zegStart(){
  if(!Q||Q.klaar||!Spraak) return;
  try{ stopVoorlezen() }catch(e){}
  try{ if(zegHerkenner) zegHerkenner.abort() }catch(e){}
  const r=new Spraak(); zegHerkenner=r; r.lang='en-GB'; r.interimResults=false; r.maxAlternatives=5; r.continuous=false;
  const knop=$('#zegKnop'), st=$('#zegStatus'); if(knop){ knop.disabled=true; knop.textContent='🎙️ Ik luister…' } if(st) st.textContent='Spreek nu.';
  r.onresult=e=>{ const alts=[...e.results[0]].map(x=>x.transcript); Q.zegAlts=alts; Q.zegTekst=alts[0]||'';
    const g=$('#zegGehoord'); if(g) g.textContent='Ik hoorde: "'+Q.zegTekst+'"'; if(st) st.textContent='Klopt dit? Kies Zeker of Twijfel. Of druk nog een keer op de microfoon.' };
  r.onerror=e=>{ if(st) st.textContent=e.error==='not-allowed'||e.error==='service-not-allowed'?'De microfoon mag niet gebruikt worden. Kies "Ik kan nu niet praten".':e.error==='no-speech'?'Ik hoorde niets. Probeer het nog een keer, iets harder.':'Dat lukte niet. Probeer het nog een keer.';
    if(e.error==='not-allowed'||e.error==='service-not-allowed'){ S.micUit=true; S.micUitT=Date.now(); bewaar(false) } };
  r.onend=()=>{ if(knop){ knop.disabled=false; knop.textContent=Q&&Q.zegTekst?'🎤 Nog een keer':'🎤 Druk en spreek' } };
  try{ r.start() }catch(e){ if(st) st.textContent='Dat lukte niet. Probeer het nog een keer.' }
}
function zegOverslaan(){ if(!Q||Q.klaar) return; const it=Q.it; const nieuw=maakItem(it.ld,{seed:it.seed,trede:it.trede,bron:it.bron,vorm:LD[it.ld].opties?'mc':(LD[it.ld].antw?'open':undefined)}); Q={it:nieuw,keuze:null,klaar:false,start:Date.now()};
  if(SES&&SES.blok&&SES.blok[SES.bi]===it) SES.blok[SES.bi]=nieuw; if(SES&&SES.items&&SES.items[SES.i]===it) SES.items[SES.i]=nieuw; go('quiz') }
const _heeftAntwoordEngels=heeftAntwoord;
heeftAntwoord=function(){ if(Q&&Q.it&&Q.it.vorm==='zeg') return !!Q.zegTekst; return _heeftAntwoordEngels() };
const _nakijkEngels=nakijk;
nakijk=function(){
  const it=Q.it; if(it.vorm!=='zeg') return _nakijkEngels();
  const z=it.zeg, doelen=[z.doel].concat(z.ook||[]);
  const beste=Math.max(...(Q.zegAlts||[Q.zegTekst]).map(a=>Math.max(...doelen.map(d=>zegScore(a,d)))));
  // tweede controle 2-1-2027: lijkt wat je zei meer (of even veel) op een foute keuze dan op het doel, dan is het niet goed
  let foutBeste=0; try{ const ld=LD[it.ld]; if(ld&&ld.opties){ const kaal=t=>String(t==null?'':t).replace(/<[^>]+>/g,'').replace(/^@/,'').replace(/\[\[|\]\]/g,'');
    const fs=ld.opties(it.v).filter(o=>o&&!o[1]).map(o=>kaal(o[0])).filter(f=>!doelen.some(d=>zegNorm(d)===zegNorm(f)));
    // vergelijk eerlijk in beide richtingen: een korte foute keuze die helemaal in je zin zit, is niet 'helemaal goed'
    const wl=t=>zegNorm(t).split(' ').filter(Boolean).length||1, sym=(x,y)=>zegScore(x,y)*wl(y)/Math.max(wl(x),wl(y));
    const alts=Q.zegAlts||[Q.zegTekst];
    foutBeste=Math.max(0,...alts.map(x=>Math.max(0,...fs.map(f=>sym(x,f)))));
    foutBeste=foutBeste>=Math.max(0,...alts.map(x=>Math.max(...doelen.map(d=>sym(x,d)))))-1e-9?2:0 } }catch(e){}
  const goed=beste>=ZEG_GRENS-1e-9&&foutBeste<2;
  if(goed){ S.zegGoed=(S.zegGoed||0)+1 }
  // privacy 22-12: de herkende tekst gaat nooit naar de server (een kind kan ook iets anders zeggen). Alleen het doel als het goed was, anders bijna of fout.
  const gegeven=goed?z.doel:(beste>=ZEG_GRENS*0.6?'bijna':'fout');
  return {goed,gegeven,juist:z.doel,fb:goed?'':`Ik hoorde "${esc(Q.zegTekst)}". Het moest zijn: <b lang="en">${esc(z.doel)}</b>. Luister nog een keer en let op elk woord.`,mis:goed?'':'uitspraak'};
};

// ----- Hardop spreken zonder microfoon (grote ronde 22-12, Top 5 stap 3) -----
// Staat de microfoon uit (op school standaard), dan krijgt de leerling een spreekopdracht als meerkeuze. Na het antwoord
// volgt nu een kaartje "Zeg het hardop": luister naar het voorbeeld, zeg het na en vink een korte checklist af.
// Er wordt niets opgenomen en niets nagekeken; het telt niet mee voor het niveau. We bewaren alleen een teller (getal).
const HARDOP_LIJST=['Ik zei alle woorden.','Ik sprak rustig en duidelijk.','Het klonk zoals het voorbeeld.'];
function hardopKan(it){
  if(!it||!LD[it.ld]||!LD[it.ld].zeg||it.vorm==='zeg') return false;
  if(['toets','instap','spiegel'].includes(it.bron)) return false;
  if(typeof micAan==='function'&&micAan()) return false;
  // 1 op de 3 spreekbare opgaven (alle leerdoelen met zeg() zitten in domein M): vaak genoeg om te oefenen, niet na elke vraag
  return (it.seed||0)%3===0;
}
function hardopHtml(it){
  let z; try{ z=LD[it.ld].zeg(it.v) }catch(e){ return '' }
  if(!z||!z.doel) return '';
  Q.hardop=z;
  return `<div class="kaart hardop"><p class="eyebrow">🗣️ Zeg het hardop</p><p>Zeg dit hardop in het Engels: <b lang="en">${esc(z.doel)}</b></p>
    <button type="button" class="knop zacht" onclick="hardopVoorbeeld()">🔊 Luister naar het voorbeeld</button>
    <fieldset class="hardopset"><legend class="klein">Zeg het nog een keer. Wat lukte er?</legend>
    ${HARDOP_LIJST.map(t=>`<label class="hardopvink"><input type="checkbox"> ${t}</label>`).join('')}</fieldset>
    <button type="button" class="knop zacht klein" onclick="hardopKlaar(this)">Klaar</button>
    ${S&&S.gezin&&!micToegestaan()&&!S.micUit?'<p class="klein zacht">Wil je ook met de microfoon oefenen? Vraag je ouder om hardop spreken aan te zetten.</p>':''}
    <p class="klein hardopmelding" role="status" aria-live="polite"></p></div>`;
}
function hardopVoorbeeld(){ try{ if(Q&&Q.hardop) spreek(Q.hardop.doel) }catch(e){} }
function hardopKlaar(knop){
  const k=knop&&knop.closest('.hardop'); if(!k) return;
  const melding=k.querySelector('.hardopmelding');
  const vinken=k.querySelectorAll('.hardopvink input:checked').length;
  if(!vinken){ if(melding) melding.textContent='Zeg het eerst hardop en vink aan wat lukte.'; return }
  try{ S.hardop=(S.hardop||0)+1; bewaar(false) }catch(e){}
  k.querySelectorAll('input,button').forEach(x=>{ x.disabled=true });
  if(melding){ melding.textContent='Goed bezig! Hardop oefenen maakt je spreken sterker.'; melding.tabIndex=-1; melding.focus() }
}
(function(){
  const _fbHardop=toonFeedback;
  toonFeedback=function(it,res){ _fbHardop(it,res);
    try{ if(hardopKan(it)){ const h=hardopHtml(it); const fb=document.getElementById('qfb'); if(h&&fb) fb.insertAdjacentHTML('beforeend',h) } }catch(e){} };
})();

// ----- ERK-meter: per vaardigheid het geschatte ERK-niveau en het doel van de eigen leerweg -----
const ERK_VOLGORDE = ['pre-A1','A1−','A1','A1+','A2−','A2','A2+','B1','B1+','B2','B2+','C1'];
// geschat niveau in een domein: het hoogste niveau (tot en met het huidige) waarop het domein beheerst is (80%) of een diploma heeft
function domNiveauSchatting(dom){
  if(!S||!S.niv) return 0; let best=0;
  for(let n=1;n<=Math.max(S.niv,S.max||0);n++){ const d=DOM[dom]; if(n<(d.vanaf||1)) continue; if(S.diplomas[n]||domB(n,dom)>=DREMPEL) best=n }
  if(!best&&S.plaatsing&&S.plaatsing.profiel&&S.plaatsing.profiel[dom]) best=Math.max(0,S.plaatsing.profiel[dom]-1);
  return best;
}
// ronde 9 (11-12): ook luistertoetsen en schrijf- en spreekopdrachten tellen mee. Alleen getallen uit de eigen voortgang:
// 70% of meer op een toets of opdracht van niveau n telt als bewijs voor niveau n (niet hoger dan het eigen niveau).
const ERK_BEWIJS_GRENS=70;
function erkBewijs(id){
  try{
    if(!S) return 0; const max=Math.max(S.niv||0,S.max||0); let n=0; const neem=v=>{ v=+v||0; if(v>n&&v<=max) n=v };
    const uit=(lijst,st)=>{ if(!lijst||!st||typeof st!=='object') return; lijst.forEach(x=>{ const r=st[x.id]; if(r&&+r.b>=ERK_BEWIJS_GRENS) neem(x.niv) }) };
    if(id==='luisteren') (S.toetsen||[]).forEach(t=>{ if(t&&(t.soort==='Luistertoets'||t.soort==='Kijktoets')&&+t.totaal>=ERK_BEWIJS_GRENS) neem(t.niveau) });
    if(id==='schrijven') uit(typeof SCHRIJFOPDRACHTEN!=='undefined'?SCHRIJFOPDRACHTEN:null,S.schrijf);
    if(id==='spreken') uit(typeof SPREEKKAARTEN!=='undefined'?SPREEKKAARTEN:null,S.gesp);
    if(id==='gesprekken') uit(typeof GESPREKKEN!=='undefined'?GESPREKKEN:null,S.gesp);
    return n;
  }catch(e){ return 0 }
}
function erkVanNiveau(n){ return n<=0?'–':NIVEAUS[Math.min(12,n)-1].erk }
function leerwegVan(klas){ const t=schooltypeVan(klas); return t?t.id:'basisschool' }
function erkKaart(){
  try{
    const lw=leerwegVan(S.klas), doel=ERK_DOEL[lw]; const t=schooltypeVan(S.klas);
    const rijen=ERK_VAARDIGHEDEN.map(v=>{ const n=Math.max(domNiveauSchatting(v.dom),erkBewijs(v.id)); const dn=ERK_NIV[doel[v.id]]||12; const p=Math.max(0,Math.min(100,Math.round(100*n/dn)));
      return `<div class="minirij erkrij" title="${esc(v.naam)}: nu ${erkVanNiveau(n)}, doel ${doel[v.id]}"><span>${esc(v.naam)}</span>${balk(p,DOM[v.dom].k)}<b>${erkVanNiveau(n)}<small> / ${doel[v.id]}</small></b></div>` }).join('');
    return `<div class="kaart"><h3 class="kaartkop">ERK-meter</h3><p class="zacht klein" style="margin:0 0 8px">Waar je nu staat en wat ${t?'het eindexamen '+esc(t.naam):'de basisschool'} vraagt (doel achter de streep).</p>${rijen}<p class="zacht klein" style="margin:8px 0 0">Een schatting op basis van je oefenresultaten, luistertoetsen en schrijf- en spreekopdrachten (70% of meer), geen officiële uitslag.</p></div>`;
  }catch(e){ return '' }
}
// ===== Engels-kolommen voor het leerlingdossier (thread Platform): alleen getallen, geen namen, geen teksten, geen opnames =====
// Bron: de anonieme voortgang S (gesynchroniseerd zoals altijd). Elke kolom: aantal gedaan en gemiddelde beste score (0-100).
function engelsDossier(s){
  s=s||(typeof S!=='undefined'?S:null); if(!s) return null;
  const sam=o=>{ const v=Object.values(o&&typeof o==='object'?o:{}).filter(x=>x&&typeof x.b==='number'); return {n:v.length,gem:v.length?Math.round(v.reduce((a,x)=>a+x.b,0)/v.length):null} };
  const laatste=soort=>{ const t=(s.toetsen||[]).filter(x=>x.soort===soort).slice(-1)[0]; return t?{id:t.examen,pct:t.totaal,niv:t.niveau,tijd:t.tijd}:null };
  return {vak:'engels',luistertoets:laatste('Luistertoets'),kijktoets:laatste('Kijktoets'),gesprekken:sam(s.gesp),schrijven:sam(s.schrijf),examentraining:sam(s.examtr),leesdossier:+s.leesdossier||0};
}
// platte vorm voor de server (afspraak met thread Platform, schoonVak in regels.js): vak.x = {lt,kt,gs,gsg,sc,scg,ex,exg,ld}, gehele getallen
function engelsDossierX(s){
  const d=engelsDossier(s); if(!d) return null;
  const g=(v,max)=>Math.max(0,Math.min(max,Math.round(+v||0))), x={};
  if(d.luistertoets) x.lt=g(d.luistertoets.pct,100);
  if(d.kijktoets) x.kt=g(d.kijktoets.pct,100);
  [['gs','gesprekken'],['sc','schrijven'],['ex','examentraining']].forEach(([k,n])=>{ const o=d[n]; if(o.n){ x[k]=g(o.n,999); x[k+'g']=g(o.gem,100) } });
  if(d.leesdossier) x.ld=g(d.leesdossier,999);
  return Object.keys(x).length?x:null;
}
// opnvak.js (gedeeld met de andere vakken) blijft ongewijzigd: Engels voegt x toe aan het vak-object dat sync2 meestuurt
setTimeout(()=>{ try{ if(typeof opnDossierVak!=='function'||opnDossierVak._engels) return; const oud=opnDossierVak;
  opnDossierVak=function(){ const v=oud(); if(v){ const x=engelsDossierX(); if(x) v.x=x } return v }; opnDossierVak._engels=true }catch(e){} },0);

// ---------- Opschonen: herkende spraak van vóór 22-12 ----------
// Vóór 22-12 kwam bij een 'zeg'-opgave de herkende tekst in de foutenbank en in de outbox.
// Die tekst gaat nooit meer mee. Foutenbank: een 'zeg'-fout die niet het doel, 'bijna' of 'fout' is, wordt 'fout' (elke keer bij laden).
// Eén keer (vlag SPRAAK_SCHOON) ook breder: fout-events en fouten bij leerdoelen met spreken, want spiegel- en
// toetsevents noemen de vraagvorm niet. Een getypt fout antwoord bij zo'n leerdoel wordt dan ook 'fout'.
const SPRAAK_SCHOON='engniveau-spraakschoon-1';
function spraakOpschonenEN(){
  if(!S) return;
  const vast=(g,j)=>g===j||g==='bijna'||g==='fout';
  let breed=false; try{ breed=!localStorage.getItem(SPRAAK_SCHOON) }catch(e){}
  const spreekLd=k=>!!(LD[k]&&LD[k].zeg);
  let anders=false;
  Object.values(S.fb||{}).forEach(f=>{ if(f&&(f.vorm==='zeg'||(breed&&spreekLd(f.ld)))&&!vast(f.gegeven,f.juist)){ f.gegeven='fout'; f.u=Date.now(); anders=true } });
  if(breed){
    try{
      const l=outbox(); let ob=false;
      l.forEach(e=>{ if(e&&e.t==='fout'&&spreekLd(e.leerdoel)&&!vast(e.gegeven,e.juist)){ e.gegeven='fout'; ob=true } });
      if(ob) zetOutbox(l);
      localStorage.setItem(SPRAAK_SCHOON,'1');
    }catch(e){}
  }
  if(anders&&typeof bewaar==='function') bewaar();
}
(function(){ const oud=laad; laad=function(){ const r=oud.apply(this,arguments); try{ spraakOpschonenEN() }catch(e){} return r } })();
