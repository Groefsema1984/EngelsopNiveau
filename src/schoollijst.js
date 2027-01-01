// ===== Woordjes van school (Sander 1-1-2027) =====
// Een ouder of leerkracht zet de woordjes van een toets uit de klas klaar en krijgt een link. Wie de link opent,
// heeft de lijst meteen in Engels op Niveau onder "Woordjes van school": leren met kaartjes en overhoren.
// De woordjes zitten in de link zelf (?woorden=...). Er gaat niets naar een server en er wordt niets over het
// kind bewaard: alleen de lijst staat op dit apparaat. Zonder account oefen je alleen die lijst; de rest van de
// app blijft dicht (keuze 1-1-2027, net als de klascode bij Topo). Maken: engelsopniveau.nl/#woordjes-maken.
const SL_KEY='engniveau-schoollijsten', SL_MAX=6, SL_MAXW=60;
function slLijsten(){ try{ const x=JSON.parse(localStorage.getItem(SL_KEY)||'[]'); return Array.isArray(x)?x.filter(l=>l&&l.t&&Array.isArray(l.w)):[] }catch(e){ return [] } }
function slBewaar(ls){ try{ localStorage.setItem(SL_KEY,JSON.stringify(ls.slice(0,SL_MAX))) }catch(e){} }
const slSchoon=s=>String(s==null?'':s).replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,80);
// coderen: JSON -> UTF-8 -> base64url (werkt ook in oude Safari)
function slCodeer(o){ const b=btoa(unescape(encodeURIComponent(JSON.stringify(o)))); return b.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'') }
function slDecodeer(s){ try{ let b=String(s||'').replace(/-/g,'+').replace(/_/g,'/'); while(b.length%4) b+='=';
  const o=JSON.parse(decodeURIComponent(escape(atob(b)))); if(!o||!Array.isArray(o.w)) return null;
  const w=o.w.map(p=>Array.isArray(p)?[slSchoon(p[0]),slSchoon(p[1])]:null).filter(p=>p&&p[0]&&p[1]).slice(0,SL_MAXW);
  return w.length?{t:slSchoon(o.t)||'Woordjes van school',w}:null }catch(e){ return null } }
const slId=l=>{ let h=7; for(const c of JSON.stringify(l.w)) h=(Math.imul(h,31)+c.charCodeAt(0))>>>0; return h.toString(36) };
// regels "Engels = Nederlands" (ook tab, " - " of ":")
function slLeesRegels(tekst){ return String(tekst||'').split(/\n+/).map(r=>{ const m=r.match(/^\s*(.+?)\s*(?:=|\t|\s-\s|:)\s*(.+?)\s*$/); return m?[slSchoon(m[1]),slSchoon(m[2])]:null }).filter(p=>p&&p[0]&&p[1]).slice(0,SL_MAXW) }
function slLink(l){ return 'https://engelsopniveau.nl/?woorden='+slCodeer({t:l.t,w:l.w}) }

// link openen: lijst bewaren en naar Woordjes van school
function slUitLink(){ try{ const p=new URLSearchParams(location.search).get('woorden'); if(!p) return null;
  const l=slDecodeer(p); try{ history.replaceState(null,'',location.pathname) }catch(e){} if(!l) return 'fout';
  l.id=slId(l); l.d=Date.now(); const rest=slLijsten().filter(x=>x.id!==l.id); slBewaar([l].concat(rest)); return l.id }catch(e){ return null } }
const slMetAccount=()=>!!(typeof S!=='undefined'&&S&&S.naam);
const _slStart=start;
start=function(){ const id=slUitLink(); if(location.hash==='#woordjes-maken'){ laad(); return go('slMaken') }
  if(!id) return _slStart();
  laad(); if(id==='fout'){ _slStart(); melding('Deze link met woordjes werkt niet. Vraag de link nog een keer.'); return }
  go('schoollijst',{nieuw:id}) };
