// ===== Schrijfopdrachten: zelf een tekst schrijven, met checklist en modeltekst, zonder AI (stap 4 van "Engels volledig") =====
// Inhoud: src/inhoud/f6-schrijven.js. De app kijkt alleen na wat zeker kan:
//  - het aantal woorden;
//  - of de inhoudspunten erin lijken te staan (op trefwoorden; bij twijfel zegt de app "kijk zelf");
//  - bekende fouten van Nederlanders (SCHRIJF_VALKUILEN), steeds met uitleg.
// Daarna vergelijkt de leerling de eigen tekst met de modeltekst en vinkt de checklist af.
// De tekst blijft op dit apparaat (alleen een concept in localStorage) en gaat nooit naar de server.
// Opslag in de voortgang: S.schrijf = {id:{u:tijd, b:beste score}}. Alleen getallen.
const SCHRIJF_CONCEPT='engniveau-schrijf-';
const schrijfStaat=()=>{ if(!S.schrijf||typeof S.schrijf!=='object') S.schrijf={}; return S.schrijf };
// [regex, uitleg, alleen bij formele tekst]
const SCHRIJF_VALKUILEN=[
  [/(^|[^A-Za-z'])i(?=$|[^A-Za-z.])/, 'Schrijf <b>I</b> (ik) altijd met een hoofdletter.'],
  [/\b(I|you|we|they)\s+(am|are)\s+(not\s+)?agree/i, 'Agree is een werkwoord: <b>I agree</b> of <b>I don\'t agree</b>, zonder am of are.'],
  [/\b(he|she|it)\s+(is|was)\s+(not\s+)?agree/i, 'Agree is een werkwoord: <b>she agrees</b>, zonder is.'],
  [/\bsince\s+(two|three|four|five|six|seven|eight|nine|ten|a few|many|\d+)\s+(years|months|weeks|days|hours|minutes)\b/i, 'Bij een periode gebruik je <b>for</b>: for two years. <b>Since</b> gebruik je bij een beginpunt: since 2020, since Monday.'],
  [/\bI\s+(have|am having)\s+(\d+|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen)\s+years\b/i, 'Je leeftijd zeg je met am: <b>I\'m twelve (years old)</b>.'],
  [/\bmake\s+(my|your|his|her|our|their|the)\s+homework\b/i, 'Huiswerk maken is <b>do your homework</b>, niet make.'],
  [/\bmore\s+(better|worse|bigger|smaller|easier|nicer|older|younger|faster)\b/i, 'Dubbele vergelijking: zeg <b>better</b> of <b>bigger</b>, zonder more.'],
  [/\bpeoples\b/i, '<b>People</b> is al meervoud: one person, two people.'],
  [/\b(did|didn't|did not)\s+\w+ed\b/i, 'Na <b>did</b> en <b>didn\'t</b> komt de basisvorm: I didn\'t play (niet: didn\'t played).'],
  [/(?:^|[^A-Za-z'\s]\s*|(?:^|[^A-Za-z'])(?!(?:does|did|can|could|will|would|should|must|may|might|doesn't|didn't|to|let|make|help|and|or)\s)[A-Za-z']+\s+)(he|she|it)\s+(have|do|go|like|want|live|play|need|know|think|love|hate|work)\b/i, 'Bij he, she en it komt er in de tegenwoordige tijd een <b>-s</b> achter het werkwoord: she likes, he has, it goes.'],
  [/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|english|dutch)\b/, 'Dagen, maanden en talen krijgen in het Engels een <b>hoofdletter</b>: Monday, July, English, Dutch.'],
  [/\b(you|we|they)\s+was\b/i, 'Bij <b>you, we en they</b> gebruik je <b>were</b>: they were, we were.'],
  [/\bI\s+were\b/, 'Bij I gebruik je <b>was</b>: I was (behalve in if I were you).'],
  [/\bexplain\s+(me|him|her|us|them)\b/i, 'Iemand iets uitleggen is <b>explain it to me</b>, niet explain me.'],
  [/\b(hi|hey|bye|love,|cheers|see you)\b/i, 'In een formele tekst schrijf je geen spreektaal als Hi, Bye of See you. Gebruik Dear … en Kind regards / Yours sincerely.', true],
  [/\b\w+n't\b|\b(I'm|I've|I'll|I'd|you're|we're|they're|it's|that's|there's|let's)\b/i, 'In een formele tekst schrijf je woorden voluit: <b>do not, I am, it is</b> in plaats van don\'t, I\'m, it\'s.', true],
];
function schrijfWoorden(t){ return String(t||'').split(/\s+/).filter(w=>/[A-Za-z0-9]/.test(w)).length }
function schrijfZinnen(t){ return String(t||'').replace(/\b(e\.g|i\.e|a\.m|p\.m|etc|Mr|Mrs|Ms|Dr|St|no)\./gi,'$1·').replace(/([.!?])\s+/g,'$1\u0001').split(/\u0001|\n+/).map(x=>x.trim()).filter(Boolean) }
// automatisch nakijken: geeft {woorden, punten:[{t,ok}], fouten:[{uitleg, voorbeeld}]}
function schrijfNakijken(o,tekst){
  const n=schrijfWoorden(tekst), punten=o.punten.map(([t,r])=>({t,ok:new RegExp(r,'i').test(tekst)})), fouten=[];
  SCHRIJF_VALKUILEN.forEach(([re,uitleg,formeel])=>{ if(formeel&&!o.formeel) return; const m=tekst.match(re); if(m) fouten.push({uitleg,voorbeeld:m[0].trim()}) });
  const kleineStart=schrijfZinnen(tekst).filter(z=>/^[a-z]/.test(z)&&!/^(e\.g|i\.e)/.test(z));
  if(kleineStart.length) fouten.push({uitleg:'Begin elke zin met een <b>hoofdletter</b>.',voorbeeld:kleineStart[0].slice(0,30)});
  const lijk=schrijfLijktOpModel(o,tekst); if(lijk) fouten.push({uitleg:'Je tekst lijkt veel op het voorbeeld. Schrijf het in je <b>eigen woorden</b>.',voorbeeld:lijk});
  return {n,punten,fouten};
}
// overgeschreven? Meer dan 40% van de reeksen van vier woorden staat ook in de voorbeeldtekst (advies keuring 16, 28-12).
// Geeft een stukje dat gelijk is, of '' als de tekst genoeg eigen woorden heeft.
function schrijfLijktOpModel(o,tekst){ if(!o||!o.model) return '';
  const w=x=>String(x||'').toLowerCase().replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).filter(Boolean);
  const t=w(tekst), m=w(o.model); if(t.length<12) return '';
  const reeks=a=>{ const r=[]; for(let i=0;i+4<=a.length;i++) r.push(a.slice(i,i+4).join(' ')); return r };
  // reeksen uit de handige zinnen en de opdracht zelf tellen niet: die mag je juist gebruiken
  const mag=new Set(reeks(w([].concat(o.zinnen||[]).join(' . ')+' . '+(o.bericht||'')+' . '+(o.opdracht||''))));
  const mr=new Set(reeks(m).filter(x=>!mag.has(x))), tr=reeks(t); const zelfde=tr.filter(x=>mr.has(x));
  return zelfde.length>0.4*tr.length?zelfde[0]+' …':'' }
// ----- vier beoordelingscriteria, zoals de schrijfschaal van de Cambridge-examens (Content, Communicative Achievement, Organisation, Language) -----
// Dit is een zelfbeoordeling met een tip van de app, geen officieel cijfer. De leerling kiest per criterium: nog niet (0), deels (1) of goed (2).
const SCHRIJF_VERBINDERS=/\b(and|but|because|so|then|after that|first|finally|also|however|although|while|when|if|or|for example|in addition|on the other hand|therefore|moreover|as a result|in my opinion|to sum up)\b/gi;
const SCHRIJF_CRITERIA=[
  {k:'inhoud',naam:'Inhoud',en:'Content',vraag:'Staan alle punten uit de opdracht erin? Weet de lezer alles wat nodig is?'},
  {k:'toon',naam:'Toon en doel',en:'Communicative Achievement',vraag:'Past je tekst bij de lezer en bij het soort tekst? Aan een vriend schrijf je anders dan aan een school of krant.'},
  {k:'opbouw',naam:'Opbouw',en:'Organisation',vraag:'Staat alles in een logische volgorde? Gebruik je alinea\'s en verbindingswoorden?'},
  {k:'taal',naam:'Taal',en:'Language',vraag:'Gebruik je verschillende woorden en zinnen? Zijn er weinig fouten die het lezen lastig maken?'},
];
function schrijfCriteriumTip(k,o,tekst,na){
  // keuring 16: elke tip zegt wat je kunt doen, niet alleen een telling
  const t=String(tekst||'').trim();
  if(k==='inhoud'){ const mis=na.punten.filter(p=>!p.ok); return mis.length?`Kijk of dit erin staat: ${mis[0].t.replace(/\.$/,'')}. Zo niet, schrijf er een zin over.`:'Alle punten lijken erin te staan. Leg bij elk punt ook iets uit.' }
  if(k==='toon'){ const f=na.fouten.filter(x=>/formele tekst/.test(x.uitleg)).length; return o.formeel?(f?'Vervang spreektaal en afkortingen: Dear in plaats van Hi, do not in plaats van don\'t.':'Je toon is netjes. Kijk of je begin en slot ook formeel zijn.'):'Schrijf vriendelijk, alsof je het tegen de lezer zegt. Een vraag aan de lezer maakt het levendig.' }
  if(k==='opbouw'){ const al=(/\n\s*\n/.test(t)?t.split(/\n\s*\n/):t.split(/\n/)).filter(x=>x.trim()).length, vb=new Set((t.match(SCHRIJF_VERBINDERS)||[]).map(x=>x.toLowerCase())).size;
    return al<2&&schrijfWoorden(t)>60?'Verdeel je tekst in alinea\'s: een begin, een midden en een slot.':vb<3?'Gebruik meer verbindingswoorden, zoals because, so of however.':'Kijk of elke alinea over één ding gaat.' }
  if(k==='taal'){ const f=na.fouten.filter(x=>!/eigen woorden/.test(x.uitleg)).length, w=(t.toLowerCase().match(/[a-z']+/g)||[]), v=new Set(w).size;
    return f?'Verbeter eerst de fouten die hierboven bij Let op staan.':w.length>30&&v/w.length<.5?'Je gebruikt vaak dezelfde woorden. Zoek voor een paar woorden een ander woord.':'Maak één zin langer met because, when of although.' }
  return '';
}
function schrijfCrit(k,w){ if(!SCHR) return; if(!SCHR.crit) SCHR.crit={}; SCHR.crit[k]=w }
function schrijfCriteriaHtml(o,tekst,na){
  const c=SCHR&&SCHR.crit||{}, lab=['nog niet','deels','goed'];
  return `<div class="kaart" style="margin-top:12px"><h3 class="kaartkop">Beoordeel je tekst op vier punten</h3>
   <p class="klein">Examinatoren van de Cambridge-examens Engels kijken naar deze vier punten. Kies bij elk punt wat bij jouw tekst past. Dit is oefenen, geen officieel cijfer.</p>
   ${SCHRIJF_CRITERIA.map(cr=>`<fieldset class="schrcrit"><legend><b>${cr.naam}</b> <small lang="en">(${cr.en})</small></legend><p class="klein">${esc(cr.vraag)}</p><p class="zacht klein">Tip van de app: ${esc(schrijfCriteriumTip(cr.k,o,tekst,na))}</p>
    <div class="schrcritknoppen">${lab.map((l,w)=>`<label><input type="radio" name="crit-${cr.k}" value="${w}" onchange="schrijfCrit('${cr.k}',${w})" ${c[cr.k]===w?'checked':''}> ${l}</label>`).join('')}</div></fieldset>`).join('')}</div>`;
}
function schrijfVoorNiveau(niv){ return SCHRIJFOPDRACHTEN.filter(o=>o.niv<=niv+1) }

// ----- overzicht -----
SCHERMEN.schrijven=function(){
  const n=S&&S.niv||5, st=schrijfStaat();
  if(n<5) return `<div class="wrap smal"><div class="top"><h1>Schrijven</h1></div><div class="kaart"><p>Zelf Engelse teksten schrijven begint vanaf groep 7. Tot die tijd oefen je met luisteren, woorden en korte zinnen.</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="go('home')">Naar het dashboard</button></div></div></div>`;
  const kaart=o=>{ const r=st[o.id]; return `<button class="verder" onclick="schrijfStart('${o.id}')"><b>${o.beeld} ${esc(o.titel)}</b><small>${esc(o.soort)} · ${esc(o.ref)} · ${o.woorden[0]}-${o.woorden[1]} woorden${o.niv>n+1?' · pittig':''}${r?` · beste ${r.b}%`:''}</small><span>›</span></button>` };
  const pas=SCHRIJFOPDRACHTEN.filter(o=>o.niv<=n+1), meer=SCHRIJFOPDRACHTEN.filter(o=>o.niv>n+1);
  return `<div class="wrap smal"><div class="top"><h1>Schrijven</h1></div>
   <p>Schrijf zelf een Engelse tekst: een kaartje, een e-mail, een verhaal of een essay. De app telt je woorden, kijkt of alles erin staat en wijst bekende fouten aan. Daarna vergelijk je met een voorbeeldtekst.</p>
   <div class="kaart">${pas.map(kaart).join('')}
    ${meer.length?`<details class="ltdetails"><summary>Moeilijkere opdrachten</summary>${meer.map(kaart).join('')}</details>`:''}</div>
   <div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Zo schrijf je een goede tekst</h3><ul class="klein"><li>Lees de opdracht twee keer en streep aan wat erin moet.</li><li>Schrijf eerst kort op wat je per punt wilt zeggen.</li><li>Gebruik verbindingswoorden: and, but, because, so, then, however.</li><li>Lees je tekst na: hoofdletters, punten, en de -s bij he en she.</li></ul></div></div>`;
};

// ----- schrijven -----
let SCHR=null;
function schrijfStart(id){
  const o=SCHRIJFOPDRACHTEN.find(x=>x.id===id); if(!o) return;
  let concept=''; try{ concept=localStorage.getItem(SCHRIJF_CONCEPT+id)||'' }catch(e){}
  SCHR={o,tekst:concept,fase:'schrijf',na:null,vink:{},plan:[],start:Date.now()};
  go('schrijfOpdracht');
}
function schrijfTyp(el){
  if(!SCHR) return; SCHR.tekst=el.value;
  try{ localStorage.setItem(SCHRIJF_CONCEPT+SCHR.o.id,el.value) }catch(e){}
  const n=schrijfWoorden(el.value), [a,b]=SCHR.o.woorden, t=$('#schrTeller');
  if(t){ t.textContent=`${n} woorden (${a}-${b})`; t.className='schrteller '+(n<a?'te-kort':n>b?'te-lang':'goed') }
}
function schrijfHulp(z){ const el=$('#schrTekst'); if(!el) return; const s=el.selectionStart||el.value.length, inv=z.replace(/ …$/,' ').replace(/…/g,''); el.value=el.value.slice(0,s)+inv+el.value.slice(el.selectionEnd||s); el.focus(); el.selectionStart=el.selectionEnd=s+inv.length; schrijfTyp(el) }
function schrijfKlaar(){
  if(!SCHR) return; const el=$('#schrTekst'); if(el) SCHR.tekst=el.value;
  if(schrijfWoorden(SCHR.tekst)<Math.min(10,SCHR.o.woorden[0])){ melding('Schrijf eerst een stukje tekst.'); return }
  SCHR.na=schrijfNakijken(SCHR.o,SCHR.tekst); SCHR.fase='na'; go('schrijfOpdracht');
}
function schrijfVerder(){ if(!SCHR) return; SCHR.fase='schrijf'; go('schrijfOpdracht') }
function schrijfPlan(i,w){ if(!SCHR) return; if(!SCHR.plan) SCHR.plan=[]; SCHR.plan[i]=w }
// na "Tekst verbeteren": de check van de app van de vorige keer, zodat je weet wat je nog kunt verbeteren
function schrijfVorigeCheck(){ const na=SCHR&&SCHR.na; if(!na) return '';
  const open=na.punten.filter(p=>!p.ok).map(p=>`<li>Staat dit erin? ${esc(p.t)}</li>`).concat(na.fouten.map(f=>`<li>${f.uitleg} <small lang="en">Bij: “${esc(f.voorbeeld)}”</small></li>`));
  return `<div class="kaart schrvorig" style="margin-top:12px"><b>Check van de app</b> <span class="zacht klein">(vorige keer)</span>${open.length?`<ul class="klein">${open.join('')}</ul>`:'<p class="klein">De app zag geen punten om te verbeteren. Kijk zelf na met de checklist.</p>'}</div>` }
function schrijfVink(j){ if(SCHR) SCHR.vink[j]=!SCHR.vink[j] }
function schrijfOpslaan(){
  if(!SCHR) return; const o=SCHR.o, na=SCHR.na, [a,b]=o.woorden;
  const delen=[na.punten.filter(p=>p.ok).length/na.punten.length, Object.values(SCHR.vink).filter(Boolean).length/o.check.length, na.n>=a&&na.n<=b?1:.5];
  const cw=SCHRIJF_CRITERIA.map(cr=>SCHR.crit&&SCHR.crit[cr.k]).filter(w=>w===0||w===1||w===2);
  if(cw.length===SCHRIJF_CRITERIA.length) delen.push(cw.reduce((x,y)=>x+y,0)/(2*cw.length));
  const score=Math.round(100*delen.reduce((x,y)=>x+y,0)/delen.length), st=schrijfStaat(), oud=st[o.id];
  st[o.id]={u:Date.now(),b:Math.max(score,oud&&oud.b||0)}; if(cw.length===SCHRIJF_CRITERIA.length) st[o.id].c=cw; bewaar();
  melding(`Opgeslagen: ${score}%. Je tekst blijft op dit apparaat staan.`); SCHR=null; go('schrijven');
}
function schrijfWis(){ if(!SCHR) return; try{ localStorage.removeItem(SCHRIJF_CONCEPT+SCHR.o.id) }catch(e){} SCHR.tekst=''; SCHR.fase='schrijf'; go('schrijfOpdracht') }
function schrijfKopieer(){ if(!SCHR) return; try{ navigator.clipboard.writeText(SCHR.tekst).then(()=>melding('Je tekst staat op het klembord. Plak hem in een mail of document voor je docent.')) }catch(e){ melding('Kopiëren lukt niet op dit apparaat.') } }
const schrijfBericht=o=>o.bericht?`<div class="schrbericht" lang="en">${esc(o.bericht).replace(/\n/g,'<br>')}</div>`:'';
const schrijfPlaatjes=o=>o.plaatjes?`<div class="schrplaatjes">${o.plaatjes.map(([e,t],i)=>`<div><span aria-hidden="true">${e}</span><small>${i+1}. ${esc(t)}</small></div>`).join('')}</div>`:'';
SCHERMEN.schrijfOpdracht=function(){
  if(!SCHR) return SCHERMEN.schrijven();
  const o=SCHR.o, kop=`<div class="top"><button class="terug" onclick="SCHR=null;go('schrijven')">← Schrijven</button><h1>${o.beeld} ${esc(o.titel)}</h1></div>`;
  const opdr=`<div class="kaart"><span class="eyebrow" style="color:var(--knop)">${esc(o.soort)} · ${esc(o.ref)}</span><p>${esc(o.situatie)}</p>${schrijfBericht(o)}${schrijfPlaatjes(o)}<p><b>${esc(o.opdracht)}</b></p>
    <div class="schrmoet"><b>Dit moet in je tekst:</b><ol class="klein">${o.punten.map(p=>`<li>${esc(p[0])}</li>`).join('')}</ol></div></div>`;
  if(SCHR.fase==='schrijf'){
    const n=schrijfWoorden(SCHR.tekst), [a,b]=o.woorden;
    return `<div class="wrap smal">${kop}${opdr}
     ${schrijfVorigeCheck()}
     <div class="kaart" style="margin-top:12px">
      ${o.model?`<details class="ltdetails"><summary>Bekijk een voorbeeldtekst. Je mag hem als hulp gebruiken.</summary><div class="schrlees" lang="en">${esc(o.model).replace(/\n/g,'<br>')}</div><p class="zacht klein">Schrijf daarna je eigen tekst. Hij mag anders zijn.</p></details>`:''}
      <p><b>Stap 1 · Plan.</b> Schrijf bij elk onderdeel een paar steekwoorden. Dan heb je de opbouw al. Mag ook leeg.</p>
      ${o.punten.map((p,i)=>`<label class="label klein" for="schrPlan${i}">${i+1}. ${esc(p[0])}</label><input id="schrPlan${i}" class="schrplan" type="text" autocomplete="off" spellcheck="false" value="${esc((SCHR.plan||[])[i]||'')}" oninput="schrijfPlan(${i},this.value)">`).join('')}
      <p style="margin-top:12px"><b>Stap 2 · Schrijf.</b> Typ nu je eigen Engelse tekst. Schrijf de onderdelen in de volgorde van je plan.</p><label class="label" for="schrTekst">Jouw tekst</label>
      <textarea id="schrTekst" class="schrtekst" lang="en" spellcheck="false" autocapitalize="sentences" rows="${o.woorden[1]>120?16:10}" oninput="schrijfTyp(this)" placeholder="Schrijf hier je tekst in het Engels…">${esc(SCHR.tekst)}</textarea>
      <div class="schrteller ${n<a?'te-kort':n>b?'te-lang':'goed'}" id="schrTeller">${n} woorden (${a}-${b})</div>
      <details class="ltdetails"><summary>Handige zinnen</summary><div class="schrhulp">${o.zinnen.map(z=>`<button type="button" class="chip" lang="en" onclick="schrijfHulp(this.textContent)">${esc(z)}</button>`).join('')}</div></details>
      <div class="voet" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="schrijfKlaar()">Klaar, nakijken</button>${SCHR.tekst?`<button class="knop zacht klein" onclick="schrijfWis()">Opnieuw beginnen</button>`:''}</div>
      <p class="zacht klein">De spellingcontrole staat uit: zo leer je het zelf. Je plan en je tekst blijven alleen op dit apparaat.</p></div></div>`;
  }
  const na=SCHR.na, [a,b]=o.woorden;
  const wz=na.n<a?`Je tekst is te kort: ${na.n} woorden, minstens ${a}. Bij een toets kost dat punten.`:na.n>b?`Je tekst is te lang: ${na.n} woorden, hoogstens ${b}. Schrap wat er niet echt toe doet.`:`Goede lengte: ${na.n} woorden.`;
  return `<div class="wrap smal">${kop}
   <div class="kaart"><h2>Nakijken</h2>
    <p class="schrstat ${na.n>=a&&na.n<=b?'goed':'let'}">${na.n>=a&&na.n<=b?'✓':'!'} ${esc(wz)}</p>
    <span class="eyebrow">Staat alles erin?</span>${na.punten.map(p=>`<p class="schrstat ${p.ok?'goed':'let'}">${p.ok?'✓':'?'} ${esc(p.t)}${p.ok?'':' <small>niet gevonden. Kijk zelf of het erin staat.</small>'}</p>`).join('')}
    <span class="eyebrow">Let op</span>${na.fouten.length?na.fouten.map(f=>`<p class="schrstat let">! ${f.uitleg} <small lang="en">Bij: “${esc(f.voorbeeld)}”</small></p>`).join(''):'<p class="schrstat goed">✓ Geen bekende fouten gevonden. Lees zelf ook nog na.</p>'}
    <p class="zacht klein">De app herkent niet alles. Een docent of de checklist hieronder blijft nodig.</p></div>
   <div class="schrnaast">
    <div class="kaart"><span class="eyebrow">Jouw tekst</span><div class="schrlees" lang="en">${esc(SCHR.tekst).replace(/\n/g,'<br>')}</div></div>
    <div class="kaart"><span class="eyebrow">Voorbeeldtekst</span><div class="schrlees" lang="en">${esc(o.model).replace(/\n/g,'<br>')}</div><p class="zacht klein">Een voorbeeld van een goede tekst. Jouw tekst mag anders zijn.</p></div></div>
   ${schrijfCriteriaHtml(o,SCHR.tekst,na)}
   <div class="kaart" style="margin-top:12px"><h3 class="kaartkop">Checklist: wat lukte?</h3>${o.check.map((c,j)=>`<label class="skvink"><input type="checkbox" onchange="schrijfVink(${j})" ${SCHR.vink[j]?'checked':''}> ${esc(c)}</label>`).join('')}
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="schrijfOpslaan()">Klaar</button><button class="knop zacht" onclick="schrijfVerder()">Tekst verbeteren</button><button class="knop zacht klein" onclick="schrijfKopieer()">Kopieer voor je docent</button></div></div></div>`;
};
