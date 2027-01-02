// ===== Taalsteun: voorlezen (Nederlands én Engels), uitspraak en een woordenlijst met grammaticabegrippen =====
// Voorlezen helpt leerlingen met dyslexie en jonge leerlingen. De app leest Nederlandse tekst met een Nederlandse stem
// (nl-NL) en Engelse tekst met een Britse stem (en-GB, besluit 2-12-2026). Engelse tekst staat in de app altijd in een
// element met lang="en"; zo weet het voorlezen welke stem het moet gebruiken (ook schermlezers gebruiken dit).
// Bij leesopgaven leest de app de Engelse leestekst niet voor: daar is het zelf lezen de oefening.
const WOORDEN = {
  'present simple':'De gewone tegenwoordige tijd: iets wat altijd, vaak of nooit gebeurt. I play, she plays (bij he/she/it een -s).',
  'present continuous':'Iets wat nu, op dit moment bezig is: am/is/are + -ing. I am reading.',
  'past simple':'De verleden tijd voor iets wat afgelopen is, vaak met een tijdstip (yesterday, in 2020): I walked, I went.',
  'present perfect':'have/has + voltooid deelwoord. Iets uit het verleden dat nu nog belangrijk is of nog doorloopt: I have lived here for ten years.',
  'past continuous':'was/were + -ing: iets was bezig toen er iets anders gebeurde. I was cooking when the phone rang.',
  'past perfect':'had + voltooid deelwoord: iets gebeurde vóór iets anders in het verleden. When I arrived, the film had started.',
  'future':'De toekomende tijd: will (voorspelling, besluit nu), going to (plan of duidelijk teken) of present continuous (afspraak).',
  'voltooid deelwoord':'De derde vorm van het werkwoord (past participle): walked, gone, seen. Na have/has en in de lijdende vorm.',
  'onregelmatig werkwoord':'Een werkwoord dat de verleden tijd niet met -ed maakt: go – went – gone. Die moet je leren.',
  'hulpwerkwoord':'Een werkwoord dat helpt bij een ander werkwoord: do, does, did, have, be, will, can, must.',
  'lidwoord':'a, an en the. a voor een medeklinkerklank (a dog), an voor een klinkerklank (an apple, an hour).',
  'bijvoeglijk naamwoord':'Een woord dat iets zegt over een zelfstandig naamwoord: a big house. In het Engels krijgt het nooit een extra -e.',
  'bijwoord':'Een woord dat iets zegt over een werkwoord: she runs quickly. Vaak bijvoeglijk naamwoord + -ly.',
  'trappen van vergelijking':'Groot, groter, grootst: big, bigger, biggest. Lange woorden met more en most: more beautiful.',
  'bezittelijk voornaamwoord':'my, your, his, her, its, our, their: zegt van wie iets is.',
  'betrekkelijk voornaamwoord':'who (mensen), which (dingen), that (allebei), whose (van wie): the girl who lives next door.',
  'voorzetsel':'Een woordje als in, on, at, under, with. Vaak anders dan in het Nederlands: at night, on Monday, in July.',
  'lijdende vorm':'De passive: be + voltooid deelwoord. The book was written by Roald Dahl.',
  'voorwaardelijke zin':'Een zin met if. If it rains, I will stay home. If I were rich, I would travel.',
  'indirecte rede':'Vertellen wat iemand zei, zonder aanhalingstekens. She said that she was tired.',
  'vraagzin':'In het Engels heb je bij de meeste werkwoorden do/does/did nodig: Do you like pizza? Where does he live?',
  'signaalwoord':'Een woord dat het verband laat zien: however (tegenstelling), because (reden), therefore (gevolg), for example (voorbeeld), moreover (aanvulling).',
  'hoofdgedachte':'Het belangrijkste wat de schrijver in de tekst wil zeggen, in één zin.',
  'valse vriend':'Een Engels woord dat lijkt op een Nederlands woord, maar iets anders betekent: become = worden, eventually = uiteindelijk.',
  'collocatie':'Woorden die vast bij elkaar horen: make a mistake, do your homework, take a photo.',
  'register':'Hoe formeel je taal is: informeel (Hi Tom!) of formeel (Dear Sir or Madam).',
  'tekstdoel':'Waarom iemand de tekst schreef: informeren, overtuigen, amuseren of instrueren.',
  'standpunt':'De mening die de schrijver verdedigt.',
  'ironie':'Iets zeggen en het tegenovergestelde bedoelen. "Great weather", zei hij, terwijl het stortregende.',
};
const WOORD_RE = new RegExp('\\b('+Object.keys(WOORDEN).sort((a,b)=>b.length-a.length).map(w=>w.replace(/ /g,'\\s')).join('|')+')\\b','i');
function woordenMarkeren(root){
  if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!n.parentElement.closest('button,abbr,.term,svg,input,select,textarea,script,[lang="en"]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
  const gehad=new Set();
  nodes.forEach(n=>{ const m=n.nodeValue.match(WOORD_RE); if(!m) return; const k=m[1].toLowerCase().replace(/\s+/g,' '); if(gehad.has(k)||!WOORDEN[k]) return; gehad.add(k);
    const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[1].length);
    const s=document.createElement('button'); s.type='button'; s.className='term'; s.textContent=m[1]; s.title=WOORDEN[k]; s.onclick=e=>{ e.preventDefault(); toonWoord(k) }; r.deleteContents(); r.insertNode(s) });
}
function toonWoord(k){ melding(`<b>${esc(k)}</b>: ${esc(WOORDEN[k])}`) }
// voorlezen met de stemmen van het apparaat: Nederlands (nl-NL) voor de uitleg, Brits-Engels (en-GB) voor alles met lang="en".
// De serverstem (ElevenLabs) van de andere apps is Nederlands; die staat hier uit. Engels leest het apparaat voor met een Britse stem.
let STEM={uit:true,audio:null,bezig:false,actief:false};
// stukken tekst met hun taal, in leesvolgorde
// Engelse tekst zonder lang="en" (titels, Engelse examenvragen, losse keuzes) toch met de Engelse stem lezen.
// Alleen als er geen enkel Nederlands woordje in staat en wel minstens één typisch Engels woord (kwaliteitsronde 14-12).
const EN_HERKEN=/\b(the|you|are|my|your|don't|doesn't|didn't|i'm|can't|won't|isn't|aren't|it's|what|where|which|who|why|how|they|this|these|those|have|has|was|were|with|at|to|he|she|it|and|for|from|did|does|do|o'clock|please|a|an|i|we|our|their|his|her|be|been|will|would|should|could|can|not|there|about|after|before|when|if|or|but|by|on|into|than|that|then|very|all|some|any)\b/gi;
const NL_HERKEN=/\b(de|het|een|je|jij|jouw|en|wat|welk|welke|wie|waar|waarom|hoe|zin|kies|tik|van|niet|bij|voor|met|aan|dat|die|zijn|wordt|moet|er|ook|als|naar|uit|door|om|maar|dan|nog|wel|geen|heeft|hebben|kun|kan|wil|staat|betekent|woord|tekst|zeg|goed|fout|engels|nederlands|ik|hij|zij|we|wij|ze|deze|dit|mijn|u|over|na|tot|zo|al|meer|was)\b/gi;
function lijktEngels(t){ const s=String(t||'').replace(/\u2019/g,"'"); const en=(s.match(EN_HERKEN)||[]).length, nl=(s.match(NL_HERKEN)||[]).length; return nl===0&&(en>=2||(en>=1&&s.trim().split(/\s+/).filter(x=>/\p{L}/u.test(x)).length>=2)) }
function voorleesStukken(el,dom){
  el=el||document.querySelector('#qbody'); if(!el) return [];
  if(dom===undefined) dom=Q&&Q.it?Q.it.dom:'';
  const kloon=el.cloneNode(true);
  kloon.querySelectorAll('.vrij').forEach(x=>x.remove());   // wat het kind zelf typte nooit naar de voorleesstem (openbare opname; thread 19, 1-1-2027)
  kloon.querySelectorAll('svg,input,select,.dicteeknop,.zegknop,#padTerug,.l,.nietvoorlezen,button.knop,[onclick^="wisVolg"]').forEach(x=>x.remove());
  if(dom==='L') kloon.querySelectorAll('.leestekst,.bewijstekst,.vraag:has(.leestik) + .tikzin').forEach(x=>x.remove());   // zelf lezen is hier de oefening
  kloon.querySelectorAll('[hidden],[aria-hidden="true"],.verborgen,.vraag:has(.leestik,.eigenhint) ~ p.zacht.klein').forEach(x=>x.remove());
  kloon.querySelectorAll('br').forEach(b=>b.replaceWith('. '));
  kloon.querySelectorAll('.wwschema').forEach(sc=>{ const w=document.createTreeWalker(sc,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())) n.nodeValue=n.nodeValue.replace(/\s\+\s/g,' plus ') });   // schema: 'medeklinker + y' leest als 'medeklinker plus y'   // een nieuwe regel is een pauze (checkronde 17-12: '• is Wat komt eerst?')
  kloon.querySelectorAll('.gat').forEach(g=>{ const n=g.nextSibling; g.textContent=(!n||(n.nodeType===3&&!n.nodeValue.trim()))?'… .':'…'; if(n&&n.nodeType===3) n.nodeValue=n.nodeValue.replace(/^[a-z]{1,3}\b/,'') });   // uitgang achter de open plek ('e… s') niet los voorlezen   // beginletter als hint niet voorlezen ("Don't t…")
  kloon.querySelectorAll('.nr').forEach(n=>{ n.textContent=n.textContent.trim().replace(/[.:]?$/,'. ') });   // zinnummer los van de zin: "1. Hi Lisa" (voorleesstandaard regel 4)
  // een rij losse Engelse woorden (geen zin: geen hoofdletter vooraan, geen punt aan het eind) krijgt ook pauzes ('cat. ant. insect.')
  const isZin=tz=>{ const w=[...tz.querySelectorAll('.tikwoord')].map(x=>x.textContent.trim()); return /^[A-Z]/.test(w[0]||'')||/[.!?]$/.test(w[w.length-1]||'') };
  kloon.querySelectorAll('.tikwoord').forEach(o=>{ const tz=o.closest('.tikzin[lang="en"]'); o.append(/\p{Extended_Pictographic}|\u20E3/u.test(o.textContent)||!tz||!isZin(tz)?'. ':' ') });   // losse woorden van één zin: met spaties; plaatjes met hun woord: los, met een pauze
  // keuzes: vraagteken blijft staan, zodat een vraag als vraag klinkt
  // herkeuring r6: een keuze of kaart met Engels én Nederlands ('Her eyes were like stars.' + 'Dit is een …') houdt de taal per stukje
  const gemengd=o=>{ if(!o.querySelector('[lang="en"]')||o.closest('[lang="en"]')) return false; const k=o.cloneNode(true); k.querySelectorAll('[lang="en"]').forEach(x=>x.remove()); return /\p{L}{2,}/u.test(k.textContent) };
  kloon.querySelectorAll('.optie,.sabstap,li,.kp,.vstap').forEach(o=>{ if(gemengd(o)){ o.prepend(' '); o.append(' . '); return } const en=!!(o.querySelector('[lang="en"]')||o.closest('[lang="en"]')); const t=o.textContent.trim(); o.textContent=''; const sp=o.ownerDocument.createElement('span'); sp.textContent=' '+t.replace(/[.,;:]$/,'').replace(/([^?!])$/,'$1.')+' '; if(en) sp.setAttribute('lang','en'); o.append(sp) });
  kloon.querySelectorAll('p,div,h2,h3,h4').forEach(e=>e.append(' '));
  const stukken=[]; const w=document.createTreeWalker(kloon,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){ const n=w.currentNode; const lg=n.parentElement&&n.parentElement.closest('[lang]'); const taal=(lg&&lg.getAttribute('lang')==='en')||(!lg&&lijktEngels(n.nodeValue))?'en':'nl';
    let t0=n.nodeValue; if(taal==='nl') t0=t0.replace(/(^|[^\p{L}])(\p{L}*(?:nul|één|een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|tig|honderd|duizend))\s*\(\d+\)/giu,'$1$2').replace(/£\s?(\d+(?:[.,]\d+)?)/g,'$1 pond');   // 'nul (0)' niet dubbel, '£10' als '10 pond'
    // voorleestest (15-12): pijl als pauze, '(€)' na het woord niet dubbel, uitslag '4–0' als 'vier nul', telefoonnummer cijfer voor cijfer
    t0=t0.replace(taal==='nl'?/(\b(?:met|speelde)\s)(\d{1,2})\s?–\s?(\d{1,2})(?![\d:]|[.,]\d)/g:/(\b(?:was|won|lost|the)\s)(\d{1,2})\s?–\s?(\d{1,2})(?![\d:]|[.,]\d)/g,'$1$2 $3');
    // herkeuring 17-12: woordpatroon 'w____' (beginletter als hint) niet als losse letter voorlezen, alleen als open plek
    t0=t0.replace(/[A-Za-z]?_{2,}[_ ]*/g,(m,o,t)=>/[A-Za-z]/.test(t.charAt(o-1))?m:'____ ');
    // herkeuring ronde 3: een open plek aan het eind van een Engelse zin ('two ____') krijgt een punt, anders loopt hij door in de eerste keuze
    // (alleen in een gewoon tekststuk dat met de open plek eindigt, niet in een .gat-plek midden in de zin: 'The … puts out the fire')
    // ook in het Nederlands ('Om twelve o'clock is het …'), en ook als er een los blok volgt (Tip, uitleg)
    if(!(n.parentElement&&n.parentElement.closest('.gat'))&&(()=>{ let e=n; for(;;){ let x=e.nextSibling; while(x&&x.nodeType===3&&!x.nodeValue.trim()) x=x.nextSibling; if(x) return /^(P|DIV|BR|UL|OL)$/.test(x.nodeName); e=e.parentNode; if(!e||e.nodeType!==1||!/^(SPAN|B|I|EM|STRONG|Q)$/.test(e.nodeName)) return true } })()) t0=t0.replace(/([A-Za-z,]\s*)(_{2,}|…+)\s*$/,'$1$2.');
    t0=t0.replace(/\s*[•·]\s*/g,'. ').replace(/\s*→\s*/g,', ').replace(/\s*\([€£$]\)/g,'').replace(/\b0\d{4,}\b/g,x=>x.split('').join(' '));
    const t=t0.replace(/[0-9#*]\uFE0F?\u20E3|\u200D|\uFE0F/g,' ').replace(/\p{Extended_Pictographic}\uFE0F?/gu,' ').replace(/…+|\.{3,}|_{2,}/g,taal==='en'?' , ':' puntje puntje puntje '); if(!t.trim()) { if(stukken.length) stukken[stukken.length-1].t+=' '; continue }
    // checkronde 17-12: een stukje met alleen leestekens ('?' na een Engels woord, '•' of '·' tussen keuzes) hoort bij het vorige stuk,
    // anders valt het weg en lopen vraag en eerste keuze, of de keuzes, in elkaar over
    // herkeuring r7: een leesteken direct na een Engels woord ('in een queue. Waar…') hoort bij dat woord, anders valt de punt weg
    const l=stukken[stukken.length-1]; let tt=t; if(l&&l.taal!==taal){ const m=tt.match(/^\s*[.!?:;]+/); if(m&&/[A-Za-z0-9À-ÿ]/.test(tt.slice(m[0].length))){ l.t+=m[0].trim()+' '; tt=tt.slice(m[0].length) } }
    if(l&&(l.taal===taal||!/[A-Za-z0-9À-ÿ]/.test(tt))) l.t+=tt; else stukken.push({taal,t:tt}) }
  return stukken.map(x=>({taal:x.taal,t:x.t.replace(/\s+/g,' ').replace(/,(\s*,)+/g,',').replace(/\s*,(\s*\.)+(?=\s|$)/g,'.').replace(/([.!?:;…])(\s*\.)+(?=\s|$)/g,'$1').replace(/^\s*\.\s*/,'').replace(/([.!?:])\s*,\s*$/,'$1').replace(/(\p{L})\s+\.(?=\s|$)/gu,'$1.').trim()})).filter(x=>x.t&&/[A-Za-z0-9À-ÿ]/.test(x.t));
}
function voorleesTekst(){ return voorleesStukken().map(x=>x.t).join(' ') }
function stopVoorlezen(){ try{ if(typeof LBALK!=='undefined'&&LBALK.aan) luisterStop(false) }catch(e){} OPNAME.beurt++; try{ if(STEM.audio){ STEM.audio.pause(); STEM.audio=null } }catch(e){} try{ if(OPNAME.klaar) OPNAME.klaar(false) }catch(e){} try{ speechSynthesis.cancel() }catch(e){} STEM.bezig=false }
const bezigMetVoorlezen=()=>STEM.bezig||!!(window.speechSynthesis&&speechSynthesis.speaking);
// dictee en luisterfragmenten: altijd Engels, rustig tempo
function spreek(t,taal='en'){ stopVoorlezen(); ontgrendelAudio(); speelStukken([{taal,t}],Math.min(t.length>120?.9:.85,leesTempo()),true) }
// zelf ingevulde tekst (Woordjes van school): wel Aoede, maar de server bewaart de opname niet (thread 19, 1-1-2027)
function spreekVluchtig(t,taal='en'){ stopVoorlezen(); ontgrendelAudio(); speelStukken([{taal,t,vluchtig:true}],Math.min(t.length>120?.9:.85,leesTempo()),true) }
// ----- luisterbalk: loopt mee met de stem, zodat je ziet hoe lang het fragment nog duurt (Sander 9-12) -----
// Voortgang = gesproken tekens / alle tekens; binnen een zin met de opname (currentTime/duration) of een schatting bij de apparaatstem.
const LBALK={aan:false,tot:1,klaar:0,zin:0,frac:0,raf:0,bron:null};
function luisterBalk(p){
  let els=document.querySelectorAll('.luisterbalk');
  if(!els.length){ if(!LBALK.aan||!document.body) return; const b=document.createElement('div'); b.className='luisterbalk vast'; b.setAttribute('role','progressbar'); b.setAttribute('aria-label','Voorlezen'); b.setAttribute('aria-valuemin','0'); b.setAttribute('aria-valuemax','100'); b.appendChild(document.createElement('span')); document.body.appendChild(b); els=[b] }
  const w=Math.max(0,Math.min(1,p));
  els.forEach(b=>{ b.classList.toggle('aan',LBALK.aan); const s=b.firstElementChild; if(s) s.style.width=(w*100).toFixed(1)+'%'; b.setAttribute('aria-valuenow',String(Math.round(w*100))) });
}
function luisterTik(){
  cancelAnimationFrame(LBALK.raf); if(!LBALK.aan) return;
  let f=LBALK.frac; const b=LBALK.bron;
  if(b&&b.audio&&b.audio.duration>0&&isFinite(b.audio.duration)) f=Math.min(1,b.audio.currentTime/b.audio.duration);
  else if(b&&b.start) f=Math.min(.97,(performance.now()-b.start)/b.duur);
  LBALK.frac=f; luisterBalk((LBALK.klaar+LBALK.zin*f)/LBALK.tot);
  LBALK.raf=requestAnimationFrame(luisterTik);
}
function luisterStart(tot){ LBALK.aan=true; LBALK.tot=Math.max(1,tot); LBALK.klaar=0; LBALK.zin=0; LBALK.frac=0; LBALK.bron=null; luisterBalk(0); luisterTik() }
function luisterZin(len,bron){ LBALK.zin=len; LBALK.frac=0; LBALK.bron=bron }
function luisterZinKlaar(){ LBALK.klaar+=LBALK.zin; LBALK.zin=0; LBALK.frac=0; LBALK.bron=null }
function luisterStop(af){ cancelAnimationFrame(LBALK.raf); if(af) luisterBalk(1); LBALK.aan=false; setTimeout(()=>{ if(!LBALK.aan) luisterBalk(af?1:0) },af?600:0) }
function voorlezen(){
  if(bezigMetVoorlezen()){ stopVoorlezen(); return }
  const st=voorleesStukken(); if(!st.length) return; if(twijfelVoorlees()) st.push({taal:'nl',t:twijfelVoorlees().trim()});   // Zeker/Twijfel uitleggen (Sander 28-12)
  ontgrendelAudio(); speelStukken(st,undefined,true);
}
// ----- opgenomen stem: Google Chirp 3 HD, stem Aoede (Brits-Engels en Nederlands) -----
// Elke zin uit de opgaven is vooraf opgenomen als stem/en/<sleutel>.mp3 of stem/nl/<sleutel>.mp3 (tools/stem/). De sleutel komt uit de zin zelf.
// Zinnen zonder opname vraagt de app op bij de server (Aoede, zie aoedeServer); zonder internet leest het apparaat voor.
// Groep 3 t/m 6 (niveau 1-4) is rustiger opgenomen. Naar de server gaat alleen de zin zelf, niets over het kind.
const OPNAME={lijst:null,laden:null,el:null,beurt:0,klaar:null};   // lijst: {en:Set, nl:Set}
function zinSleutel(z){
  z=String(z).replace(/\s+/g,' ').trim(); let a=0xdeadbeef,b=0x41c6ce57;
  for(let i=0;i<z.length;i++){ const c=z.charCodeAt(i); a=Math.imul(a^c,2654435761); b=Math.imul(b^c,1597334677) }
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909); b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return (b>>>0).toString(16).padStart(8,'0')+(a>>>0).toString(16).padStart(8,'0');
}
function opnamesLaden(){
  if(OPNAME.laden) return OPNAME.laden;
  const een=t=>fetch('stem/'+t+'/index.json').then(r=>r.ok?r.json():null).then(j=>new Set(j&&Array.isArray(j.k)?j.k:[])).catch(()=>null);
  OPNAME.laden=Promise.all([een('en'),een('nl')]).then(([en,nl])=>{ OPNAME.lijst={en:en||new Set(),nl:nl||new Set()}; if(!en||!nl) OPNAME.laden=null });
  return OPNAME.laden;
}
try{ if(typeof fetch==='function'&&typeof location!=='undefined'&&/^https?:/.test(location.protocol)) setTimeout(opnamesLaden,1500) }catch(e){}
// testlink via raw.githack.com: die stuurt mp3's door naar een ander adres; daar haalt de app ze dan van jsDelivr (zelfde commit)
const OPNAME_MAP=(()=>{ try{ const m=location.hostname==='raw.githack.com'&&location.pathname.match(/^\/([^/]+)\/([^/]+)\/([^/]+)\//); if(m) return `https://cdn.jsdelivr.net/gh/${m[1]}/${m[2]}@${m[3]}/stem/` }catch(e){} return 'stem/' })();
const heeftOpname=(z,taal='en')=>!!(OPNAME.lijst&&OPNAME.lijst[taal]&&OPNAME.lijst[taal].has(zinSleutel(z)));
// iPhone/iPad: geluid mag pas na een tik. Tijdens de tik zelf het audio-element even laten spelen (stil), dan mag het daarna ook.
function ontgrendelAudio(){
  try{ if(OPNAME.el||typeof Audio==='undefined') return; const a=new Audio(); OPNAME.el=a;
    a.src='data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'; const p=a.play(); if(p&&p.catch) p.catch(()=>{}) }catch(e){}
}
function speelOpname(z,taal='en',src){
  return new Promise(klaar=>{
    let af=false; const k=x=>{ if(af) return; af=true; OPNAME.klaar=null; klaar(x) }; OPNAME.klaar=k;
    try{ const a=OPNAME.el||(OPNAME.el=new Audio()); STEM.audio=a; if(LBALK.aan&&LBALK.bron) LBALK.bron.audio=a;
      a.onended=()=>k(true); a.onerror=()=>k(false); a.onplaying=()=>{ try{ STEM.gespeeld=Date.now() }catch(e){} };
      a.src=src||(OPNAME_MAP+taal+'/'+zinSleutel(z)+'.mp3');
      const r=leesLangzaam()?.85:1; try{ a.preservesPitch=true; a.defaultPlaybackRate=r; a.playbackRate=r }catch(e){}
      const p=a.play(); if(p&&p.catch) p.catch(()=>k(false));
    }catch(e){ k(false) }
  });
}
function zegApparaat(z,taal,r){
  return new Promise(klaar=>{
    if(!('speechSynthesis' in window)) return klaar(false);
    let af=false; const k=x=>{ if(af) return; af=true; clearTimeout(t); OPNAME.klaar=null; klaar(x) }; OPNAME.klaar=k;
    const t=setTimeout(()=>k(true),4000+z.length*150);   // sommige browsers melden het einde niet
    const stem=_stemmen[taal]||null; const u=new SpeechSynthesisUtterance(z); u.lang=stem?stem.lang:(taal==='en'?'en-GB':'nl-NL'); if(stem) try{ u.voice=stem }catch(e){}
    u.rate=taal==='en'?r:Math.max(r,.9); u.pitch=1; if(LBALK.aan&&LBALK.bron){ LBALK.bron.start=performance.now(); LBALK.bron.duur=Math.max(600,z.length*70/u.rate) } u.onend=()=>k(true); u.onerror=()=>k(false); speechSynthesis.speak(u);
  });
}
// Zin zonder vaste opname: de server van Op Niveau neemt hem één keer op met Aoede (zelfde functie "stem" als de andere vakken).
// Alleen de zin en de taal gaan mee, niets over het kind. Is de dagrem vol, dan geeft de server opgenomen zinnen nog wel.
// Vaste regel Sander (12-12): nooit de computerstem. Lukt een zin niet, dan stopt het voorlezen met een korte melding.
const AOEDE_SRV={url:'https://pgdnappzbdlukhtjpkhk.supabase.co/functions/v1/stem',vol:false,urls:new Map(),reserve:new Map()};
function aoedeServer(z,taal,vluchtig){   // vluchtig: tekst die een school of gebruiker zelf invult; de server bewaart dan niets (thread 19, 1-1-2027)
  // kwaliteitscontrole 1-1-2027: bij één kort woord met een vraagteken ("is?") geeft de stem stilte terug; zonder vraagteken wel geluid
  let t=String(z).replace(/\s+/g,' ').trim(); if(/^[^\s]{1,4}\?$/.test(t)) t=t.slice(0,-1); const k=(vluchtig?'v|':'')+taal+'|'+t;
  if(AOEDE_SRV.urls.has(k)) return AOEDE_SRV.urls.get(k);
  if(!t||t.length>300||!/[A-Za-zÀ-ÿ0-9]/.test(t)||typeof fetch!=='function'||!/^https?:/.test(location.protocol)) return Promise.resolve(null);
  const p=new Promise(ok=>{
    const stop=typeof AbortController==='function'?new AbortController():null;
    const tijd=setTimeout(()=>{ try{ stop&&stop.abort() }catch(e){} AOEDE_SRV.urls.delete(k); ok(null) },12000);
    fetch(AOEDE_SRV.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(vluchtig?{t,taal,vluchtig:true}:{t,taal,gh:1}),   /* gh:1 = speelt de reserve af als stem(2).op-niveau.nl niet laadt */signal:stop?stop.signal:undefined})
      .then(r=>r.json()).then(j=>{ clearTimeout(tijd); if(j&&j.ok&&j.audio) return ok(j.audio); if(j&&j.ok&&j.url){ if(j.reserve) AOEDE_SRV.reserve.set(j.url,j.reserve); return ok(j.url) } if(j&&j.fout==='vol') AOEDE_SRV.vol=true; AOEDE_SRV.urls.delete(k); ok(null) })
      .catch(()=>{ clearTimeout(tijd); AOEDE_SRV.urls.delete(k); ok(null) });
  });
  AOEDE_SRV.urls.set(k,p); return p;
}
// alles achter elkaar: zinnen met opname via de opname, de rest via de server (Aoede), als laatste redmiddel de stem van het apparaat
function speelStukken(stukken,tempo,balk){
  // Nederlandse stukken gaan langs aoedeUitspraak (uitspraak.js, gelijk in alle vakken): eenheden voluit, CO₂, Willem V.
  if(typeof aoedeUitspraak==='function') stukken=stukken.map(x=>x&&x.taal==='nl'?Object.assign({},x,{t:aoedeUitspraak(x.t)}):x);
  const beurt=++OPNAME.beurt; STEM.bezig=true;
  opnamesLaden().then(async()=>{
    if(beurt!==OPNAME.beurt) return;
    const r=tempo||leesTempo(); await stemmenKlaar(); try{ speechSynthesis.cancel() }catch(e){}
    if(beurt!==OPNAME.beurt) return;
    if(balk) luisterStart(stukken.reduce((n,x)=>n+zinnen(x.t).reduce((m,z)=>m+z.length,0),0));
    for(const x of stukken) for(const z of zinnen(x.t)){
      if(beurt!==OPNAME.beurt) return;
      if(balk) luisterZin(z.length,{});
      if(!x.vluchtig&&heeftOpname(z,x.taal)&&await speelOpname(z,x.taal)){ if(balk) luisterZinKlaar(); continue }
      if(beurt!==OPNAME.beurt) return;
      const url=await aoedeServer(z,x.taal,x.vluchtig);
      if(beurt!==OPNAME.beurt) return;
      if(balk) luisterZin(z.length,{});
      if(url&&await speelOpname(z,x.taal,url)){ if(balk) luisterZinKlaar(); continue }
      // laadt stem.op-niveau.nl of stem2.op-niveau.nl niet (404, netwerk, CSP)? Dan dezelfde opname van Supabase (keuring 16, 1-1-2027)
      const res=url&&AOEDE_SRV.reserve.get(url);
      if(res&&beurt===OPNAME.beurt&&await speelOpname(z,x.taal,res)){ if(balk) luisterZinKlaar(); continue }
      if(beurt!==OPNAME.beurt) return;
      if(!url&&!AOEDE_SRV.vol){ await new Promise(k=>setTimeout(k,1500)); if(beurt!==OPNAME.beurt) return; const u2=await aoedeServer(z,x.taal,x.vluchtig); if(beurt!==OPNAME.beurt) return; if(u2&&await speelOpname(z,x.taal,u2)){ if(balk) luisterZinKlaar(); continue } }
      if(beurt!==OPNAME.beurt) return;
      // geen computerstem: stoppen met een korte melding
      STEM.bezig=false; STEM.audio=null; if(balk) luisterStop(false);
      try{ melding('Voorlezen lukt nu even niet. Probeer het zo nog eens.',4000) }catch(e){}
      try{ if(typeof stemMislukt==='function') stemMislukt() }catch(e){}
      return;
    }
    if(beurt===OPNAME.beurt){ STEM.bezig=false; STEM.audio=null; if(balk) luisterStop(true) }
  });
}
const STEM_SLEUTEL='eon-stem';
// ----- stemmen van het apparaat: punten per stem, de beste Nederlandse (nl-NL) en de beste Britse (en-GB) -----
const STEM_VL=/belg|vlaams|flemish|ellen|arnaud|dena\b/i;
function stemScore(v,taal){
  const lang=String(v.lang||'').replace('_','-').toLowerCase(), naam=String(v.name||'');
  let p=10;
  if(taal==='en'){
    if(!/^en/.test(lang)&&!/english/i.test(naam)) return -1;
    if(lang==='en-gb') p+=100; else if(lang==='en-us') p+=50; else p+=30;
    if(/natural|online|neural|premium|enhanced|verbeterd/i.test(naam)) p+=25;
    if(/google uk english|google/i.test(naam)) p+=20;
    if(/sonia|libby|ryan|daniel|serena|kate|arthur|martha|oliver|stephanie/i.test(naam)) p+=8;
    return p;
  }
  if(!/^nl/.test(lang)&&!/dutch|nederlands/i.test(naam)) return -1;
  if(lang==='nl-nl') p+=100; else if(lang!=='nl-be') p+=40;
  if(lang==='nl-be'||STEM_VL.test(naam)) p-=8;     // Vlaams: alleen als er niets anders is
  if(/natural|online|neural|premium|enhanced|verbeterd/i.test(naam)) p+=25;     // Edge/Safari: de mooiere stemmen
  if(/google/i.test(naam)) p+=20;                                               // Chrome en Chromebook: "Google Nederlands"
  if(/xander|claire|fenna|colette|maarten|laura|frank|hanna|ruben/i.test(naam)) p+=8;
  return p;
}
let _stemmen={};
function besteStem(taal='nl'){
  if(!('speechSynthesis' in window)) return null;
  const lijst=speechSynthesis.getVoices()||[]; if(!lijst.length) return null;
  let beste=null, top=-1; lijst.forEach(v=>{ const p=stemScore(v,taal); if(p>top){ top=p; beste=v } });
  _stemmen[taal]=top>=0?beste:null; return _stemmen[taal];
}
function stemmenKlaar(){
  return new Promise(ok=>{
    if(!('speechSynthesis' in window)) return ok(false);
    if(speechSynthesis.getVoices().length){ besteStem('nl'); besteStem('en'); return ok(true) }
    let klaar=false; const af=()=>{ if(klaar) return; klaar=true; besteStem('nl'); besteStem('en'); ok(true) };
    try{ speechSynthesis.addEventListener('voiceschanged',af,{once:true}) }catch(e){}
    setTimeout(af,1200);
  });
}
try{ if('speechSynthesis' in window){ speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged',()=>{ _stemmen={}; besteStem('nl'); besteStem('en') }) } }catch(e){}
// tempo: groep 3–4 (niveau 1–2) het rustigst, daarna iets sneller. Met de knop 🐢 kan het nog langzamer.
const leesLangzaam=()=>{ try{ if(typeof S!=='undefined'&&S&&S.leesLangzaam!==undefined) return !!S.leesLangzaam; return localStorage.getItem(STEM_SLEUTEL+'-langzaam')==='1' }catch(e){ return false } };
function zetLeesLangzaam(aan){
  try{ if(typeof S!=='undefined'&&S){ S.leesLangzaam=aan; bewaar(false) } }catch(e){}
  try{ localStorage.setItem(STEM_SLEUTEL+'-langzaam',aan?'1':'0') }catch(e){}
  const b=document.getElementById('tempoKnop'); if(b){ b.textContent=aan?'🐢 Langzaam':'🐇 Gewoon tempo'; b.classList.toggle('aan',aan) }
  if(bezigMetVoorlezen()){ stopVoorlezen(); setTimeout(()=>{ try{ voorlezen() }catch(e){} },150) }
}
function leesNiveau(){ try{ if(typeof Q!=='undefined'&&Q&&Q.it&&Q.it.niv) return Q.it.niv; if(typeof S!=='undefined'&&S&&S.niv) return S.niv }catch(e){} return 6 }
function leesTempo(){ const n=leesNiveau(); const t=n<=2?.75:n<=4?.85:n<=8?.95:1; return leesLangzaam()?Math.round(t*.8*100)/100:t }
function zinnen(t){ return String(t).replace(/([.!?])\s+/g,'$1\n').split('\n').map(z=>z.trim()).filter(Boolean) }   // alleen bij punt + spatie: 1.000 blijft heel
function apparaatStukken(stukken,tempo){
  if(!('speechSynthesis' in window)){ melding('Voorlezen werkt niet in deze browser.'); return }
  const s=window.speechSynthesis; s.cancel();
  const r=tempo||leesTempo();
  STEM.bezig=true;
  stemmenKlaar().then(()=>{
    if(!STEM.bezig) return;   // intussen gestopt
    STEM.bezig=false;
    // zin voor zin: geeft een korte rustpauze en voorkomt dat Chrome lange teksten halverwege afbreekt
    stukken.forEach(x=>{ const stem=_stemmen[x.taal]||null; zinnen(x.t).forEach(z=>{ const u=new SpeechSynthesisUtterance(z); u.lang=stem?stem.lang:(x.taal==='en'?'en-GB':'nl-NL'); if(stem) try{ u.voice=stem }catch(e){} u.rate=x.taal==='en'?r:Math.max(r,.9); u.pitch=1; s.speak(u) }) });
  });
}
const apparaatStem=(t,tempo,taal='nl')=>apparaatStukken([{taal,t}],tempo);
async function stemSleutel(t){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('roos|'+t)); return [...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('') }
async function stemRoos(t){
  if(STEM.uit||!serverModus()||t.length>400||!window.crypto||!crypto.subtle) return false;
  try{
    const k=await stemSleutel(t), url='https://stem.engelsopniveau.local/'+k; let blob=null, cache=null;
    try{ cache=await caches.open('eon-stem'); const hit=await cache.match(url); if(hit) blob=await hit.blob() }catch(e){}
    if(!blob){
      const j=await fetch(DATA_ENDPOINT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({actie:'tts',tekst:t})}).then(r=>r.json());
      if(!j.ok||!j.audio){ if(j.uit||j.op||/Onbekende actie/i.test(j.fout||'')){ STEM.uit=true; if(j.uit){ STEM.actief=false; try{ localStorage.removeItem('eon-stem-actief') }catch(e){} } } return false }
      const bin=atob(j.audio), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
      blob=new Blob([u8],{type:j.mime||'audio/mpeg'});
      try{ if(cache) await cache.put(url,new Response(blob.slice(0),{headers:{'Content-Type':blob.type}})) }catch(e){}
    }
    if(!STEM.bezig) return true;   // intussen gestopt
    const a=new Audio(URL.createObjectURL(blob)); STEM.audio=a; try{ a.preservesPitch=true; a.playbackRate=roosTempo() }catch(e){} a.onended=()=>{ STEM.bezig=false; STEM.audio=null }; a.onplaying=()=>{ try{ STEM.gespeeld=Date.now() }catch(e){} };
    await a.play(); if(!STEM.actief){ STEM.actief=true; try{ localStorage.setItem('eon-stem-actief','1') }catch(e){} } return true;
  }catch(e){ return false }
}
// ----- docent: voorleesstem aan/uit en verbruik -----
async function docStem(aan){
  if(DOC.data&&DOC.data.lokaal){ melding('Dit werkt alleen met de server.'); return }
  try{ DOC.stem=await api('steminstelling',Object.assign({docentcode:DOC.code},aan===undefined?{}:{aan})); if(aan!==undefined){ STEM.uit=!aan } go('docentStem') }
  catch(e){ melding(/Onbekende actie/i.test(e.message)?'Dit onderdeel staat nog niet op de server. Mail info@op-niveau.nl.':esc(e.message)) }
}
SCHERMEN.docentStem=function(){
  const s=DOC.stem||{}; const pct=s.max?Math.round(100*s.gebruikt/s.max):0;
  return `<div class="wrap smal"><div class="top"><h1>Voorleesstem</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button></div><div class="kaart">
   <p style="margin-top:0">Status: <b>${!s.ingesteld?'nog niet ingesteld':s.aan?'aan (stem van ElevenLabs)':'uit (stem van het apparaat)'}</b></p>
   ${s.ingesteld?`<p>Verbruik deze maand: <b>${s.gebruikt} van ${s.max}</b> tekens (${pct}%).</p>${balk(pct,'var(--knop)')}<p class="zacht klein">Is het maximum bereikt, dan leest de app voor met de stem van het apparaat. Een zin die al eens is voorgelezen, kost op hetzelfde apparaat geen tekens meer.</p>`:
   `<p class="zacht">De voorleesstem van de server is nog niet ingesteld. Tot die tijd leest de app voor met de opgenomen stem.</p>`}
   ${s.fout?`<p class="zacht klein">Laatste melding van ElevenLabs: ${esc(s.fout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start">${s.ingesteld?(s.aan?`<button class="knop zacht" onclick="docStem(false)">Stem uitzetten</button>`:`<button class="knop" onclick="docStem(true)">Stem aanzetten</button>`):''}<button class="knop zacht" onclick="docStem()">Vernieuwen</button></div></div></div>`;
};