// ook als het abonnement is verlopen: de lijst van school blijft te oefenen
if(typeof gezinBlok==='function'){ const _slBlok=gezinBlok; gezinBlok=function(n){ return /^(schoollijst|slOefen|slMaken)$/.test(n)?n:_slBlok(n) } }

const slTerug=()=>slMetAccount()?"go('woorden')":"go('welkom')";
SCHERMEN.schoollijst=function(p={}){
  const ls=slLijsten();
  const kaart=l=>`<div class="kaart slkaart${p.nieuw===l.id?' nieuw':''}" style="margin-top:12px"><h3 class="kaartkop">${esc(l.t)}</h3><p class="zacht klein">${l.w.length} woorden${p.nieuw===l.id?' · net toegevoegd':''}</p>
    <p class="klein" lang="en">${l.w.slice(0,6).map(x=>esc(x[0])).join(', ')}${l.w.length>6?' …':''}</p>
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="slStart('${l.id}','leer')">Leren</button><button class="knop" onclick="slStart('${l.id}','overhoor')">Overhoren</button><button class="knop zacht klein" onclick="slWeg('${l.id}')">Weghalen</button></div></div>`;
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="${slTerug()}">← Terug</button><h1>Woordjes van school</h1></div>
   <p>Hier staan de woordjes die je via een link van school hebt gekregen. Leer ze eerst met de kaartjes. Overhoor jezelf daarna. Een woord dat je fout hebt, komt terug tot je het weet.</p>
   ${ls.length?ls.map(kaart).join(''):'<div class="kaart"><p>Je hebt nog geen woordjes van school. Open de link die je van school of van je ouder kreeg.</p></div>'}
   <div class="kaart" style="margin-top:12px"><h3 class="kaartkop">Link plakken</h3><p class="klein">Werk je in de app van Op Niveau? Een link uit WhatsApp of uit de app van de klas opent dan in de browser. Houd de link ingedrukt, kies Kopieer en plak hem hier.</p>
    <label class="label" for="slPlak">De link</label><input id="slPlak" class="schrplan" type="text" autocomplete="off" spellcheck="false" placeholder="https://engelsopniveau.nl/?woorden=…">
    <div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="slPlak()">Zet de woordjes klaar</button></div></div>
   ${slMetAccount()?'':`<p class="zacht klein" style="margin-top:12px">Zonder account oefen je alleen deze woordjes. Met Engels op Niveau oefen je alles voor Engels, van groep 3 tot en met 6 vwo. <a href="https://op-niveau.nl/">Bekijk Op Niveau</a></p>`}
   <p class="zacht klein">De woordjes staan alleen op dit apparaat. Er wordt niets over jou bewaard of verstuurd.</p></div>`;
};
function slPlak(){ const v=String(($('#slPlak')||{}).value||'').trim(), m=v.match(/[?&]woorden=([A-Za-z0-9_-]+)/), l=slDecodeer(m?m[1]:v);
  if(!l){ melding('Deze link werkt niet. Kopieer de hele link en probeer het nog een keer.'); return }
  l.id=slId(l); l.d=Date.now(); slBewaar([l].concat(slLijsten().filter(x=>x.id!==l.id))); go('schoollijst',{nieuw:l.id}) }
function slWeg(id){ slBewaar(slLijsten().filter(l=>l.id!==id)); go('schoollijst') }

// oefenen: leren = kaartje (Engels, tik voor Nederlands); overhoren = eerst kiezen wat het betekent, daarna het Engelse woord typen
let SL=null;
// overhoren: nooit meer dan 2 keer kiezen achter elkaar, en een woord wordt pas getypt nadat het gekozen is
function slOverhoorRij(w){ const rij=[], wacht=[]; let i=0, kies=0;
  while(i<w.length||wacht.length){ if(i<w.length&&(kies<2||!wacht.length)){ rij.push({w:w[i],s:'kies'}); wacht.push(w[i]); i++; kies++ }
    else { rij.push({w:wacht.shift(),s:'typ'}); kies=0 } }
  return rij }
function slStart(id,soort){ const l=slLijsten().find(x=>x.id===id); if(!l) return go('schoollijst');
  try{ ontgrendelAudio() }catch(e){}
  const rij=soort==='leer'?shuffle(l.w).map(w=>({w,s:'kaart'})):slOverhoorRij(shuffle(l.w));
  SL={l,soort,rij,i:0,goed:0,fout:0,mis:new Set(),open:false}; go('slOefen') }
const slNorm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[.!?,;]+$/,'').replace(/\s+/g,' ').trim();
const slVarianten=s=>String(s).split(/\s*\/\s*/).map(slNorm).filter(Boolean);
// alle Engelse woorden uit de lijst met dezelfde Nederlandse betekenis tellen goed (big en large bij groot)
const slZelfdeNl=(l,nl)=>l.w.filter(x=>slNorm(x[1])===slNorm(nl)).map(x=>x[0]);
function slIsGoed(a,en){ const x=slNorm(a), z=y=>y.replace(/^(to|the|a|an) /,''); return slVarianten(en).some(v=>v===x||z(v)===z(x)) }
function slBijna(a,en){ const x=slNorm(a); return slVarianten(en).some(v=>{ if(Math.abs(v.length-x.length)>1||v.length<4) return false; let d=0,i=0,j=0; while(i<v.length&&j<x.length){ if(v[i]===x[j]){i++;j++} else { d++; if(v.length>x.length) i++; else if(x.length>v.length) j++; else {i++;j++} } } return d+(v.length-i)+(x.length-j)===1 }) }
SCHERMEN.slOefen=function(){
  if(!SL) return SCHERMEN.schoollijst();
  const k=SL.rij[SL.i], n=SL.rij.length, [en,nl]=k.w;
  const kop=`<div class="wrap smal"><div class="top"><button class="terug" onclick="SL=null;go('schoollijst')">← Stoppen</button><h1>${esc(SL.l.t)}</h1><span class="chip">${SL.i+1} van ${n}</span></div>${typeof balk==='function'?balk(100*SL.i/n,'#c8651a'):''}<div class="kaart wtkaart">`;
  const luister=`<button type="button" class="knop zacht klein" onclick="slSpreek()" aria-label="Luister">🔊</button>`;
  if(k.s==='kaart') return kop+`<p class="wtwoord" lang="en">${esc(en)} ${luister}</p>${SL.open?`<p class="wtbet">${esc(nl)}</p>`:'<p class="zacht">Weet je wat het betekent? Zeg het hardop. Tik daarna op Laat zien.</p>'}
    <div class="voet">${SL.open?`<button class="knop" onclick="slVolgende()">Volgende</button>`:`<button class="knop" onclick="SL.open=true;go('slOefen')">Laat zien</button>`}</div></div></div>`;
  if(k.s==='kies'){ if(!k.opt){ const gezien=new Set([slNorm(nl)]), andere=[]; shuffle(SL.l.w).forEach(x=>{ const n=slNorm(x[1]); if(!gezien.has(n)&&andere.length<3){ gezien.add(n); andere.push(x[1]) } }); k.opt=shuffle([nl].concat(andere)) }
    return kop+`<p class="wtvraag">Wat betekent dit woord?</p><p class="wtwoord" lang="en">${esc(en)} ${luister}</p>
      <div class="opties">${k.opt.map((t,i)=>`<button type="button" class="optie" onclick="slKies(${i})"><span>${esc(t)}</span></button>`).join('')}</div><div id="slFb"></div></div></div>` }
  return kop+`<p class="wtvraag">Typ het Engelse woord voor <b>${esc(nl)}</b>.</p>
    <div class="reken"><input type="text" id="slIn" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Het Engelse woord" placeholder="${esc(en[0])}…" onkeydown="if(event.key==='Enter'){event.preventDefault();slTyp()}"></div>
    <div class="voet"><button class="knop zacht" onclick="slTyp(true)">Weet ik niet</button><button class="knop" onclick="slTyp()">Controleer</button></div><div id="slFb"></div></div></div>`;
};
function slSpreek(){ try{ spreekVluchtig(SL.rij[SL.i].w[0]) }catch(e){} }   // eigen woordjes van school: niet bewaren (thread 19)
function slFb(goed,tekst){ const k=SL.rij[SL.i]; if(goed) SL.goed++; else { SL.fout++; SL.mis.add(k.w[0]); SL.rij.push({w:k.w,s:k.s==='kies'?'typ':k.s}) }
  $$('#app .optie,#slIn').forEach(x=>x.disabled=true); $$('#app .voet .knop').forEach(x=>x.remove());
  const el=$('#slFb'); if(el) el.innerHTML=`<div class="fb ${goed?'goed':'fout'}" role="status"><p>${tekst}</p><div class="voet"><button class="knop" id="slVerder" onclick="slVolgende()">Volgende</button></div></div>`;
  try{ const v=$('#slVerder'); if(v) v.focus() }catch(e){} }
function slKies(i){ const k=SL.rij[SL.i], g=slNorm(k.opt[i])===slNorm(k.w[1]); slFb(g,g?'Goed! <span lang="en">'+esc(k.w[0])+'</span> is '+esc(k.w[1])+'.':'Niet goed. <span lang="en">'+esc(k.w[0])+'</span> is <b>'+esc(k.w[1])+'</b>. Dit woord komt straks terug.') }
function slTyp(weetNiet){ const k=SL.rij[SL.i], a=weetNiet?'':(($('#slIn')||{}).value||''); if(!weetNiet&&!slNorm(a)) return;
  const goedeWoorden=slZelfdeNl(SL.l,k.w[1]).join(' / ')||k.w[0];
  const steun=typeof leesSteun==='function'&&leesSteun(), g=!weetNiet&&(slIsGoed(a,goedeWoorden)||(steun&&slBijna(a,goedeWoorden)));
  const bijna=!g&&!weetNiet&&slBijna(a,goedeWoorden);
  slFb(g,g?'Goed! '+esc(k.w[1])+' is <b lang="en">'+esc(k.w[0])+'</b>.':(bijna?'Je zit er dichtbij. Kijk letter voor letter: ':'Het goede woord is ')+'<b lang="en">'+esc(k.w[0])+'</b>. Dit woord komt straks terug.');
  if(g) slSpreek() }
function slVolgende(){ if(!SL) return; SL.open=false; if(SL.i<SL.rij.length-1){ SL.i++; go('slOefen') } else go('slKlaar') }
SCHERMEN.slKlaar=function(){ if(!SL) return SCHERMEN.schoollijst(); const l=SL.l, mis=[...SL.mis], soort=SL.soort;
  return `<div class="wrap smal"><div class="top"><h1>Klaar!</h1></div><div class="kaart"><h2>${esc(l.t)}</h2>
   <p>${soort==='leer'?`Je hebt alle ${l.w.length} woorden bekeken. Overhoor jezelf nu.`:mis.length?`Je kent ze nu allemaal. Deze woorden waren lastig: <span lang="en">${mis.map(esc).join(', ')}</span>. Oefen morgen nog een keer.`:'Alles in één keer goed. Knap! Oefen over een paar dagen nog een keer, dan onthoud je ze.'}</p>
   <div class="voet" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="slStart('${l.id}','overhoor')">${soort==='leer'?'Overhoren':'Nog een keer overhoren'}</button><button class="knop zacht" onclick="SL=null;go('schoollijst')">Terug naar de lijsten</button></div></div></div>` };

// maken: Engels = Nederlands, één per regel; de link komt direct in beeld (geen server)
SCHERMEN.slMaken=function(){
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="${slTerug()}">← Terug</button><h1>Woordjeslijst maken</h1></div>
   <div class="kaart"><p>Typ de woordjes van de toets. Zet op elke regel eerst het Engelse woord, dan een =, dan het Nederlandse woord. Bijvoorbeeld: <span lang="en">apple</span> = appel.</p>
    <label class="label" for="slTitel">Naam van de lijst</label><input id="slTitel" class="schrplan" type="text" maxlength="60" placeholder="Bijvoorbeeld: Unit 4 – Food">
    <label class="label" for="slRegels">Woordjes (hoogstens ${SL_MAXW})</label><textarea id="slRegels" class="schrtekst" rows="12" spellcheck="false" placeholder="apple = appel&#10;bread = brood&#10;to cook = koken"></textarea>
    <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="slMaakLink()">Maak de link</button></div><div id="slUit"></div>
    <p class="zacht klein">De woordjes zitten in de link zelf. Er gaat niets naar een server. Zet geen namen in de lijst.</p></div></div>`;
};
function slMaakLink(){ const w=slLeesRegels(($('#slRegels')||{}).value), t=slSchoon(($('#slTitel')||{}).value)||'Woordjes van school', uit=$('#slUit');
  if(w.length<2){ if(uit) uit.innerHTML='<p class="schrstat let">! Typ minstens twee regels met een =, bijvoorbeeld: apple = appel.</p>'; return }
  const link=slLink({t,w}); if(uit) uit.innerHTML=`<p class="schrstat goed">✓ ${w.length} woorden. Dit is de link:</p><p><input id="slLinkVeld" class="schrplan" type="text" readonly value="${esc(link)}" onclick="this.select()"></p>
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="slKopieer()">Kopieer de link</button><a class="knop zacht" href="${esc(link)}">Probeer hem zelf</a></div>
    <p class="zacht klein">Zet de link in de app van de klas of in een mail. Wie erop tikt, heeft de woordjes meteen in Engels op Niveau.</p>` }
function slKopieer(){ const v=$('#slLinkVeld'); if(!v) return; try{ navigator.clipboard.writeText(v.value).then(()=>melding('De link staat op het klembord.')) }catch(e){ v.select(); try{ document.execCommand('copy'); melding('De link staat op het klembord.') }catch(x){} } }

// met account: de kaart staat bij Woorden leren; zonder account: een knop op het beginscherm als er lijsten zijn
if(SCHERMEN.woorden){ const _slW=SCHERMEN.woorden; SCHERMEN.woorden=function(p){ const h=_slW(p), n=slLijsten().length;
  return h.replace('<div class="top"><h1>Woorden leren</h1></div>','<div class="top"><h1>Woorden leren</h1></div><div class="kaart slkaart"><h3 class="kaartkop">Woordjes van school</h3><p class="klein">'+(n?'Je hebt '+n+' '+(n===1?'lijst':'lijsten')+' van school.':'Heb je een link met woordjes van school gekregen? Open hem, of plak hem hier.')+'</p><div class="voet" style="justify-content:flex-start"><button class="knop'+(n?'':' zacht')+'" onclick="go(\'schoollijst\')">'+(n?'Oefen de woordjes van school':'Woordjes van school')+'</button></div></div>') } }
if(SCHERMEN.welkom){ const _slWk=SCHERMEN.welkom; SCHERMEN.welkom=function(p){ const h=_slWk(p);
  if(!slLijsten().length){ const l='<p class="zacht klein" style="text-align:center;margin:10px 0 24px"><a href="#" onclick="go(\'schoollijst\');return false">Woordjes van school? Zet ze hier klaar.</a></p>';
    // op de pagina zelf, boven de voet (kwaliteitscontrole 1-1-2027)
    const i=h.lastIndexOf('<footer'); return i>=0?h.slice(0,i)+l+h.slice(i):h+l }
  return '<div class="wrap smal"><div class="kaart slkaart" style="margin:12px 0"><h3 class="kaartkop">Woordjes van school</h3><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="go(\'schoollijst\')">Oefen de woordjes van school</button></div></div></div>'+h } }
// leerkracht: knop op het docentendashboard naar het maakscherm
if(SCHERMEN.docent){ const _slD=SCHERMEN.docent; SCHERMEN.docent=function(p){ const h=_slD(p); return h.replace('onclick="docAnalyse()">Analyse van de vragen</button>','onclick="docAnalyse()">Analyse van de vragen</button><button class="knop zacht klein" onclick="go(\'slMaken\')">Woordjeslijst maken</button>') } }
