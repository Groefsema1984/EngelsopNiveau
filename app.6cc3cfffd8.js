// ===== Op Niveau-app (App Store en Google Play) · © 2026 Op Niveau =====
// De winkel-app zet "OpNiveauApp" in de user-agent. Dan: geen uitleg over het beginscherm, geen betaalknoppen (inStoreApp),
// een knop terug naar alle vakken, en na het koppelen terug naar op-niveau.nl (zo koppelt één link alle vakken achter elkaar).
// Ook vanaf het startscherm op op-niveau.nl/app in de browser (?schil=1): knop terug, voortgang mee terug, Slimme Start.
// Zelfde bestand in Rekenen, Taal, Topo en Typen. Wat per vak anders is, staat in OPN_VAK (src/opnvak.js).
const OPN_APP = /OpNiveauApp/.test((typeof navigator !== 'undefined' && navigator.userAgent) || '');
const OPN_START = 'https://op-niveau.nl/app/?winkel=1';
const OPN_SCHIL = OPN_APP || (() => { try {
  if (/[?&]schil=1/.test(location.search)) sessionStorage.setItem('opn-schil', '1');
  return sessionStorage.getItem('opn-schil') === '1';
} catch (e) { return false; } })();
const OPN_TERUG = (() => { try {
  const t = new URLSearchParams(location.search).get('terug') || '';
  if (/^https:\/\/op-niveau\.nl\/[^\s<>"']*$/.test(t)) sessionStorage.setItem('opn-terug', t);
  return sessionStorage.getItem('opn-terug') || '';
} catch (e) { return ''; } })();
// ?koppelen=1: de app opent dit vak om een koppelcode in te typen (knop op het startscherm van de app)
let OPN_KOPPELEN = OPN_APP && (() => { try { return /[?&]koppelen=1/.test(location.search); } catch (e) { return false; } })();
// Slimme Start (?slim=15): meteen oefenen, een kwartier lang. Daarna terug naar alle vakken.
// Slimme Start voor alle vakken bestaat uit twee delen van 10 minuten: ?slim=10&deel=herhaal&volgend=Taal (eerst herhalen in dit vak),
// daarna via het startscherm ?slim=10&deel=nieuw in een ander vak (nieuwe stof).
(() => { try {
  const q = new URLSearchParams(location.search), m = /^\d+$/.exec(q.get('slim') || '');
  if (m) {
    sessionStorage.setItem('opn-slim-tot', String(Date.now() + Math.min(30, Math.max(5, +m[0])) * 60000)); sessionStorage.setItem('opn-slim-start', '1');
    const deel = q.get('deel'), volgend = q.get('volgend') || '';
    if (deel === 'herhaal' || deel === 'nieuw') sessionStorage.setItem('opn-slim-deel', deel); else sessionStorage.removeItem('opn-slim-deel');
    if (deel === 'herhaal' && /^[A-Za-z &]{2,30}$/.test(volgend)) sessionStorage.setItem('opn-slim-volgend', volgend); else sessionStorage.removeItem('opn-slim-volgend');
  }
} catch (e) { } })();
const opnSlimDeel = () => { try { return sessionStorage.getItem('opn-slim-deel') || ''; } catch (e) { return ''; } };
const opnSlimVolgend = () => { try { return sessionStorage.getItem('opn-slim-volgend') || ''; } catch (e) { return ''; } };
const opnSlimTot = () => { try { return +sessionStorage.getItem('opn-slim-tot') || 0; } catch (e) { return 0; } };
// Gratis instaptoets (?test=1, vanaf het startscherm bij een vak dat nog niet open is): zonder account één keer per vak
// per apparaat de instaptoets (Typen: de proefles). Daarna gaat het vak dicht: uitslag en "vraag je ouder om te koppelen".
// Er gaat niets naar de server; de uitslag (alleen getallen) staat in localStorage 'opn-test-<vak>'. Zie OPN_VAK.test.
let OPN_TEST = OPN_SCHIL && (() => { try {
  if (/[?&]test=1/.test(location.search)) sessionStorage.setItem('opn-test', '1');
  return sessionStorage.getItem('opn-test') === '1';
} catch (e) { return false; } })();
const opnTestSleutel = () => 'opn-test-' + (typeof OPN_VAK !== 'undefined' ? OPN_VAK.id : '');
function opnTestUitslag() { try { return JSON.parse(localStorage.getItem(opnTestSleutel()) || 'null'); } catch (e) { return null; } }
// true: dit scherm is overgenomen door de instaptoets (beginnen of het dichte vak)
function opnTestStap(scherm) {
  const T = typeof OPN_VAK !== 'undefined' && OPN_VAK.test;
  if (!T || typeof document === 'undefined' || !document.body) return false;
  if (T.heeftAccount()) { if (OPN_TEST) { OPN_TEST = false; try { sessionStorage.removeItem('opn-test'); } catch (e) { } } return false; }
  if (scherm === 'gezinKoppel') return false;   // koppelen mag altijd: dan vervangt het account de test
  // gewone browser zonder startscherm: de voorpagina en inloggen blijven gewoon bereikbaar (bijvoorbeeld voor de ouder)
  if (!OPN_SCHIL && ['voorpagina', 'welkom', 'inloggen', 'installeren', 'kopen'].includes(scherm)) return false;
  if (!T.isTest()) {
    if (!OPN_TEST) return false;
    if (!opnTestUitslag()) { setTimeout(() => T.start(), 0); return true; }
    opnTestDicht(); return true;                  // de test is op dit apparaat al gedaan
  }
  if (T.klaar() && !opnTestUitslag()) {
    const u = T.uitslag(); u.t = Date.now();
    try { localStorage.setItem(opnTestSleutel(), JSON.stringify(u)); } catch (e) { }
    if (scherm === T.uitslagScherm) return false;   // eerst de gewone uitslag van de toets laten zien
  }
  if (opnTestUitslag()) { opnTestDicht(); return true; }
  if (!T.mag(scherm)) { setTimeout(() => T.start(), 0); return true; }
  return false;
}
function opnTestDicht() {
  const u = opnTestUitslag() || {}, naam = OPN_VAK.naam || '', wat = OPN_VAK.test.wat || 'instaptoets', el = document.getElementById('app') || document.body;
  const esc2 = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const delen = (u.delen || []).map(([d, n]) => '<li style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;border-bottom:1px solid rgba(12,29,72,.1)"><span>' + esc2(d) + '</span><b>' + (typeof n === 'number' ? 'niveau ' + n : esc2(n || '–')) + '</b></li>').join('');
  el.innerHTML = '<div style="max-width:560px;margin:28px auto 90px;padding:0 16px"><div style="background:#fff;border:1px solid rgba(12,29,72,.12);border-radius:18px;padding:24px 20px;text-align:center;box-shadow:0 6px 24px rgba(12,29,72,.08);color:#0C1D48">' +
    '<div style="font:700 12px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C8651A">Gratis ' + wat + '</div>' +
    '<h2 style="margin:10px 0 14px">' + (u.t ? 'Je ' + wat + ' voor ' + esc2(naam) + ' is klaar!' : 'Je hebt de ' + wat + ' voor ' + esc2(naam) + ' al gedaan') + '</h2>' +
    (u.n ? '<div style="display:inline-grid;place-items:center;width:110px;height:110px;border-radius:50%;border:10px solid #F28C28;font:800 40px/1 system-ui,sans-serif">' + u.n + '</div><p style="margin:8px 0 0"><b>Jij zit op niveau ' + u.n + '</b> van de 12 niveaus.</p>' : '') +
    (delen ? '<ul style="list-style:none;padding:0;margin:16px auto;max-width:340px;text-align:left">' + delen + '</ul>' : '') +
    '<p style="margin:16px 0 6px">Wil je verder oefenen op jouw niveau? Vraag je ouder of verzorger om ' + esc2(naam) + ' te koppelen.</p>' +
    (OPN_APP ? '' : '<p style="margin:0 0 6px;font-size:15px;color:#4A5578">Voor ouders: op <a href="https://op-niveau.nl/" style="color:#0C1D48;font-weight:700">op-niveau.nl</a> kunt u alle vakken 7 dagen gratis proberen.</p>') +
    '<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px"><button type="button" id="opnTestKoppel" style="font:700 16px system-ui,sans-serif;min-height:48px;border-radius:12px;border:0;background:#F28C28;color:#0C1D48;cursor:pointer">Ik heb een koppelcode</button>' +
    '<a id="opnTestTerug" href="' + esc2(opnStartUrl()) + '" style="font:700 16px/48px system-ui,sans-serif;min-height:48px;border-radius:12px;border:2px solid #0C1D48;color:#0C1D48;text-decoration:none">← Alle vakken</a></div>' +
    '<p style="margin:14px 0 0;font-size:14px;color:#4A5578">De gratis ' + wat + ' kun je één keer per vak doen.</p></div></div>';
  const k = document.getElementById('opnTestKoppel'); if (k) k.onclick = () => { if (typeof go === 'function') go('gezinKoppel'); };
  const a = document.getElementById('opnAlle'); if (a) a.hidden = true;
  window.scrollTo(0, 0);
}
// Het adres van het startscherm, met de voortgang van dit vak erbij (alleen getallen: niveau, procent, per onderdeel).
function opnStartUrl() {
  let u = OPN_APP ? OPN_START : 'https://op-niveau.nl/app/';
  try {
    const v = typeof OPN_VAK !== 'undefined' && OPN_VAK.voortgang && OPN_VAK.voortgang();
    if (v && v.d) u += (u.indexOf('?') > -1 ? '&' : '?') + 'vg=' + [OPN_VAK.id, v.n || 0, Math.round(v.p || 0), v.d.map(x => Math.max(0, Math.min(100, Math.round(x || 0)))).join('.'), Math.max(0, Math.min(999, Math.round(v.h || 0)))].join('~');
  } catch (e) { }
  return u;
}
// na het koppelen (of als dit apparaat al gekoppeld was): terug naar de koppelpagina op op-niveau.nl voor het volgende vak
function opnNaKoppelen() { if (!OPN_TERUG) return false; try { sessionStorage.removeItem('opn-terug'); } catch (e) { } location.href = OPN_TERUG; return true; }
// knop "Alle vakken" (in de winkel-app en vanaf het startscherm, alleen op het beginscherm van het vak).
// reclame: dit scherm is de voorpagina of het koopscherm van het vak (standaard: schermnaam 'voorpagina' of 'kopen').
function opnKnop(scherm, reclame) {
  if (opnTestStap(scherm)) return;
  if (!OPN_SCHIL || typeof document === 'undefined' || !document.body) return;
  if (OPN_KOPPELEN && scherm !== 'gezinKoppel') {
    OPN_KOPPELEN = false;
    const al = typeof S !== 'undefined' && S && S.gezin;
    if (al && opnNaKoppelen()) return;   // al gekoppeld: meteen terug
    if (!al && typeof go === 'function') { setTimeout(() => go('gezinKoppel'), 0); return; }
  }
  if (OPN_APP) {
    // de voorpagina en het koopscherm van een vak (met prijzen en aanmelden) horen niet in de winkel-app: terug naar alle vakken
    if (reclame === undefined ? (scherm === 'voorpagina' || scherm === 'kopen') : reclame) { location.replace(OPN_START); return; }
    // winkelregels: geen links naar prijzen, het ouderportaal of aanmelden, ook niet in het menu of de voettekst
    document.querySelectorAll('a[href]').forEach(l => { if (/prijzen|account\.html|aanmelden|kopen/.test(l.getAttribute('href') || '')) l.style.display = 'none'; });
  }
  // Slimme Start: zodra het kind op het beginscherm van het vak is (ingelogd), meteen beginnen (herhalen of slim oefenen)
  try {
    if (scherm === 'home' && sessionStorage.getItem('opn-slim-start') && typeof OPN_VAK !== 'undefined' && OPN_VAK.slim) {
      sessionStorage.removeItem('opn-slim-start');
      const herhaal = opnSlimDeel() === 'herhaal' && OPN_VAK.herhaal;
      setTimeout(() => herhaal ? OPN_VAK.herhaal() : OPN_VAK.slim(), 0);
    }
  } catch (e) { }
  let a = document.getElementById('opnAlle');
  if (!a) {
    a = document.createElement('a'); a.id = 'opnAlle'; a.textContent = '← Alle vakken';
    a.style.cssText = 'position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;background:#0C1D48;color:#fff;font:700 15px/1 system-ui,sans-serif;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    a.onclick = () => { a.href = opnStartUrl(); };
    document.body.appendChild(a);
  }
  a.href = opnStartUrl();
  a.hidden = !['home', 'welkom', 'voorpagina', 'instapIntro'].includes(scherm);
  opnSlimBalk();
}
// Knopje rechtsboven tijdens Slimme Start: hoeveel minuten nog, daarna terug naar alle vakken (of door naar deel 2).
function opnSlimBalk() {
  const tot = opnSlimTot(); let b = document.getElementById('opnSlim');
  if (!tot) { if (b) b.hidden = true; return; }
  const deel = opnSlimDeel(), volgend = opnSlimVolgend();
  const klaarUrl = () => { const u = opnStartUrl(); return volgend ? u + (u.indexOf('?') > -1 ? '&' : '?') + 'verder=1' : u; };
  if (!b) {
    b = document.createElement('a'); b.id = 'opnSlim'; b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:61;background:#F28C28;color:#0C1D48;font:700 15px/1.2 system-ui,sans-serif;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25);max-width:70vw';
    b.onclick = e => { if (Date.now() < opnSlimTot()) { e.preventDefault(); return; } b.href = klaarUrl(); try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)); } catch (x) { } };
    document.body.appendChild(b);
    setInterval(opnSlimBalk, 20000);
  }
  b.hidden = false;
  const rest = Math.ceil((tot - Date.now()) / 60000);
  const wat = deel === 'herhaal' ? 'Deel 1 · herhalen' : deel === 'nieuw' ? 'Deel 2 · nieuwe stof' : 'Slimme Start';
  if (rest > 0) { b.textContent = '⏱ ' + wat + ' · nog ' + rest + ' min'; b.removeAttribute('href'); b.style.pointerEvents = 'none'; b.style.opacity = '.92'; }
  else {
    b.textContent = volgend ? '✓ Deel 1 klaar! Door naar deel 2: ' + volgend : deel === 'nieuw' ? '✓ Klaar voor vandaag! Terug naar alle vakken' : '✓ Kwartier geoefend! Terug naar alle vakken';
    b.href = klaarUrl(); b.style.pointerEvents = 'auto'; b.style.opacity = '1';
  }
}

// ===== Master-ontwikkelaarsinlog van Op Niveau (in alle apps precies hetzelfde bestand) =====
// Eén persoonlijke code die in elke app alles opent: alle niveaus en levels, alles bekijken, het docentscherm.
// - In de app staat alleen een PBKDF2-hash van de code (SHA-256, 310.000 rondes, eigen zout). De code zelf staat nergens.
// - Intypen kan in elk docent-inlogveld. Daarna blijft dit apparaat ontgrendeld (localStorage 'gs-master').
//   Alle apps op groefsema1984.github.io delen die opslag: één keer inloggen opent ze allemaal.
// - Leerlinggegevens blijven op de server beveiligd: daar staat dezelfde code als scripteigenschap MASTER_CODE.
// - Nieuwe code? node tools/masterhash.js "nieuwe code" en vervang GS_MASTER hieronder in elke app.
const GS_MASTER = { zout:'cd0ea45b5a7fc373660cf7e7f7a0a674', rondes:310000, hash:'7edf4482ebf8427da9021ae98b87919051721583c9256b03bd2612738a856c68' };
const GS_MASTER_KEY = 'gs-master';
const gsMasterNorm = c => String(c||'').trim().toLowerCase();
async function gsMasterCheck(code){
  try{
    const c=gsMasterNorm(code); if(!c||!(window.crypto&&crypto.subtle)) return false;
    const zout=new Uint8Array(GS_MASTER.zout.match(/../g).map(h=>parseInt(h,16)));
    const sleutel=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:zout,iterations:GS_MASTER.rondes},sleutel,256);
    return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')===GS_MASTER.hash;
  }catch(e){ return false }
}
// code op dit apparaat (alleen gezet na een geslaagde controle)
const gsMasterCode = () => { try{ return localStorage.getItem(GS_MASTER_KEY)||'' }catch(e){ return '' } };
const gsMaster = () => !!gsMasterCode();
// controleert de code; klopt hij, dan wordt dit apparaat ontgrendeld en geeft hij true
async function gsMasterIn(code){
  if(!await gsMasterCheck(code)) return false;
  try{ localStorage.setItem(GS_MASTER_KEY,gsMasterNorm(code)) }catch(e){}
  return true;
}
// vergrendelt dit apparaat weer (in alle apps tegelijk)
function gsMasterUit(){ try{ localStorage.removeItem(GS_MASTER_KEY) }catch(e){} }

// Engels op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Engels op Niveau · kern: instellingen, hulpfuncties, staat, opslag en synchronisatie =====
// Zusje van Rekenen op Niveau en Taal op Niveau: dezelfde opbouw (12 niveaus, instaptoets, adaptief oefenen, niveautoets),
// maar met eigen opslag-sleutels, zodat de apps naast elkaar op hetzelfde apparaat (en dezelfde website) werken.
// Leerlijn: blauwdruk Engels op Niveau (2-12-2026), gebaseerd op de conceptkerndoelen MVT (SLO, nov 2025) en de
// conceptexamenprogramma's Engelse taal en cultuur (SLO, sept 2026) met de ERK-eindniveaus per leerweg.
const EON_SERVER = "";   // de Google Apps Script web-app van Engels op Niveau (eigen Sheet); leeg = testmodus (alles blijft op het apparaat)
const DATA_ENDPOINT_URL = (typeof window!=="undefined"&&"EON_ENDPOINT" in window)?String(window.EON_ENDPOINT||""):EON_SERVER;   // window.EON_ENDPOINT='' geeft testmodus (alleen op dit apparaat)
const BOUW = '6cc3cfffd8';
const APP_NAAM = 'Engels op Niveau';
// Groepen en klassen. Vanaf klas 1 met leerweg: dat bepaalt de start van de instaptoets en het doelniveau.
// Doelniveau = het niveau waarop de leerling het ERK-eindniveau van zijn leerweg oefent (zie ERK_DOEL).
const GROEPEN = ['groep 3','groep 4','groep 5','groep 6','groep 7','groep 8'];
const SCHOOLTYPEN = [
  {id:'vmbo-bb',naam:'vmbo basis',jaren:4,start:4,doel:9},
  {id:'vmbo-kb',naam:'vmbo kader',jaren:4,start:4,doel:10},
  {id:'mavo',naam:'mavo (vmbo gl/tl)',jaren:4,start:5,doel:10},
  {id:'havo',naam:'havo',jaren:5,start:6,doel:11},
  {id:'vwo',naam:'vwo',jaren:6,start:6,doel:12}];
const KLASSEN = GROEPEN.concat(...SCHOOLTYPEN.map(t=>Array.from({length:t.jaren},(_,i)=>`klas ${i+1} ${t.id}`)));
const VER = 2;                            // versie van de opgeslagen staat (zelfde nummering als de rekenapp)
// Ontwikkelaarsmodus (ontgrendeld met de docentcode): eigen opslag, niets naar de server, telt niet mee in statistieken.
const DEV_VLAG='engniveau-dev', DEV = (()=>{ try{ const v=localStorage.getItem(DEV_VLAG); return v==='1'||(v===null&&gsMaster()) }catch(e){ return false } })();   // master-inlog (master.js): standaard aan
const KEY = DEV ? 'engniveau-dev-staat' : 'engniveau-v1';
const OUTBOX = 'engniveau-outbox';
const IDLE_MS = 90*1000;

// ref = het ERK-niveau (Europees Referentiekader) waarop het niveau oefent. De app zegt "oefent op A2-niveau",
// niet "heeft A2": de niveaus zijn nog niet statistisch geijkt.
// Groep 3-4 (niveau 1-2): alleen luisteren en nazeggen, geen Engels lezen of schrijven (besluit 2-12-2026).
const NIVEAUS = [
  {n:1,ref:'pre-A1',erk:'pre-A1',titel:'Hello! Eerste woordjes',        sub:'Luisteren en nazeggen: groeten, kleuren, getallen, dieren'},
  {n:2,ref:'pre-A1',erk:'pre-A1',titel:'Listen and point',              sub:'Woorden rond school, familie en eten; korte opdrachten verstaan'},
  {n:3,ref:'A1−',erk:'A1−',titel:'First words to read',                 sub:'Woordbeelden bij plaatjes, I like / I have, korte zinnetjes'},
  {n:4,ref:'A1−',erk:'A1−',titel:'Short texts',                         sub:'Korte teksten met plaatjes, vragen stellen, bekende woorden spellen'},
  {n:5,ref:'A1',erk:'A1',titel:'Everyday English',                      sub:'Lezen en luisteren over vertrouwde onderwerpen, to be en to have'},
  {n:6,ref:'A1',erk:'A1',titel:'Eind basisschool',                      sub:'Eenvoudige gesprekken, korte teksten, present simple (kerndoel po: A1)'},
  {n:7,ref:'A1+',erk:'A1+',titel:'Brugklas',                            sub:'Present simple en continuous, past simple, korte e-mail'},
  {n:8,ref:'A2−',erk:'A2−',titel:'Op weg naar A2',                      sub:'Alledaagse gesprekken, informatie uit teksten en filmpjes (eind onderbouw)'},
  {n:9,ref:'A2',erk:'A2',titel:'A2 · eindniveau vmbo basis',            sub:'Present perfect, future, folders en artikelen, formele en informele brief'},
  {n:10,ref:'B1',erk:'B1',titel:'B1 · eindniveau vmbo kader en mavo',   sub:'Leesstrategieën, nieuws beluisteren, mening onderbouwen'},
  {n:11,ref:'B2',erk:'B2',titel:'B2 · eindniveau havo',                 sub:'Examenteksten, argumentatie, toon en bedoeling, betoog'},
  {n:12,ref:'C1',erk:'C1',titel:'C1 · eindniveau vwo',                  sub:'Complexe en abstracte teksten, literatuur, academisch register'}
];
// subdomeinen (onderdelen): het wiel op de domeinpagina heeft per onderdeel een ring per niveau
const SUBDOMEINEN = {
  K:[{id:'woorden',naam:'Woorden verstaan'},{id:'opdrachten',naam:'Opdrachten en vragen'},{id:'verhaal',naam:'Verhalen en dialogen'},{id:'informatie',naam:'Informatie zoeken'},{id:'bedoeling',naam:'Bedoeling en toon'}],
  L:[{id:'woordlezen',naam:'Woorden en zinnen lezen'},{id:'letterlijk',naam:'Wat staat er?'},{id:'afleiden',naam:'Tussen de regels'},{id:'hoofdzaak',naam:'Hoofdgedachte en opbouw'},{id:'verbanden',naam:'Signaalwoorden en verwijzingen'},{id:'kritisch',naam:'Doel, mening en argumenten'},{id:'fictie',naam:'Fictie en literatuur'}],
  W:[{id:'betekenis',naam:'Woordbetekenis'},{id:'vertalen',naam:'Zelf het Engelse woord'},{id:'context',naam:'Woord in de zin'},{id:'relaties',naam:'Synoniemen en tegenstellingen'},{id:'collocaties',naam:'Vaste combinaties en idioom'},{id:'valkuilen',naam:'Valse vrienden'}],
  G:[{id:'werkwoorden',naam:'Werkwoordstijden'},{id:'zinsbouw',naam:'Zinsbouw en vragen'},{id:'woordsoorten',naam:'Lidwoorden, meervoud en voornaamwoorden'},{id:'vergelijken',naam:'Bijvoeglijk naamwoord en bijwoord'},{id:'spelling',naam:'Spelling'},{id:'schrijven',naam:'Schrijven'}],
  M:[{id:'nazeggen',naam:'Uitspraak en nazeggen'},{id:'reageren',naam:'Reageren in een gesprek'},{id:'situaties',naam:'Gesprekken in situaties'},{id:'presenteren',naam:'Spreken en presenteren'},{id:'cultuur',naam:'Taal en cultuur'}]
};
// Startniveau van de instaptoets: groep 3 = Niveau 1 … groep 8 = Niveau 6; daarna per leerweg (zie SCHOOLTYPEN).
function startNiveau(klas){ const k=String(klas||''); const g=k.match(/^groep (\d)/); if(g) return +g[1]-2;
  const m=k.match(/^klas (\d) ([\w-]+)/); if(m){ const t=SCHOOLTYPEN.find(x=>x.id===m[2])||SCHOOLTYPEN[4]; return Math.min(t.doel,t.start+ +m[1]) } return 5 }
function schooltypeVan(klas){ const m=String(klas||'').match(/^klas \d ([\w-]+)/); return m?SCHOOLTYPEN.find(x=>x.id===m[1])||null:null }
function doelNiveau(klas){ const t=schooltypeVan(klas); return t?t.doel:12 }
const STARTNIVEAU_KLAS = Object.fromEntries(KLASSEN.map(k=>[k,startNiveau(k)]));
function migreer(st){ if(st&&typeof st==='object'&&!st.ver) st.ver=VER; return st }
// Vijf domeinen. Lezen en Grammatica en schrijven beginnen op niveau 3 (groep 3-4 lezen en schrijven nog geen Engels).
const DOMEINEN = [
  {id:'K',naam:'Luisteren en kijken',kort:'Luisteren',k:'#1b8fb0',ic:'🎧',vanaf:1,erk:['luisteren']},
  {id:'W',naam:'Woordenschat',kort:'Woorden',k:'#c8651a',ic:'💬',vanaf:1,erk:[]},
  {id:'L',naam:'Lezen',kort:'Lezen',k:'#3f8f3a',ic:'📖',vanaf:3,erk:['lezen']},
  {id:'G',naam:'Grammatica en schrijven',kort:'Grammatica',k:'#6544b8',ic:'✏️',vanaf:3,erk:['schrijven']},
  {id:'M',naam:'Spreken en gesprekken',kort:'Spreken',k:'#c2416b',ic:'🗣️',vanaf:1,erk:['spreken','gesprekken']}
];
// de domeinen die op niveau n bestaan
const domsVan = n => DOMEINEN.filter(d=>(n||1)>=(d.vanaf||1));
// ERK-eindniveau per leerweg en vaardigheid (conceptexamenprogramma's Engelse taal en cultuur, SLO sept 2026, p. 8)
const ERK_VAARDIGHEDEN = [{id:'luisteren',naam:'Luisteren en kijken',dom:'K'},{id:'lezen',naam:'Lezen',dom:'L'},{id:'spreken',naam:'Spreken',dom:'M'},{id:'gesprekken',naam:'Gesprekken voeren',dom:'M'},{id:'schrijven',naam:'Schrijven',dom:'G'}];
const ERK_DOEL = {
  'basisschool':{luisteren:'A1',lezen:'A1',spreken:'A1',gesprekken:'A1',schrijven:'A1'},
  'vmbo-bb':{luisteren:'A2',lezen:'A2',spreken:'A2',gesprekken:'A2',schrijven:'A2'},
  'vmbo-kb':{luisteren:'B1',lezen:'A2+',spreken:'A2+',gesprekken:'A2+',schrijven:'A2'},
  'mavo':{luisteren:'B1+',lezen:'B1',spreken:'B1',gesprekken:'B1',schrijven:'B1'},
  'havo':{luisteren:'B2',lezen:'B2',spreken:'B2',gesprekken:'B2',schrijven:'B1+'},
  'vwo':{luisteren:'C1',lezen:'C1',spreken:'C1',gesprekken:'B2+',schrijven:'B2'}
};
// welk niveau van de app hoort bij een ERK-niveau (voor de meter): + telt als halverwege naar het volgende niveau
const ERK_NIV = {'pre-A1':2,'A1−':4,'A1':6,'A1+':7,'A2−':8,'A2':9,'A2+':9.5,'B1':10,'B1+':10.5,'B2':11,'B2+':11.5,'C1':12};
const DOM = Object.fromEntries(DOMEINEN.map(d=>[d.id,d]));
const DREMPEL = 80;                       // beheersing waarbij een domein "Klaar voor de check" is
const MEDAILLES = [{n:'brons',e:'🥉',min:50},{n:'zilver',e:'🥈',min:80},{n:'goud',e:'🥇',min:95}];

// ---------- hulpfuncties ----------
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
// Maakt alle teksten in een serverantwoord onschadelijk: tekens waarmee HTML of script te maken is, worden gelijkende leestekens.
// Zo kan een leerling via zijn naam, antwoord of opgeslagen voortgang nooit code laten draaien in het docentenscherm.
const ONTSMET={'<':'‹','>':'›','"':'”',"'":'’','`':'ˋ','&':'＆','\\':'∖'};
const ontsmet = x => typeof x==='string'?x.replace(/[<>"'`&\\]/g,c=>ONTSMET[c]):Array.isArray(x)?x.map(ontsmet)
  :x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[ontsmet(k),ontsmet(v)])):x;
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rondaf = (x,d=2)=>{ const f=Math.pow(10,d); return Math.round((x+Number.EPSILON*Math.sign(x||1))*f)/f };
const duiz = s => s.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
// getal in Nederlandse notatie: max d decimalen, geen overbodige nullen; duizendtallen met punt (vanaf 10.000)
function nl(x,d=4){
  if(typeof x!=='number'||!isFinite(x)) return String(x);
  const neg=x<0; let s=String(rondaf(Math.abs(x),d));
  if(/e/.test(s)) s=Math.abs(x).toFixed(d).replace(/0+$/,'').replace(/\.$/,'');
  let [h,dd]=s.split('.'); if(h.length>4) h=duiz(h);
  return (neg?'−':'')+h+(dd?','+dd:'');
}
const eur = (x,altijdCent=false) => { const c=Math.abs(rondaf(x,2)%1)>1e-9||altijdCent; const [h,d]=Math.abs(x).toFixed(2).split('.'); return '€ '+(x<0?'−':'')+(h.length>3?duiz(h):h)+(c?','+d:',-') };
const pct = x => nl(x,2)+'%';
function parseGetal(s){
  if(s==null) return NaN;
  s=String(s).trim().replace(/[−–]/g,'-');
  const gem=s.replace(/[€%]/g,'').trim().match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)\s*[a-zA-Z]*$/); // gemengd getal: 1 1/6
  if(gem) return (gem[1]?-1:1)*(Number(gem[2])+Number(gem[3])/Number(gem[4]));
  s=s.replace(/[€%\s]/g,'').replace(/[a-zA-Z²³\/]+$/,'');
  if(/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s=s.replace(/\./g,'');
  s=s.replace(',','.');
  if(/^-?\d+\/\d+$/.test(s)){ const [a,b]=s.split('/'); return Number(a)/Number(b) }
  return s===''||!/^-?(\d+\.?\d*|\.\d+)$/.test(s)?NaN:Number(s);
}
const vandaag = ()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function weekId(d=new Date()){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+String(Math.ceil(((t-y)/864e5+1)/7)).padStart(2,'0')}
const datumKort = t => t?new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'}):'–';
const eid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function shuffle(a,r=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

// ---------- seeded random (spiegelvragen = zelfde generator, andere seed) ----------
function RNG(seed){
  let a=seed>>>0||1;
  const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const r={ f,
    int:(lo,hi)=>lo+Math.floor(f()*(hi-lo+1)),
    pick:arr=>arr[Math.floor(f()*arr.length)],
    stap:(lo,hi,s)=>lo+s*Math.floor(f()*(Math.floor((hi-lo)/s)+1)),
    shuffle:arr=>shuffle(arr,f),
    naam:()=>r.pick(NAMEN), naam2:()=>{const a=r.pick(NAMEN);let b;do{b=r.pick(NAMEN)}while(b===a);return [a,b]},
    ja:(p=.5)=>f()<p
  };
  return r;
}
const NAMEN=['Sem','Noor','Daan','Aya','Milan','Sara','Mohammed','Lotte','Finn','Yara','Luuk','Emma','Bram','Fenna','Jayden','Zoë','Ravi','Lina','Thijs','Iris','Ilias','Julia','Mees','Nora','Jesse','Hanna','Ayoub','Sophie','Tim','Elif'];
const nieuweSeed = () => (Math.random()*2**31)>>>0;

// ---------- staat ----------
function nieuweStaat(){
  return { id:'', code:'', naam:'', klas:'', upd:0, aangemaakt:Date.now(),
    niv:0, max:0, plaatsing:null,            // niv 0 = nog geen instaptoets gemaakt
    ld:{}, dom:{}, fb:{}, toetsen:[], diplomas:{}, rec:[], recNiv:0,
    tijd:0, week:{}, dag:{}, aantal:0, goed:0, badges:[], th:'', ver:VER };
}
let S = null;

function laad(){
  const lees=k=>{ const r=localStorage.getItem(k); if(!r) return null; const o=JSON.parse(r); if(!o.ver) o.ver=1; return Object.assign(nieuweStaat(),o) };
  // een demo-profiel geldt maar een uur; daarna (en oude demo's zonder einddatum) is het weg
  const verlopen=o=>o&&o.demo&&!(o.demoTot>Date.now());
  try{ S=lees(KEY) }catch(e){ S=null }
  if(verlopen(S)){ S=null; try{ localStorage.removeItem(KEY) }catch(e){} }
  if(!S){ try{ S=lees(KEY+'-reserve') }catch(e){} }
  if(verlopen(S)){ S=null; try{ localStorage.removeItem(KEY+'-reserve') }catch(e){} }
  if(S&&(S.ver||1)<VER){ try{ localStorage.setItem(KEY+'-v1-kopie',JSON.stringify(S)) }catch(e){} S=migreer(S); bewaar(false) }
}
function bewaar(sync=true){
  if(!S) return; S.upd=Date.now();
  try{ const oud=localStorage.getItem(KEY); if(oud) localStorage.setItem(KEY+'-reserve',oud); localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){}
  if(sync) planSync();
}

// ---------- samenvoegen (zelfde regels als server/Code.gs) ----------
const MAX_VELDEN = new Set(['tijd','aantal','goed','max']);
function merge(a,b,pad=''){
  if(a===undefined||a===null) return b; if(b===undefined||b===null) return a;
  if(Array.isArray(a)&&Array.isArray(b)){
    const ab=a.concat(b);
    if(ab.length&&ab.every(x=>x&&typeof x==='object'&&x.eid)){ const s=new Set(),u=[]; ab.forEach(x=>{if(!s.has(x.eid)){s.add(x.eid);u.push(x)}}); return u.sort((x,y)=>(x.tijd||0)-(y.tijd||0)) }
    if(ab.length&&ab.every(x=>typeof x==='string')){ const u=a.slice(); b.forEach(x=>{if(!u.includes(x))u.push(x)}); return u }
    return b;
  }
  if(typeof a==='object'&&typeof b==='object'){
    if('u' in a||'u' in b) return (a.u||0)>(b.u||0)?a:b;
    const o={}; for(const k of Object.keys(a).concat(Object.keys(b))) if(!(k in o)) o[k]=merge(a[k],b[k],pad+'.'+k); return o;
  }
  if(typeof a==='number'&&typeof b==='number'){ const v=pad.split('.').pop(); if(MAX_VELDEN.has(v)||pad.startsWith('.week.')||pad.startsWith('.dag.')) return Math.max(a,b) }
  return b;
}
function mergeStaat(p,q){ const [o,n]=(p.upd||0)<=(q.upd||0)?[p,q]:[q,p]; const m=merge(o,n); m.upd=Math.max(o.upd||0,n.upd||0); return m }

// ---------- events (fouten, toetsen) voor de Sheet ----------
function outbox(){ try{ return JSON.parse(localStorage.getItem(OUTBOX)||'[]') }catch(e){ return [] } }
function zetOutbox(l){ try{ localStorage.setItem(OUTBOX,JSON.stringify(l.slice(-800))) }catch(e){} }
function event(ev){ if(!S||demoModus||S.demo) return; ev.eid=ev.eid||eid(); ev.tijd=ev.tijd||Date.now(); const l=outbox(); l.push(ev); zetOutbox(l); planSync(4000,ev.t==='toets') }

// ---------- server ----------
const serverModus = ()=>!!DATA_ENDPOINT_URL||!!(S&&S.srv);   // S.srv: thuis met ouderaccount (gezin.js)
let syncStatus='lokaal', syncTimer=null, bezig=false, syncTijd=0, syncFout='', demoModus=DEV, syncPoging=0, syncMislukt=0, serverVersie=0;
// De app vraagt om deze versie van server/Code.gs. Is de server ouder, dan ziet de docent een melding in het docentenscherm.
const SERVER_MIN = 3;
// welke server: docentacties altijd naar de eigen server, leerlingacties naar die van het ouderaccount als dat gekoppeld is
function serverUrl(data){ if(data&&data.docentcode!==undefined) return DATA_ENDPOINT_URL; return (S&&S.srv)||DATA_ENDPOINT_URL }
async function api(actie,data,url,opnieuw){
  // leerkracht van een school (school.js): ingelogd met een Supabase-account in plaats van een docentcode
  const sch=typeof viaSchool==='function'&&viaSchool(data);
  const kop={'Content-Type':'text/plain;charset=utf-8'}; if(sch) kop.Authorization='Bearer '+DOC.token;
  const body=Object.assign({actie},data); if(sch) delete body.docentcode;
  let r; try{ r=await fetch(sch?schoolUrl():url||serverUrl(data),{method:'POST',headers:kop,body:JSON.stringify(body)}) }
  catch(e){ throw new Error('Geen verbinding met de server ('+(e.message||e)+')') }
  const t=await r.text(); let j;
  try{ j=JSON.parse(t) }catch(e){ throw new Error('De server gaf geen geldig antwoord (HTTP '+r.status+'). Controleer de implementatie van Code.gs: '+t.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,140)) }
  if(sch&&r.status===401&&!opnieuw&&await docentVernieuwToken()) return api(actie,data,url,true);
  if(sch&&r.status===401){ docentUitloggen(); throw new Error('Log opnieuw in.') }
  serverVersie=j.sv||1; if(!j.ok){ const f=new Error(j.fout||'Serverfout'); f.status=r.status; throw f }
  // docentenscherm: gegevens die (deels) door leerlingen zijn ingevuld, kunnen nooit HTML of script worden
  return data&&data.docentcode!==undefined?ontsmet(j):j;
}
// Opslaan naar de server: hooguit eens per 45 seconden tijdens het oefenen (een hele klas tegelijk blijft zo binnen wat de
// server aankan), direct bij een toets, aan het eind van een ronde, als de app naar de achtergrond gaat of weer online komt.
// Een kleine willekeurige wachttijd voorkomt dat 30 iPads op exact hetzelfde moment versturen.
const SYNC_MIN_MS = 45000;
const SYNC_KEY = KEY+'-sync';
let syncGepland=0, syncNietVoor=0;
function planSync(ms=4000,dringend=false){
  if(!serverModus()||!S||!S.id||demoModus||S.demo) return;
  const nu=Date.now(); let wacht=ms; if(!dringend) wacht=Math.max(ms,SYNC_MIN_MS-(nu-syncPoging));
  wacht=Math.max(wacht,syncNietVoor-nu)+Math.floor(Math.random()*(dringend?800:3000));   // na een fout: eerst even wachten
  if(syncTimer&&syncGepland>nu&&syncGepland<=nu+wacht) return;                           // er staat al een eerdere opslag gepland
  clearTimeout(syncTimer); syncGepland=nu+wacht; syncTimer=setTimeout(()=>{ syncTimer=null; sync() },wacht);
}
function laatstVerstuurd(){ try{ return +localStorage.getItem(SYNC_KEY)||0 }catch(e){ return 0 } }
async function sync(){
  if(!serverModus()||!S||!S.id||bezig||demoModus||S.demo) return;
  if(typeof navigator!=='undefined'&&navigator.onLine===false){ syncStatus='offline'; toonSync(); return }
  bezig=true; syncStatus='bezig'; syncPoging=Date.now(); toonSync();
  const alle=outbox(), evs=alle.slice(0,300); evs.forEach(e=>{ e.n=(e.n||0)+1 }); zetOutbox(alle);   // n > 1: al eens verstuurd
  const upd=S.upd, metStaat=upd!==laatstVerstuurd();
  try{
    // gezin: naam en groep beheert de ouder in het portaal; de stand van het abonnement hoort niet in de staat
    // school: de naam blijft op het apparaat; het klassenoverzicht krijgt een kleine samenvatting
    const uit=()=>S.school?Object.assign({},S,{naam:'',eigenNaam:undefined,school:undefined,klasinst:undefined}):S.gezin?Object.assign({},S,{naam:'',toegang:undefined}):S;
    const extra=()=>S.school&&typeof samenvattingRij==='function'?{samenvatting:samenvattingRij()}:{};
    let j=await api('sync2',Object.assign({id:S.id,code:S.code,events:evs},metStaat?Object.assign({staat:uit()},extra()):{},typeof opnDossierVak==='function'&&opnDossierVak()?{vak:opnDossierVak()}:{}));
    if(j.vraagStaat) j=await api('sync2',Object.assign({id:S.id,code:S.code,staat:uit(),events:[]},extra()));
    if(j.staat){ const bew={code:S.code,naam:S.naam,srv:S.srv,gezin:S.gezin,toegang:S.toegang,school:S.school,eigenNaam:S.eigenNaam}; S=mergeStaat(S,migreer(j.staat)); S.code=bew.code; if(bew.gezin||bew.school) Object.assign(S,bew) }
    if(j.toegang&&typeof gezinStand==='function') gezinStand(j.toegang);
    if(j.steun&&S&&S.gezin&&typeof steunVanServer==='function') steunVanServer(j.steun);
    const nietBewaard=j.toegang&&j.toegang.ok===false;   // gezin zonder lopend abonnement: de server bewaarde niets
    if(j.klasinst) S.klasinst=j.klasinst;
    const klaar=new Set(j.verwerkt||[]); zetOutbox(outbox().filter(e=>!klaar.has(e.eid)));
    // onthouden welke versie van de staat de server heeft; dan hoeft die de volgende keer niet opnieuw mee
    try{ localStorage.setItem(KEY,JSON.stringify(S)); if(!j.staat&&!nietBewaard&&S.upd===upd) localStorage.setItem(SYNC_KEY,String(upd)) }catch(e){}
    syncStatus='ok'; syncTijd=Date.now(); syncFout=''; syncMislukt=0; syncNietVoor=0;
    if(evs.length>=300&&outbox().length) setTimeout(()=>planSync(2000,true),0);   // er staat nog meer klaar
  }catch(e){
    // gezin: de server kent dit apparaat niet meer (ouder ontkoppelde het of verwijderde het account): dan stopt het oefenen hier
    if(e.status===401&&S&&S.gezin&&typeof gezinOntkoppeld==='function'){ bezig=false; gezinOntkoppeld(); toonSync(); return }
    syncStatus=navigator.onLine===false?'offline':'fout'; syncFout=String(e.message||e); syncMislukt++;
    const terug=Math.min(300000,30000*Math.pow(2,Math.min(4,syncMislukt-1)));   // 30 s, 1, 2, 4, 5 minuten
    syncNietVoor=Date.now()+terug; setTimeout(()=>planSync(terug,true),0);
  }
  bezig=false; toonSync();
}
function toonSync(){ const el=$('#syncStatus'); if(el) el.innerHTML=syncLabel() }
// oudste antwoord dat nog niet verstuurd is (voor de waarschuwing na een dag)
function oudsteNietVerstuurd(){ const l=outbox(); return l.length?Math.min(...l.map(e=>e.tijd||Date.now())):0 }
function syncLabel(){
  if(!serverModus()) return '<span class="sync">Op dit apparaat opgeslagen</span>';
  const n=outbox().length, oud=oudsteNietVerstuurd(), dag=oud&&Date.now()-oud>864e5;
  if(dag) return `<span class="sync fout" title="Maak verbinding met internet zodat je docent je werk ziet.">⚠ Werk sinds ${datumKort(oud)} nog niet verstuurd</span>`;
  if(syncStatus==='offline'||(typeof navigator!=='undefined'&&navigator.onLine===false)) return `<span class="sync offline" title="Alles wordt op deze iPad bewaard en verstuurd zodra er weer internet is.">Offline · je werk is veilig${n?` (${n} wacht)`:''}</span>`;
  if(syncStatus==='ok') return `<span class="sync ok">✓ Opgeslagen ${new Date(syncTijd).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'})}</span>`;
  if(syncStatus==='fout') return `<span class="sync fout" title="${esc(syncFout)}">Niet verstuurd, probeert het straks opnieuw</span>`;
  if(syncStatus==='bezig') return '<span class="sync">Opslaan…</span>';
  return '<span class="sync">Op dit apparaat opgeslagen</span>';
}
window.addEventListener('offline',()=>{ syncStatus='offline'; toonSync(); try{ melding('Je bent offline. Je kunt gewoon doorwerken: alles wordt bewaard en later verstuurd.',5000) }catch(e){} });
window.addEventListener('online',()=>{ syncStatus='lokaal'; syncNietVoor=0; toonSync(); planSync(500,true) });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&S&&S.id){ bewaar(false); clearTimeout(syncTimer); sync() } });

// ---------- oefentijd ----------
let laatsteTik=Date.now(), oefenActief=false;
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{laatsteTik=Date.now()},{passive:true}));
setInterval(()=>{
  if(!S||!S.id||!oefenActief||document.visibilityState!=='visible'||Date.now()-laatsteTik>IDLE_MS) return;
  S.tijd=(S.tijd||0)+15; const w=weekId(); S.week[w]=(S.week[w]||0)+15; const d=vandaag(); S.dag[d]=(S.dag[d]||0)+15;
  // groeilijn voor 'Voor ouders': eens per minuut het niveau met de beheersing erbij, per week
  if(S.niv&&S.tijd%60===0&&typeof ogGroeiNu==='function'){ S.gr=S.gr||{}; S.gr[w]={y:ogGroeiNu(),u:Date.now()} }
  if(S.tijd%120===0) bewaar(); else { try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){} }
},15000);

/* Socialemediaknoppen Op Niveau: in de voettekst van elke site en app, in deze vaste volgorde.
   DIT IS DE ENIGE PLEK MET DE PROFIELLINKS. Dit bestand is in elke Op Niveau-repo precies hetzelfde:
   pas je een link aan, kopieer het bestand dan naar alle repo's (zie de README van op-niveau.nl).
   - TikTok: de gebruikersnaam kan pas na 31-12-2026 worden gewijzigd; pas daarna de link hieronder aan.
   - LinkedIn: bedrijfspagina Op Niveau.
   Iconen: Simple Icons (CC0). Ze nemen de tekstkleur over (currentColor), dus de rustige kleur van de voettekst. */
var OP_NIVEAU_SOCIAAL = [
  { naam: 'Instagram', url: 'https://www.instagram.com/op_niveau.nl/',
    pad: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
  { naam: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597145458784',
    pad: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  { naam: 'TikTok', url: 'https://www.tiktok.com/@taalenrekenenopniveau',
    pad: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
  { naam: 'LinkedIn', url: 'https://www.linkedin.com/company/op-niveau/',
    pad: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' }
];

/* De knoppen als HTML. Elke link opent in een nieuw tabblad; de naam staat in aria-label en title. */
function sociaalKnoppen() {
  var a = OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
  return a ? '<nav class="on-sociaal" aria-label="Op Niveau op sociale media">' + a + '</nav>' : '';
}

/* Statische pagina's: zet de knoppen in elk leeg element met data-sociaal. */
(function () {
  if (typeof document === 'undefined') return;
  function vul() {
    var el = document.querySelectorAll('[data-sociaal]');
    for (var i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].outerHTML = sociaalKnoppen();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vul); else vul();
})();

// ===== Leerdoelen, opgaven maken, tonen en nakijken (taal) =====
// Een leerdoel heeft een generator gen(r) die met een seed een opgave kiest uit een vragenbank (woordenlijst,
// zinnen, teksten) of hem opbouwt met een regel (werkwoordspelling). Elke opgave, spiegelvraag en toetsvraag
// wordt daaruit gemaakt; tools/controleer.js maakt elk leerdoel honderden keren en controleert het resultaat.
//
// Velden van een leerdoel (alle optioneel behalve id, niv, dom, sub, naam, uitleg, gen, vraag):
//   opties(v)  → [[tekst, goed, feedback, denkfout]]       meerkeuze
//   antw(v)    → 'tekst'  (+ alt(v) → andere goede antwoorden, hoofd:true = hoofdletters tellen mee,
//                leesteken:true = leestekens tellen mee) open vraag; fouten(v) → [[fout antwoord, feedback, denkfout]]
//   stappen(v) → [[tekst met {?}, invulwaarde of null]]  uitgewerkt voorbeeld (fase 1) en invulstap (fase 2)
//   waarom     → {vraag, opties:[goed, fout, fout]}       checkvraag bij het uitgewerkte voorbeeld
//   sab(v)     → {intro, stappen:[zinnen], fout, juist, vraag, uitleg}   De Saboteur: zoek de foute zin en verbeter
//   volg(v)    → {vraag, delen:[in goede volgorde], ook:[[andere goede volgorde als indexen]]}
//   tik(v)     → {vraag, woorden:[...], goed:[indexen]}   tik de goede woorden in een zin
//   koppel(v,r)→ {vraag, paren:[[links, rechts]]}
//   v3(v)      → {vraag, goed, bijna, fout, kijkwijzer:[...]}   drie antwoorden vergelijken (schrijven)
//   tekst(v)   → leestekst (html) die boven de vraag staat
//   dictee(v)  → woord of zin die de app voorleest (dictee); de leerling schrijft het op
const LD = {}; const LDS = [];
function L(def){
  def.rm = false;
  def.verwar = def.verwar||[];
  if(LD[def.id]) throw new Error('Dubbel leerdoel '+def.id);
  LD[def.id]=def; LDS.push(def); return def;
}
const ldsVan = (niv,dom,sub) => LDS.filter(l=>l.niv===niv&&(!dom||l.dom===dom)&&(!sub||l.sub===sub));
// in de instaptoets en de niveautoets: geen leerdoelen die alleen voor oefenen zijn (luisteren: niet elke klas heeft koptelefoons)
const toetsLds = (niv,dom) => { const l=ldsVan(niv,dom).filter(x=>!x.oefen); return l.length?l:ldsVan(niv,dom) };
const subVan = (dom,id) => (SUBDOMEINEN[dom]||[]).find(s=>s.id===id)||{id,naam:id};
const eenheidVan = () => '';
const antwTekst = (ld,v,x=ld.antw?ld.antw(v):'') => String(x);
// stap in een uitwerking: [tekst, invulwaarde]
const st = (t,x=null) => [t,x];

// Groep 3 t/m 6 (niveau 1-4) typen nog geen Engels: herkennen, aantikken, slepen en koppelen wel. Zelf Engelse woorden
// typen komt pas vanaf groep 7 (niveau 5). Reden: in groep 3-6 automatiseren kinderen nog de Nederlandse spelling,
// en Engelse woordbeelden zelf schrijven zit pas in de kerndoelen voor eind groep 8.
const geenTypen = ld => !!(ld && ld.niv<=4 && ld.opties);
// welke vraagvormen kan dit leerdoel op trede 3 (zelf doen)?
function vormen(ld){
  const v=[];
  if(ld.opties){ v.push('mc'); if(!ld.antw) v.push('mc') }
  if(ld.antw) v.push('open','open');
  if(ld.sab) v.push('sab'); if(ld.volg) v.push('volgorde'); if(ld.tik) v.push('tik','tik');
  if(ld.koppel) v.push('koppel'); if(ld.v3) v.push('v3');
  let u=geenTypen(ld)?v.filter(x=>x!=='open'):v;
  // De Saboteur (foute zin zoeken en verbeteren) pas vanaf de brugklas en niet in de dyslexiemodus, als er een andere vorm is
  if((ld.niv<7||(typeof leesSteun==='function'&&leesSteun()))&&u.some(x=>x!=='sab')) u=u.filter(x=>x!=='sab');
  return u;
}

// ---------- tekst vergelijken ----------
const NORM_QUOTES = s => String(s==null?'':s).replace(/[’‘`´]/g,"'").replace(/[“”„]/g,'"');
function normTekst(s,ld={}){
  let t=NORM_QUOTES(s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  if(!ld.hoofd) t=t.toLowerCase();
  if(!ld.leesteken) t=t.replace(/[.!?;:,]+$/,'').trim();
  return t;
}
function tekstGelijk(x,goed,ld){ const a=normTekst(x,ld); return [].concat(goed).some(g=>a===normTekst(g,ld)) }
const zonderHtml = s => String(s==null?'':s).replace(/<[^>]+>/g,'');

// ---------- opgave maken ----------
// opt: {vorm, trede, seed, bron:'oefen'|'spiegel'|'herhaal'|'toets'|'instap'}
function maakItem(ldId,opt={}){
  const ld=LD[ldId]; const seed=opt.seed||nieuweSeed(); const r=RNG(seed); const v=ld.gen(r);
  const trede=opt.trede||3;
  let vorm=opt.vorm;
  if(!vorm){
    const blok=k=>typeof sjGeblokkeerd==='function'&&sjGeblokkeerd(ldId+'|'+k);
    if(trede===1&&ld.stappen&&!blok('faded1')) vorm='faded1';
    else if(trede<=2&&ld.stappen&&heeftInvulstap(ld,v)&&!blok('faded2')) vorm='faded2';
    else if(typeof invoerStap==='function'&&invoerStap(ld)==='tik'&&ld.opties&&!blok('mc')) vorm='mc';   // jonge leerlingen: eerst tikken, later typen
    else { let vs=vormen(ld); if(typeof sjabloonFilter==='function') vs=sjabloonFilter(ld,vs); vorm=vs[Math.floor(RNG(seed+7).f()*vs.length)] }
  }
  if(vorm==='faded2'&&!heeftInvulstap(ld,v)) vorm=ld.antw?'open':'mc';
  if(geenTypen(ld)&&(vorm==='open'||vorm==='faded2')) vorm='mc';   // groep 3-6: niet typen
  const it={ key:ldId+'#'+seed, ld:ldId, niv:ld.niv, dom:ld.dom, sub:ld.sub, seed, v, vorm, trede, bron:opt.bron||'oefen', rm:false, r:RNG(seed+99) };
  it.vraag = ld.vraag?ld.vraag(v):'';
  it.tekst = ld.tekst?ld.tekst(v):'';
  it.fig = ld.fig?ld.fig(v):'';
  it.dictee = ld.dictee?ld.dictee(v):'';
  if(ld.antw) it.antw = ld.antw(v);
  it.eenheid = '';
  if(vorm==='mc'){
    if(ld.opties) it.opties=it.r.shuffle(ld.opties(v).map(o=>({t:o[0],goed:!!o[1],fb:o[2]||'',tag:o[3]||''})));
    else { // meerkeuze uit het goede antwoord en de bekende fouten
      const f=(ld.fouten?ld.fouten(v):[]).filter(x=>!tekstGelijk(x[0],it.antw,ld));
      const uniek=[]; f.forEach(x=>{ if(!uniek.some(u=>normTekst(u[0],ld)===normTekst(x[0],ld))) uniek.push(x) });
      it.opties=it.r.shuffle([{t:esc(it.antw),goed:true}].concat(uniek.slice(0,3).map(x=>({t:esc(x[0]),goed:false,fb:x[1]||'',tag:x[2]||''}))));
    }
  }
  if(vorm==='faded1'||vorm==='faded2'){ it.stappen=ld.stappen(v) }
  if(vorm==='faded1'){ const w=ld.waarom?(typeof ld.waarom==='function'?ld.waarom(v):ld.waarom):foutAnalyseVraag(ld,v,it.r);
    it.check={vraag:w.vraag,opties:it.r.shuffle(w.opties.map((t,i)=>({t,goed:i===0})))} }
  if(vorm==='faded2'){ const kand=it.stappen.map((s,i)=>i).filter(i=>typeof it.stappen[i][1]==='string'&&it.stappen[i][1]!=='');
    const midden=kand.filter(i=>i<it.stappen.length-1);
    it.leeg=(midden.length&&it.r.f()<.6)?it.r.pick(midden):kand[kand.length-1] }
  if(vorm==='volgorde'){ const g=ld.volg(v); it.vvraag=g.vraag; it.stappen=g.delen.map(d=>[d]); it.ook=g.ook||[];
    it.volg=it.r.shuffle(it.stappen.map((s,i)=>i)); if(it.volg.every((x,i)=>x===i)) it.volg.reverse() }
  if(vorm==='sab') it.sab=ld.sab(v);
  if(vorm==='tik') it.tik=ld.tik(v);
  if(vorm==='koppel'){ const k=ld.koppel(v,it.r); it.kvraag=k.vraag; it.paren=k.paren; it.rechts=it.r.shuffle(k.paren.map((p,i)=>i)) }
  if(vorm==='v3'){ const k=ld.v3(v); it.v3=k; it.v3volg=it.r.shuffle([0,1,2]) }
  return it;
}
function heeftInvulstap(ld,v){ try{ return !!ld.stappen&&ld.stappen(v).some(s=>typeof s[1]==='string'&&s[1]!=='') }catch(e){ return false } }
const spiegelVan = (it,bron='spiegel') => maakItem(it.ld,{trede:3,vorm:LD[it.ld].antw?'open':(LD[it.ld].opties?'mc':null),bron});

// ---------- tonen ----------
const TREDE_LABEL={faded1:'Voorbeeld',faded2:'Invuloefening',open:'Zelf doen',mc:'Kies het goede antwoord',sab:'De Saboteur',volgorde:'Zet in de goede volgorde',koppel:'Koppel',v3:'Drie antwoorden vergelijken',tik:'Tik de goede woorden aan'};
// Contrast bij het uitgewerkte voorbeeld: naast de goede vorm ook de meest gemaakte fout laten zien.
function contrastHtml(it){
  try{ const ld=LD[it.ld]; if(!ld.fouten||it.antw==null) return ''; const f=ld.fouten(it.v).find(x=>x&&x[1]&&!tekstGelijk(x[0],it.antw,ld)); if(!f) return '';
    return `<div class="contrast"><span class="eyebrow">Zo gaat het vaak mis</span><p>Iemand anders schrijft <b>${esc(f[0])}</b>. ${f[1]}</p></div>` }catch(e){ return '' }
}
function invoerVak(id,extra=''){
  return `<div class="reken taalin"><input type="text" id="${id}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Jouw antwoord" ${extra}></div>`;
}
const tekstBlok = it => it.tekst?`<div class="leestekst" tabindex="0">${it.tekst}</div>`:'';
const dicteeKnop = it => it.dictee?`<button type="button" class="knop zacht dicteeknop" onclick="spreekDictee()">🔊 ${it.dom==='L'?'Luister (nog een keer)':'Luister nog een keer'}</button>${String(it.dictee).length>40?'<div class="luisterbalk" role="progressbar" aria-label="Hoe ver het fragment is" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>':''}`:'';
// Korte leeropdracht bij een nieuw leerdoel: uitleg + uitgewerkt voorbeeld (als het leerdoel stappen heeft), daarna zelf proberen.
function leeropdrachtHtml(it){
  if(!it.leeropdracht||it.vorm==='faded1') return ''; const ld=LD[it.ld]; let vb='';
  try{ if(ld.stappen){ const ex=maakItem(it.ld,{seed:it.seed+101,trede:1,bron:'voorbeeld'});
      if(ex.vorm==='faded1'&&String(ex.vraag||'').trim()&&!ex.tekst&&!ex.dictee&&ex.stappen&&ex.stappen.length)
        vb=`<p class="zacht klein">Kijk naar dit voorbeeld:</p><div class="vraag">${ex.vraag}</div><ol class="stappen">${ex.stappen.map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>` } }catch(e){ vb='' }
  return `<div class="uitlegblok leeropdracht"><span class="eyebrow">Nieuw! Zo werkt het</span><p>${ld.uitleg}</p>${vb}</div><p class="eyebrow">Nu jij!</p>`;
}
function itemHtml(it){
  const ld=LD[it.ld]; let h='';
  const vraag=`${tekstBlok(it)}<div class="vraag">${it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}${dicteeKnop(it)}`;
  switch(it.vorm){
    case 'open': h=vraag+invoerVak('antw'); break;
    case 'mc':
      h=vraag+`<div class="opties">${it.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABCDEF'[i]}</span><span>${o.t}</span></button>`).join('')}</div>`;
      break;
    case 'faded1':
      h=`<div class="uitlegblok"><span class="eyebrow">Zo werkt het</span><p>${ld.uitleg}</p></div>`+vraag+
        `<ol class="stappen">${it.stappen.map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`+contrastHtml(it)+
        `<div class="checkvraag"><b>Checkvraag:</b> ${esc(it.check.vraag)}</div><div class="opties">${it.check.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABC'[i]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
      break;
    case 'faded2':
      h=vraag+`<ol class="stappen">${it.stappen.map((s,i)=>i===it.leeg?`<li class="leegstap">${s[0].replace(/\{\?\}/,'<b>…</b>')}<div style="margin-top:8px">${invoerVak('antw')}</div></li>`:`<li>${vulIn(s)}</li>`).join('')}</ol><p class="zacht klein">Vul de lege stap in.</p>`;
      break;
    case 'sab':
      h=`${tekstBlok(it)}<div class="vraag">${it.sab.intro||it.vraag}</div><p class="zacht">In één zin zit een fout. Tik op die zin en schrijf het goede woord of de goede woordgroep op.</p>`+
        `<div class="sabstappen">${it.sab.stappen.map((s,i)=>`<button class="sabstap" data-i="${i}" onclick="kiesSab(${i})"><span class="nr">${i+1}</span><span>${s}</span></button>`).join('')}</div>`+
        `<div id="sabverb" hidden><label class="label">${esc(it.sab.vraag||'Hoe moet het wel?')}</label>${invoerVak('antw')}</div>`;
      break;
    case 'volgorde':
      h=`${tekstBlok(it)}<div class="vraag">${it.vvraag||it.vraag}</div><p class="zacht">Tik de delen aan in de goede volgorde.</p><div class="volgorde" id="volgBron">${it.volg.map(i=>`<button class="vstap" data-i="${i}" onclick="tikVolg(${i})">${it.stappen[i][0]}</button>`).join('')}</div><ol class="stappen" id="volgDoel"></ol><button class="knop zacht klein" onclick="wisVolg()">Opnieuw</button>`;
      break;
    case 'tik':
      h=`${tekstBlok(it)}<div class="vraag">${it.tik.vraag}</div><div class="tikzin"${it.tik.en?' lang="en"':''}>${it.tik.woorden.map((w,i)=>`<button type="button" class="tikwoord" data-i="${i}" onclick="tikWoord(${i})">${esc(w)}</button>`).join(' ')}</div><p class="zacht klein">${it.tik.goed.length>1?'Tik alle woorden aan die erbij horen. Nog een keer tikken = weghalen.':'Tik het woord aan. Nog een keer tikken = weghalen.'}</p>`;
      break;
    case 'koppel':
      h=`${tekstBlok(it)}<div class="vraag">${it.kvraag}</div><p class="zacht">Tik links, dan rechts om een paar te maken.</p><div class="koppelgrid"><div>${it.paren.map((p,i)=>`<button class="kp links" data-i="${i}" onclick="tikKop('l',${i})">${p[0]}</button>`).join('')}</div><div>${it.rechts.map(i=>`<button class="kp rechts" data-i="${i}" onclick="tikKop('r',${i})">${it.paren[i][1]}</button>`).join('')}</div></div>`;
      break;
    case 'v3':
      h=`${tekstBlok(it)}<div class="vraag">${it.v3.vraag}</div><label class="label">Stap 1 · Schrijf eerst zelf je antwoord</label><textarea id="eigen" rows="3" placeholder="Mijn antwoord…" autocapitalize="sentences"></textarea><div id="v3deel2" hidden></div>`;
      break;
  }
  return h;
}
const vulIn = s => String(s[0]).replace(/\{\?\}/,s[1]!=null?`<b>${esc(s[1])}</b>`:'');

// ---------- interactie per vorm (houdt de keuze bij in Q) ----------
let Q=null;
function kiesOptie(i){ if(Q.klaar) return; Q.keuze=i; $$('.optie').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)) }
function kiesSab(i){ if(Q.klaar) return; Q.sabStap=i; $$('.sabstap').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); const v=$('#sabverb'); v.hidden=false; setTimeout(()=>$('#antw').focus(),50) }
function tikVolg(i){ if(Q.klaar) return; Q.volg=Q.volg||[]; if(Q.volg.includes(i)) return; Q.volg.push(i); $(`.vstap[data-i="${i}"]`).disabled=true; $('#volgDoel').insertAdjacentHTML('beforeend',`<li>${Q.it.stappen[i][0]}</li>`) }
function wisVolg(){ if(Q.klaar) return; Q.volg=[]; $$('.vstap').forEach(b=>b.disabled=false); $('#volgDoel').innerHTML='' }
function tikWoord(i){ if(Q.klaar) return; Q.tik=Q.tik||[]; const j=Q.tik.indexOf(i);
  if(j>=0) Q.tik.splice(j,1); else { if(Q.it.tik.goed.length===1) Q.tik=[]; Q.tik.push(i) }
  $$('.tikwoord').forEach(b=>b.classList.toggle('kies',Q.tik.includes(+b.dataset.i))) }
function tikKop(kant,i){
  if(Q.klaar) return; Q.paar=Q.paar||{};
  if(kant==='l'){ Q.links=i; $$('.kp.links').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); return }
  if(Q.links==null) return;
  for(const k in Q.paar) if(Q.paar[k]===i) delete Q.paar[k];
  Q.paar[Q.links]=i; Q.links=null; tekenKoppel();
}
function tekenKoppel(){
  const kl=['#f08a09','#1b8fb0','#3f8f3a','#7a5bd6','#d6453d','#c49a00'];
  $$('.kp').forEach(b=>{b.style.borderColor='';b.classList.remove('kies');b.querySelector('.kb')?.remove()});
  Object.entries(Q.paar).forEach(([l,r])=>{ const c=kl[+l%kl.length]; const bl=$(`.kp.links[data-i="${l}"]`), br=$(`.kp.rechts[data-i="${r}"]`); [bl,br].forEach(b=>{b.style.borderColor=c;b.insertAdjacentHTML('afterbegin',`<i class="kb" style="background:${c}"></i>`)}) });
}

// is er iets ingevuld? (voordat Zeker/Gok werkt)
function heeftAntwoord(){
  const it=Q.it;
  switch(it.vorm){
    case 'mc': case 'faded1': return Q.keuze!=null;
    case 'open': case 'faded2': return $('#antw').value.trim()!=='';
    case 'sab': return Q.sabStap!=null && $('#antw').value.trim()!=='';
    case 'volgorde': return (Q.volg||[]).length===it.stappen.length;
    case 'tik': return (Q.tik||[]).length>0;
    case 'koppel': return Object.keys(Q.paar||{}).length===it.paren.length;
    case 'v3': return true;
  }
  return true;
}
const zelfde = (a,b) => a===b;

// nakijken → {goed, gegeven, juist, fb (html), mis (denkfout)}
function nakijk(){
  const it=Q.it, ld=LD[it.ld]; let goed=false, gegeven='', fb='', mis='', juist='';
  switch(it.vorm){
    case 'open': {
      gegeven=$('#antw').value.trim(); const alle=[it.antw].concat(ld.alt?ld.alt(it.v):[]);
      goed=tekstGelijk(gegeven,alle,ld); juist=it.antw;
      if(!goed&&ld.fouten){ const m=ld.fouten(it.v).find(f=>tekstGelijk(gegeven,f[0],ld)); if(m){ fb=m[1]; mis=m[2]||'misconceptie' } }
      if(!goed&&!fb&&normTekst(gegeven,Object.assign({},ld,{hoofd:false}))===normTekst(it.antw,Object.assign({},ld,{hoofd:false}))) fb='Bijna: let op de hoofdletter.';
      if(!goed&&!fb&&bijnaGoed(gegeven,it.antw)) fb='Je zit er dichtbij. Kijk letter voor letter.';
      // dyslexiemodus: bij Lezen en Woordenschat telt een kleine spelfout (één letter) niet mee; bij Spelling en Grammatica wel
      if(!goed&&!mis&&leesSteun()&&['L','W','K'].includes(it.dom)&&normTekst(it.antw).length>=5&&bijnaGoed(gegeven,it.antw)){ goed=true; fb=''; Q.spelHint=`Goed! Let op de spelling: <b>${esc(it.antw)}</b>.` }
      break; }
    case 'mc': case 'faded1': {
      const l=it.vorm==='mc'?it.opties:it.check.opties; const o=l[Q.keuze]; goed=o.goed; gegeven=zonderHtml(o.t);
      if(!goed){ fb=o.fb||''; mis=o.tag||(o.fb?'misconceptie':'') }
      $$('.optie').forEach((b,i)=>{ if(l[i].goed) b.classList.add('goed'); else if(i===Q.keuze) b.classList.add('fout') });
      juist=zonderHtml(l.find(o=>o.goed).t);
      break; }
    case 'faded2': {
      const s=it.stappen[it.leeg]; gegeven=$('#antw').value.trim(); goed=tekstGelijk(gegeven,s[1],ld); juist=s[1];
      if(!goed) fb=`In deze stap hoort <b>${esc(s[1])}</b>.`;
      break; }
    case 'sab': {
      const sb=it.sab; gegeven='zin '+(Q.sabStap+1)+': '+$('#antw').value.trim(); const stapGoed=Q.sabStap===sb.fout;
      const getypt=$('#antw').value, valGoed=tekstGelijk(getypt,[sb.juist].concat(sb.alt||[]),Object.assign({},ld,{hoofd:false}))||(sb.vrij&&getypt.trim().length>2&&normTekst(getypt,{})!==normTekst(sb.fw,{})&&!normTekst(sb.fw,{}).includes(normTekst(getypt,{})));
      goed=stapGoed&&valGoed; juist=sb.juist;
      $$('.sabstap').forEach((b,i)=>{ if(i===sb.fout) b.classList.add('goed'); else if(i===Q.sabStap) b.classList.add('fout') });
      if(!stapGoed) fb=`De fout zit in zin ${sb.fout+1}. ${sb.uitleg}`;
      else if(!valGoed) fb=`Goed gezien: zin ${sb.fout+1} is fout. ${sb.uitleg} Maar je verbetering klopt nog niet.`;
      else fb=sb.uitleg+(sb.vrij?` Een mogelijke verbetering: <b>${esc(sb.juist)}</b>.`:'');
      if(!goed) mis=sb.tag||'';
      break; }
    case 'volgorde': {
      const ok=[it.stappen.map((s,i)=>i)].concat(it.ook||[]); goed=ok.some(o=>o.length===Q.volg.length&&o.every((x,i)=>x===Q.volg[i]));
      gegeven=Q.volg.map(x=>zonderHtml(it.stappen[x][0])).join(' / '); juist=it.stappen.map(s=>zonderHtml(s[0])).join(' / ');
      if(!goed) fb='De goede volgorde staat hieronder.';
      break; }
    case 'tik': {
      const g=it.tik.goed.slice().sort((a,b)=>a-b), k=(Q.tik||[]).slice().sort((a,b)=>a-b);
      goed=g.length===k.length&&g.every((x,i)=>x===k[i]);
      gegeven=k.map(i=>it.tik.woorden[i]).join(' '); juist=g.map(i=>it.tik.woorden[i]).join(' ');
      $$('.tikwoord').forEach(b=>{ const i=+b.dataset.i; if(g.includes(i)) b.classList.add('goed'); else if(k.includes(i)) b.classList.add('fout') });
      if(!goed) fb=it.tik.uitleg||'';
      if(!goed) mis=it.tik.tag||'';
      break; }
    case 'koppel': {
      goed=it.paren.every((p,i)=>Q.paar[i]===i); gegeven=Object.entries(Q.paar).map(([l,r])=>zonderHtml(it.paren[l][0])+' = '+zonderHtml(it.paren[r][1])).join('; ');
      $$('.kp.links').forEach(b=>{ const i=+b.dataset.i; b.classList.add(Q.paar[i]===i?'goed':'fout') });
      juist=it.paren.map(p=>zonderHtml(p[0])+' = '+zonderHtml(p[1])).join('; ');
      if(!goed) fb='Goede paren: '+it.paren.map(p=>`${p[0]} ↔ ${p[1]}`).join(' · ');
      break; }
  }
  return {goed,gegeven,juist:zonderHtml(juist),fb,mis};
}
// één letter anders, erbij of eraf (tikfout of klein spellingprobleem)
function bijnaGoed(a,b){ a=normTekst(a); b=normTekst(b); if(!a||!b||Math.abs(a.length-b.length)>1||a===b) return false;
  let i=0; while(i<a.length&&a[i]===b[i]) i++; return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i) }

// uitwerking van een opgave en andere uitleg
function uitwerkingHtml(it){
  const ld=LD[it.ld];
  if(it.vorm==='sab') return it.sab.goed?`<ol class="stappen klein">${it.sab.goed.map(s=>`<li>${s}</li>`).join('')}</ol>`:'';
  if(it.vorm==='volgorde') return `<ol class="stappen klein">${it.stappen.map(s=>`<li>${s[0]}</li>`).join('')}</ol>`;
  if(!ld.stappen) return '';
  return `<ol class="stappen klein">${ld.stappen(it.v).map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`;
}
function vormModel(){ return '' }
function modelHtml(){ return '' }
function andersHtml(it){
  const ld=LD[it.ld]; if(!ld.anders) return `<p>${ld.uitleg}</p>`;
  const a=ld.anders(it.v); return `<p>${typeof a==='string'?a:a.tekst}</p>`;
}
// Zelfuitleg bij het uitgewerkte voorbeeld: "Iemand schrijft X. Welke fout is dat?" (uit fouten(v) van het leerdoel)
function foutAnalyseVraag(ld,v,r){
  let f=[]; try{ f=(ld.fouten?ld.fouten(v):[]).filter(x=>x&&zonderHtml(x[1]).trim()) }catch(e){}
  const juist=ld.antw?ld.antw(v):null;
  f=f.filter((x,i)=>!tekstGelijk(x[0],juist,ld)&&f.findIndex(y=>zonderHtml(y[1])===zonderHtml(x[1]))===i);
  if(!f.length) return {vraag:'Wat is het belangrijkste om te onthouden?',opties:[zonderHtml(ld.uitleg).split('. ')[0].slice(0,140)+'.','Je kiest het woord dat het mooist klinkt.','Je schrijft het op zoals je het hoort.']};
  const k=r.pick(f); const andere=f.filter(x=>x!==k).map(x=>zonderHtml(x[1]));
  const vul=['Er gaat niets mis: zo mag het ook.','Het is alleen een tikfout, de regel klopt wel.','Het woord is te lang, daarom is het fout.'];
  return {vraag:`Stel: iemand schrijft "${zonderHtml(k[0])}". Wat gaat er dan mis?`,opties:[zonderHtml(k[1])].concat(andere.slice(0,2)).concat(vul).slice(0,3)};
}
// dictee: het woord of de zin laten horen (zonder het in beeld te zetten)
function spreekDictee(){ try{ if(Q&&Q.it&&Q.it.dictee) spreek(Q.it.dictee) }catch(e){} }

// ===== Adaptieve engine: beheersing, treden, foutenbank (spaced repetition), vraagkeuze en niveau omhoog/omlaag =====
// Gewichten van de beheersing (lopend gemiddelde). Een fout weegt iets minder zwaar dan vroeger (.40/.30), zodat één
// misser een beheerst leerdoel niet meteen van 80% naar 48% gooit (nu 56%). Een goed antwoord bij meerkeuze telt
// voor 60%: daar zit 25% gokkans in. Een goed antwoord na een hint telt als een invulsom.
const GEWICHT = { t3zg:.30, t3zf:.30, t3gg:.20, t3gf:.25, t2g:.15, t2f:.15, t1g:.05, t1f:.08, spg:.15, spf:.25, hint:.10 };
const MC_FACTOR = .6;
// Engels: een goed antwoord bij meerkeuze telt voor 60% als het leerdoel ook een open vorm heeft (zelf schrijven is het doel).
// Lees- en luistervragen zijn altijd meerkeuze (zoals op het examen): die tellen volledig.
const AUTO_SEC = 5;                      // binnen 5 seconden goed (incl. tikken of typen op de iPad) = geautomatiseerd
// Leerdoelen met een open vorm gelden pas als beheerst (80%) na minstens één goed open antwoord. Alleen voor
// leerdoelen die na deze versie voor het eerst geoefend worden (og===0), zodat bestaande voortgang niet zakt.
const heeftOpen = ld => !!(ld&&ld.antw&&!ld.opties);
const ldS = id => S.ld[id] || {b:0,n:0,tr:0,rij:0,frij:0,l:0,u:0};
const domKey = (n,d) => n+'.'+d;

// beheersing van een domein op een niveau = gemiddelde van de leerdoelen (niet geoefend = 0)
const telMee = x => !x.sinds || (S&&S.aangemaakt&&S.aangemaakt>=x.sinds) || ldS(x.id).n>0;   // uitbreiding: ongeoefende nieuwe leerdoelen tellen bij oudere accounts nog niet mee
function domB(n,d){ const l=ldsVan(n,d).filter(telMee); if(!l.length) return 0; return Math.round(l.reduce((s,x)=>s+ldS(x.id).b,0)/l.length) }
function subB(n,d,sub){ const l=ldsVan(n,d,sub).filter(telMee); if(!l.length) return null; return Math.round(l.reduce((s,x)=>s+ldS(x.id).b,0)/l.length) }
function nivB(n){ const ds=domsVan(n); return Math.round(ds.reduce((s,d)=>s+domB(n,d.id),0)/ds.length) }
const medaille = b => [...MEDAILLES].reverse().find(m=>b>=m.min)||null;
function domStatus(n,d){
  if(S.diplomas[n]) return 'beheerst';
  const b=domB(n,d); const x=S.dom[domKey(n,d)]||{};
  if(x.herk&&b<DREMPEL) return 'herkansing';
  return b>=DREMPEL?'check':'oefenen';
}
const toetsOpen = n => domsVan(n).every(d=>domB(n,d.id)>=DREMPEL) && !S.diplomas[n] && (!S.klasinst||S.klasinst.toetsVrij!==false);
// aandachtspunten: zwakste onderdelen van een domein op het huidige niveau
function aandachtspunten(n,d,max=3){
  return (SUBDOMEINEN[d]||[]).map(s=>({s,b:subB(n,d,s.id)})).filter(x=>x.b!==null&&x.b<DREMPEL).sort((a,b)=>a.b-b.b).slice(0,max);
}

// ---------- verwerken van een antwoord ----------
// res: {goed, zeker(bool|null), gegeven, juist, mis, fouttype}
function verwerk(it,res){
  const ld=LD[it.ld]; const x=Object.assign({},ldS(it.ld)); const nu=Date.now();
  const zelfstandig = it.trede===3 && it.bron!=='instap-oefen';
  // 1. beheersing
  let w;
  if(it.bron==='spiegel') w=res.goed?GEWICHT.spg:GEWICHT.spf;
  else if(it.trede===1) w=res.goed?GEWICHT.t1g:GEWICHT.t1f;
  else if(it.trede===2) w=res.goed?GEWICHT.t2g:GEWICHT.t2f;
  else if(res.metHint) w=res.goed?GEWICHT.hint:GEWICHT.t3gf;
  else if(res.zeker===false) w=res.goed?GEWICHT.t3gg:GEWICHT.t3gf;
  else w=res.goed?GEWICHT.t3zg:GEWICHT.t3zf;
  if(it.trede===1&&!res.goed) w=0;                 // checkvraag fout: geen straf, wel extra uitleg
  if(res.goed&&it.vorm==='mc'&&it.trede===3&&ld.antw&&!geenTypen(ld)) w*=MC_FACTOR;   // er bestaat ook een open vorm: meerkeuze telt minder   // gokkans
  if(x.n===0&&x.og===undefined) x.og=0;
  if(res.goed&&!res.metHint&&it.trede===3&&['open','sab','tik','volgorde'].includes(it.vorm)) x.og=(x.og||0)+1;
  x.b = rondaf(x.b + w*((res.goed?100:0)-x.b),1);
  if(x.og===0&&heeftOpen(ld)&&x.b>=DREMPEL) x.b=DREMPEL-1;
  // tempo bij automatiseren (tafels, sommen tot 20): lopend gemiddelde van de tijd bij goede antwoorden, los van de beheersing
  if(ld.auto&&res.goed&&!res.metHint&&it.trede===3&&Q&&Q.t0){ const sec=Math.min(60,(Date.now()-Q.t0)/1000); x.tempo=x.tempo?rondaf(.7*x.tempo+.3*sec,1):rondaf(sec,1); x.snel=(x.snel||0)+(sec<=AUTO_SEC?1:0) }
  if(zelfstandig||it.bron==='spiegel') x.n++;
  // itemanalyse: eerste zelfstandige pogingen (geen herhaling/spiegel) → p-waarde per leerdoel voor de docent
  if(it.trede===3&&!['spiegel','herhaal','instap','onderhoud'].includes(it.bron)){ x.p3=(x.p3||0)+1; if(res.goed) x.g3=(x.g3||0)+1; else if(res.zeker===true) x.zf3=(x.zf3||0)+1 }
  // 2. treden (faded examples)
  if(it.bron==='spiegel'){ if(!res.goed) x.tr=Math.min(x.tr||3,2) }
  else if(x.tr===0){ x.tr = res.goed ? (res.zeker!==false?3:2) : 1 }      // instapvraag van een nieuw leerdoel
  else if(it.trede===1){ x.tr=2 }
  else if(it.trede===2){ if(res.goed){ x.tr=3; x.frij=0 } else { x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=1; x.frij=0 } } }
  else if(res.metHint){ x.rij=0; if(!res.goed){ x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=2; x.frij=0 } } }
  else { if(res.goed){ x.rij=(x.rij||0)+1; x.frij=0 } else { x.rij=0; x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=2; x.frij=0 } } }
  // signaal 'snel klikken': 5 van de laatste 10 zelfstandige antwoorden binnen 3 seconden én fout = waarschijnlijk niet gelezen
  if(it.trede===3&&Q&&Q.t0&&!res.metHint){ const sec=(Date.now()-Q.t0)/1000; S.klik=(S.klik||[]).concat([sec<3&&!res.goed?1:0]).slice(-10);
    if(S.klik.length>=10&&S.klik.reduce((a,b)=>a+b,0)>=5&&S.klikSignaal!==vandaag()){ S.klikSignaal=vandaag(); S.klik=[]; event({t:'signaal',soort:'snel klikken',niveau:S.niv}) } }
  onderhoudBij(it,res,x);
  x.l=nu; x.u=nu; S.ld[it.ld]=x;
  // 3. foutenbank
  if(it.trede===3||it.bron==='spiegel') foutenbank(it,res.metHint&&res.goed?Object.assign({},res,{goed:false,zeker:res.zeker1}):res);
  // 4. tellers, recente resultaten (voor niveau omlaag), domeinstatus
  S.aantal=(S.aantal||0)+1; if(res.goed) S.goed=(S.goed||0)+1;
  if(it.niv===S.niv&&it.trede===3&&it.bron!=='spiegel'){ if(S.recNiv!==S.niv){S.rec=[];S.recNiv=S.niv} S.rec=S.rec.concat([res.goed?1:0]).slice(-24) }
  werkDomBij(it.niv,it.dom);
  // 5. log voor de Sheet
  if(!res.goed&&it.trede!==1) event({t:'fout',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:TREDE_LABEL[it.vorm]||it.vorm,trede:it.trede,
    gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,fouttype:res.fouttype||(res.mis?'Misconceptie: '+res.mis:''),misc:misTag(res.fb,res.mis),regelkaart:!!it.rkGebruikt});
  if(it.bron==='spiegel'&&Q&&Q.vorigeFout) event({t:'fout',eid:Q.vorigeFout+'-sp',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:'Spiegelvraag',trede:3,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,spiegelGoed:res.goed});
  badgesBijwerken();
  bewaar();
}
function werkDomBij(n,d){
  const k=domKey(n,d); const oud=S.dom[k]||{}; const b=domB(n,d);
  const nieuw=Object.assign({},oud,{b,n:(oud.n||0)+1,l:Date.now(),u:Date.now()});
  if(oud.herk&&b>=DREMPEL) nieuw.herk=false;
  nieuw.st=domStatus(n,d); S.dom[k]=nieuw;
}

// ---------- foutenbank ----------
// één item per leerdoel; komt terug in dezelfde sessie (na 6-10 vragen) en daarna na 1 en 3 dagen.
// opgelost na 2 keer achter elkaar zelfstandig goed (3 keer bij "Zeker én fout").
function foutenbank(it,res){
  const k=it.ld; const f=S.fb[k]; const nu=Date.now();
  if(it.bron==='herhaal'&&f&&!f.opgelost){
    const g=Object.assign({},f,{u:nu});
    if(res.goed){ g.rij=(g.rij||0)+1; if(g.rij>=g.nodig){ g.opgelost=true; g.opgelostOp=nu } else { g.dueN=1e12; g.dueT=nu+[1,1,3][g.rij]*864e5 } }
    else { g.rij=0; g.dueN=S.aantal+6; g.dueT=0; if(res.zeker!==false){ g.zf=true; g.nodig=3 } g.gegeven=res.gegeven; g.juist=res.juist; g.keer=(g.keer||1)+1 }
    S.fb[k]=g; return;
  }
  if(res.goed||it.bron==='spiegel') return;
  const zf=res.zeker!==false;
  const basis=f&&!f.opgelost?f:{keer:0,t0:nu};
  S.fb[k]=Object.assign({},basis,{ld:it.ld,niv:it.niv,dom:it.dom,sub:it.sub,vorm:it.vorm,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,
    zf:!!(basis.zf||zf), nodig:(basis.zf||zf)?3:2, rij:0, keer:(basis.keer||0)+1, dueN:S.aantal+6+Math.floor(Math.random()*5), dueT:0, opgelost:false, t:nu, u:nu});
}
const fbOpen = () => Object.entries(S.fb).filter(([k,f])=>!f.opgelost&&LD[k]);
const fbDue = () => fbOpen().filter(([k,f])=>(f.dueN<=S.aantal)||(f.dueT&&f.dueT<=Date.now()));

// ---------- welke vraag komt nu? ----------
// ctx: {modus:'slim'|'domein'|'sub'|'ld'|'fouten', niv, dom, sub, ld, recent:[ldIds]}
function volgende(ctx){
  const niv=ctx.niv||S.niv; const recent=ctx.recent||[];
  const inScope = id => { const l=LD[id]; if(!l) return false;
    if(ctx.modus==='fouten'||ctx.modus==='herhaal') return true;
    if(ctx.modus==='ld') return id===ctx.ld;
    if(l.niv!==niv && !(ctx.modus==='slim'&&l.niv<niv)) return false;
    if(ctx.dom&&l.dom!==ctx.dom) return false; if(ctx.sub&&l.sub!==ctx.sub) return false; return true };
  // 1. foutenbank (Zeker én fout eerst)
  const due=fbDue().filter(([k])=>inScope(k)).sort((a,b)=>(b[1].zf-a[1].zf)||(a[1].t-b[1].t));
  const kans = ctx.modus==='fouten'||ctx.modus==='herhaal'?1 : due.length&&due[0][1].zf?.6:.35;
  if(due.length&&Math.random()<kans) return maakItem(due[0][0],{trede:3,vorm:LD[due[0][0]].antw?'open':'mc',bron:'herhaal'});
  if(ctx.modus==='fouten'){ const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(a[1].t-b[1].t)); if(open.length) return maakItem(open[0][0],{trede:3,vorm:LD[open[0][0]].antw?'open':'mc',bron:'herhaal'}); return null }
  // 1b. herhaalmomenten (gespreide herhaling van beheerste leerdoelen)
  if(['slim','domein','herhaal'].includes(ctx.modus)){ const od=onderhoudDue().filter(([k])=>ctx.modus==='herhaal'||(LD[k].niv<=niv&&(!ctx.dom||LD[k].dom===ctx.dom)&&!recent.includes(k)));
    if(od.length&&(ctx.modus==='herhaal'||Math.random()<.3)) return maakItem(od[0][0],{trede:3,bron:'onderhoud'}); }
  if(ctx.modus==='herhaal') return null;
  if(ctx.modus==='ld') return itemVoor(ctx.ld);
  // 2. interleaving: na 3 keer hetzelfde leerdoel een verwarbaar leerdoel
  const laatste=recent.slice(-3);
  if(laatste.length===3&&laatste.every(x=>x===laatste[0])){
    const opties=(LD[laatste[0]].verwar||[]).filter(id=>LD[id]&&LD[id].niv<=niv);
    if(opties.length) return itemVoor(opties[Math.floor(Math.random()*opties.length)]);
  }
  // 3. domein kiezen (slim: zwakste domein krijgt voorrang) en daarbinnen het zwakste leerdoel
  let doms=ctx.dom?[ctx.dom]:domsVan(ctx.niv||S.niv).map(d=>d.id);
  if(doms.length>1){
    const g=doms.map(d=>Math.max(5,105-domB(niv,d))+(recent.length&&LD[recent[recent.length-1]]?.dom===d?-20:0));
    let t=Math.random()*g.reduce((a,b)=>a+Math.max(1,b),0); let i=0; for(;i<g.length;i++){ t-=Math.max(1,g[i]); if(t<=0) break } doms=[doms[Math.min(i,doms.length-1)]];
  }
  let kand=LDS.filter(l=>l.niv===niv&&l.dom===doms[0]&&(!ctx.sub||l.sub===ctx.sub));
  // af en toe onderhoud van lagere niveaus; vaker (35%) in een domein waar de instaptoets een lager niveau aangaf, tot dat lagere niveau op 80% staat
  const prof=S.plaatsing&&S.plaatsing.profiel&&S.plaatsing.profiel[doms[0]]; const zwakDom=ctx.modus==='slim'&&prof&&prof<niv&&domB(prof,doms[0])<DREMPEL;
  if(ctx.modus==='slim'&&Math.random()<(zwakDom?.35:.12)){ const lager=LDS.filter(l=>l.niv<niv&&l.niv>=(zwakDom?prof:niv-2)&&l.dom===doms[0]); if(lager.length) kand=lager }
  if(!kand.length) kand=LDS.filter(l=>l.niv===niv);
  const score=l=>{ const x=ldS(l.id); return (100-x.b) + (x.tr===0?12:0) + Math.random()*25 - (recent.slice(-2).includes(l.id)?40:0) - (x.b>=95?30:0) };
  kand.sort((a,b)=>score(b)-score(a));
  return itemVoor(kand[0].id);
}
// Afwisselregel (standaardroutine vraagvormen): nooit meer dan twee keer achter elkaar meerkeuze als het leerdoel ook een andere vorm heeft.
function itemVoor(id){ const x=ldS(id), opt={trede:x.tr===0?3:x.tr,bron:x.tr===0?'nieuw':'oefen'};
  let it=maakItem(id,opt);
  const h=(typeof SES!=='undefined'&&SES&&SES.soort==='oefen')?(SES.vormen=SES.vormen||[]):null;
  if(h&&it.vorm==='mc'&&h.length>=2&&h.slice(-2).every(v=>v==='mc')){
    const ld=LD[id]; let vs=[...new Set(vormen(ld))].filter(v=>v!=='mc');
    if(typeof sjabloonFilter==='function'&&vs.length) vs=[...new Set(sjabloonFilter(ld,vs))];
    if(typeof invoerStap==='function'&&invoerStap(ld)==='tik') vs=vs.filter(v=>['koppel','volgorde','tik','twee'].includes(v));
    zoek: for(const vorm of shuffle(vs)) for(let k=0;k<5;k++){   // sommige opgaven kunnen een vorm niet (dan wordt het meerkeuze): andere seed proberen
      try{ const n=maakItem(id,Object.assign({},opt,{vorm})); if(n.vorm!=='mc'){ it=n; break zoek } }catch(e){} } }
  if(h){ h.push(it.vorm); if(h.length>10) h.shift() }
  // nieuw leerdoel (alle niveaus): eerst een korte uitleg met een uitgewerkt voorbeeld, één keer per leerdoel (Rosenshine)
  if(x.tr===0&&opt.bron==='nieuw'&&LD[id].uitleg&&!(S.lo&&S.lo[id])){ it.leeropdracht=true; S.lo=Object.assign({},S.lo,{[id]:1}) }
  return it }

// ---------- niveau omlaag ----------
// als op het huidige niveau 24 zelfstandige vragen gemaakt zijn en minder dan 40% goed is, gaat de leerling een niveau terug
// Eerder ingrijpen: na 10 zelfstandige vragen onder 40% komen bij de zwakste leerdoelen de uitgewerkte voorbeelden
// terug en krijgt de docent een signaal "vastgelopen" (één keer per niveau).
function checkVastgelopen(){
  if(!S.niv||S.recNiv!==S.niv||S.rec.length<10) return false;
  const laatste=S.rec.slice(-10); if(laatste.reduce((a,b)=>a+b,0)/10>=.4) return false;
  S.vast=S.vast||{}; if(S.vast[S.niv]) return false; S.vast=Object.assign({},S.vast,{[S.niv]:Date.now()});
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&l.stappen).sort((a,b)=>ldS(a.id).b-ldS(b.id).b).slice(0,4);
  zwak.forEach(l=>{ const x=ldS(l.id); if(x.tr===3) S.ld[l.id]=Object.assign({},x,{tr:2,frij:0,u:Date.now()}) });
  event({t:'signaal',soort:'vastgelopen',niveau:S.niv,leerdoelen:zwak.map(l=>l.id).join(' '),pGoed:Math.round(100*laatste.reduce((a,b)=>a+b,0)/10)});
  bewaar(); return true;
}
function checkNiveauOmlaag(){
  if(!S.niv||S.niv<=nivMin()||S.recNiv!==S.niv||S.rec.length<24) return false;
  const p=S.rec.reduce((a,b)=>a+b,0)/S.rec.length;
  if(p>=.4) return false;
  const van=S.niv; S.niv=van-1; S.rec=[]; S.recNiv=S.niv;
  event({t:'niveau',van,naar:S.niv,reden:'beheersing te laag'});
  bewaar(); return true;
}

// ---------- badges ----------
const BADGES = [
  {id:'start',e:'🚀',naam:'Gestart',uit:'Instaptoets gemaakt',test:()=>!!S.plaatsing},
  {id:'o100',e:'💯',naam:'100 opgaven',uit:'100 opgaven gemaakt',test:()=>S.aantal>=100},
  {id:'o500',e:'🏋️',naam:'500 opgaven',uit:'500 opgaven gemaakt',test:()=>S.aantal>=500},
  {id:'sab',e:'🕵️',naam:'Saboteur-jager',uit:'10 Saboteurs ontmaskerd (fout in een tekst gevonden en verbeterd)',test:()=>(S.sabGoed||0)>=10},
  {id:'fb10',e:'🧹',naam:'Opruimer',uit:'10 fouten uit je foutenbank opgelost',test:()=>Object.values(S.fb).filter(f=>f.opgelost).length>=10},
  {id:'zilver4',e:'🎯',naam:'Klaar voor de check',uit:'Alle domeinen op zilver',test:()=>S.niv&&domsVan(S.niv).every(d=>domB(S.niv,d.id)>=80)},
  {id:'dip1',e:'🎓',naam:'Eerste diploma',uit:'Een niveautoets gehaald',test:()=>Object.keys(S.diplomas).length>=1},
  {id:'a1',e:'🇬🇧',naam:'ERK A1 (eind basisschool)',uit:'Niveautoets van Niveau 6 gehaald',test:()=>!!S.diplomas[6]},
  {id:'a2',e:'🏅',naam:'ERK A2',uit:'Niveautoets van Niveau 9 gehaald',test:()=>!!S.diplomas[9]},
  {id:'b1',e:'🏅',naam:'ERK B1',uit:'Niveautoets van Niveau 10 gehaald',test:()=>!!S.diplomas[10]},
  {id:'b2',e:'🥇',naam:'ERK B2 (eindniveau havo)',uit:'Niveautoets van Niveau 11 gehaald',test:()=>!!S.diplomas[11]},
  {id:'c1',e:'🏆',naam:'ERK C1 (eindniveau vwo)',uit:'Niveautoets van Niveau 12 gehaald',test:()=>!!S.diplomas[12]},
  {id:'spreker',e:'🗣️',naam:'Durf te spreken',uit:'20 keer een zin hardop gezegd met de microfoon',test:()=>(S.zegGoed||0)>=20}
];
function badgesBijwerken(){ BADGES.forEach(b=>{ if(!S.badges.includes(b.id)&&b.test()){ S.badges=S.badges.concat([b.id]); setTimeout(()=>melding(`${b.e} Badge: ${b.naam}`),600) } }) }

// ===== Voortgangsgrafieken (huisstijlkleuren): ringen, donuts en het onderdelenwiel =====
function boog(cx,cy,r,a0,a1){ // a in graden, 0 = boven, met de klok mee
  const p=a=>[cx+r*Math.sin(a*Math.PI/180), cy-r*Math.cos(a*Math.PI/180)];
  const [x0,y0]=p(a0),[x1,y1]=p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
// concentrische ringen (totaaloverzicht): vals [{b,k,label}]
function ringenSvg(vals,midden){
  const S0=230,c=S0/2; let o='';
  vals.forEach((v,i)=>{ const r=c-14-i*19;
    o+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ring)" stroke-width="13"/>`;
    if(v.b>0) o+=`<path d="${boog(c,c,r,0,Math.min(359.9,3.6*v.b))}" fill="none" stroke="${v.k}" stroke-width="13" stroke-linecap="round"/>`;
  });
  o+=`<text x="${c}" y="${c+4}" text-anchor="middle" class="ringgetal">${esc(midden)}</text>`;
  return `<svg class="ringen" viewBox="0 0 ${S0} ${S0}" role="img" aria-label="Totaaloverzicht">${o}</svg>`;
}
function donutSvg(b,k,klein=false){
  const S0=klein?90:130,c=S0/2,r=c-12,sw=klein?11:15;
  return `<svg class="donut" viewBox="0 0 ${S0} ${S0}" role="img" aria-label="${b}%"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ring)" stroke-width="${sw}"/>${b>0?`<path d="${boog(c,c,r,0,Math.min(359.9,3.6*b))}" fill="none" stroke="${k}" stroke-width="${sw}" stroke-linecap="round"/>`:''}<text x="${c}" y="${c+(klein?6:8)}" text-anchor="middle" class="donutgetal" style="font-size:${klein?19:26}px">${b}%</text></svg>`;
}
// onderdelenwiel: taartpunten = onderdelen, ringen = niveau 1 (binnen) t/m 12 (buiten)
function wielSvg(dom,huidig){
  const subs=SUBDOMEINEN[dom]; const k=DOM[dom].k; const m=subs.length; const W=520,c=W/2, r0=48, dr=Math.floor(196/NIVEAUS.length), gap=3;
  let o='';
  subs.forEach((s,i)=>{
    const a0=i*360/m+gap/2, a1=(i+1)*360/m-gap/2;
    for(let n=1;n<=NIVEAUS.length;n++){
      const ri=r0+(n-1)*dr, ro=ri+dr-2; const b=subB(n,dom,s.id);
      const p=a=>[c+Math.sin(a*Math.PI/180),-Math.cos(a*Math.PI/180)];
      const [sx,sy]=p(a0),[ex,ey]=p(a1); const gr=a1-a0>180?1:0;
      const d=`M${(c+ (sx-c)*ri).toFixed(1)} ${(c+sy*ri).toFixed(1)} A${ri} ${ri} 0 ${gr} 1 ${(c+(ex-c)*ri).toFixed(1)} ${(c+ey*ri).toFixed(1)} L${(c+(ex-c)*ro).toFixed(1)} ${(c+ey*ro).toFixed(1)} A${ro} ${ro} 0 ${gr} 0 ${(c+(sx-c)*ro).toFixed(1)} ${(c+sy*ro).toFixed(1)} Z`;
      const op = b===null?0: b>=DREMPEL?1: b>=50?.62: b>0?.32:.1;
      const fill = b===null?'var(--ring-leeg)':k;
      o+=`<path d="${d}" fill="${fill}" fill-opacity="${b===null?1:Math.max(op,.1)}" stroke="${n===huidig?'var(--ink)':'none'}" stroke-width="${n===huidig?1.5:0}" class="wielcel" data-sub="${s.id}" data-n="${n}" onclick="go('domein',{dom:'${dom}',niv:${n},sub:'${s.id}'})"><title>${esc(s.naam)} · Niveau ${n}${b===null?' (geen opgaven)':': '+b+'%'}</title></path>`;
    }
    const am=(a0+a1)/2, rl=r0+NIVEAUS.length*dr+18, lx=c+rl*Math.sin(am*Math.PI/180), ly=c-rl*Math.cos(am*Math.PI/180);
    const anchor=Math.abs(lx-c)<20?'middle':lx>c?'start':'end';
    o+=`<text x="${lx.toFixed(1)}" y="${(ly+5).toFixed(1)}" text-anchor="${anchor}" class="wiellabel">${esc(s.naam)}</text>`;
  });
  o+=`<circle cx="${c}" cy="${c}" r="${r0-6}" fill="var(--kaart)" stroke="var(--lijn)"/><text x="${c}" y="${c-4}" text-anchor="middle" class="wielmidden">Niveau</text><text x="${c}" y="${c+22}" text-anchor="middle" class="wielmidden groot">${huidig||'–'}</text>`;
  return `<svg class="wiel" viewBox="-130 -10 ${W+260} ${W+20}" role="img" aria-label="Voortgang per onderdeel en niveau">${o}</svg>`;
}

// ===== Vragenbank: hulpfuncties om leerdoelen compact te beschrijven =====
// De vragenbank bestaat uit lijsten (woorden, zinnen, teksten) en een paar "fabrieken" die daar leerdoelen van maken.
// Notatie in de lijsten:
//   meerkeuze  'vraag|goed antwoord|fout§feedback§denkfout|fout§feedback|…|uitleg:waarom het goede antwoord goed is'
//   aantikken  'opdracht|zin met *doelwoorden* tussen sterretjes|uitleg'
//   saboteur   'inleiding|zin # zin met {fout→goed} # zin|uitleg|denkfout'
//   volgorde   'opdracht|deel # deel # deel (in de goede volgorde)|ook=1,0,2,3' (andere goede volgorde, optioneel)
//   vergelijk  'opdracht|goed antwoord|bijna goed|fout|kijkwijzer;kijkwijzer'
const Cap = s => s.charAt(0).toUpperCase()+s.slice(1);
function splitOpt(x){ const [t,fb,tag]=String(x).split('§'); return [t.trim(),(fb||'').trim(),(tag||'').trim()] }
function parseMC(regel){
  const d=regel.split('|').map(x=>x.trim()); let uitleg='';
  if(/^uitleg:/.test(d[d.length-1])) uitleg=d.pop().slice(7).trim();
  const [vraag,goed,...fout]=d; return {vraag,goed,fout:fout.map(splitOpt),uitleg};
}
// meerkeuze uit een lijst; def.vraag kan de vraag aankleden (v.vraag is het eerste veld)
function P(def,regels){
  const alg=regels.filter(x=>/^uitleg:/.test(x)).map(x=>x.slice(7).trim()).join(' ');
  const pool=regels.filter(x=>!/^uitleg:/.test(x)).map(parseMC); if(alg) pool.forEach(q=>{ if(!q.uitleg) q.uitleg=alg });
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    vraag:v=>v.vraag,
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>[f[0],false,f[1],f[2]||def.tag||''])),
    goedUitleg:v=>v.uitleg
  },def,{pool}));
}
// meerkeuze én zelf schrijven: het goede antwoord kan ook getypt worden (bv. het goede woord in een zin)
function PO(def,regels){ return P(Object.assign({antw:v=>v.goed.replace(/<[^>]+>/g,''),fouten:v=>v.fout.map(f=>[f[0].replace(/<[^>]+>/g,''),f[1],f[2]||def.tag||''])},def),regels) }

// ---------- aantikken ----------
function tikParse(zin){
  zin=zin.replace(/\*([^*]+)\*/g,(m,x)=>x.trim().split(/\s+/).map(w=>'*'+w+'*').join(' '));
  const woorden=[],goed=[];
  zin.trim().split(/\s+/).forEach(w=>{ const m=w.match(/^\*(.+?)\*([.,!?:;"]*)$/); if(m){ goed.push(woorden.length); woorden.push(m[1]+m[2]) } else woorden.push(w) });
  return {woorden,goed};
}
function T(def,regels){
  const pool=regels.map(x=>{ const [opdracht,zin,uitleg,tag]=x.split('|').map(y=>(y||'').trim()); const t=tikParse(zin); return {opdracht,zin:t.woorden.join(' '),woorden:t.woorden,goed:t.goed,uitleg,tag} });
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    vraag:v=>`${v.opdracht}<br><i>${esc(v.zin)}</i>`,
    tik:v=>({vraag:v.opdracht,woorden:v.woorden,goed:v.goed,uitleg:v.uitleg,tag:v.tag||def.tag||''}),
    opties:v=>{ const g=v.goed.map(i=>v.woorden[i]).join(' ').replace(/[.,!?:;"]+$/,''); const rest=[...new Set(v.woorden.filter((w,i)=>!v.goed.includes(i)).map(w=>w.replace(/[.,!?:;"]+$/,'')))].filter(w=>w&&w.toLowerCase()!==g.toLowerCase());
      const kies=RNG(v.woorden.length*7+v.goed[0]).shuffle(rest).slice(0,3); return [[g,true]].concat(kies.map(w=>[w,false,v.uitleg,v.tag||def.tag||''])) },
    goedUitleg:v=>v.uitleg
  },def,{pool}));
}
// ---------- zinsdelen: zinnen met haakjes, bv. '[o:Mijn broer] [pv:speelt] [bb:elke dag] [lv:voetbal].' ----------
const ROLNAAM={o:'het onderwerp',pv:'de persoonsvorm',lv:'het lijdend voorwerp',mv:'het meewerkend voorwerp',bb:'de bijwoordelijke bepaling',wg:'het werkwoordelijk gezegde',ng:'het naamwoordelijk gezegde',vv:'het voorzetselvoorwerp',bz:'de bijzin'};
function zinParse(z){
  const tok=[]; const re=/\[(\w+):([^\]]+)\]|([^\s\[\]]+)/g; let m, groep=0;
  while((m=re.exec(z))){
    if(m[1]){ groep++; m[2].trim().split(/\s+/).forEach(w=>tok.push({w,rol:m[1],g:groep})) }
    else if(/^[.,!?:;"]+$/.test(m[3])&&tok.length) tok[tok.length-1].w+=m[3];
    else { groep++; tok.push({w:m[3],rol:'',g:groep}) }
  }
  return tok;
}
// rollen: welke rol(len) aangetikt moeten worden; 'wg' = alle werkwoorden van het gezegde (pv + wg), 'ng' = pv + ng
function ZD(def,rol,zinnen){
  const doel=rol==='wg'?['pv','wg']:rol==='ng'?['pv','ng']:[rol];
  const pool=zinnen.map(zinParse).filter(t=>t.some(x=>x.rol===rol||(rol==='wg'&&x.rol==='pv')));
  const naam=def.rolnaam||ROLNAAM[rol];
  return L(Object.assign({
    gen:r=>({t:r.pick(pool)}),
    vraag:v=>`Tik ${naam} aan.<br><i>${esc(v.t.map(x=>x.w).join(' '))}</i>`,
    tik:v=>({vraag:`Tik ${naam} aan.`,woorden:v.t.map(x=>x.w),goed:v.t.map((x,i)=>doel.includes(x.rol)?i:-1).filter(i=>i>=0),uitleg:def.uitleg,tag:'zinsdeel'}),
    opties:v=>{ const groepen={}; v.t.forEach(x=>{ (groepen[x.g]=groepen[x.g]||{rol:x.rol,w:[]}).w.push(x.w.replace(/[.,!?:;"]+$/,'')) });
      const g=v.t.filter(x=>doel.includes(x.rol)).map(x=>x.w.replace(/[.,!?:;"]+$/,'')).join(' ');
      const rest=Object.values(groepen).filter(x=>!doel.includes(x.rol)).map(x=>x.w.join(' ')).filter(x=>x&&x.toLowerCase()!==g.toLowerCase());
      return [[g,true]].concat([...new Set(rest)].slice(0,3).map(x=>[x,false,def.uitleg,'zinsdeel'])) },
    goedUitleg:()=>def.uitleg
  },def));
}
// ---------- saboteur: een korte tekst met één fout ----------
function parseSab(regel){
  const [intro,zinnen,uitleg,tag]=regel.split('|').map(x=>(x||'').trim());
  const z=zinnen.split('#').map(x=>x.trim()); let fout=-1, juist='', fw='';
  const toon=z.map((s,i)=>s.replace(/\{([^}→]*)→([^}]*)\}/,(m,a,b)=>{ fout=i; fw=a; juist=b; return a }));
  const goed=z.map(s=>s.replace(/\{([^}→]*)→([^}]*)\}/,(m,a,b)=>`<b>${b}</b>`));
  return {intro,zinnen:toon,goed,fout,juist,fw,uitleg,tag};
}
// ook goed: de hele verbeterde zin, of alleen de woorden die veranderen (gemeenschappelijk begin en eind weggelaten)
function sabAlt(v){
  const zin=v.goed[v.fout].replace(/<[^>]+>/g,'').replace(/[.!?]+$/,''), alt=[zin];
  const a=v.fw.split(/\s+/), b=v.juist.split(/\s+/); let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++;
  let j=0; while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j]) j++;
  const kern=b.slice(i,b.length-j).join(' ').replace(/[,.;:]+$/,''); if(kern&&kern!==v.juist) alt.push(kern);
  return alt;
}
function SB(def,regels){
  const pool=regels.map(parseSab);
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    vraag:v=>`${v.intro}<br>${v.zinnen.map((z,i)=>`<span class="nr">${i+1}</span>${esc(z)}`).join('<br>')}<br><b>In welke zin staat een fout?</b>`,
    opties:v=>v.zinnen.map((z,i)=>[`Zin ${i+1}`,i===v.fout,i===v.fout?'':'Deze zin is goed. Tip voor de foute zin: '+v.uitleg,v.tag||def.tag||'']),
    sab:v=>({intro:v.intro,stappen:v.zinnen.map(esc),fout:v.fout,juist:v.juist,alt:sabAlt(v),vrij:!!def.vrij,fw:v.fw,vraag:def.vrij?`Herschrijf "${v.fw}" zodat het goed is.`:`Hoe moet "${v.fw}" wel?`,uitleg:v.uitleg,goed:v.goed,tag:v.tag||def.tag||''}),
    goedUitleg:v=>`Het moet zijn: <b>${esc(v.juist)}</b>. ${v.uitleg}`
  },def,{pool}));
}
// ---------- volgorde ----------
function VG(def,regels){
  const pool=regels.map(x=>{ const [vraag,delen,ook]=x.split('|').map(y=>(y||'').trim()); return {vraag,delen:delen.split('#').map(y=>y.trim()),ook:ook?ook.replace(/^ook=/,'').split(';').map(o=>o.split(',').map(Number)):[]} });
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    vraag:v=>`${v.vraag}<br>${RNG(v.delen.join('').length).shuffle(v.delen).map(d=>`• ${esc(d)}`).join('<br>')}<br><b>Wat komt eerst?</b>`,
    opties:v=>v.delen.slice(0,4).map((d,i)=>[esc(d),i===0,i===0?'':'Dit deel komt later. Zoek het deel dat het begin vormt: het noemt het onderwerp of het eerste wat er gebeurt.','verband']),
    volg:v=>({vraag:v.vraag,delen:v.delen.map(esc),ook:v.ook}),
  },def,{pool}));
}
// ---------- drie antwoorden vergelijken (schrijven) ----------
function V3(def,regels){
  const pool=regels.map(x=>{ const [vraag,goed,bijnaR,foutR,kijk,tekst]=x.split('|').map(y=>(y||'').trim()); const [bijna,bfb]=splitOpt(bijnaR), [fout,ffb]=splitOpt(foutR); return {vraag,goed,bijna,fout,bfb,ffb,kijk:kijk.split(';').map(k=>k.trim()),tekst} });   // achter § mag eigen feedback staan
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    tekst:v=>v.tekst?`<p>${v.tekst}</p>`:'',
    vraag:v=>`${v.vraag} Welk antwoord is het best?`,
    opties:v=>[[esc(v.goed),true],[esc(v.bijna),false,'Dit antwoord is nog niet goed genoeg. '+(v.bfb||v.kijk[0]),'stijl'],[esc(v.fout),false,'Dit antwoord voldoet niet. '+(v.ffb||v.kijk.join(' ')),'stijl']],
    v3:v=>({vraag:v.vraag,goed:esc(v.goed),bijna:esc(v.bijna),fout:esc(v.fout),kijkwijzer:v.kijk}),
    goedUitleg:v=>v.kijk.join(' ')
  },def,{pool}));
}
// ---------- woordenschat: één lijst per niveau, drie leerdoelen ----------
// regel: 'woord|betekenis|voorbeeldzin met ~ op de plek van het woord|synoniem|tegenstelling'
function parseWoord(x){ const [w,bet,zin,syn,teg]=x.split('|').map(y=>(y||'').trim()); return {w,bet,zin,syn,teg} }
function woordenschat(niv,regels){
  const lijst=regels.map(parseWoord);
  const anderen=(r,e,veld,n=3)=>r.shuffle(lijst.filter(x=>x!==e&&x[veld]&&x[veld]!==e[veld]&&x.w!==e[veld]&&x[veld]!==e.syn&&x[veld]!==e.teg)).slice(0,n).map(x=>x[veld]);
  const gat=e=>e.zin.replace('~',`<span class="gat">${esc(e.w[0])}…</span>`);
  L({id:`W${niv}.betekenis`,niv,dom:'W',sub:'betekenis',naam:'Wat betekent het woord?',flits:true,
    uitleg:'Lees het woord en denk aan een zin waarin je het gebruikt. Kies dan de betekenis die in die zin past. Twijfel je? Streep eerst weg wat zeker niet kan.',
    gen:r=>{ const e=r.pick(lijst); return {e,f:anderen(r,e,'bet')} },
    vraag:v=>`Wat betekent <b>${esc(v.e.w)}</b>?`,
    opties:v=>[[esc(v.e.bet),true]].concat(v.f.map(b=>[esc(b),false,`Dat is de betekenis van een ander woord. "${v.e.w}" betekent: ${v.e.bet}.`,'woord'])),
    koppel:(v,r)=>({vraag:'Koppel elk woord aan de betekenis.',paren:r.shuffle(lijst).slice(0,4).map(x=>[esc(x.w),esc(x.bet)])}),
    goedUitleg:v=>`Bijvoorbeeld: ${esc(v.e.zin.replace('~',v.e.w))}`});
  L({id:`W${niv}.context`,niv,dom:'W',sub:'context',naam:'Het goede woord in de zin',
    uitleg:'Lees de hele zin. Welk woord past bij de betekenis van de zin? De eerste letter staat er al.',
    gen:r=>{ const e=r.pick(lijst.filter(x=>x.zin.includes('~'))); return {e,f:anderen(r,e,'w')} },
    vraag:v=>`Welk woord past op de open plek?<br>${gat(v.e)}`,
    opties:v=>[[esc(v.e.w),true]].concat(v.f.map(w=>[esc(w),false,`"${w}" past hier niet. Kijk naar de betekenis van de hele zin.`,'woord'])),
    antw:v=>v.e.w, fouten:v=>v.f.map(w=>[w,`"${w}" past hier niet. Het goede woord betekent: ${v.e.bet}.`,'woord']),
    goedUitleg:v=>`${esc(v.e.w)}: ${esc(v.e.bet)}.`});
  const rel=lijst.filter(x=>x.syn||x.teg);
  if(rel.length>=4) L({id:`W${niv}.relaties`,niv,dom:'W',sub:'relaties',naam:'Hetzelfde of juist het tegenovergestelde',flits:true,
    uitleg:'Een synoniem betekent (bijna) hetzelfde. Een tegenstelling betekent het omgekeerde. Vervang het woord in een zin: klopt de zin dan nog (synoniem) of zegt hij het omgekeerde (tegenstelling)?',
    gen:r=>{ const e=r.pick(rel); const soort=e.syn&&(!e.teg||r.ja())?'syn':'teg'; return {e,soort,f:anderen(r,e,soort).concat(anderen(r,e,soort==='syn'?'teg':'syn')).filter(x=>x!==e[soort]).slice(0,3)} },
    vraag:v=>v.soort==='syn'?`Welk woord betekent ongeveer hetzelfde als <b>${esc(v.e.w)}</b>?`:`Wat is het tegenovergestelde van <b>${esc(v.e.w)}</b>?`,
    opties:v=>[[esc(v.e[v.soort]),true]].concat(v.f.map(w=>[esc(w),false,v.soort==='syn'?`"${w}" betekent iets anders. "${v.e.w}" betekent: ${v.e.bet}.`:`"${w}" is niet het omgekeerde van "${v.e.w}".`,'woord'])),
    goedUitleg:v=>`${esc(v.e.w)}: ${esc(v.e.bet)}.`});
  return lijst;
}

// ---------- spelling: woorden per categorie (dictee + kiezen) ----------
// regel: 'woord|zin met ~|fout,fout,fout|extra (bv. klankgroepen of verlengde vorm)'
function parseSp(x){ const [w,zin,f,extra]=x.split('|').map(y=>(y||'').trim()); return {w,zin,f:f?f.split(',').map(y=>y.trim()).filter(Boolean):[],extra:extra||''} }
function SP(def,cat,regels){
  const lijst=regels.map(parseSp);
  return L(Object.assign({
    uitleg:cat.uitleg, flits:true,
    gen:r=>Object.assign({},r.pick(lijst)),
    vraag:v=>`Luister en schrijf het woord op.<br><i>${esc(v.zin).replace('~','<span class="gat"></span>')}</i>`,
    dictee:v=>`${v.w}. ${v.zin.replace('~',v.w)}`,
    antw:v=>v.w,
    fouten:v=>v.f.map(x=>{ const [t,fb]=splitOpt(x); return [t,fb||cat.fb(v,t),cat.tag] }),
    opties:v=>[[esc(v.w),true]].concat(v.f.slice(0,3).map(x=>{ const [t,fb]=splitOpt(x); return [esc(t),false,fb||cat.fb(v,t),cat.tag] })),
    stappen:cat.stappen?v=>cat.stappen(v):undefined,
    waarom:cat.waarom,
    goedUitleg:v=>cat.goed?cat.goed(v):''
  },def,{lijst}));
}
// in de flits en bij meerkeuze is de vraag: welk woord is goed geschreven? (dictee alleen bij open)
const _maakItemSp=maakItem;
maakItem=function(id,opt={}){ const it=_maakItemSp(id,opt); const ld=LD[id]; if(ld&&ld.lijst&&ld.dictee&&ld.sub==='spelling'&&it.vorm!=='open'&&it.vorm!=='faded2'){ it.dictee=''; it.vraag=`Welk woord is goed geschreven?<br><i>${esc(it.v.zin).replace('~','<span class="gat"></span>')}</i>` } return it };

// ---------- werkwoordspelling: werkwoorden met hun vormen, zinnen worden gebouwd ----------
// regel: 'hele werkwoord|stam|verleden tijd (enkelvoud)|voltooid deelwoord|hulpwerkwoord h/z|aanvulling|bijvoeglijk: zelfst. naamwoord'
function parseWW(x){ const [inf,stam,vt,vd,hulp,aanv,bn]=x.split('|').map(y=>(y||'').trim()); return {inf,stam,vt,vd,hulp,aanv,bn} }
const metT = s => /t$/.test(s)?s:s+'t';
const PERS = [
  {s:'ik',p:'ik'},{s:'jij',p:'jij'},{s:'je',p:'jij'},{s:'hij',p:'hij'},{s:'Fatima',p:'hij'},{s:'Noor',p:'hij'},{s:'Daan',p:'hij'},{s:'mijn moeder',p:'hij'},{s:'het meisje',p:'hij'},{s:'u',p:'u'},
  {s:'wij',p:'mv'},{s:'jullie',p:'mv'},{s:'de kinderen',p:'mv'},{s:'Sem en Aya',p:'mv'}];
const TIJDWOORD = ['Morgen','Vandaag','Nu','Elke dag','Straks','Soms'];
const VERLEDEN = ['Gisteren','Vorige week','Toen','Vroeger'];
function vormTT(w,p,inv){ if(p==='ik') return w.stam; if(p==='jij') return inv?w.stam:metT(w.stam); if(p==='mv') return w.inf; return metT(w.stam) }
// de letter die bepaalt of het -te of -de wordt: de laatste klank van de stam, met v en z uit het hele werkwoord
function kofLetter(w){ const b=w.inf.replace(/en$/,''); if(/ch$/.test(b)) return 'ch'; return b.slice(-1) }
const inKofschip = l => ['t','k','f','s','ch','p'].includes(l);
// regels die over zinnen gaan
function zinTT(w,ps,r){
  const v=r.pick(['gewoon','inversie','vraag']); const inf=`(${w.inf})`;
  if(v==='gewoon') return {tekst:`${Cap(ps.s)} ___ ${inf} ${w.aanv}.`,inv:false};
  if(v==='inversie') return {tekst:`${r.pick(TIJDWOORD)} ___ ${inf} ${ps.s} ${w.aanv}.`,inv:true};
  return {tekst:`___ ${inf} ${ps.s} ${w.aanv}?`,inv:true};
}
function ttFouten(w,ps,inv,goed){
  const f=[]; const t=metT(w.stam);
  const regel = ps.p==='ik'?'Bij ik schrijf je alleen de stam, zonder t.' : ps.p==='mv'?'Het onderwerp is meervoud: dan schrijf je het hele werkwoord.' : ps.p==='jij'&&inv?'Staat jij of je achter de persoonsvorm? Dan geen t: alleen de stam.' : ps.p==='jij'?'Staat jij of je vóór de persoonsvorm? Dan stam + t.' : `Bij ${ps.s} is het stam + t.`;
  [w.stam,t,w.inf].forEach(x=>{ if(x!==goed) f.push([x,regel+(x===w.inf&&ps.p!=='mv'?' Het onderwerp is enkelvoud: dus niet het hele werkwoord.':''),'dt']) });
  if(/d$/.test(w.stam)){ const fout=w.stam.slice(0,-1)+'t'; if(fout!==goed) f.push([fout,`De stam van ${w.inf} is ${w.stam}, met een d. Die d blijft staan${goed===t?', en daar komt een t achter: '+goed:''}.`,'dt']) }
  return f;
}
function WWT(def,regels,personen=PERS){
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',flits:true,
    uitleg:'Tegenwoordige tijd: zoek het onderwerp. Bij <b>ik</b> schrijf je de stam. Bij <b>jij/je</b> (vóór de persoonsvorm), <b>hij, zij, het, u</b> en een naam: stam + t. Staat <b>jij/je</b> áchter de persoonsvorm: alleen de stam. Meervoud: het hele werkwoord.',
    gen:r=>{ const w=r.pick(lijst), ps=r.pick(personen), z=zinTT(w,ps,r); return {w,ps,z,goed:vormTT(w,ps.p,z.inv)} },
    vraag:v=>`Schrijf de goede vorm van het werkwoord.<br><i>${esc(v.z.tekst)}</i>`,
    antw:v=>v.goed, fouten:v=>ttFouten(v.w,v.ps,v.z.inv,v.goed),
    opties:v=>[[v.goed,true]].concat(ttFouten(v.w,v.ps,v.z.inv,v.goed).slice(0,3).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>[st(`Het werkwoord is <b>${esc(v.w.inf)}</b>. De zin staat in de tegenwoordige tijd.`),st(`Het onderwerp is <b>${esc(v.ps.s)}</b>${v.z.inv&&v.ps.p==='jij'?', en dat staat áchter de persoonsvorm':''}.`),st(`De stam is het hele werkwoord min -en: {?}`,v.w.stam),
      st(v.ps.p==='ik'?'Bij ik: alleen de stam.':v.ps.p==='mv'?'Meervoud: het hele werkwoord.':v.ps.p==='jij'&&v.z.inv?'jij of je áchter de persoonsvorm: geen t.':`Bij ${esc(v.ps.s)}: stam + t${/t$/.test(v.w.stam)?' (de stam eindigt al op t, dus geen extra t)':''}.`),st('Dus: {?}',v.goed)],
    waarom:{vraag:'Hoe vind je de stam van een werkwoord?',opties:['Het hele werkwoord min -en (lopen → loop, worden → word).','Je schrijft op wat je hoort.','Je zet altijd een t achter het werkwoord.']},
    goedUitleg:v=>`${esc(v.z.tekst.replace('___',v.goed).replace(/ \([^)]*\)/,''))}`
  },def,{lijst}));
}
function WWV(def,regels){ // verleden tijd van zwakke werkwoorden: 't kofschip
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',flits:true,
    uitleg:'Verleden tijd van een zwak werkwoord: neem de stam. Zit de laatste letter van de stam in <b>\'t kofschip</b> (t, k, f, s, ch, p)? Dan stam + <b>te</b>. Anders stam + <b>de</b>. Meervoud: -ten of -den. Let op v en z: kijk naar het hele werkwoord (leven → leefde, verhuizen → verhuisde).',
    gen:r=>{ const w=r.pick(lijst), ps=r.pick(PERS.filter(x=>x.p!=='u')), mv=ps.p==='mv', inv=r.ja(); return {w,ps,mv,inv,goed:mv?w.vt+'n':w.vt,tw:r.pick(VERLEDEN)} },
    vraag:v=>`Schrijf de verleden tijd.<br><i>${v.inv?`${v.tw} ___ (${esc(v.w.inf)}) ${esc(v.ps.s)} ${esc(v.w.aanv)}.`:`${esc(Cap(v.ps.s))} ___ (${esc(v.w.inf)}) ${esc(v.w.aanv)}.`}</i>`,
    antw:v=>v.goed,
    fouten:v=>{ const l=kofLetter(v.w), k=inKofschip(l), s=v.w.stam, n=v.mv?'n':''; const fb=`De laatste letter van de stam is ${l}${['v','z'].includes(l)?' (kijk bij v en z naar het hele werkwoord)':''}. Die zit ${k?'wél':'niet'} in 't kofschip, dus -${k?'te':'de'}${n}.`;
      return [s+'te'+n,s+'de'+n,s+'e'+n,s+(k?'tte':'dde')+n,metT(s)].filter((x,i,a)=>x!==v.goed&&a.indexOf(x)===i).slice(0,3).map(x=>[x,x===metT(s)?'Dit is de tegenwoordige tijd. De zin gaat over vroeger: verleden tijd.':fb,'kofschip']) },
    opties:v=>[[v.goed,true]].concat(LD[def.id].fouten(v).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>{ const l=kofLetter(v.w), k=inKofschip(l); return [st(`Het werkwoord is <b>${esc(v.w.inf)}</b>, de zin gaat over vroeger: verleden tijd.`),st('De stam is {?}',v.w.stam),st(`Laatste letter: ${l}. Zit die in 't kofschip? ${k?'Ja':'Nee'}.`),st(`Dus stam + ${k?'te':'de'}${v.mv?'n (meervoud)':''}: {?}`,v.goed)] },
    waarom:{vraag:"Wanneer schrijf je -te in de verleden tijd?",opties:["Als de laatste letter van de stam in 't kofschip zit (t, k, f, s, ch, p).",'Als je een t hoort aan het eind van het woord.','Altijd bij hij, zij en het.']},
  },def,{lijst}));
}
function WWD(def,regels){ // voltooid deelwoord
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',flits:true,
    uitleg:'Voltooid deelwoord: meestal ge + stam + t of d. Gebruik \'t kofschip (t, k, f, s, ch, p → t, anders d) of verleng het woord: gefietst → de gefietste route (t), verhuisd → de verhuisde kast (d). Begint het werkwoord met be-, ge-, ver-, her-, ont- of er-? Dan komt er geen ge- voor.',
    gen:r=>{ const w=r.pick(lijst); const ps=r.pick(PERS.filter(x=>['ik','hij','mv'].includes(x.p))); return {w,ps,goed:w.vd} },
    vraag:v=>{ const h=v.w.hulp==='z'?{ik:'ben',hij:'is',mv:'zijn'}[v.ps.p]:{ik:'heb',hij:'heeft',mv:'hebben'}[v.ps.p]; return `Schrijf het voltooid deelwoord.<br><i>${esc(Cap(v.ps.s))} ${h} ${esc(v.w.aanv)} ___ (${esc(v.w.inf)}).</i>` },
    antw:v=>v.goed,
    fouten:v=>{ const g=v.goed, f=[]; const t=g.replace(/[dt]$/,m=>m==='d'?'t':'d'); f.push([t,`Verleng het woord: ${/d$/.test(g)?'de '+g+'e … (je hoort een d)':'de '+g+'e … (je hoort een t)'}. Of gebruik 't kofschip: ${kofLetter(v.w)} zit ${inKofschip(kofLetter(v.w))?'wél':'niet'} in 't kofschip.`,'kofschip']);
      if(/d$/.test(g)) f.push([g+'t','Achter een voltooid deelwoord komt nooit -dt. Verleng het woord om te horen of het een d of t is.','kofschip']);
      if(!/^ge/.test(g)) f.push(['ge'+g,'Begint het werkwoord met be-, ge-, ver-, her-, ont- of er-, dan komt er geen ge- voor.','kofschip']); else f.push([g.replace(/^ge/,''),'Het voltooid deelwoord begint hier met ge-.','kofschip']);
      return f.filter(x=>x[0]!==g) },
    opties:v=>[[v.goed,true]].concat(LD[def.id].fouten(v).slice(0,3).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>[st(`Na <b>${v.w.hulp==='z'?'zijn':'hebben'}</b> staat het voltooid deelwoord van <b>${esc(v.w.inf)}</b>.`),st('De stam is {?}',v.w.stam),st(/^ge/.test(v.goed)?'Er komt ge- voor.':'Het werkwoord begint met be-, ver-, her-, ont-, ge- of er-: géén extra ge-.'),st(`Verlengen: de ${esc(v.goed)}e … Je hoort een ${v.goed.slice(-1)}.`),st('Dus: {?}',v.goed)],
    waarom:{vraag:'Hoe controleer je of een voltooid deelwoord op d of t eindigt?',opties:['Verleng het woord: de verhuisde kast → d, de gefietste route → t.','Je kijkt of het onderwerp hij of zij is.','Achter een voltooid deelwoord staat altijd dt.']},
  },def,{lijst}));
}
function WWB(def,regels){ // voltooid deelwoord als bijvoeglijk naamwoord, of verleden tijd: beantwoorde of beantwoordde?
  const lijst=regels.map(parseWW).filter(w=>w.bn);
  return L(Object.assign({sub:'werkwoorden',
    uitleg:'Staat de vorm vóór een zelfstandig naamwoord (de <b>verhuisde</b> kast)? Dan is het een voltooid deelwoord als bijvoeglijk naamwoord: voltooid deelwoord + e. Is het de persoonsvorm in de verleden tijd (hij <b>verhuisde</b>)? Dan stam + te/de. Let op: het beantwoorde formulier (beantwoord + e), maar hij beantwoordde (beantwoord + de).',
    gen:r=>{ const w=r.pick(lijst); const bn=r.ja(.6); return {w,bn,goed:bn?w.vd+'e':w.vt,naam:r.naam()} },
    vraag:v=>v.bn?`Schrijf de goede vorm.<br><i>Op tafel lag ${v.w.bn.replace(/^(de|het|een) /,'$1 ___ ('+v.w.inf+') ')}.</i>`:`Schrijf de goede vorm (verleden tijd).<br><i>Gisteren ___ (${esc(v.w.inf)}) ${v.naam} ${esc(v.w.aanv)}.</i>`,
    antw:v=>v.goed,
    fouten:v=>{ const f=[]; const vd=v.w.vd, vt=v.w.vt;
      if(v.bn){ if(vt!==v.goed) f.push([vt,'Dit is de verleden tijd. Hier staat het woord vóór een zelfstandig naamwoord: voltooid deelwoord + e.','kofschip']); f.push([vd,'Vóór een zelfstandig naamwoord komt er een -e achter het voltooid deelwoord.','kofschip']); f.push([vd+'de','Eén d of t te veel: het voltooid deelwoord ('+vd+') + e.','kofschip']) }
      else { if(vd+'e'!==v.goed) f.push([vd+'e','Dit is het voltooid deelwoord met -e. Hier is het de persoonsvorm in de verleden tijd: stam + te/de.','kofschip']); f.push([metT(v.w.stam),'Dit is de tegenwoordige tijd. De zin gaat over gisteren.','kofschip']); f.push([v.w.stam+(inKofschip(kofLetter(v.w))?'de':'te'),"Kijk naar 't kofschip: de laatste letter van de stam bepaalt -te of -de.",'kofschip']) }
      return f.filter((x,i,a)=>x[0]!==v.goed&&a.findIndex(y=>y[0]===x[0])===i) },
    opties:v=>[[v.goed,true]].concat(LD[def.id].fouten(v).slice(0,3).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>v.bn?[st('De vorm staat vóór een zelfstandig naamwoord: het is een bijvoeglijk naamwoord.'),st(`Voltooid deelwoord van ${esc(v.w.inf)}: {?}`,v.w.vd),st('Plus -e: {?}',v.goed)]:[st('De vorm is de persoonsvorm: verleden tijd.'),st('Stam: {?}',v.w.stam),st(`'t kofschip: ${kofLetter(v.w)} → ${inKofschip(kofLetter(v.w))?'-te':'-de'}.`),st('Dus: {?}',v.goed)],
    waarom:{vraag:'Waarom schrijf je "het beantwoorde formulier" met één d?',opties:['Het is het voltooid deelwoord (beantwoord) + e, geen verleden tijd.','Omdat het formulier een het-woord is.','Omdat je maar één d hoort.']},
  },def,{lijst}));
}

// ---------- lezen: teksten met vragen ----------
// TEKST(niv,{titel, tekst:[alinea's], vragen:[[soort, vraag, goed, fout§feedback, …, 'uitleg:…'], …]})
// soort: letterlijk, afleiden, hoofdzaak, verbanden, kritisch, woordlezen
const TEKSTEN=[];
function TEKST(niv,t){ t.niv=niv; t.id=niv+'.'+(TEKSTEN.filter(x=>x.niv===niv).length+1); TEKSTEN.push(t); return t }
function tekstHtml(t,nummer){ return `<h4>${esc(t.titel)}</h4>${t.tekst.map((a,i)=>`<p>${nummer&&t.tekst.length>2?`<span class="nr">${i+1}</span>`:''}${a}</p>`).join('')}` }
const LEESNAAM={woordlezen:'Woorden en zinnen lezen',letterlijk:'Letterlijk begrijpen: wat staat er?',afleiden:'Tussen de regels lezen',hoofdzaak:'Onderwerp, hoofdgedachte en opbouw',verbanden:'Verwijswoorden en signaalwoorden',kritisch:'Tekstdoel, feit en mening, argumenten'};
const LEESUITLEG={
  woordlezen:'Lees het woord of de zin rustig, klank voor klank of in stukjes. Lees daarna nog een keer vlot.',
  letterlijk:'Lees eerst de vraag. Zoek in de tekst het stukje waar het over gaat. Lees dat stukje nog eens precies en kies dan het antwoord dat er echt staat.',
  afleiden:'Het antwoord staat er niet letterlijk. Zoek aanwijzingen in de tekst en combineer ze met wat je al weet. Kies het antwoord dat je met de tekst kunt bewijzen.',
  hoofdzaak:'Het onderwerp is waar de hele tekst over gaat (een paar woorden). De hoofdgedachte is het belangrijkste wat de schrijver erover zegt (een zin). Kijk naar de titel, de eerste en de laatste alinea. Een antwoord dat maar bij één alinea past, is een detail.',
  verbanden:'Een verwijswoord (hij, die, dat, dit, daar) verwijst naar iets wat eerder staat: zoek terug. Een signaalwoord laat zien hoe zinnen met elkaar te maken hebben: maar (tegenstelling), want/omdat (reden), daardoor (gevolg), dus (conclusie), ook/bovendien (opsomming).',
  kritisch:'Vraag je af: waarom schreef iemand dit (informeren, overtuigen, amuseren, instrueren)? Een feit kun je controleren, een mening is wat iemand vindt. Een standpunt is een mening die de schrijver verdedigt; een argument is de reden.'
};
// maakt per niveau per soort een leerdoel van alle vragen van die soort
function leesLeerdoelen(){
  const soorten=['woordlezen','letterlijk','afleiden','hoofdzaak','verbanden','kritisch'];
  for(let niv=1;niv<=12;niv++){
   const pools={}; soorten.forEach(s=>pools[s]=[]);
   TEKSTEN.filter(t=>t.niv===niv).forEach(t=>t.vragen.forEach(q=>pools[q[0]].push({t,q:parseMC(q.slice(1).join('|'))})));
   // een soort met minder dan 3 vragen is te eentonig als eigen leerdoel: die vragen gaan naar de grootste leesvaardigheid van dit niveau
   const klein=soorten.filter(s=>pools[s].length&&pools[s].length<3), groot=soorten.filter(s=>s!=='woordlezen'&&pools[s].length>=3).sort((a,b)=>pools[b].length-pools[a].length)[0];
   if(groot) klein.filter(s=>s!=='woordlezen').forEach(s=>{ pools[groot].push(...pools[s]); pools[s]=[] });
   soorten.forEach(s=>{
    const pool=pools[s];
    if(!pool.length) return;
    L({id:`L${niv}.${s}`,niv,dom:'L',sub:s,naam:LEESNAAM[s],uitleg:LEESUITLEG[s],ctx:true,
      gen:r=>{ const p=r.pick(pool); return {tid:p.t.id,q:p.q} },
      tekst:v=>{ const t=TEKSTEN.find(x=>x.id===v.tid); return t.tekst.length?tekstHtml(t,niv>=5):'' },
      vraag:v=>v.q.vraag,
      opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||(s==='letterlijk'?'Dat staat niet in de tekst. Zoek terug.':s==='afleiden'?'Daar is in de tekst geen aanwijzing voor.':''),f[2]||({letterlijk:'letterlijk',afleiden:'afleiden',hoofdzaak:'hoofdzaak',verbanden:'verband',kritisch:'mening',woordlezen:'letterlijk'})[s]])),
      goedUitleg:v=>v.q.uitleg});
   });
  }
}

// ===== Engels op Niveau: fabrieken voor Engelse leerdoelen =====
// Taal in de opgaven: uitleg en vragen in het Nederlands, Engels in een element met lang="en". Dat regelt de stem
// (Nederlands of Brits Engels) en helpt schermlezers. Notatie in de lijsten:
//   [[tekst]]  Engels midden in een Nederlandse zin
//   @tekst     de hele tekst is Engels
// Bij leerdoelen met optEN:true zijn alle antwoordopties Engels (grammatica, woorden vertalen).
const E = s => `<span lang="en">${s}</span>`;
const enM = s => { if(s==null) return s; s=String(s); if(s.charAt(0)==='@') return E(s.slice(1).replace(/\[\[|\]\]/g,'')); return s.replace(/\[\[([^\]]+)\]\]/g,(m,x)=>E(x)) };
const enKaal = s => String(s==null?'':s).replace(/^@/,'').replace(/\[\[|\]\]/g,'');
const heeftEN = s => /lang="en"/.test(String(s));
// optie als Engels tonen (tenzij hij al gemarkeerd is)
const optE = (t,en) => { t=String(t); if(heeftEN(t)) return t; if(t.charAt(0)==='@') return enM(t); return en?E(t):enM(t) };

// Maakt van een leerdoel (uit de algemene fabrieken) een Engels leerdoel: markeringen worden lang="en",
// open antwoorden en fouten krijgen de kale tekst.
function EN(ld,optEN){
  if(!ld||ld._en) return ld; ld._en=true; optEN=optEN!==undefined?optEN:!!ld.optEN;
  if(typeof ld.uitleg==='string') ld.uitleg=enM(ld.uitleg);
  const w=(k,f)=>{ if(typeof ld[k]==='function'){ const o=ld[k]; ld[k]=function(){ return f(o.apply(this,arguments),...arguments) } } };
  w('vraag',x=>enM(x));
  w('goedUitleg',x=>enM(x));
  w('opties',x=>x.map(o=>[optE(o[0],optEN),o[1],o[2]?enM(o[2]):o[2],o[3]]));
  w('antw',x=>enKaal(x));
  w('fouten',x=>x.map(f=>[enKaal(f[0]),f[1]?enM(f[1]):f[1],f[2]]));
  w('alt',x=>x.map(enKaal));
  return ld;
}

// ---------- meerkeuze en open, Engels ----------
// PE: meerkeuze. regel: 'vraag|goed|fout§feedback|…|uitleg:…' (zoals P). def.opdracht staat boven de vraag.
const punt=s=>/[.!?…]$/.test(s)?s:s+'.';   // zin netjes met één punt afsluiten
const opdrEN=(def,v)=>`${def.opdracht&&def.opdracht!==v.vraag?def.opdracht+'<br>':''}${enM(v.vraag)}`;   // opdracht niet herhalen als de regel dezelfde vraag heeft
function PE(def,regels){ const ld=P(Object.assign({},def,{vraag:v=>opdrEN(def,v)}),regels); return EN(ld,def.optEN) }
// POE: meerkeuze én zelf typen (het goede antwoord is het getypte antwoord)
function POE(def,regels){ const ld=PO(Object.assign({},def,{vraag:v=>opdrEN(def,v)}),regels); return EN(ld,def.optEN!==false) }

// ---------- woordenschat ----------
// regel: 'woord|betekenis in het Nederlands|voorbeeldzin met ~|plaatje (emoji)|synoniem|tegenstelling'
// Niveau 1–2: alleen horen (het woord wordt uitgesproken, de leerling kiest het plaatje). Geen Engels in beeld.
// Vanaf niveau 3: betekenis (Engels → Nederlands), zelf het Engelse woord (Nederlands → Engels), woord in de zin,
// en vanaf niveau 6 synoniemen en tegenstellingen.
function parseWoordEN(x){ const [w,bet,zin,pic,syn,teg]=x.split('|').map(y=>(y||'').trim()); return {w,bet,zin,pic,syn,teg} }
// alle synoniemparen uit alle woordlijsten: een synoniem uit een ander thema is ook geen foute keuze (rubbish ≈ waste)
const SYN_EN={}; const synEN=(a,b)=>{ (SYN_EN[a]=SYN_EN[a]||new Set()).add(b); (SYN_EN[b]=SYN_EN[b]||new Set()).add(a) };
const synVan=w=>SYN_EN[w]||new Set();
const WT_BESTAAND=[];   // alle woordlijsten van de leerdoelen, ook voor de woordtrainer (woordtrainer.js)
function woordenEN(niv,thema,naam,regels){
  const lijst=regels.map(parseWoordEN); const id=`W${niv}.${thema}`; WT_BESTAAND.push({niv,thema,naam,lijst});
  lijst.forEach(e=>{ if(e.syn) synEN(e.w,e.syn) });
  // betekenisdelen ('wedstrijd, competitie' -> ['wedstrijd','competitie']): woorden die een betekenis delen zijn geen foute keuze
  const delen=e=>e.bet.split(/,\s*|\s*\/\s*|\s*;\s*/).map(x=>x.trim().toLowerCase()).filter(Boolean);
  const deeltBet=(a,b)=>{ const p=delen(a); return delen(b).some(x=>p.includes(x)) };
  const anderen=(r,e,veld,n=3)=>r.shuffle(lijst.filter(x=>x!==e&&x[veld]&&x[veld]!==e[veld]&&x.w!==e.w&&!deeltBet(x,e)&&x.w!==e.syn&&x.syn!==e.w&&!synVan(e.w).has(x.w))).slice(0,n).map(x=>x[veld]);
  // ook goed bij zelf typen: het synoniem en woorden uit de lijst met dezelfde betekenis
  const ookGoed=e=>[...new Set([e.syn].concat(lijst.filter(x=>x!==e&&x.w!==e.w&&deeltBet(x,e)).map(x=>x.w)).filter(x=>x&&x!==e.w))];
  const plaatje=e=>`<span class="plaatje" aria-hidden="true">${e.pic||''}</span> ${esc(e.bet)}`;
  if(niv<=2){
    L({id:id+'.horen',niv,dom:'W',sub:'betekenis',naam:`${naam}: luister en kies`,
      uitleg:'Luister goed naar het Engelse woord. Druk nog een keer op 🔊 als je het niet zeker weet. Kies dan het plaatje dat erbij hoort.',
      gen:r=>{ const e=r.pick(lijst); return {e,f:r.shuffle(lijst.filter(x=>x!==e&&x.bet!==e.bet)).slice(0,3)} },
      dictee:v=>v.e.w,
      vraag:()=>'🎧 Luister. Welk plaatje hoort bij het Engelse woord?',
      opties:v=>[[plaatje(v.e),true]].concat(v.f.map(x=>[plaatje(x),false,`Luister nog een keer. Het woord betekent: ${esc(v.e.bet)} ${v.e.pic||''}.`,'woord'])),
      goedUitleg:v=>`Goed: ${esc(v.e.bet)} ${v.e.pic||''}`, lijst});
    const metZin=lijst.filter(x=>x.zin);
    if(metZin.length>=4) L({id:id+'.zin',niv,dom:'W',sub:'context',naam:`${naam}: in een zinnetje`,
      uitleg:'Je hoort een kort Engels zinnetje. Luister naar het woord dat je kent en kies het plaatje.',
      gen:r=>{ const e=r.pick(metZin); return {e,f:r.shuffle(lijst.filter(x=>x!==e&&x.bet!==e.bet)).slice(0,3)} },
      dictee:v=>v.e.zin.replace('~',v.e.w),
      vraag:()=>'🎧 Luister naar het zinnetje. Welk plaatje hoort erbij?',
      opties:v=>[[plaatje(v.e),true]].concat(v.f.map(x=>[plaatje(x),false,`Luister nog een keer. In het zinnetje ging het over: ${esc(v.e.bet)} ${v.e.pic||''}.`,'woord'])),
      goedUitleg:v=>`Goed: ${esc(v.e.bet)} ${v.e.pic||''}`});
    return lijst;
  }
  L({id:id+'.betekenis',niv,dom:'W',sub:'betekenis',naam:`${naam}: wat betekent het?`,flits:true,
    uitleg:'Lees het Engelse woord en zeg het zacht voor jezelf. Lijkt het op een Nederlands woord? Pas op: soms lijkt het erop, maar betekent het iets anders.',
    gen:r=>{ const e=r.pick(lijst); return {e,f:anderen(r,e,'bet')} },
    vraag:v=>`Wat betekent ${E('<b>'+esc(v.e.w)+'</b>')}?`,
    dictee:v=>niv<=4?v.e.w:'',
    opties:v=>[[`${v.e.pic&&niv<=5?v.e.pic+' ':''}${esc(v.e.bet)}`,true]].concat(v.f.map(b=>[esc(b),false,`Dat is een ander woord. ${E(esc(v.e.w))} betekent: ${esc(v.e.bet)}.`,'woord'])),
    koppel:(v,r)=>({vraag:'Koppel elk Engels woord aan de betekenis.',paren:r.shuffle(lijst).slice(0,4).map(x=>[E(esc(x.w)),esc(x.bet)])}),
    goedUitleg:v=>v.e.zin?E(esc(v.e.zin.replace('~',v.e.w))):''});
  L({id:id+'.vertalen',niv,dom:'W',sub:'vertalen',naam:`${naam}: zeg het in het Engels`,flits:true,
    uitleg:'Bedenk eerst hoe je het woord uitspreekt. Schrijf het dan letter voor letter op. Engelse woorden schrijf je vaak anders dan je ze hoort: leer het woordbeeld.',
    gen:r=>{ const e=r.pick(lijst); return {e,f:anderen(r,e,'w')} },
    vraag:v=>`Wat is <b>${esc(v.e.bet)}</b> in het Engels?${v.e.pic&&niv<=5?' '+v.e.pic:''}`,
    opties:v=>[[E(esc(v.e.w)),true]].concat(v.f.map(x=>[E(esc(x)),false,`${E(esc(x))} is een ander woord. ${esc(v.e.bet)} = ${E(esc(v.e.w))}.`,'woord'])),
    antw:v=>v.e.w, alt:v=>ookGoed(v.e),
    fouten:v=>v.f.map(x=>[x,`${x} is een ander woord. ${esc(v.e.bet)} = ${E(esc(v.e.w))}.`,'woord']),
    goedUitleg:v=>v.e.zin?E(esc(v.e.zin.replace('~',v.e.w))):''});
  const metZin=lijst.filter(x=>x.zin&&x.zin.includes('~'));
  if(niv>=4&&metZin.length>=4) L({id:id+'.context',niv,dom:'W',sub:'context',naam:`${naam}: het goede woord in de zin`,
    uitleg:'Lees de hele Engelse zin. Waar gaat hij over? Welk woord past daar? De eerste letter en de Nederlandse betekenis staan er al.',
    gen:r=>{ const e=r.pick(metZin); return {e,f:anderen(r,e,'w')} },
    // de Nederlandse betekenis erbij: anders passen vaak meer woorden (I a… with you: agree, am, …)
    vraag:v=>`Welk Engels woord past op de open plek? Het betekent: <b>${esc(v.e.bet)}</b>.<br>${E(esc(v.e.zin).replace('~',`<span class="gat">${esc(v.e.w[0])}…</span>`))}`,
    opties:v=>[[E(esc(v.e.w)),true]].concat(v.f.map(x=>[E(esc(x)),false,`${E(esc(x))} past hier niet. Het goede woord betekent: ${esc(v.e.bet)}.`,'woord'])),
    antw:v=>v.e.w, alt:v=>ookGoed(v.e).filter(x=>x[0].toLowerCase()===v.e.w[0].toLowerCase()&&!/\s/.test(x)===!/\s/.test(v.e.w)),
    fouten:v=>v.f.map(x=>[x,`${x} past hier niet. Het goede woord betekent: ${esc(v.e.bet)}.`,'woord']),
    goedUitleg:v=>`${E(esc(v.e.w))} = ${esc(v.e.bet)}.`});
  const rel=lijst.filter(x=>x.syn||x.teg);
  if(niv>=5&&rel.length>=4) L({id:id+'.relaties',niv,dom:'W',sub:'relaties',naam:`${naam}: hetzelfde of het tegenovergestelde`,flits:true,
    uitleg:'Een synoniem betekent (bijna) hetzelfde, een tegenstelling het omgekeerde. Zet het woord in een zin: klopt de zin nog, of zegt hij nu het omgekeerde?',
    gen:r=>{ const e=r.pick(rel); const soort=e.syn&&(!e.teg||r.ja())?'syn':'teg'; const pool=lijst.filter(x=>x!==e&&!deeltBet(x,e)).flatMap(x=>[x.w,x.syn,x.teg]).filter(x=>x&&x!==e[soort]&&x!==e.w&&x!==e.syn&&x!==e.teg&&!synVan(e.w).has(x)&&!(soort==='syn'&&synVan(e.syn).has(x))); return {e,soort,f:r.shuffle([...new Set(pool)]).slice(0,3)} },
    vraag:v=>v.soort==='syn'?`Welk woord betekent ongeveer hetzelfde als ${E('<b>'+esc(v.e.w)+'</b>')}?`:`Wat is het tegenovergestelde van ${E('<b>'+esc(v.e.w)+'</b>')}?`,
    opties:v=>[[E(esc(v.e[v.soort])),true]].concat(v.f.map(x=>[E(esc(x)),false,`${E(esc(v.e.w))} betekent: ${esc(v.e.bet)}. ${E(esc(x))} past daar niet bij.`,'woord'])),
    goedUitleg:v=>`${E(esc(v.e.w))} (${esc(v.e.bet)}) ${v.soort==='syn'?'≈':'↔'} ${E(esc(v.e[v.soort]))}`});
  return lijst;
}

// ---------- luisteren ----------
// Fragmenten worden voorgelezen met de Britse stem; de tekst staat niet in beeld (pas na het antwoord, onder "Lees wat je hoorde").
// fragment: {titel, soort, tekst (Engels), vragen:['vraag|goed|fout§feedback|…'], sub (optioneel)}
const LUISTERUITLEG_EN={
  laag:'Luister naar het hele stukje. Je hoeft niet elk woord te verstaan: let op de woorden die je kent. Druk op "Luister nog een keer" als je het niet zeker weet.',
  midden:'Lees eerst de vraag. Luister dan gericht naar dat stukje. Let op woorden als but, because en so: die vertellen hoe het verhaal loopt.',
  hoog:'Lees eerst de vragen. Luister naar de opbouw: wat is de hoofdzaak, welke argumenten hoor je, en wat is de toon (serieus, grappig, kritisch)? Bij twijfel: luister nog een keer naar het begin en het eind.'
};
function luisterEN(niv,sub,naam,fragmenten,extra={}){
  const pool=[]; fragmenten.forEach(f=>f.vragen.forEach(q=>pool.push({f,q:parseMC(q)})));
  return EN(L(Object.assign({id:`K${niv}.${sub}`,niv,dom:'K',sub,naam,ctx:niv>=7,
    uitleg:niv<=4?LUISTERUITLEG_EN.laag:niv<=8?LUISTERUITLEG_EN.midden:LUISTERUITLEG_EN.hoog,
    gen:r=>{ const p=r.pick(pool); return {fi:fragmenten.indexOf(p.f),q:p.q} },
    dictee:v=>fragmenten[v.fi].tekst,
    vraag:v=>`🎧 <b>${esc(fragmenten[v.fi].titel)}</b> <span class="zacht klein">(${esc(fragmenten[v.fi].soort)})</span><br>${v.q.vraag}`,
    opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||'Luister nog een keer naar dat stukje.',f[2]||'luisteren'])),
    goedUitleg:v=>(v.q.uitleg?enM(v.q.uitleg)+' ':'')+(niv>=3?`<details><summary>Lees wat je hoorde</summary><p lang="en">${esc(fragmenten[v.fi].tekst)}</p></details>`:''),
    pool},extra)));
}
// korte zinnen of opdrachten horen en het plaatje of de betekenis kiezen. regel: 'Engelse zin|goed|fout|fout|fout'
function luisterZinnen(niv,sub,naam,regels,extra={}){
  // regel mag na de zin een eigen vraag hebben: 'Engelse zin|?Hoeveel snoepjes zijn er?|goed|fout…' (eenduidiger dan "Wat hoor je?")
  const pool=regels.map(x=>{ const [zin,...rest]=x.split('|'); const vr=rest[0]&&rest[0].trim().charAt(0)==='?'?rest.shift().trim().slice(1):''; return Object.assign({zin:zin.trim(),vr},parseMC('vraag|'+rest.join('|'))) });
  return EN(L(Object.assign({id:`K${niv}.${sub}`,niv,dom:'K',sub,naam,
    uitleg:niv<=4?LUISTERUITLEG_EN.laag:LUISTERUITLEG_EN.midden,
    gen:r=>Object.assign({},r.pick(pool)),
    dictee:v=>v.zin,
    vraag:v=>v&&v.vr?'🎧 Luister. '+v.vr:(extra.opdracht||'🎧 Luister. Wat hoort erbij?'),
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>[f[0],false,f[1]||'Luister nog een keer.',f[2]||'luisteren'])),
    goedUitleg:v=>(v.uitleg?enM(v.uitleg)+' ':'')+(niv>=3?`Je hoorde: ${E(esc(v.zin))}`:''),
    pool},extra)));
}

// ---------- spreken: nazeggen (microfoon) met meerkeuze als het niet kan ----------
// regel: 'Engelse zin|betekenis in het Nederlands|ook goed (andere uitspraakvorm; met ;)'
function nazeggen(niv,thema,naam,regels){
  const lijst=regels.map(x=>{ const [en,nl,ook]=x.split('|').map(y=>(y||'').trim()); return {en,nl,ook:ook?ook.split(';').map(y=>y.trim()):[]} });
  return L({id:`M${niv}.${thema}`,niv,dom:'M',sub:'nazeggen',naam,
    uitleg:'Luister goed naar de Engelse stem. Zeg het daarna hardop na, rustig en duidelijk. Let op klanken die het Nederlands niet heeft, zoals de th in [[thank you]] en de w in [[water]].',
    gen:r=>{ const e=r.pick(lijst); return {e,f:r.shuffle(lijst.filter(x=>x!==e&&x.nl!==e.nl)).slice(0,3)} },
    dictee:v=>v.e.en,
    zeg:v=>({opdracht:'🎧 Luister en zeg het na in het Engels.',toon:niv>=3?v.e.en:'',nl:`Het betekent: ${esc(v.e.nl)}`,horen:v.e.en,doel:v.e.en,ook:v.e.ook}),
    vraag:()=>'🎧 Luister. Wat betekent dit?',
    opties:v=>[[esc(v.e.nl),true]].concat(v.f.map(x=>[esc(x.nl),false,niv<=2?`Luister nog een keer. Het betekent: ${punt(esc(v.e.nl))}`:`Je hoorde: ${E(esc(v.e.en))} Dat betekent: ${punt(esc(v.e.nl))}`,'luisteren'])),
    goedUitleg:v=>niv<=2?`Het betekent: ${esc(v.e.nl)}`:`${E(esc(v.e.en))} = ${esc(v.e.nl)}`});
}

// ---------- spelling: hoor het woord en schrijf het (dictee) ----------
// regel: 'woord|Engelse zin met ~|fout,fout,fout|tip (optioneel)'
function spellingEN(niv,thema,naam,uitleg,regels){
  const lijst=regels.map(x=>{ const [w,zin,f,tip]=x.split('|').map(y=>(y||'').trim()); return {w,zin,f:f?f.split(',').map(y=>y.trim()).filter(Boolean):[],tip:tip||''} });
  return L({id:`G${niv}.${thema}`,niv,dom:'G',sub:'spelling',naam,uitleg:enM(uitleg),flits:true,hoofd:lijst.some(x=>/[A-Z]/.test(x.w)),
    gen:r=>Object.assign({},r.pick(lijst)),
    vraag:v=>`🎧 Luister en schrijf het Engelse woord.<br>${E(esc(v.zin).replace('~','<span class="gat"></span>'))}`,
    dictee:v=>`${v.w}. ${v.zin.replace('~',v.w)}`,
    antw:v=>v.w,
    fouten:v=>v.f.map(x=>[x,`Zo schrijf je het niet. Het is ${E('<b>'+esc(v.w)+'</b>')}.${v.tip?' '+enM(v.tip):''}`,'spelling']),
    opties:v=>[[E(esc(v.w)),true]].concat(v.f.slice(0,3).map(x=>[E(esc(x)),false,`Het is ${E('<b>'+esc(v.w)+'</b>')}.${v.tip?' '+enM(v.tip):''}`,'spelling'])),
    goedUitleg:v=>v.tip?enM(v.tip):E(esc(v.zin.replace('~',v.w))), lijst});
}
// in meerkeuze bij spelling: welk woord is goed geschreven? (dan geen dictee, het woord staat in de opties)
const _maakItemSpEN=maakItem;
maakItem=function(id,opt={}){ const it=_maakItemSpEN(id,opt); const ld=LD[id]; if(ld&&ld.dom==='G'&&ld.sub==='spelling'&&ld.lijst&&it.vorm==='mc'){ it.vraag=`Welk woord is goed geschreven?<br>${E(esc(it.v.zin).replace('~','<span class="gat"></span>'))}`; it.dictee=it.v.zin.replace('~',it.v.w) } return it };

// ---------- Saboteur, volgorde en drie antwoorden vergelijken, in het Engels ----------
function SBE(def,regels){
  const ld=SB(Object.assign({vrij:false},def),regels);
  ld.vraag=v=>`${v.intro}<br>${v.zinnen.map((z,i)=>`<span class="nr">${i+1}</span>${E(esc(z))}`).join('<br>')}<br><b>In welke zin staat een fout?</b>`;
  const s=ld.sab; ld.sab=v=>{ const x=s(v); x.stappen=x.stappen.map(E); x.goed=x.goed.map(E); x.uitleg=enM(x.uitleg); x.vraag=`Hoe moet ${E('"'+esc(v.fw)+'"')} wel?`; return x };
  const o=ld.opties; ld.opties=v=>o(v).map(x=>[x[0],x[1],x[2]?enM(x[2]):x[2],x[3]]);
  const g=ld.goedUitleg; ld.goedUitleg=v=>enM(g(v));
  return ld;
}
function VGE(def,regels){
  const ld=VG(def,regels);
  ld.vraag=v=>`${v.vraag}<br>${RNG(v.delen.join('').length).shuffle(v.delen).map(d=>`• ${E(esc(d))}`).join('<br>')}<br><b>Wat komt eerst?</b>`;
  const o=ld.opties; ld.opties=v=>o(v).map(x=>[E(x[0]),x[1],x[2],x[3]]);
  const vo=ld.volg; ld.volg=v=>{ const x=vo(v); x.delen=x.delen.map(E); return x };
  return ld;
}
function V3E(def,regels){
  const ld=V3(def,regels);
  const o=ld.opties; ld.opties=v=>o(v).map(x=>[E(x[0]),x[1],x[2]?enM(x[2]):x[2],x[3]]);
  const t=ld.v3; ld.v3=v=>{ const x=t(v); x.goed=E(x.goed); x.bijna=E(x.bijna); x.fout=E(x.fout); x.vraag=enM(x.vraag); x.kijkwijzer=x.kijkwijzer.map(enM); return x };
  const vr=ld.vraag; ld.vraag=v=>enM(vr(v));
  const tk=ld.tekst; ld.tekst=v=>{ const h=tk(v); return h?`<div lang="en">${h}</div>`:'' };
  const g=ld.goedUitleg; ld.goedUitleg=v=>enM(g(v));
  return ld;
}

// ---------- lezen: Engelse teksten met vragen (vragen in het Nederlands, Engels waar dat het examen ook doet) ----------
// TEKST(niv,{titel, tekst:[alinea's], vragen:[[soort, vraag, goed, fout§feedback, …, 'uitleg:…'], …], bron?})
// soort: woordlezen, letterlijk, afleiden, hoofdzaak, verbanden, kritisch, fictie
const LEESNAAM_EN={woordlezen:'Woorden en zinnen lezen',letterlijk:'Wat staat er in de tekst?',afleiden:'Tussen de regels lezen',hoofdzaak:'Onderwerp, hoofdgedachte en opbouw',verbanden:'Signaalwoorden en verwijswoorden',kritisch:'Doel, mening en argumenten',fictie:'Verhalen, gedichten en literatuur'};
const LEESUITLEG_EN={
  woordlezen:'Lees het woord of zinnetje rustig. Kijk naar het plaatje en naar woorden die je al kent.',
  letterlijk:'Lees eerst de vraag. Zoek in de tekst het stukje waar het over gaat (kijk naar namen, getallen en woorden uit de vraag). Je hoeft niet elk woord te kennen.',
  afleiden:'Het antwoord staat er niet letterlijk. Zoek aanwijzingen in de tekst en kies het antwoord dat je met de tekst kunt bewijzen.',
  hoofdzaak:'Kijk naar de titel, de eerste en de laatste alinea en de eerste zin van elke alinea. Het onderwerp is waar de hele tekst over gaat; een antwoord dat maar bij één alinea past, is een detail.',
  verbanden:'Signaalwoorden laten het verband zien: [[but, however, although]] (tegenstelling), [[because, since]] (reden), [[so, therefore, as a result]] (gevolg), [[for example, such as]] (voorbeeld), [[moreover, in addition]] (aanvulling). Verwijswoorden ([[it, they, this, which]]) verwijzen terug: zoek waarnaar.',
  kritisch:'Vraag je af waarom de schrijver dit schreef: informeren, overtuigen, amuseren of waarschuwen? Let op woorden die een mening of toon laten zien ([[surely, absurd, sadly, of course]]). Een standpunt is wat de schrijver vindt, een argument is de reden.',
  fictie:'Bij een verhaal of gedicht: wie zijn de personages, wat willen ze, wat is het probleem? Let op hoe iemand zich voelt (dat staat er vaak niet letterlijk) en op beeldspraak.'
};
const TEKSTEN_EN=[];
function TEKSTEN_EN_tel(niv){ return TEKSTEN_EN.filter(x=>x.niv===niv).length }
function TEKSTE(niv,t){ t.niv=niv; t.id='e'+niv+'.'+(TEKSTEN_EN_tel(niv)+1); TEKSTEN_EN.push(t); if(typeof TEKSTEN!=='undefined') TEKSTEN.push(t); return t }
function tekstHtmlEN(t,nummer){ return `<div lang="en"><h4>${esc(t.titel)}</h4>${t.tekst.map((a,i)=>`<p>${nummer&&t.tekst.length>2?`<span class="nr">${i+1}</span>`:''}${a}</p>`).join('')}</div>${t.bron?`<p class="zacht klein">${esc(t.bron)}</p>`:''}` }
function leesLeerdoelenEN(){
  const soorten=['woordlezen','letterlijk','afleiden','hoofdzaak','verbanden','kritisch','fictie'];
  for(let niv=1;niv<=12;niv++){
   const pools={}; soorten.forEach(s=>pools[s]=[]);
   TEKSTEN_EN.filter(t=>t.niv===niv).forEach(t=>t.vragen.forEach(q=>{ const s=t.fictie&&q[0]!=='woordlezen'?'fictie':q[0]; pools[s].push({t,q:parseMC(q.slice(1).join('|'))}) }));
   const klein=soorten.filter(s=>pools[s].length&&pools[s].length<3), groot=soorten.filter(s=>s!=='woordlezen'&&s!=='fictie'&&pools[s].length>=3).sort((a,b)=>pools[b].length-pools[a].length)[0];
   if(groot) klein.filter(s=>s!=='woordlezen').forEach(s=>{ pools[groot].push(...pools[s]); pools[s]=[] });
   soorten.forEach(s=>{
    const pool=pools[s]; if(!pool.length) return;
    EN(L({id:`L${niv}.${s}`,niv,dom:'L',sub:s,naam:LEESNAAM_EN[s],uitleg:LEESUITLEG_EN[s],ctx:true,
      gen:r=>{ const p=r.pick(pool); return {tid:p.t.id,q:p.q} },
      tekst:v=>{ const t=TEKSTEN_EN.find(x=>x.id===v.tid); return t.tekst.length?tekstHtmlEN(t,niv>=7):'' },
      vraag:v=>v.q.vraag,
      opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||(s==='letterlijk'?'Dat staat niet in de tekst. Zoek terug.':s==='afleiden'?'Daar is in de tekst geen aanwijzing voor.':''),f[2]||({letterlijk:'letterlijk',afleiden:'afleiden',hoofdzaak:'hoofdzaak',verbanden:'verband',kritisch:'mening',woordlezen:'letterlijk',fictie:'afleiden'})[s]])),
      goedUitleg:v=>v.q.uitleg}));
   });
  }
}

// ---------- spreken in situaties: wat zeg je? (meerkeuze, of met de microfoon zelf zeggen) ----------
// regel: 'situatie in het Nederlands, met [[wat je hoort]]|goed antwoord (ook goed: " / ")|fout§feedback|fout|fout|uitleg:…'
// Wat tussen [[ ]] staat, hoort de leerling ook (Britse stem). Met de microfoon zegt de leerling het antwoord zelf;
// tot en met niveau 4 staat het goede antwoord als steun in beeld (dan is het hardop lezen en nazeggen).
const hoorDeel = s => (String(s).match(/\[\[([^\]]+)\]\]/g)||[]).map(x=>x.slice(2,-2)).join(' ');
function zegEN(def,regels){
  const alg=regels.filter(x=>/^uitleg:/.test(x)).map(x=>x.slice(7).trim()).join(' ');
  const pool=regels.filter(x=>!/^uitleg:/.test(x)).map(x=>{ const q=parseMC(x); const [g,...ook]=q.goed.split(' / ').map(y=>y.trim()); q.goed=g; q.ook=ook; if(!q.uitleg) q.uitleg=alg; return q });
  const opdr=def.opdracht||'Wat zeg je?';
  const ld=L(Object.assign({sub:'reageren',uitleg:'Lees of luister goed: wie praat er, en wat wil die persoon? Kies een antwoord dat past bij de vraag én bij de situatie (vriendelijk, beleefd). Zeg het daarna hardop.',
    gen:r=>Object.assign({},r.pick(pool)),
    dictee:v=>hoorDeel(v.vraag),
    vraag:v=>`${opdr}<br>${enM(v.vraag)}`,
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>[f[0],false,f[1]||'Dit past niet bij de situatie of de vraag.',f[2]||def.tag||'reageren'])),
    goedUitleg:v=>enM(v.uitleg||''),
    zeg:v=>({opdracht:'🗣️ '+opdr+' Zeg het hardop in het Engels.',toon:def.niv<=4?v.goed:'',nl:enM(v.vraag),horen:hoorDeel(v.vraag),doel:v.goed,ook:v.ook}),
    pool},def));
  return EN(ld,true);
}
// grammatica en woordgebruik: meerkeuze (PG) of meerkeuze + zelf typen (PGO), opties Engels
const PG = (def,regels) => PE(Object.assign({optEN:true},def),regels);
const PGO = (def,regels) => POE(Object.assign({optEN:true},def),regels);

// ===== Niveau 1 en 2 (groep 3 en 4, pre-A1): alleen luisteren en nazeggen, geen Engels in beeld =====
// Kerndoel po: kinderen maken spelenderwijs kennis met Engels. Ze verstaan losse woorden en korte opdrachten
// en zeggen woorden en vaste zinnetjes na. Lezen en schrijven in het Engels begint op niveau 3.

// ---------- Niveau 1: woordenschat ----------
woordenEN(1,'kleuren','Kleuren',[
  'red|rood|My ball is ~.|🔴','blue|blauw|The sky is ~.|🔵','green|groen|The grass is ~.|🟢','yellow|geel|The sun is ~.|🟡',
  'orange|oranje|I like ~.|🟠','purple|paars|My bag is ~.|🟣','black|zwart|The cat is ~.|⚫','white|wit|The snow is ~.|⚪',
  'brown|bruin|The dog is ~.|🟤','pink|roze|The pig is ~.|🩷']);
woordenEN(1,'dieren','Dieren',[
  'cat|kat|Look, a ~!|🐱','dog|hond|I have a ~.|🐶','bird|vogel|The ~ can fly.|🐦','fish|vis|The ~ can swim.|🐟',
  'horse|paard|I can ride a ~.|🐴','cow|koe|The ~ says moo.|🐮','pig|varken|The ~ is pink.|🐷','rabbit|konijn|My ~ can jump.|🐰',
  'duck|eend|The ~ is in the water.|🦆','mouse|muis|A little ~!|🐭']);
woordenEN(1,'getallen','Getallen tot tien',[
  'one|een (1)|I have ~ nose.|1️⃣','two|twee (2)|I have ~ eyes.|2️⃣','three|drie (3)|~ little cats.|3️⃣','four|vier (4)|A dog has ~ legs.|4️⃣',
  'five|vijf (5)|I have ~ fingers.|5️⃣','six|zes (6)|I am ~.|6️⃣','seven|zeven (7)|I am ~ years old.|7️⃣','eight|acht (8)|~ birds in a tree.|8️⃣',
  'nine|negen (9)|~ red apples.|9️⃣','ten|tien (10)|Count to ~!|🔟']);

// ---------- Niveau 1: luisteren ----------
luisterZinnen(1,'opdrachten','Opdrachten in de klas',[
  'Stand up, please.|🧍 opstaan|🪑 gaan zitten|👏 in je handen klappen|🤫 stil zijn',
  'Sit down, please.|🪑 gaan zitten|🧍 opstaan|🦘 springen|👋 zwaaien',
  'Clap your hands.|👏 in je handen klappen|👋 zwaaien|🦘 springen|🧍 opstaan',
  'Wave goodbye.|👋 zwaaien|👏 in je handen klappen|🪑 gaan zitten|🤫 stil zijn',
  'Jump!|🦘 springen|🪑 gaan zitten|👋 zwaaien|👂 luisteren',
  'Be quiet, please.|🤫 stil zijn|🦘 springen|👏 in je handen klappen|🧍 opstaan',
  'Listen!|👂 luisteren|👀 kijken|🦘 springen|👋 zwaaien',
  'Look at me.|👀 naar de juf of meester kijken|👂 luisteren|🪑 gaan zitten|👏 in je handen klappen',
  'Turn around.|🔄 omdraaien|🦘 springen|🧍 opstaan|🤫 stil zijn'],{opdracht:'🎧 Luister. Wat moet je doen?'});
luisterZinnen(1,'woorden','Mijn lichaam',[
  'This is my nose.|👃 neus|👂 oor|👁️ oog|👄 mond',
  'This is my ear.|👂 oor|👃 neus|✋ hand|🦶 voet',
  'These are my eyes.|👀 ogen|👂 oren|🦵 benen|✋ handen',
  'This is my mouth.|👄 mond|👃 neus|👁️ oog|🦶 voet',
  'This is my hand.|✋ hand|🦶 voet|👂 oor|👄 mond',
  'This is my foot.|🦶 voet|✋ hand|👃 neus|👁️ oog',
  'Touch your head.|🙆 hoofd|🦵 been|✋ hand|👂 oor',
  'Touch your legs.|🦵 benen|🙆 hoofd|👀 ogen|👄 mond'],{opdracht:'🎧 Luister. Over welk deel van je lichaam gaat het?'});
luisterEN(1,'verhaal','Korte verhaaltjes',[
  {titel:'Tom en zijn huisdier',soort:'verhaaltje',tekst:'Hello! I am Tom. I have a dog. My dog is brown. His name is Max. Max can jump!',
   vragen:['Welk dier heeft Tom?|🐶 een hond|🐱 een kat|🐟 een vis|🐰 een konijn','Welke kleur heeft het dier?|🟤 bruin|⚫ zwart|⚪ wit|🔴 rood','Wat kan Max?|🦘 springen|🐟 zwemmen|🐦 vliegen|🎤 zingen']},
  {titel:'Op de boerderij',soort:'verhaaltje',tekst:'Look! A farm. I see a cow. I see a pig. The pig is pink. And I see three ducks.',
   vragen:['Hoeveel eenden zie je?|3️⃣ drie|1️⃣ één|5️⃣ vijf|🔟 tien','Welke kleur heeft het varken?|🩷 roze|🟤 bruin|⚫ zwart|🟢 groen','Waar zijn de dieren?|🚜 op de boerderij|🏫 op school|🏖️ op het strand|🏠 in de keuken']},
  {titel:'Mia is jarig',soort:'verhaaltje',tekst:'Hi, I am Mia. Today I am seven! I have a cake. The cake is yellow. Happy birthday, Mia!',
   vragen:['Hoe oud is Mia vandaag?|7️⃣ zeven|6️⃣ zes|8️⃣ acht|🔟 tien','Welke kleur heeft de taart?|🟡 geel|🔵 blauw|🟢 groen|🟣 paars','Wat is er vandaag?|🎂 Mia is jarig|🏫 Mia gaat naar school|🐶 Mia krijgt een hond|🌧️ Het regent']}]);

// ---------- Niveau 1: spreken ----------
nazeggen(1,'groeten','Groeten en bedanken',[
  'Hello!|Hallo!|hi','Good morning!|Goedemorgen!','Goodbye!|Dag! Tot ziens!|bye;bye bye','Thank you!|Dank je wel!|thanks',
  'Please.|Alsjeblieft.','My name is Sam.|Ik heet Sam.','How are you?|Hoe gaat het met je?','I am fine.|Het gaat goed met me.|I\'m fine']);
nazeggen(1,'tellen','Tellen en kleuren noemen',[
  'One, two, three!|Een, twee, drie!','Four, five, six!|Vier, vijf, zes!','It is red.|Het is rood.|it\'s red','It is blue.|Het is blauw.|it\'s blue',
  'I like green.|Ik vind groen mooi.','I have a cat.|Ik heb een kat.','Look, a dog!|Kijk, een hond!','I see a fish.|Ik zie een vis.']);
luisterZinnen(1,'reageren','Wat vraagt de juf?',[
  'What is your name?|Hoe heet je?|Hoe oud ben je?|Hoe gaat het met je?|Wat is je lievelingskleur?',
  'How old are you?|Hoe oud ben je?|Hoe heet je?|Waar woon je?|Heb je een huisdier?',
  'How are you?|Hoe gaat het met je?|Hoe oud ben je?|Hoe heet je?|Wat is je lievelingsdier?',
  'What colour is it?|Welke kleur is het?|Hoeveel zijn het er?|Welk dier is het?|Hoe heet je?',
  'How many cats?|Hoeveel katten zijn er?|Welke kleur heeft de kat?|Waar is de kat?|Hoe heet de kat?',
  'Do you have a pet?|Heb je een huisdier?|Hoe oud ben je?|Welke kleur is het?|Hoe gaat het met je?'],
  {id:'M1.reageren',dom:'M',sub:'reageren',opdracht:'🎧 Luister naar de vraag. Wat wil de juf weten?'});

// ---------- Niveau 2: woordenschat ----------
woordenEN(2,'school','In de klas',[
  'pen|pen|I write with a ~.|🖊️','pencil|potlood|Can I have a ~?|✏️','book|boek|Open your ~.|📕','bag|tas|My ~ is heavy.|🎒',
  'chair|stoel|Sit on your ~.|🪑','table|tafel|The book is on the ~.|🟫','scissors|schaar|Cut with the ~.|✂️','ruler|liniaal|Draw a line with your ~.|📏',
  'teacher|juf of meester|Listen to the ~.|🧑‍🏫','computer|computer|Play a game on the ~.|💻']);
woordenEN(2,'familie','Mijn familie',[
  'mother|moeder|This is my ~.|👩','father|vader|My ~ is tall.|👨','sister|zus|My ~ is ten.|👧','brother|broer|My ~ plays football.|👦',
  'baby|baby|The ~ is sleeping.|👶','grandma|oma|I visit my ~.|👵','grandpa|opa|My ~ has a dog.|👴','family|gezin, familie|This is my ~.|👨‍👩‍👧‍👦']);
woordenEN(2,'eten','Eten en drinken',[
  'apple|appel|I eat an ~.|🍎','banana|banaan|The monkey likes a ~.|🍌','bread|brood|I have ~ with cheese.|🍞','milk|melk|A glass of ~, please.|🥛',
  'cheese|kaas|I like ~.|🧀','egg|ei|An ~ for breakfast.|🥚','water|water|I drink ~.|💧','cake|taart|Happy birthday! Have some ~.|🎂',
  'pizza|pizza|We eat ~ on Friday.|🍕','orange juice|sinaasappelsap|A glass of ~.|🧃']);
woordenEN(2,'kleding','Kleren',[
  'shirt|shirt, bloes|My ~ is white.|👕','trousers|lange broek|My ~ are blue.|👖','dress|jurk|A pink ~.|👗','shoes|schoenen|Put on your ~.|👟',
  'hat|hoed, muts|A hat on my head: a ~.|🎩','socks|sokken|Red ~.|🧦','coat|jas|It is cold. Put on your ~.|🧥','scarf|sjaal|A long ~.|🧣']);

// ---------- Niveau 2: luisteren ----------
luisterZinnen(2,'opdrachten','Wat moet je doen?',[
  'Open your book.|📖 je boek openen|📕 je boek dichtdoen|✏️ je potlood pakken|🎒 je tas inpakken',
  'Close your book.|📕 je boek dichtdoen|📖 je boek openen|🖊️ schrijven|✂️ knippen',
  'Take out your pencil.|✏️ je potlood pakken|📏 je liniaal pakken|✂️ je schaar pakken|🎒 je tas pakken',
  'Close the door, please.|🚪 de deur dichtdoen|🪟 het raam opendoen|💡 het licht aandoen|🪑 gaan zitten',
  'Open the window, please.|🪟 het raam opendoen|🚪 de deur dichtdoen|💡 het licht uitdoen|📖 je boek openen',
  'Put your hand up.|✋ je vinger opsteken|👏 klappen|👋 zwaaien|🦶 stampen',
  'Draw a cat.|🐱 een kat tekenen|🐶 een hond tekenen|🐱 een kat kleuren|✂️ een kat knippen',
  'Colour the apple red.|🍎 de appel rood kleuren|🍏 de appel groen kleuren|🍎 een appel tekenen|🍌 de banaan geel kleuren',
  'Point to the door.|👉🚪 naar de deur wijzen|👉🪟 naar het raam wijzen|🚪 de deur openen|👉🪑 naar de stoel wijzen'],{opdracht:'🎧 Luister. Wat moet je doen?'});
luisterZinnen(2,'informatie','Hoeveel en welke?',[
  'I have twelve pencils.|?Hoeveel potloden heeft de spreker?|12 potloden|2 potloden|20 potloden|11 potloden',
  'There are eleven children.|?Hoeveel kinderen zijn er?|11 kinderen|7 kinderen|12 kinderen|1 kind',
  'Sam is eight years old.|?Hoe oud is Sam?|8 jaar|6 jaar|18 jaar|9 jaar',
  'My bag is blue.|?Welke kleur heeft de tas?|🔵 blauw|🔴 rood|🟢 groen|⚫ zwart',
  'I have two brothers.|?Hoeveel broers of zussen heeft de spreker?|2 broers|2 zussen|3 broers|1 broer',
  'My shoes are black.|?Welke kleur hebben de schoenen?|⚫ zwart|🟤 bruin|⚪ wit|🔵 blauw',
  'I like bananas.|?Wat vindt de spreker lekker?|🍌 bananen|🍎 appels|🍞 brood|🧀 kaas',
  'Twenty sweets for the class!|?Hoeveel snoepjes zijn er voor de klas?|20 snoepjes|12 snoepjes|2 snoepjes|10 snoepjes'],{opdracht:'🎧 Luister goed. Wat hoor je?'});
luisterEN(2,'verhaal','Verhaaltjes over thuis en school',[
  {titel:'Lunch met Ben',soort:'verhaaltje',tekst:'This is Ben. Ben is hungry. He has bread with cheese and an apple. He drinks milk. Yummy!',
   vragen:['Wat heeft Ben op zijn brood?|🧀 kaas|🥚 een ei|🍫 chocola|🍓 jam','Wat drinkt Ben?|🥛 melk|💧 water|🧃 sap|🍵 thee','Hoe voelt Ben zich eerst?|🍽️ hij heeft honger|😴 hij is moe|😢 hij is verdrietig|🥶 hij heeft het koud']},
  {titel:'De familie van Lisa',soort:'verhaaltje',tekst:'Hi, I am Lisa. I have a sister and a brother. My sister is a baby. My brother is ten. My grandma lives with us.',
   vragen:['Hoeveel broers heeft Lisa?|1 broer|2 broers|3 broers|geen broers','Wie is nog een baby?|👶 de zus van Lisa|👦 de broer van Lisa|👵 oma|👧 Lisa zelf','Wie woont er ook bij Lisa thuis?|👵 oma|👴 opa|🐶 een hond|👩 een tante']},
  {titel:'Het is koud',soort:'verhaaltje',tekst:'Brrr, it is cold today! Put on your coat. Put on your hat and your scarf. My scarf is red.',
   vragen:['Hoe is het weer?|🥶 koud|☀️ warm|🌧️ het regent|🌬️ het waait hard','Welke kleur heeft de sjaal?|🔴 rood|🔵 blauw|🟡 geel|🟢 groen','Welke kleding hoor je NIET?|🩳 een korte broek|🧥 een jas|🎩 een muts|🧣 een sjaal']}]);

// ---------- Niveau 2: spreken ----------
nazeggen(2,'eten','Iets vragen en zeggen wat je lekker vindt',[
  'Can I have some water, please?|Mag ik wat water, alsjeblieft?|can i have water please','I like pizza.|Ik vind pizza lekker.','I don\'t like cheese.|Ik vind kaas niet lekker.|i do not like cheese',
  'An apple, please.|Een appel, alsjeblieft.','Yes, please.|Ja, graag.','No, thank you.|Nee, dank je.|no thanks','I am hungry.|Ik heb honger.|i\'m hungry','Yummy!|Lekker!']);
nazeggen(2,'mijzelf','Over mezelf vertellen',[
  'I am eight years old.|Ik ben acht jaar.|i\'m eight;i am eight','I have a brother.|Ik heb een broer.','I have a sister.|Ik heb een zus.','My favourite colour is blue.|Mijn lievelingskleur is blauw.|my favorite colour is blue',
  'This is my mum.|Dit is mijn mama.|this is my mom','I live in Holland.|Ik woon in Nederland.|i live in the netherlands','I can swim.|Ik kan zwemmen.','I like football.|Ik vind voetbal leuk.']);
luisterZinnen(2,'reageren','Wat zeg je terug?',[
  'Hello! How are you?|Je zegt dat het goed met je gaat.|Je zegt hoe je heet.|Je zegt hoe oud je bent.|Je zegt dat je honger hebt.',
  'What is your name?|Je zegt hoe je heet.|Je zegt hoe oud je bent.|Je zegt waar je woont.|Je zegt welke kleur je mooi vindt.',
  'How old are you?|Je zegt hoe oud je bent.|Je zegt hoe je heet.|Je zegt hoeveel broers je hebt.|Je zegt dat het goed met je gaat.',
  'Do you like apples?|Je zegt of je appels lekker vindt.|Je zegt hoeveel appels je hebt.|Je vraagt om een appel.|Je zegt welke kleur een appel heeft.',
  'Thank you!|Je zegt: graag gedaan.|Je zegt: tot ziens.|Je zegt hoe je heet.|Je zegt: goedemorgen.',
  'Goodbye!|Je zegt ook gedag.|Je zegt: goedemorgen.|Je zegt: dank je wel.|Je zegt hoe oud je bent.'],
  {id:'M2.reageren',dom:'M',sub:'reageren',opdracht:'🎧 Iemand zegt iets tegen je. Wat zeg je terug?'});

// ===== Niveau 3 en 4 (groep 5 en 6, A1−): eerste woordbeelden, korte zinnen en teksten, to be en have got =====
// Vanaf hier ziet de leerling Engels in beeld. Uitleg en vragen blijven Nederlands.

// ---------- Niveau 3: woordenschat ----------
woordenEN(3,'huis','In huis',[
  'house|huis|I live in a big ~.|🏠','kitchen|keuken|Mum is cooking in the ~.|🍳','bedroom|slaapkamer|My ~ is upstairs.|🛏️','bathroom|badkamer|Wash your hands in the ~.|🛁',
  'garden|tuin|We play in the ~.|🌳','door|deur|Close the ~, please.|🚪','window|raam|Open the ~.|🪟','bed|bed|Go to ~!|🛏️',
  'sofa|bank (om op te zitten)|The cat is on the ~.|🛋️','stairs|trap|Go up the ~.|🪜']);
woordenEN(3,'weer','Dagen en weer',[
  'Monday|maandag|On ~ I go to school.|📅','Wednesday|woensdag|On ~ afternoon I play football.|📅','Saturday|zaterdag|On ~ we go shopping.|📅','Sunday|zondag|On ~ I visit grandma.|📅',
  'sun|zon|The ~ is hot.|☀️','rain|regen|I don\'t like the ~.|🌧️','snow|sneeuw|We play in the ~.|❄️','wind|wind|The ~ is strong today.|🌬️',
  'cloud|wolk|A big grey ~.|☁️','weather|weer|What is the ~ like?|🌦️']);
woordenEN(3,'sport','Sport en spel',[
  'football|voetbal|I play ~ on Saturday.|⚽','swimming|zwemmen|~ is fun in summer.|🏊','ball|bal|Kick the ~!|⚽','bike|fiets|I go to school by ~.|🚲',
  'game|spel, spelletje|Let\'s play a ~.|🎲','team|team, ploeg|We are a good ~.|👥','dance|dansen|I like to ~.|💃','run|rennen|I can ~ fast.|🏃',
  'win|winnen|We always ~!|🏆','park|park|Let\'s go to the ~.|🌳']);

// ---------- Niveau 3: luisteren ----------
luisterZinnen(3,'woorden','Weer en dagen',[
  'It is sunny today.|?Wat voor weer is het?|☀️ zonnig|🌧️ regen|❄️ sneeuw|🌬️ veel wind',
  'It is raining.|?Wat voor weer is het?|🌧️ het regent|☀️ de zon schijnt|❄️ het sneeuwt|☁️ het is bewolkt',
  'Look, it is snowing!|?Wat voor weer is het?|❄️ het sneeuwt|🌧️ het regent|☀️ het is zonnig|🌬️ het waait',
  'It is very windy.|?Wat voor weer is het?|🌬️ het waait hard|☀️ het is warm|❄️ het sneeuwt|🌧️ het regent',
  'Today is Monday.|?Welke dag is het vandaag?|maandag|zondag|woensdag|zaterdag',
  'See you on Friday!|?Op welke dag zien ze elkaar?|vrijdag|maandag|zaterdag|donderdag',
  'My birthday is on Sunday.|?Op welke dag is de spreker jarig?|zondag|zaterdag|maandag|dinsdag',
  'We have swimming on Tuesday.|?Op welke dag is er zwemles?|dinsdag|donderdag|woensdag|zaterdag'],{opdracht:'🎧 Luister. Wat hoor je?'});
luisterZinnen(3,'informatie','Getallen en tijd',[
  'I am eleven years old.|?Hoe oud is de spreker?|11|7|12|17',
  'It is three o\'clock.|?Hoe laat is het?|🕒 3 uur|🕗 8 uur|🕐 1 uur|🕕 6 uur',
  'There are thirty children in my class.|?Hoeveel kinderen zitten er in de klas?|30|13|20|33',
  'My phone number is two, five, nine.|?Welke cijfers hoor je in het telefoonnummer?|2-5-9|2-9-5|5-2-9|2-5-1',
  'The bus comes at eight o\'clock.|?Hoe laat komt de bus?|🕗 8 uur|🕒 3 uur|🕙 10 uur|🕓 4 uur',
  'I have fifteen books.|?Hoeveel boeken heeft de spreker?|15|50|5|16',
  'It costs four pounds.|?Hoeveel kost het?|£4|£14|£40|£2',
  'School starts at half past eight.|?Hoe laat begint de school?|half negen|half acht|negen uur|acht uur'],{opdracht:'🎧 Luister goed. Welk getal of welke tijd hoor je?'});
luisterEN(3,'verhaal','Korte gesprekjes',[
  {titel:'In de klas',soort:'gesprekje',tekst:'Teacher: Good morning, class! Children: Good morning, Miss Brown! Teacher: Today we have a new girl. Her name is Sofia. She is from Spain. Sofia: Hello, everybody!',
   vragen:['Hoe heet de juf?|Miss Brown|Miss Green|Sofia|Miss Spain','Wie is nieuw in de klas?|een meisje, Sofia|een jongen, Sam|een nieuwe juf|een hond','Waar komt Sofia vandaan?|uit Spanje|uit Engeland|uit Nederland|uit Amerika']},
  {titel:'Wat gaan we doen?',soort:'gesprekje',tekst:'Ella: It is Saturday! Let\'s go to the park. Jack: No, it is raining. Ella: OK. Let\'s play a game inside. Jack: Good idea!',
   vragen:['Welke dag is het?|zaterdag|zondag|maandag|vrijdag','Waarom gaan ze niet naar het park?|Het regent.|Het park is dicht.|Ze zijn moe.|Het is te warm.','Wat gaan ze doen?|binnen een spelletje doen|voetballen in het park|zwemmen|tv kijken']},
  {titel:'Mijn huis',soort:'vertelling',tekst:'I live in a small house. Downstairs there is a kitchen and a living room. Upstairs there are two bedrooms and a bathroom. My favourite place is the garden. We have a big tree.',
   vragen:['Hoeveel slaapkamers zijn er?|2|1|3|4','Wat is het lievelingsplekje van de verteller?|de tuin|de keuken|de slaapkamer|de badkamer','Wat staat er in de tuin?|een grote boom|een zwembad|een schommel|een schuur']}]);

// ---------- Niveau 3: lezen ----------
TEKSTE(3,{titel:'Words',tekst:[],vragen:[
  ['woordlezen','Lees: [[a red apple]]. Wat zie je?','🍎','🍏','🍌','🍒'],
  ['woordlezen','Lees: [[two cats]]. Wat zie je?','🐱🐱','🐶🐶','🐱','🐱🐱🐱'],
  ['woordlezen','Lees: [[a yellow sun]]. Wat zie je?','☀️','🌧️','🌙','⭐'],
  ['woordlezen','Lees: [[a big house]]. Wat zie je?','🏠','🚗','🌳','🏫'],
  ['woordlezen','Lees: [[The dog is sleeping.]] Wat zie je?','🐶💤','🐶🏃','🐱💤','🐶🍖'],
  ['woordlezen','Lees: [[I like ice cream.]] Wat vindt dit kind lekker?','🍦 ijs','🍕 pizza','🍰 taart','🍫 chocola'],
  ['woordlezen','Lees: [[It is raining.]] Hoe is het weer?','🌧️','☀️','❄️','🌬️'],
  ['woordlezen','Lees: [[My bike is blue.]] Wat is blauw?','🚲 de fiets','🎒 de tas','👕 het shirt','🚗 de auto']]});
TEKSTE(3,{titel:'My pet',tekst:['My name is Emma. I am nine years old. I have a cat. Her name is Luna. Luna is black and white. She likes fish and she sleeps on my bed.'],vragen:[
  ['letterlijk','Hoe oud is Emma?','9 jaar','10 jaar','8 jaar','7 jaar'],
  ['letterlijk','Welke kleuren heeft Luna?','zwart en wit','bruin en wit','zwart','grijs'],
  ['letterlijk','Wat eet Luna graag?','vis','kaas','vlees','brood'],
  ['afleiden','Wat voor dier is Luna?','een kat','een hond','een konijn','een vis§Luna eet graag vis, maar ze is zelf een ander dier.']]});
TEKSTE(3,{titel:'My school day',tekst:['Hi! I am Noah. I go to school by bike. School starts at half past eight. At twelve o\'clock I eat my lunch: a sandwich and an apple. After school I play football with my friends.'],vragen:[
  ['letterlijk','Hoe gaat Noah naar school?','met de fiets','lopend','met de bus','met de auto'],
  ['letterlijk','Wat eet Noah als lunch?','een boterham en een appel','pizza','een banaan','soep'],
  ['letterlijk','Hoe laat begint school?','half negen','acht uur','negen uur','half acht'],
  ['afleiden','Wat doet Noah graag?','sporten met vrienden','tekenen','lezen','gamen'],
  ['afleiden','Om twelve o\'clock is het…','middag (lunchtijd)','ochtend','avond','nacht']]});
TEKSTE(3,{titel:'A postcard',tekst:['Dear Grandma, We are in London! The weather is good. It is sunny and warm. Today we saw a big red bus. Tomorrow we go to the zoo. Love, Tim'],vragen:[
  ['letterlijk','Waar is Tim?','in Londen','in Parijs','thuis','in de dierentuin'],
  ['letterlijk','Hoe is het weer?','zonnig en warm','koud','regenachtig','winderig'],
  ['afleiden','Aan wie schrijft Tim?','aan zijn oma','aan zijn moeder','aan zijn juf','aan een vriend'],
  ['afleiden','Wat gaat Tim morgen zien?','dieren','een rode bus','zijn oma','zijn school']]});

// ---------- Niveau 3: grammatica en schrijven ----------
PGO({id:'G3.tobe',niv:3,dom:'G',sub:'werkwoorden',naam:'am, is, are (to be)',opdracht:'Kies of schrijf de goede vorm van <b>to be</b> (zijn).',
  uitleg:'<b>to be</b> (zijn): [[I am]], [[you are]], [[he is / she is / it is]], [[we are]], [[they are]]. Bij één persoon of ding (niet I of you): <b>is</b>. Bij meer: <b>are</b>.'},[
  '@I ___ nine years old.|am|is§Bij I hoort am: I am.|are§Bij I hoort am: I am.',
  '@She ___ my sister.|is|am§am hoort alleen bij I.|are§Bij she (één persoon) hoort is.',
  '@They ___ in the garden.|are|is§They is meer dan één: are.|am§am hoort alleen bij I.',
  '@The cat ___ black.|is|are§De kat is één dier: is.|am§am hoort alleen bij I.',
  '@We ___ friends.|are|is§We is meer dan één persoon: are.|am§am hoort alleen bij I.',
  '@You ___ my best friend.|are|is§Bij you hoort altijd are.|am§am hoort alleen bij I.',
  '@It ___ cold today.|is|are§It is één ding: is.|am§am hoort alleen bij I.',
  '@My brothers ___ tall.|are|is§My brothers is meervoud: are.|am§am hoort alleen bij I.',
  '@Tom ___ in my class.|is|are§Tom is één persoon: is.|am§am hoort alleen bij I.']);
PG({id:'G3.aan',niv:3,dom:'G',sub:'woordsoorten',naam:'a of an',opdracht:'Kies <b>a</b> of <b>an</b>.',
  uitleg:'Voor een woord dat begint met een klinkerklank (a, e, i, o, u) zet je <b>an</b>: [[an apple, an egg]]. Anders <b>a</b>: [[a dog, a banana]]. Het gaat om de klank: [[an hour]] (de h hoor je niet).'},[
  'Welke is goed?|@an apple|@a apple§apple begint met een klinkerklank: an apple.|@an apples§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@a dog|@an dog§dog begint met een medeklinker: a dog.|@a dogs§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@an egg|@a egg§egg begint met een klinkerklank: an egg.|@an eggs§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@a banana|@an banana§banana begint met een medeklinker: a banana.|@a bananas§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@an orange|@a orange§orange begint met een klinkerklank: an orange.|@an oranges§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@an elephant|@a elephant§elephant begint met een klinkerklank: an elephant.|@an elephants§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@a house|@an house§house begint met een h die je hoort: a house.|@a houses§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@an ice cream|@a ice cream§ice begint met een klinkerklank: an ice cream.|@an ice creams§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@an umbrella|@a umbrella§umbrella begint met een klinkerklank: an umbrella.|@an umbrellas§Na a of an komt één ding, geen meervoud.',
  'Welke is goed?|@a cat|@an cat§cat begint met een medeklinker: a cat.|@a cats§Na a of an komt één ding, geen meervoud.']);
PG({id:'G3.meervoud',niv:3,dom:'G',sub:'woordsoorten',naam:'Meervoud: -s, -es en uitzonderingen',opdracht:'Wat is het meervoud?',
  uitleg:'Meestal zet je <b>-s</b> achter het woord: [[cat → cats]]. Na s, sh, ch, x: <b>-es</b> ([[box → boxes]]). Medeklinker + y wordt <b>-ies</b> ([[baby → babies]]). Een paar woorden zijn anders: [[child → children, man → men, woman → women, foot → feet, mouse → mice]].'},[
  '@one cat, two ___|cats|cates§Gewoon -s erachter.|cat§Bij twee hoort meervoud.',
  '@one box, two ___|boxes|boxs§Na x komt -es.|box§Bij twee hoort meervoud.',
  '@one baby, two ___|babies|babys§Medeklinker + y wordt -ies.|babyes§Medeklinker + y wordt -ies.',
  '@one child, two ___|children|childs§child is een uitzondering: children.|childes§child is een uitzondering: children.',
  '@one bus, two ___|buses|buss§Na s komt -es.|bus§Bij twee hoort meervoud.',
  '@one man, two ___|men|mans§man is een uitzondering: men.|mens§man is een uitzondering: men.',
  '@one foot, two ___|feet|foots§foot is een uitzondering: feet.|feets§foot is een uitzondering: feet.',
  '@one mouse, two ___|mice|mouses§mouse is een uitzondering: mice.|mices§mouse is een uitzondering: mice.',
  '@one dog, two ___|dogs|doges§Gewoon -s erachter.|dog§Bij twee hoort meervoud.',
  '@one watch, two ___|watches|watchs§Na ch komt -es.|watch§Bij twee hoort meervoud.']);
VGE({id:'G3.zinnen',niv:3,dom:'G',sub:'zinsbouw',naam:'Woorden in de goede volgorde',
  uitleg:'Een gewone Engelse zin begint met wie het doet (het onderwerp), dan het werkwoord, dan de rest: [[I + have + a dog]]. Het bijvoeglijk naamwoord staat vóór het zelfstandig naamwoord: [[a red ball]].'},[
  'Zet de woorden in de goede volgorde.|I # have # a # dog',
  'Zet de woorden in de goede volgorde.|My # sister # is # ten',
  'Zet de woorden in de goede volgorde.|I # like # my # school',
  'Zet de woorden in de goede volgorde.|The # cat # is # black',
  'Zet de woorden in de goede volgorde.|I # like # red # apples',
  'Zet de woorden in de goede volgorde.|Tom # has # a # blue bike']);
spellingEN(3,'woorden','Bekende woorden schrijven','Engelse woorden schrijf je vaak anders dan je ze hoort. Kijk goed naar het woordbeeld en let op letters die je niet hoort of anders hoort: [[two, school, green, yellow]].',[
  'two|I have ~ cats.|tu,too,twoo|two (2) klinkt als tu, maar je schrijft t-w-o.',
  'school|I go to ~ by bike.|skool,scool,shool|Na sc komt een h: s-c-h-o-o-l.',
  'green|The grass is ~.|grien,grean,grene|De lange ie-klank schrijf je hier als ee.',
  'yellow|The sun is ~.|jellow,yelow,yello|De j-klank schrijf je als y, met dubbel l en ow aan het eind.',
  'house|I live in a big ~.|hous,haus,howse|De au-klank schrijf je hier als ou, en er komt een e achter.',
  'blue|The sky is ~.|bloe,blu,blew|De oe-klank schrijf je hier als ue.',
  'three|One, two, ~.|tree,thre,trie|Begint met th: t-h-r-e-e.',
  'friend|She is my best ~.|frend,freind,frient|Let op de i: f-r-i-e-n-d.']);

// ---------- Niveau 3: spreken ----------
nazeggen(3,'klanken','Engelse klanken: th, w en r',[
  'Thank you very much.|Heel erg bedankt.|thanks very much','Three thin cats.|Drie dunne katten.','What is the weather like?|Hoe is het weer?|what\'s the weather like',
  'We want water.|Wij willen water.','The red rabbit runs.|Het rode konijn rent.','This is my mother.|Dit is mijn moeder.','I think so.|Ik denk het wel.','Where is the window?|Waar is het raam?']);
zegEN({id:'M3.reageren',niv:3,dom:'M',sub:'reageren',naam:'Antwoord geven op een vraag',opdracht:'Wat zeg je terug?'},[
  'Een kind vraagt: [[How are you?]]|I\'m fine, thank you. / I am fine, thank you. / Fine, thanks.|My name is Sam.§Dat is een antwoord op What is your name?|I am nine.§Dat is een antwoord op How old are you?|Yes, I do.§Dat past niet: de vraag is hoe het met je gaat.',
  'De juf vraagt: [[What is your name?]]|My name is Lisa. / I am Lisa. / I\'m Lisa.|I am fine.§Dat is een antwoord op How are you?|I am ten.§Dat is een antwoord op How old are you?|I live in Utrecht.§Dat is een antwoord op Where do you live?',
  'Een kind vraagt: [[How old are you?]]|I am ten years old. / I\'m ten years old. / I am ten.|I am fine.§Dat is een antwoord op How are you?|My name is Ten.§Ten is een getal, geen naam.|I have ten.§Je zegt hoe oud je bent: I am ten.',
  'Iemand vraagt: [[Do you like chocolate?]]|Yes, I do. / Yes I do|Yes, I am.§Bij een vraag met do antwoord je met do: Yes, I do.|Yes, I like.§Na like moet nog iets komen. Kort antwoord: Yes, I do.|I am chocolate.§Dat betekent: ik ben chocola.',
  'Iemand vraagt: [[Have you got a pet?]]|Yes, I have got a dog. / Yes, I have a dog. / Yes, I have.|Yes, I am a dog.§Dat betekent: ja, ik ben een hond.|My pet is fine.§Dat is geen antwoord op de vraag.|I am got a dog.§Het is I have got.',
  'Iemand zegt: [[Thank you!]]|You\'re welcome. / You are welcome.|Please.§Please zeg je als je iets vraagt of geeft.|Goodbye.§Dat zeg je als je weggaat.|Thank you.§Je bedankt niet terug: je zegt graag gedaan.',
  'De juf vraagt: [[Where do you live?]]|I live in Amsterdam. / I\'m from Amsterdam.|I am fine.§Dat is een antwoord op How are you?|I am ten.§Dat is een antwoord op How old are you?|My name is Amsterdam.§Amsterdam is een stad, geen naam.',
  'Een kind vraagt: [[What is your favourite colour?]]|My favourite colour is blue. / Blue! / I like blue.|I am blue.§Dat betekent: ik ben blauw.|Yes, I do.§Dat past niet: de vraag is welke kleur.|It is a dog.§Dat gaat over een dier.',
  'Iemand zegt: [[Goodbye! See you tomorrow!]]|Bye! See you tomorrow! / Goodbye!|Good morning!§Dat zeg je als je elkaar \'s ochtends ziet.|Thank you!§Je bedankt, maar je zegt geen gedag.|How are you?§Dat vraag je als je iemand begroet.']);
zegEN({id:'M3.situaties',niv:3,dom:'M',sub:'situaties',naam:'Iets vragen in de klas',opdracht:'Wat zeg je?'},[
  'Je wilt het potlood van je buurman lenen.|Can I borrow your pencil, please? / Can I have your pencil, please?|Give me pencil!§Dat is niet beleefd. Gebruik Can I… please?|I am a pencil.§Dat betekent: ik ben een potlood.|Where is my pencil?§Dat vraag je als je je eigen potlood zoekt.',
  'Je begrijpt niet wat de juf zegt.|Can you say that again, please? / Sorry, can you repeat that, please?|I don\'t like that.§Dat betekent: dat vind ik niet leuk.|Yes, please.§Dat betekent: ja, graag.|Thank you, teacher.§Je bedankt, maar je vraagt niet om het nog eens te zeggen.',
  'Je moet naar de wc.|Can I go to the toilet, please? / May I go to the toilet, please?|Where is the kitchen?§Je vraagt waar de keuken is.|I am a toilet.§Dat betekent: ik ben een wc.|Can I go home?§Je vraagt of je naar huis mag.',
  'Je weet niet hoe je "boek" zegt in het Engels.|How do you say "boek" in English? / What is "boek" in English?|What is your name?§Je vraagt hoe iemand heet.|Can I have a book?§Je vraagt om een boek.|Do you like books?§Je vraagt of iemand boeken leuk vindt.',
  'Je bent te laat in de klas.|Sorry I\'m late. / Sorry, I am late.|Good night.§Dat zeg je als je gaat slapen.|You are late.§Dan zeg je dat de juf te laat is.|Hello, I am early.§Early betekent: vroeg.',
  'Je bent je gum vergeten.|I haven\'t got a rubber. Can I borrow yours, please? / Can I borrow your rubber, please?|I am a rubber.§Dat betekent: ik ben een gum.|Here is my rubber.§Dan geef je juist jouw gum.|Where is the teacher?§Je vraagt waar de juf is.',
  'Je bent klaar met je werk.|I\'m finished. / I have finished.|I\'m hungry.§Dat betekent: ik heb honger.|I\'m late.§Dat betekent: ik ben te laat.|Good morning.§Dat zeg je als je binnenkomt.',
  'Je wilt dat de juf je helpt.|Can you help me, please? / Could you help me, please?|Can I help you?§Dan bied jij juist hulp aan.|Help is good.§Dat is geen vraag.|I can help.§Dan zeg je dat jij kunt helpen.']);

// ---------- Niveau 4: woordenschat ----------
woordenEN(4,'stad','In de stad',[
  'shop|winkel|I buy bread at the ~.|🏪','street|straat|I live in this ~.|🛣️','station|station|The train is at the ~.|🚉','hospital|ziekenhuis|The doctor works in a ~.|🏥',
  'library|bibliotheek|I get books at the ~.|📚','bridge|brug|We walk over the ~.|🌉','car|auto|My dad has a new ~.|🚗','bus stop|bushalte|Wait at the ~.|🚏',
  'left|links|Turn ~ at the shop.|⬅️','right|rechts|Turn ~ at the bridge.|➡️','money|geld|I have no ~.|💷','cheap|goedkoop|This T-shirt is ~.|🏷️']);
woordenEN(4,'beroepen','Beroepen',[
  'doctor|dokter|The ~ helps sick people.|🧑‍⚕️','farmer|boer|The ~ has cows.|🧑‍🌾','police officer|politieagent|The ~ stops the car.|👮','cook|kok|The ~ makes soup.|🧑‍🍳',
  'nurse|verpleegkundige|The ~ works in a hospital.|🧑‍⚕️','firefighter|brandweerman of brandweervrouw|The ~ puts out the fire.|🧑‍🚒','pilot|piloot|The ~ flies the plane.|🧑‍✈️','shop assistant|verkoper|The ~ helps me find shoes.|🛍️',
  'builder|bouwvakker|The ~ builds a house.|👷','vet|dierenarts|My dog goes to the ~.|🐕']);
woordenEN(4,'vrijetijd','Vrije tijd',[
  'read|lezen|I like to ~ books.|📖','sing|zingen|Can you ~ a song?|🎤','draw|tekenen|I ~ a horse.|✏️','cook|koken|My dad likes to ~.|🍳',
  'watch TV|tv kijken|We ~ in the evening.|📺','play the piano|piano spelen|My sister can ~.|🎹','go shopping|winkelen|On Saturday we ~.|🛍️','ride a horse|paardrijden|I want to ~.|🐴',
  'climb|klimmen|Cats ~ trees.|🧗','skate|skaten, schaatsen|In winter we ~ on the ice.|⛸️']);

// ---------- Niveau 4: luisteren ----------
luisterZinnen(4,'opdrachten','De weg vragen en wijzen',[
  'Turn left at the shop.|⬅️ bij de winkel linksaf|➡️ bij de winkel rechtsaf|⬆️ rechtdoor bij de winkel|⬅️ bij de brug linksaf',
  'Go straight on.|⬆️ rechtdoor|⬅️ linksaf|➡️ rechtsaf|🔄 omkeren',
  'Turn right at the bridge.|➡️ bij de brug rechtsaf|⬅️ bij de brug linksaf|➡️ bij de winkel rechtsaf|⬆️ over de brug rechtdoor',
  'The library is next to the station.|?Waar is de bibliotheek?|📚 naast het station|📚 tegenover het station|📚 achter het station|📚 in het station',
  'The bus stop is in front of the school.|?Waar is de bushalte?|🚏 voor de school|🚏 achter de school|🚏 naast de school|🚏 in de school',
  'Cross the street at the traffic lights.|🚦 oversteken bij het stoplicht|🚦 wachten bij het stoplicht|🚶 langs de straat lopen|🚏 bij de bushalte wachten',
  'It is the second street on the left.|?Welke straat moet je nemen?|de tweede straat links|de eerste straat links|de tweede straat rechts|de laatste straat links'],{opdracht:'🎧 Luister. Waar moet je heen?'});
luisterEN(4,'verhaal','Gesprekken in de winkel en thuis',[
  {titel:'In de bakkerij',soort:'gesprek',tekst:'Shop assistant: Hello, can I help you? Boy: Yes, please. Can I have two rolls and a chocolate cake? Shop assistant: Here you are. That\'s five pounds, please. Boy: Here you are. Thank you! Shop assistant: Thank you. Bye!',
   vragen:['Wat koopt de jongen?|twee broodjes en een chocoladetaart|een brood en een taart|twee taarten|chocola en melk','Hoeveel moet hij betalen?|£5|£2|£15|£50','Waar zijn ze?|in een bakkerij|op school|in een restaurant|in de bibliotheek']},
  {titel:'Een nieuwe vriendin',soort:'gesprek',tekst:'Amy: Hi, I\'m Amy. What\'s your name? Lotte: I\'m Lotte. I\'m from the Netherlands. Amy: Cool! Do you like swimming? Lotte: Yes, I do. I swim every Wednesday. Amy: Me too! Let\'s go together!',
   vragen:['Waar komt Lotte vandaan?|uit Nederland|uit Engeland|uit Spanje|uit Duitsland','Wanneer zwemt Lotte?|elke woensdag|elke zaterdag|elke maandag|nooit','Wat stelt Amy voor?|samen gaan zwemmen|samen naar school gaan|samen tekenen|samen voetballen']},
  {titel:'Wat word jij later?',soort:'interview',tekst:'Interviewer: What do you want to be later? Sam: I want to be a vet. I love animals. I have two dogs and a rabbit. Interviewer: And you, Fatima? Fatima: I want to be a pilot. I want to fly to other countries!',
   vragen:['Wat wil Sam later worden?|dierenarts|piloot|dokter|boer','Waarom wil Fatima piloot worden?|Ze wil naar andere landen vliegen.|Ze houdt van dieren.|Haar vader is piloot.|Ze vindt vliegtuigen mooi.','Hoeveel dieren heeft Sam?|3|2|1|4']}]);
luisterZinnen(4,'woorden','Wat doet iemand graag?',[
  'I love reading books.|📖 lezen|🎤 zingen|✏️ tekenen|📺 tv kijken',
  'My brother plays the guitar.|🎸 gitaar spelen|🎹 piano spelen|⚽ voetballen|🎤 zingen',
  'We go skating in winter.|⛸️ schaatsen|🏊 zwemmen|🚲 fietsen|🧗 klimmen',
  'My mum likes cooking.|🍳 koken|🛍️ winkelen|📖 lezen|🐴 paardrijden',
  'Do you like drawing?|✏️ tekenen|💃 dansen|🍳 koken|📖 lezen',
  'Grandpa watches TV every evening.|📺 tv kijken|📖 lezen|🎤 zingen|🚲 fietsen',
  'She goes riding on Saturday.|🐴 paardrijden|🚲 fietsen|🛍️ winkelen|🏊 zwemmen'],{opdracht:'🎧 Luister. Welke hobby hoor je?'});

// ---------- Niveau 4: lezen ----------
TEKSTE(4,{titel:'The school trip',tekst:['On Friday, class 6 goes on a school trip to the zoo. The bus leaves at nine o\'clock. Bring a packed lunch and a drink. Don\'t forget your coat: it can rain! We are back at school at three o\'clock.'],vragen:[
  ['letterlijk','Waar gaat klas 6 naartoe?','naar de dierentuin','naar het museum','naar het strand','naar het park'],
  ['letterlijk','Hoe laat vertrekt de bus?','om 9 uur','om 3 uur','om 8 uur','om 10 uur'],
  ['letterlijk','Wat moet je meenemen?','eten, drinken en een jas','geld en een boek','een fiets','een zwembroek'],
  ['afleiden','Waarom moet je een jas meenemen?','Het kan gaan regenen.','Het is koud in de bus.','De dierentuin is binnen.','Het is winter.'],
  ['hoofdzaak','Wat voor tekst is dit?','een briefje met informatie over een schoolreisje','een verhaal over dieren','een reclame voor een dierentuin','een gedicht'],
  ['verbanden','Lees: [[Don\'t forget your coat: it can rain!]] Welk Nederlands woord past op de plek van de dubbele punt?','want','maar','dus','of'],
  ['kritisch','Waarom is deze tekst geschreven?','om informatie te geven over het schoolreisje','om een grap te vertellen','om reclame te maken voor de dierentuin','om te klagen over de bus']]});
TEKSTE(4,{titel:'My best friend',tekst:['My best friend is Jake. He is eleven, like me. He has short black hair and brown eyes. Jake is very funny. He always tells jokes. We both like football, but Jake does not like swimming. He thinks the water is too cold!'],vragen:[
  ['letterlijk','Hoe oud is Jake?','11','10','12','9'],
  ['letterlijk','Wat voor haar heeft Jake?','kort, zwart haar','lang, zwart haar','kort, bruin haar','blond haar'],
  ['afleiden','Waarom is Jake grappig?','Hij vertelt altijd moppen.','Hij doet gekke dansjes.','Hij heeft grappig haar.','Hij valt vaak.'],
  ['letterlijk','Waarom houdt Jake niet van zwemmen?','Het water is te koud.','Hij kan niet zwemmen.','Het zwembad is ver.','Hij is bang.'],
  ['verbanden','Lees: [[We both like football, but Jake does not like swimming.]] Wat betekent [[but]]?','maar','en','want','dus'],
  ['hoofdzaak','Waar gaat de tekst vooral over?','over de beste vriend van de schrijver','over voetbal','over zwemmen','over moppen tappen'],
  ['verbanden','Lees: [[Jake is very funny. He always tells jokes.]] Over wie gaat [[He]]?','over Jake','over de schrijver','over een leraar','over een hond'],
  ['kritisch','Wat vindt de schrijver van Jake?','Jake is heel grappig.','Jake is saai.','Jake is gemeen.','Dat staat er niet.'],
  ['kritisch','Lees: [[He thinks the water is too cold!]] Wat is dit?','een mening van Jake','een feit dat je kunt meten','een regel van het zwembad','een vraag']]});
TEKSTE(4,{titel:'Rules at the swimming pool',tekst:['Welcome to Splash Pool! Please read our rules.','1. Take a shower before you swim. 2. Don\'t run! The floor is wet. 3. Children under eight must swim with an adult. 4. No food in the water. Have fun!'],vragen:[
  ['letterlijk','Wat moet je doen voordat je gaat zwemmen?','douchen','eten','rennen','je jas uitdoen'],
  ['afleiden','Waarom mag je niet rennen?','De vloer is nat, je kunt uitglijden.','Het zwembad is klein.','Je moet stil zijn.','Rennen is te moeilijk.'],
  ['letterlijk','Wie moet met een volwassene zwemmen?','kinderen onder de acht jaar','alle kinderen','kinderen boven de acht','niemand'],
  ['hoofdzaak','Waar gaat deze tekst over?','de regels van een zwembad','een zwemwedstrijd','zwemles','een dag op het strand'],
  ['kritisch','Waarom staat deze tekst bij het zwembad?','om te vertellen wat je wel en niet mag','om je aan het lachen te maken','om een verhaal te vertellen','om reclame te maken voor eten'],
  ['verbanden','Lees: [[Don\'t run! The floor is wet.]] Wat vertelt de tweede zin?','de reden: de vloer is nat','een tegenstelling','een voorbeeld','een nieuwe regel']]});
TEKSTE(4,{titel:'A message from Mum',tekst:['Hi Lily! I am at work until six. There is pasta in the fridge. Please walk the dog after school and do your homework. Dad is home at five. Love, Mum xx'],vragen:[
  ['letterlijk','Tot hoe laat werkt mama?','tot 6 uur','tot 5 uur','tot 3 uur','tot 8 uur'],
  ['letterlijk','Waar staat de pasta?','in de koelkast','op tafel','in de oven','in de kast'],
  ['afleiden','Wie komt er het eerst thuis van de ouders?','papa','mama','oma','niemand'],
  ['hoofdzaak','Waarom schrijft mama dit briefje?','Ze vertelt Lily wat ze moet doen na school.','Ze is boos op Lily.','Ze nodigt Lily uit voor een feest.','Ze vraagt Lily om pasta te koken.'],
  ['verbanden','Lees: [[Please walk the dog after school and do your homework.]] Wat betekent [[and]]?','en','maar','want','of'],
  ['kritisch','Welk woord laat zien dat mama het vriendelijk vraagt?','[[Please]]','[[fridge]]','[[work]]','[[dog]]']]});

// ---------- Niveau 4: grammatica en schrijven ----------
PGO({id:'G4.havegot',niv:4,dom:'G',sub:'werkwoorden',naam:'have got en has got',opdracht:'Kies of schrijf <b>have</b> of <b>has</b>.',
  uitleg:'Bezit (hebben): [[I have got, you have got, we have got, they have got]]. Bij he, she, it en één persoon of ding: [[has got]]. Kort: [[I\'ve got, she\'s got]].'},[
  '@I ___ got a sister.|have|has§Bij I hoort have.|am§Bezit is have got, niet am got.',
  '@She ___ got long hair.|has|have§Bij she hoort has.|is§Bezit is has got.',
  '@We ___ got a new car.|have|has§Bij we hoort have.|are§Bezit is have got.',
  '@My dog ___ got a ball.|has|have§My dog is één dier: has.|is§Bezit is has got.',
  '@They ___ got three cats.|have|has§Bij they hoort have.|are§Bezit is have got.',
  '@Tom ___ got a bike.|has|have§Tom is één persoon: has.|is§Bezit is has got.',
  '@You ___ got nice shoes.|have|has§Bij you hoort have.|are§Bezit is have got.',
  '@The house ___ got a big garden.|has|have§The house is één ding: has.|is§Bezit is has got.']);
PGO({id:'G4.can',niv:4,dom:'G',sub:'werkwoorden',naam:'can en can\'t',opdracht:'Kies het goede woord.',
  uitleg:'[[can]] = kan / kunnen, [[can\'t]] (cannot) = kan niet. Na can komt het hele werkwoord, zonder to en zonder -s: [[She can swim]] (niet: can swims, can to swim).'},[
  '@Fish ___ swim, but they can\'t walk.|can|can\'t§Vissen kunnen wél zwemmen.|cans§Na can komt geen -s.',
  '@Penguins are birds, but they ___ fly.|can\'t|can§Pinguïns kunnen niet vliegen.|don\'t can§Het is can\'t.',
  '@My baby brother is one. He ___ read.|can\'t|can§Een baby van één kan nog niet lezen.|isn\'t§Het is can\'t: hij kan niet lezen.',
  '@I ___ play the piano. Listen!|can|can\'t§Listen! Je laat horen dat je het kunt.|cans§Na I komt can.',
  '@She can ___ very fast.|run|runs§Na can komt geen -s.|to run§Na can komt geen to.',
  '@Can you ___ me, please?|help|helps§Na can komt geen -s.|to help§Na can komt geen to.',
  '@Cats ___ climb trees.|can|can\'t§Katten kunnen wél in bomen klimmen.|cans§Na cats komt can.']);
PG({id:'G4.bezit',niv:4,dom:'G',sub:'woordsoorten',naam:'my, your, his, her, our, their',opdracht:'Kies het goede woord.',
  uitleg:'[[my]] (mijn), [[your]] (jouw / jullie), [[his]] (zijn, van een jongen of man), [[her]] (haar, van een meisje of vrouw), [[its]] (van een ding of dier), [[our]] (ons / onze), [[their]] (hun).'},[
  '@This is Tom. ___ bike is red.|His|Her§Tom is een jongen: his.|Their§Tom is één persoon: his.',
  '@This is Anna. ___ cat is grey.|Her|His§Anna is een meisje: her.|Their§Anna is één persoon: her.',
  '@We live in London. ___ house is small.|Our|Their§We → our.|My§We is meer dan één persoon: our.',
  '@My parents love ___ garden.|their|his§Parents is meervoud: their.|our§De tuin is van hen (my parents): their.',
  '@My sister and I share a room. ___ room is blue.|Our|Their§Jij en je zus: dat is we, dus our.|My§De kamer is van jullie allebei: our.',
  '@Is this ___ pen, Sara?|your|her§Je praat tegen Sara: your.|my§Het is niet van jou maar van Sara: your.',
  '@The tree is very old. ___ leaves are brown.|Its|It\'s§it\'s betekent it is.|Their§The tree is één ding: its.']);
PGO({id:'G4.vragen',niv:4,dom:'G',sub:'zinsbouw',naam:'Vragen met is, are, can en do',opdracht:'Met welk woord begint de vraag?',
  uitleg:'Een ja/nee-vraag begin je met een hulpwerkwoord: [[Is she…? Are you…? Can he…?]] Heeft de zin geen hulpwerkwoord? Dan begin je met [[Do]] (of [[Does]] bij he/she/it): [[Do you like pizza?]]'},[
  '@___ you like pizza?|Do|Are§Bij like (een gewoon werkwoord) begin je met Do.|Is§Bij you hoort niet is.',
  '@___ she your sister?|Is|Do§Bij to be (is) begin je met Is.|Are§Bij she hoort is.',
  '@___ you swim?|Can|Are§Kun je zwemmen? → Can you swim?|Is§Bij you hoort niet is.',
  '@___ they in the garden?|Are|Is§Bij they hoort are.|Do§Bij to be (are) begin je met Are.',
  '@___ you play football?|Do|Are§Bij play (een gewoon werkwoord) begin je met Do.|Is§Bij you hoort niet is.',
  '@___ it cold today?|Is|Does§Bij to be (is) begin je met Is.|Are§Bij it hoort is.',
  '@___ your brother play tennis?|Does|Do§Bij your brother (he) hoort Does.|Is§Bij play (een gewoon werkwoord) begin je met Does.']);
spellingEN(4,'getallen','Getallen en dagen schrijven','Dagen van de week schrijf je in het Engels met een hoofdletter: [[Monday, Tuesday]]. Let op stille letters en lastige klanken: [[Wednesday, eight, eleven, twelve]].',[
  'Monday|On ~ I go swimming.|monday,Mondey,Munday|Dagen schrijf je met een hoofdletter.',
  'Tuesday|See you on ~.|Tuseday,Teusday,tuesday|T-u-e-s-day.',
  'Wednesday|On ~ we have art.|Wensday,Wendsday,Wednesdag|Je hoort de d niet, maar schrijft hem wel: Wed-nes-day.',
  'Thursday|~ is after Wednesday.|Thurtsday,Thirsday,Tursday|Th-u-r-s-day.',
  'eight|I am ~ years old.|eigt,ate,eiht|e-i-g-h-t: de gh hoor je niet.',
  'twelve|There are ~ months in a year.|twelf,twelv,twelfe|t-w-e-l-v-e.',
  'eleven|My brother is ~.|elefen,elevan,elleven|e-l-e-v-e-n.',
  'twenty|I have ~ books.|twendy,twentie,twenti|t-w-e-n-t-y.']);
SBE({id:'G4.saboteur',niv:4,dom:'G',sub:'schrijven',naam:'Vind de fout in het briefje',tag:'grammatica',
  uitleg:'Lees elke zin hardop. Let op am/is/are, have/has, a/an en hoofdletters bij namen en dagen.'},[
  'Een berichtje van Sam:|Hi, I am Sam. # I {is→am} ten years old. # I have a sister. # Her name is Mia.|Bij I hoort am.',
  'Een berichtje van Eva:|Hello! # My name is Eva. # I {has→have} got a rabbit. # It is white.|Bij I hoort have got.',
  'Een kaartje van Daan:|Dear Jake, # I am in Spain. # It {are→is} very hot. # See you soon!|Bij it hoort is.',
  'Een berichtje van Noor:|Hi Lisa! # I have {a→an} orange cat. # His name is Tiger. # He is very funny.|orange begint met een klinker: an orange cat.',
  'Een berichtje van Ruben:|Hi! # My birthday is on {saturday→Saturday}. # Can you come? # It starts at two o\'clock.|Dagen schrijf je in het Engels met een hoofdletter.']);

// ---------- Niveau 4: spreken ----------
nazeggen(4,'winkel','In de winkel',[
  'Can I help you?|Kan ik je helpen?','How much is it?|Hoeveel kost het?|how much is this','I would like an ice cream, please.|Ik wil graag een ijsje.|i\'d like an ice cream please',
  'Here you are.|Alsjeblieft (als je iets geeft).','That\'s three pounds, please.|Dat is drie pond.|that is three pounds please','Have a nice day!|Fijne dag!','Do you have this in blue?|Heeft u dit in het blauw?','Just looking, thanks.|Ik kijk alleen even rond.']);
zegEN({id:'M4.situaties',niv:4,dom:'M',sub:'situaties',naam:'Boodschappen doen en de weg vragen',opdracht:'Wat zeg je?'},[
  'Je bent in een snoepwinkel en wilt weten wat iets kost.|How much is it? / How much is this?|How old is it?§Je vraagt hoe oud het is.|What is it?§Je vraagt wat het is, niet wat het kost.|Where is it?§Je vraagt waar het is.',
  'De verkoper vraagt: [[Can I help you?]] Je wilt een ijsje.|An ice cream, please. / I would like an ice cream, please. / Can I have an ice cream, please?|Yes, I can.§Je vertelt niet wat je wilt.|Ice cream is cold.§Dat is geen bestelling.|You are welcome.§Dat zeg je als iemand je bedankt.',
  'Je bent verdwaald in Londen en zoekt het station.|Excuse me, where is the station? / Excuse me, how do I get to the station?|Excuse me, what time is it?§Je vraagt hoe laat het is.|The station is big.§Je vraagt niets.|Where are you?§Je vraagt waar de ander is.',
  'Je geeft de verkoper het geld.|Here you are.|Here I am.§Dat betekent: hier ben ik.|Thank you, you too.§Dat zeg je als iemand je iets wenst.|Give me.§Dat is onbeleefd en klopt niet.',
  'Iemand vraagt de weg. Je wijst: eerst rechtdoor en dan links.|Go straight on and then turn left. / Go straight ahead and then turn left.|Go left and then straight on.§De volgorde klopt niet.|Turn right and go straight on.§Je zegt rechts in plaats van links.|I don\'t know the way.§Je weet het wel.',
  'Je wilt in de bakkerij twee broodjes kopen.|Two rolls, please. / Can I have two rolls, please?|Two rolls, thank you, bye.§Je vraagt er niet om.|I am two rolls.§Dat betekent: ik ben twee broodjes.|Where are the rolls?§Je vraagt waar ze zijn.',
  'Je wilt weten hoe laat de winkel dichtgaat.|What time do you close? / When does the shop close?|What time is it?§Je vraagt hoe laat het nu is.|Is the shop open?§Je vraagt of hij open is, niet hoe laat hij dichtgaat.|Where is the shop?§Je vraagt waar de winkel is.',
  'Iemand vraagt de weg naar het museum, maar je weet het niet.|Sorry, I don\'t know. / I\'m sorry, I don\'t know.|Yes, I know.§Je weet het juist niet.|Go left.§Je weet de weg niet, dus wijs geen kant aan.|The museum is nice.§Je beantwoordt de vraag niet.']);
PE({id:'M4.cultuur',niv:4,dom:'M',sub:'cultuur',naam:'Engeland en andere Engelstalige landen',opdracht:'Wat weet je over landen waar ze Engels spreken?',
  uitleg:'Engels is de taal van onder meer het Verenigd Koninkrijk (Engeland, Schotland, Wales en Noord-Ierland), Ierland, de Verenigde Staten, Canada, Australië en Nieuw-Zeeland. In elk land zijn eigen gewoontes.'},[
  'Wat is de hoofdstad van Engeland?|Londen|Manchester|Liverpool|Dublin§Dublin is de hoofdstad van Ierland.',
  'Met welk geld betaal je in Engeland?|met ponden (£)|met euro\'s (€)§In het Verenigd Koninkrijk gebruiken ze het pond.|met dollars ($)§Dollars gebruiken ze onder meer in Amerika.|met kronen',
  'Aan welke kant van de weg rijden auto\'s in Engeland?|links|rechts§In Engeland rijden ze links: kijk eerst naar rechts als je oversteekt.|in het midden|dat mag iedereen zelf kiezen',
  'Wat is een bekend Engels gerecht?|fish and chips|hutspot|spaghetti|sushi',
  'Wat is de [[Union Jack]]?|de vlag van het Verenigd Koninkrijk|een Engelse koning|een bekende popband|een soort taart',
  'Welke kleur hebben de bekende dubbeldekkerbussen in Londen?|rood|geel|blauw|groen',
  'In welk land spreken ze ook Engels?|Australië|Spanje|Frankrijk|Italië']);

// ===== Niveau 5 en 6 (groep 7 en 8, A1): vertrouwde onderwerpen, present simple en continuous, past simple =====
// Kerndoel po (eind groep 8, A1): eenvoudige teksten en gesprekken over alledaagse onderwerpen begrijpen,
// zich voorstellen, eenvoudige vragen stellen en beantwoorden, korte teksten schrijven (kaart, berichtje).

// ---------- Niveau 5: woordenschat ----------
woordenEN(5,'school','Schoolvakken en schooldag',[
  'maths|rekenen, wiskunde|We have ~ every morning.|➗','history|geschiedenis|In ~ we learn about the Romans.|🏛️','geography|aardrijkskunde|In ~ we learn about countries.|🌍','science|natuurkunde, natuur en techniek|We do experiments in ~.|🔬',
  'break|pauze|We play outside during the ~.|⏸️','homework|huiswerk|I do my ~ after dinner.|📓','timetable|rooster|Look at the ~: we have art now.|🗓️','classroom|klaslokaal|Our ~ is on the first floor.|🏫',
  'test|toets|I have a spelling ~ tomorrow.|📝','headteacher|directeur (van een school)|The ~ talks to the parents.|👩‍💼','easy|makkelijk|This exercise is ~.|🙂||difficult','difficult|moeilijk|Maths is ~ for me.|😓|hard|easy']);
woordenEN(5,'gevoel','Hoe voel je je?',[
  'happy|blij|I am ~ because it is my birthday.|😀|glad|sad','sad|verdrietig|She is ~ because her cat is ill.|😢|unhappy|happy','angry|boos|Dad is ~ because I broke the window.|😠|cross|calm','tired|moe|I am ~ after the long walk.|😴|sleepy|awake',
  'scared|bang|I am ~ of spiders.|😨|afraid|brave','bored|verveeld|There is nothing to do. I am ~.|🥱||excited','excited|opgewonden, heel blij|We go to Disneyland tomorrow. I am so ~!|🤩|thrilled|bored','proud|trots|My mum is ~ of me.|🏅||ashamed',
  'nervous|zenuwachtig|I am ~ before a test.|😬|worried|relaxed','surprised|verrast, verbaasd|I was ~ when I saw the present.|😮|amazed|']);
woordenEN(5,'gezondheid','Gezondheid en lichaam',[
  'headache|hoofdpijn|I have a ~. Can I lie down?|🤕','ill|ziek|I can\'t go to school. I am ~.|🤒|sick|well','cough|hoesten, hoest|I have a bad ~.|😷','dentist|tandarts|I go to the ~ twice a year.|🦷',
  'medicine|medicijn|Take your ~ after breakfast.|💊','stomach ache|buikpijn|I ate too much cake. Now I have a ~.|🤢','healthy|gezond|Fruit is ~.|🥦|fit|unhealthy','arm|arm|I broke my ~ when I fell off my bike.|💪',
  'knee|knie|I hurt my ~ playing football.|🦵','tooth|tand|I lost a ~ today!|🦷']);

// ---------- Niveau 5: luisteren ----------
luisterEN(5,'verhaal','Gesprekken over vrije tijd en school',[
  {titel:'Na school',soort:'gesprek',tekst:'Mia: What are you doing after school, Ryan? Ryan: I have football practice at four. What about you? Mia: I have to do my homework. We have a history test tomorrow. Ryan: Oh no, I forgot! I\'d better study tonight.',
   vragen:['Hoe laat heeft Ryan voetbaltraining?|om 4 uur|om 2 uur|om 5 uur|om 8 uur','Waarom moet Mia huiswerk maken?|Ze heeft morgen een toets geschiedenis.|Ze heeft morgen een rekentoets.|Ze moet een spreekbeurt houden.|De juf is boos.','Wat was Ryan vergeten?|dat er morgen een toets is|zijn voetbalschoenen|zijn huiswerk mee te nemen|dat Mia jarig is']},
  {titel:'Bij de dokter',soort:'gesprek',tekst:'Doctor: Hello, Lucy. What\'s the matter? Lucy: I have a headache and a cough. Doctor: How long have you been ill? Lucy: Since Monday. Doctor: Stay in bed for two days and drink lots of water. Take this medicine three times a day.',
   vragen:['Wat heeft Lucy?|hoofdpijn en een hoest|buikpijn|een gebroken arm|kiespijn','Sinds wanneer is Lucy ziek?|sinds maandag|sinds gisteren|sinds een week|sinds zondag','Hoe vaak moet Lucy het medicijn nemen?|drie keer per dag|twee keer per dag|één keer per dag|vier keer per dag']},
  {titel:'Een verjaardagscadeau',soort:'gesprek',tekst:'Tom: It\'s Emma\'s birthday on Saturday. What can we buy her? Sara: She loves reading. What about a book? Tom: She has lots of books. She wants a new phone case. Sara: OK, that\'s a good idea, and it\'s not expensive.',
   vragen:['Wanneer is Emma jarig?|zaterdag|zondag|vandaag|vrijdag','Waarom kopen ze geen boek?|Emma heeft al veel boeken.|Boeken zijn te duur.|Emma leest niet graag.|De winkel is dicht.','Wat kopen ze uiteindelijk?|een telefoonhoesje|een boek|een nieuwe telefoon|een spel']}]);
luisterZinnen(5,'informatie','Omroepberichten',[
  'The train to London leaves from platform three.|?Van welk perron gaat de trein, en waarheen?|Perron 3, naar Londen|Perron 13, naar Londen|Perron 3, uit Londen|Perron 2, naar Londen',
  'The museum is closed on Mondays.|?Wanneer is het museum dicht?|op maandag dicht|op maandag open|op zondag dicht|elke dag open',
  'Flight BA 204 to Amsterdam is delayed.|?Wat is er met de vlucht naar Amsterdam?|De vlucht naar Amsterdam heeft vertraging.|De vlucht naar Amsterdam is geannuleerd.|De vlucht vertrekt nu.|De vlucht komt uit Amsterdam.',
  'Tickets cost six pounds for children and ten pounds for adults.|?Wat kosten de kaartjes?|kinderen £6, volwassenen £10|kinderen £10, volwassenen £6|iedereen £6|kinderen £16',
  'The swimming pool opens at seven in the morning.|?Hoe laat gaat het zwembad open?|om 7 uur \'s ochtends|om 7 uur \'s avonds|om 11 uur \'s ochtends|om 17 uur',
  'Please do not leave your bags alone.|?Wat wordt er gevraagd?|Laat je tassen niet alleen staan.|Neem geen tassen mee.|Zet je tas hier neer.|Je tas is gevonden.',
  'The shop closes in fifteen minutes.|?Wanneer gaat de winkel dicht?|De winkel gaat over een kwartier dicht.|De winkel gaat over 50 minuten dicht.|De winkel is 15 minuten open.|De winkel gaat over een kwartier open.'],{opdracht:'🎧 Luister naar het bericht. Wat hoor je?'});
luisterZinnen(5,'opdrachten','Een recept volgen',[
  'First, wash your hands.|eerst je handen wassen|eerst de oven aanzetten|eerst de groente snijden|eerst de tafel dekken',
  'Cut the tomatoes into small pieces.|de tomaten in kleine stukjes snijden|de tomaten wassen|de tomaten koken|de tomaten in grote stukken snijden',
  'Put the cake in the oven for thirty minutes.|de taart 30 minuten in de oven zetten|de taart 13 minuten in de oven zetten|de taart 30 minuten laten afkoelen|de taart in de koelkast zetten',
  'Add two eggs and some milk.|twee eieren en wat melk toevoegen|twee eieren en wat meel toevoegen|drie eieren toevoegen|melk opwarmen',
  'Stir the soup slowly.|de soep langzaam roeren|de soep snel roeren|de soep proeven|de soep opwarmen',
  'Wait until it is cool.|wachten tot het afgekoeld is|wachten tot het heet is|het meteen opeten|het in de koelkast zetten'],{opdracht:'🎧 Luister naar de stap uit het recept. Wat moet je doen?'});

// ---------- Niveau 5: lezen ----------
TEKSTE(5,{titel:'A new penfriend',tekst:['Hi Daan,','My name is Olivia and I am eleven years old. I live in Bristol, a city in the west of England. I have one brother, Harry. He is fourteen and he is always playing computer games!','At school my favourite subject is science, because we do lots of experiments. I don\'t like maths very much. In my free time I go horse riding. My horse is called Pepper.','What about you? Do you have any pets? Please write back soon!','Olivia'],vragen:[
  ['letterlijk','Waar woont Olivia?','in Bristol','in Londen','in Bath','in Schotland'],
  ['letterlijk','Wat is Olivia\'s lievelingsvak?','natuurkunde (science)','rekenen','geschiedenis','Engels'],
  ['letterlijk','Wat doet Olivia in haar vrije tijd?','paardrijden','gamen','zwemmen','voetballen'],
  ['afleiden','Wat vindt Olivia waarschijnlijk van haar broer?','Hij zit wel erg veel te gamen.','Hij is erg sportief.','Hij helpt haar altijd met rekenen.','Hij is te jong om te gamen.'],
  ['verbanden','[[My favourite subject is science, because we do lots of experiments.]] Wat staat er na [[because]]?','de reden waarom ze science leuk vindt','een tegenstelling','een voorbeeld van een proef','wat er daarna gebeurt'],
  ['hoofdzaak','Waarom schrijft Olivia deze brief?','Ze wil een nieuwe penvriend leren kennen.','Ze wil een paard verkopen.','Ze wil hulp bij rekenen.','Ze nodigt Daan uit voor een feest.'],
  ['afleiden','Hoeveel ouder is Harry dan Olivia?','drie jaar','drie jaar jonger','even oud','vier jaar']]});
TEKSTE(5,{titel:'Animal facts: the koala',tekst:['Koalas live in Australia. They look like small bears, but they are not bears at all. Koalas spend most of their life in eucalyptus trees.','A koala sleeps up to twenty hours a day! That is because their food, eucalyptus leaves, gives them very little energy. Baby koalas are called joeys. A joey lives in its mother\'s pouch for about six months.'],vragen:[
  ['letterlijk','Waar leven koala\'s?','in Australië','in Afrika','in Amerika','in Azië'],
  ['letterlijk','Hoeveel uur per dag slaapt een koala soms?','tot wel twintig uur','tot wel twaalf uur','tot wel twee uur','de hele dag niet'],
  ['verbanden','Waarom slaapt een koala zo veel?','Hun eten geeft weinig energie.','Ze zijn erg lui.','Het is te warm in Australië.','Ze wonen in bomen.'],
  ['afleiden','Wat zijn koala\'s NIET?','beren','dieren','boombewoners','planteneters'],
  ['hoofdzaak','Wat is het onderwerp van deze tekst?','de koala','beren in Australië','eucalyptusbomen','dieren die veel slapen'],
  ['verbanden','[[They look like small bears, but they are not bears at all.]] Wat laat [[but]] hier zien?','een tegenstelling','een reden','een gevolg','een voorbeeld']]});
TEKSTE(5,{titel:'Summer camp',tekst:['SUNNY HILLS SUMMER CAMP · for children aged 9 to 14','Do you love the outdoors? Join us for a week of fun! Go canoeing on the lake, climb our high climbing wall and sleep in a tent under the stars.','Dates: 21 to 28 July · Price: £250 (food included) · Bring: a sleeping bag, warm clothes and a torch.','Book now at sunnyhillscamp.co.uk. Only 40 places left!'],vragen:[
  ['letterlijk','Voor welke leeftijd is het kamp?','9 tot 14 jaar','4 tot 9 jaar','12 tot 18 jaar','alle leeftijden'],
  ['letterlijk','Wat moet je zelf meenemen?','een slaapzak, warme kleren en een zaklamp','een tent en eten','een kano','geld voor eten'],
  ['afleiden','Hoeveel moet je extra betalen voor eten?','niets, het eten zit bij de prijs','£25','£250','£40'],
  ['kritisch','Waarom staat er [[Only 40 places left!]]?','zodat je snel boekt','om te laten zien hoe groot het kamp is','omdat er 40 tenten zijn','om te zeggen dat het kamp vol is'],
  ['kritisch','Wat voor tekst is dit?','een advertentie','een dagboek','een nieuwsbericht','een recept'],
  ['hoofdzaak','Waar gaat de tekst over?','een zomerkamp voor kinderen','een kanowedstrijd','een sterrenwacht','een camping voor gezinnen']]});
TEKSTE(5,{titel:'How to make a fruit smoothie',tekst:['You need: 1 banana, a handful of strawberries, 200 ml of milk or yoghurt, 1 teaspoon of honey.','1. Peel the banana and cut it into pieces. 2. Wash the strawberries and remove the green leaves. 3. Put all the fruit in a blender. 4. Add the milk and the honey. 5. Blend for one minute. Enjoy your drink!'],vragen:[
  ['letterlijk','Wat doe je met de aardbeien?','wassen en de blaadjes eraf halen','schillen','in de vriezer leggen','in plakjes snijden'],
  ['letterlijk','Hoe lang moet je mixen?','één minuut','tien minuten','vijf minuten','een halve minuut'],
  ['verbanden','Wat doe je direct nadat je het fruit in de blender hebt gedaan?','melk en honing toevoegen','de banaan schillen','het drinken','de aardbeien wassen'],
  ['hoofdzaak','Wat voor tekst is dit?','een recept','een verhaal','een reclame','een brief']]});

// ---------- Niveau 5: grammatica en schrijven ----------
PGO({id:'G5.simple',niv:5,dom:'G',sub:'werkwoorden',naam:'Present simple: he plays, she watches',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'Present simple gebruik je voor gewoontes en feiten ([[every day, always, often]]). Bij he, she, it (en één persoon of ding) komt er <b>-s</b> achter het werkwoord: [[she plays]]. Na s, sh, ch, x, o: <b>-es</b> ([[watches, goes]]). Medeklinker + y: <b>-ies</b> ([[studies]]). [[have → has]].'},[
  '@My sister ___ (play) tennis every Saturday.|plays|play§Bij my sister (she) komt er een -s achter.|playes§play krijgt gewoon -s: plays.',
  '@Tom ___ (watch) TV every evening.|watches|watchs§Na ch komt -es.|watch§Bij Tom (he) komt er -es achter.',
  '@We ___ (go) to school by bike.|go|goes§Bij we komt er geen -s achter.|gos§Bij we komt er geen -s achter.',
  '@She ___ (study) English at university.|studies|studys§Medeklinker + y wordt -ies.|study§Bij she komt er -ies achter.',
  '@My dad ___ (have) a red car.|has|have§Bij he is het has.|haves§have wordt has.',
  '@The shop ___ (close) at six.|closes|close§The shop (it): -s erachter.|closies§Gewoon -s: closes.',
  '@I ___ (like) chocolate.|like|likes§Bij I komt er geen -s achter.|liking§Gewoonte of feit: present simple.',
  '@He ___ (do) his homework after dinner.|does|do§Bij he: does.|dos§do wordt does.',
  '@They always ___ (eat) lunch at school.|eat|eats§Bij they komt er geen -s achter.|eating§Always: present simple.']);
PGO({id:'G5.ontkennen',niv:5,dom:'G',sub:'werkwoorden',naam:'don\'t en doesn\'t',opdracht:'Kies of schrijf <b>don\'t</b> of <b>doesn\'t</b>.',
  uitleg:'Ontkennen in de present simple: [[I / you / we / they don\'t + werkwoord]], [[he / she / it doesn\'t + werkwoord]]. Na doesn\'t komt het werkwoord zonder -s: [[She doesn\'t like fish]] (niet: doesn\'t likes).'},[
  '@I ___ like spiders.|don\'t|doesn\'t§Bij I hoort don\'t.|not§In het Engels zeg je niet I not like: don\'t.',
  '@My brother ___ eat vegetables.|doesn\'t|don\'t§My brother (he): doesn\'t.|not§He not eat kan niet: doesn\'t.',
  '@We ___ have a garden.|don\'t|doesn\'t§Bij we hoort don\'t.|haven\'t§In de present simple zeg je: we don\'t have.',
  '@She ___ play the piano.|doesn\'t|don\'t§Bij she hoort doesn\'t.|isn\'t§Bij play (een gewoon werkwoord) gebruik je doesn\'t.',
  '@They ___ live in London.|don\'t|doesn\'t§Bij they hoort don\'t.|aren\'t§Bij live (een gewoon werkwoord) gebruik je don\'t.',
  '@It ___ rain much in summer.|doesn\'t|don\'t§Bij it hoort doesn\'t.|isn\'t§Bij rain (werkwoord) gebruik je doesn\'t.',
  '@You ___ need a coat today.|don\'t|doesn\'t§Bij you hoort don\'t.|not§You not need kan niet: don\'t.']);
PGO({id:'G5.continuous',niv:5,dom:'G',sub:'werkwoorden',naam:'Present continuous: wat gebeurt er nu?',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'Present continuous gebruik je voor iets wat nu, op dit moment, bezig is ([[now, at the moment, look!, listen!]]). Vorm: [[am / is / are + werkwoord + -ing]]: [[She is reading]]. Let op: [[sit → sitting, swim → swimming, write → writing]].'},[
  '@Look! The baby ___ (sleep).|is sleeping|sleeps§Look! Het gebeurt nu: is sleeping.|are sleeping§Bij the baby hoort is.',
  '@Listen! Someone ___ (sing).|is singing|sings§Listen! Het gebeurt nu: is singing.|singing§Je mist is.',
  '@We ___ (watch) a film at the moment.|are watching|watch§At the moment: present continuous.|is watching§Bij we hoort are.',
  '@I ___ (do) my homework now.|am doing|do§Now: present continuous.|is doing§Bij I hoort am.',
  '@They ___ (swim) in the lake right now.|are swimming|are swiming§Bij swim verdubbel je de m: swimming.|swim§Right now: present continuous.',
  '@Be quiet! Dad ___ (work).|is working|works§Be quiet! Het gebeurt nu: is working.|are working§Bij dad hoort is.',
  '@She ___ (write) a letter at the moment.|is writing|is writeing§Bij write valt de e weg: writing.|writes§At the moment: present continuous.']);
PG({id:'G5.thereis',niv:5,dom:'G',sub:'zinsbouw',naam:'there is, there are, some en any',opdracht:'Kies het goede woord.',
  uitleg:'[[There is]] (er is) bij één ding, [[there are]] (er zijn) bij meer dingen. [[some]] gebruik je in een gewone zin, [[any]] in vragen en ontkenningen: [[There are some apples. Are there any apples? There aren\'t any apples.]]'},[
  '@___ a cat in the garden.|There is|There are§Een kat is één dier: there is.|It is§Er is = there is.',
  '@___ three books on the table.|There are|There is§Drie boeken is meervoud: there are.|They are§Er zijn = there are.',
  '@There isn\'t ___ milk in the fridge.|any|some§In een ontkennende zin (isn\'t) gebruik je any.|a§Milk kun je niet tellen, en na isn\'t gebruik je any.',
  '@There aren\'t ___ chairs in the room.|any|some§In een ontkenning gebruik je any.|no§Aren\'t + no is dubbel ontkennend.',
  '@I would like ___ water, please.|some|any§In een gewone zin (en een aanbod of verzoek) gebruik je some.|a§Water kun je niet tellen.',
  '@___ two bathrooms in our house.|There are|There is§Twee badkamers is meervoud.|Has§In het Engels: there are.',
  '@There aren\'t ___ good films on TV tonight.|any|some§In een ontkennende zin (aren\'t) gebruik je any.|a§Films is meervoud, en na aren\'t gebruik je any.']);
spellingEN(5,'lastig','Lastige woorden',"Veel Engelse woorden hebben letters die je niet hoort ([[knee, write, listen]]) of klanken die je op verschillende manieren schrijft ([[because, beautiful, people]]). Leer het woordbeeld: kijk, zeg, dek af, schrijf, controleer.",[
  'because|I stay home ~ I am ill.|becouse,becaus,beacause|be-cause: de au schrijf je als au.',
  'beautiful|What a ~ day!|beatiful,beautifull,butiful|beau-ti-ful: met eau en één l.',
  'people|There are many ~ in the street.|peaple,pepole,peeple|p-e-o-p-l-e.',
  'listen|~ to the teacher.|lisen,lissen,listn|Je hoort de t niet, maar hij staat er wel: lis-ten.',
  'write|~ your name here.|rite,wright,writ|Je hoort de w niet: w-r-i-t-e.',
  'knee|I hurt my ~.|nee,kne,knie|Je hoort de k niet: k-n-e-e.',
  'Wednesday|We have art on ~.|Wensday,Wednesdag,wednesday|Je hoort de eerste d niet: Wed-nes-day, met een hoofdletter.',
  'favourite|Blue is my ~ colour.|favorite,favourit,faveourite|Brits-Engels: favourite, met ou. (Amerikaans: favorite.)']);
V3E({id:'G5.schrijven',niv:5,dom:'G',sub:'schrijven',naam:'Een kort berichtje schrijven',
  uitleg:'Een goed berichtje: begin met een groet ([[Hi …, Dear …]]), schrijf in hele zinnen wat je wilt zeggen, beantwoord de vraag en sluit af ([[See you, Love, Bye]]). Let op hoofdletters bij namen en I.'},[
  'Je vriend Jake vraagt: [[Can you come to my party on Saturday?]] Je kunt helaas niet, want je gaat naar je oma.|Hi Jake, thanks for the invitation! Sorry, I can\'t come. I am visiting my grandma on Saturday. Have a great party!|Hi Jake, thanks for the invitation! Yes, I can come. I am visiting my grandma on Saturday. Have a great party!§Je schrijft Yes, I can come, maar je kunt juist niet: je gaat naar je oma.|i go grandma saturday no party§Geen groet, geen hele zinnen, geen hoofdletters.|Groet de ander en bedank voor de uitnodiging.;Zeg duidelijk dat je niet kunt en waarom.;Sluit vriendelijk af.',
  'Je schrijft een kaartje aan je juf vanaf je vakantie in Spanje.|Dear Miss Smith, greetings from Spain! The weather is hot and sunny. We swim in the sea every day. See you after the holiday! Love, Noor|Dear Miss Smith, greetings from Spain! The weather is hot and sunny. We swims in the sea every day. See you after the holiday! Love, Noor§Bij we hoort swim, zonder -s.|dear miss smith spain is hot i swim love noor§Er staan geen hoofdletters en punten in.|Begin met Dear + naam.;Vertel twee of drie dingen over je vakantie.;Sluit af met See you of Love + je naam.',
  'Een nieuwe klasgenoot uit Engeland vraagt per berichtje: [[What do you like to do after school?]]|Hi Emily! After school I like to play football with my friends. I also like drawing. What about you?|Hi Emily! After school I like play football with my friends. I also like drawing. What about you?§Na like komt to of -ing: I like to play / I like playing.|Hi Emily! I like school. My teacher is nice.§Je beantwoordt de vraag niet: het gaat over na school.|Beantwoord de vraag in hele zinnen.;Vertel iets extra\'s.;Stel zelf een vraag terug.',
  'Je laat een briefje achter voor je Engelse gastmoeder: je bent naar de supermarkt en om vier uur terug.|Hi Sarah, I have gone to the supermarket. I will be back at four o\'clock. See you later! Emma|Hi Sarah, I have gone to the supermarket. I will be back at five o\'clock. See you later! Emma§Je bent om vier uur terug, niet om vijf uur.|Hi Sarah, I am at the supermarket every day. Emma§Je zegt niet wanneer je terug bent en every day klopt niet.|Zeg waar je bent.;Zeg wanneer je terug bent.;Begin met de naam en zet je eigen naam eronder.']);

// ---------- Niveau 5: spreken ----------
nazeggen(5,'uitspraak','Lastige woorden uitspreken',[
  'Thursday the third of three.|Donderdag de derde van drie.','I would like a glass of water.|Ik wil graag een glas water.|i\'d like a glass of water','Excuse me, where is the bathroom?|Pardon, waar is de wc?',
  'My favourite subject is history.|Mijn lievelingsvak is geschiedenis.|my favorite subject is history','I usually walk to school.|Ik loop meestal naar school.','What do you think?|Wat vind jij?',
  'The weather is lovely today.|Het weer is heerlijk vandaag.','Could you help me, please?|Zou je me kunnen helpen?']);
zegEN({id:'M5.reageren',niv:5,dom:'M',sub:'reageren',naam:'Reageren op wat iemand vertelt',opdracht:'Wat zeg je terug?'},[
  'Je vriendin zegt: [[I\'m going to Disneyland tomorrow!]]|Wow, that\'s great! Have fun! / That\'s great! Have fun!|Oh, I\'m sorry.§Dat zeg je als iemand iets naars vertelt.|Yes, I am.§Dat is geen reactie op haar nieuws.|Me too, I\'m ill.§Dat past niet bij wat zij vertelt.',
  'Een klasgenoot zegt: [[My cat died yesterday.]]|Oh no, I\'m so sorry. / I\'m so sorry.|Great, have fun!§Dat is heel onaardig bij slecht nieuws.|That\'s cool.§Dat past niet bij verdrietig nieuws.|Yes, please.§Dat betekent: ja, graag.',
  'De juf vraagt: [[What did you do at the weekend?]]|I went to the beach with my family. / I visited my grandparents.|I go to the beach.§De vraag gaat over het afgelopen weekend: verleden tijd.|Yes, I did.§Het is geen ja/nee-vraag.|At the weekend.§Je herhaalt de vraag, maar geeft geen antwoord.',
  'Een kind vraagt: [[Would you like a biscuit?]]|Yes, please. / Yes please, thank you. / No, thank you.|Yes, I would like.§Na like moet nog iets komen. Kort: Yes, please.|Yes, I do.§Bij Would you like…? zeg je: Yes, please.|You\'re welcome.§Dat zeg je als iemand je bedankt.',
  'Iemand zegt: [[Sorry, I\'m late!]]|That\'s OK. / No problem. / That\'s all right.|You\'re welcome.§Dat zeg je als iemand je bedankt.|Me too.§Dat betekent dat jij ook te laat bent.|Good luck!§Dat zeg je voor een toets of wedstrijd.',
  'Je vriend zegt: [[I have a maths test tomorrow.]]|Good luck! / Good luck with your test!|Well done!§Dat zeg je als het al goed gegaan is.|Happy birthday!§Hij is niet jarig.|Cheers!§Dat zeg je bij het proosten of als bedankje.',
  'Je vriend vertelt: [[I won the swimming competition!]]|Well done! / Congratulations! / That\'s great!|I\'m sorry to hear that.§Dat zeg je bij slecht nieuws.|Me too, I can\'t swim.§Dat past niet.|Never mind.§Dat zeg je als iets mislukt.',
  'Je vriendin vertelt: [[My grandma is in hospital.]]|Oh no, I\'m sorry to hear that. I hope she gets better soon.|Well done!§Dat zeg je als iets goed gaat.|Cool!§Dat is niet aardig bij slecht nieuws.|Great, see you!§Je reageert niet op wat ze vertelt.',
  'Je klasgenoot zegt: [[I\'ve got a new puppy!]]|Really? How cute! What\'s its name? / Oh, lovely! What\'s it called?|I\'m sorry.§Je reageert alsof het slecht nieuws is.|No, I haven\'t.§Je vertelt over jezelf in plaats van te reageren.|Puppies are animals.§Dat is geen reactie.']);
zegEN({id:'M5.situaties',niv:5,dom:'M',sub:'situaties',naam:'In een café of restaurant',opdracht:'Wat zeg je?'},[
  'De ober vraagt: [[Are you ready to order?]] Je wilt een pizza margherita.|Yes, I\'d like a pizza margherita, please. / Can I have a pizza margherita, please?|Yes, I\'m ready. Bye!§Je bestelt niets.|I am a pizza.§Dat betekent: ik ben een pizza.|Give me pizza.§Dat is onbeleefd.',
  'Je wilt betalen.|Can I have the bill, please? / Could I have the bill, please?|Can I have the menu, please?§Dan vraag je om de kaart.|How old is the bill?§Dat betekent: hoe oud is de rekening.|I pay you.§Dat is geen goed Engels.',
  'De ober vraagt: [[Anything to drink?]]|An orange juice, please. / A glass of water, please.|Yes, I eat.§Hij vraagt naar drinken.|I\'m not hungry.§Hij vraagt naar drinken, niet eten.|Anything, please.§Dan zeg je niet wat je wilt.',
  'Je hebt soep gekregen, maar die is koud.|Excuse me, my soup is cold. / Excuse me, this soup is cold.|My soup is cool!§Cool betekent hier: tof.|I like cold soup, thanks.§Je klaagt niet, maar je soep is koud.|Where is the soup?§Je hebt de soep al.',
  'Je wilt weten of er iets zonder vlees op de kaart staat.|Do you have any vegetarian dishes? / Is there anything without meat?|Do you have any meat?§Je vraagt juist om vlees.|I am a vegetable.§Dat betekent: ik ben een groente.|Where is the meat?§Je wilt juist geen vlees.',
  'De ober vraagt: [[Is everything OK?]] Het eten is heerlijk.|Yes, it\'s delicious, thank you! / Yes, everything is great, thanks.|No, it\'s delicious.§No past niet bij een compliment.|Yes, I\'m OK.§Hij vraagt naar het eten, niet hoe het met jou gaat.|It\'s disgusting.§Dat betekent: het is vies.',
  'Je wilt een tafel voor vier personen.|A table for four, please. / Can we have a table for four, please?|Four tables, please.§Je wilt één tafel voor vier mensen.|I am four.§Dat betekent: ik ben vier (jaar).|A table, four o\'clock.§Je noemt een tijd in plaats van het aantal mensen.',
  'Je bent allergisch voor noten.|I\'m allergic to nuts. Are there any nuts in this? / Does this have nuts in it? I\'m allergic.|I love nuts!§Je zegt dat je ze lekker vindt.|Nuts, please.§Je bestelt juist noten.|I am a nut.§Dat betekent: ik ben een noot.']);
PE({id:'M5.cultuur',niv:5,dom:'M',sub:'cultuur',naam:'Feestdagen en gewoontes',opdracht:'Wat weet je over feestdagen in Engelstalige landen?',
  uitleg:'Engelstalige landen hebben hun eigen feestdagen: [[Bonfire Night]] (5 november, VK), [[Thanksgiving]] (VS, eind november), [[Halloween]] (31 oktober) en [[Boxing Day]] (26 december). Kerstcadeautjes komen in het VK en de VS op 25 december.'},[
  'Op welke dag krijgen kinderen in Engeland hun kerstcadeautjes?|op 25 december (eerste kerstdag)|op 5 december§Dat is Sinterklaasavond in Nederland.|op 6 december|op 1 januari',
  'Wat vieren de Britten op [[Bonfire Night]] (5 november)?|dat een aanslag op het parlement in 1605 mislukte|het einde van de zomer|de verjaardag van de koning|Nieuwjaar',
  'Wat doen kinderen met [[Halloween]]?|verkleed langs de deuren gaan voor snoep (trick or treat)|eieren zoeken|een kerstboom versieren|vuurwerk afsteken op het strand',
  'Wat is [[Thanksgiving]]?|een Amerikaans feest waarbij families samen eten en dankbaar zijn|een Engelse sportwedstrijd|een feest voor de koning|een vakantie in de zomer',
  'Wat eten veel Britten bij een [[full English breakfast]]?|eieren, worstjes, bacon en bonen in tomatensaus|hagelslag op brood|alleen fruit|pannenkoeken met stroop',
  'Hoe heet de dag na Kerstmis in het Verenigd Koninkrijk?|Boxing Day|Christmas Eve§Dat is de dag vóór Kerstmis.|New Year\'s Day|Easter Monday']);

// ---------- Niveau 6: woordenschat ----------
woordenEN(6,'reizen','Op reis',[
  'holiday|vakantie|We go on ~ to France.|🏖️','luggage|bagage|Don\'t forget your ~.|🧳','passport|paspoort|Show your ~ at the airport.|🛂','ticket|kaartje|A return ~ to London, please.|🎫',
  'abroad|in het buitenland|Have you ever been ~?|🌍','journey|reis (de tocht zelf)|The ~ takes six hours.|🛤️|trip|','arrive|aankomen|We ~ at ten o\'clock.|🛬||leave','leave|vertrekken|The train will ~ in five minutes.|🛫|depart|arrive',
  'map|kaart (landkaart)|Look at the ~ to find the way.|🗺️','beach|strand|We built sandcastles on the ~.|🏖️','crowded|druk, vol mensen|The beach was very ~.|👥|busy|empty','sightseeing|bezienswaardigheden bekijken|We went ~ in Rome.|🏛️']);
woordenEN(6,'natuur','Natuur en milieu',[
  'environment|milieu|We must protect the ~.|🌱','rubbish|afval|Put your ~ in the bin.|🗑️|litter|','recycle|recyclen|We ~ paper and glass.|♻️','pollution|vervuiling|Cars cause air ~.|🏭',
  'forest|bos|Many animals live in the ~.|🌲|woods|','plastic|plastic|There is too much ~ in the sea.|🧴','save|redden, besparen|Turn off the light to ~ energy.|💡|protect|waste','waste|verspillen|Don\'t ~ water!|🚰||save',
  'dangerous|gevaarlijk|Swimming here is ~.|⚠️|unsafe|safe','safe|veilig|This beach is ~ for children.|🛟||dangerous','huge|enorm|An elephant is a ~ animal.|🐘|enormous|tiny','tiny|piepklein|An ant is ~.|🐜|very small|huge']);
woordenEN(6,'media','Telefoon, internet en media',[
  'screen|scherm|Don\'t look at a ~ before bed.|📱','download|downloaden|You can ~ the app for free.|⬇️','password|wachtwoord|Never share your ~.|🔑','message|bericht|I sent you a ~.|💬',
  'post|plaatsen (online)|She ~s a photo every day.|📸|share|','search|zoeken|I ~ for information online.|🔍|look for|','online|online|We play games ~.|🌐||offline','charge|opladen|I need to ~ my phone.|🔌',
  'follower|volger|He has a thousand ~s.|👥','news|nieuws|I watch the ~ every evening.|📰']);

// ---------- Niveau 6: luisteren ----------
luisterEN(6,'verhaal','Verhalen en gesprekken',[
  {titel:'De verloren hond',soort:'verhaal',tekst:'Last Sunday, Ben took his dog Rocky to the park. Ben threw a ball, but Rocky ran after a rabbit and disappeared into the forest. Ben looked everywhere and shouted his name. After an hour, he went home, very sad. But when he opened the door, Rocky was sitting in the kitchen, eating his dinner!',
   vragen:['Waarom rende Rocky weg?|Hij rende achter een konijn aan.|Hij was bang voor een andere hond.|Hij wilde naar huis.|Hij zocht de bal.','Hoe lang zocht Ben?|een uur|een halfuur|de hele dag|tien minuten','Waar was Rocky aan het eind?|thuis in de keuken|in het bos|bij de buren|in het park']},
  {titel:'Plannen voor het weekend',soort:'gesprek',tekst:'Jess: Are you free on Saturday? There\'s a new film at the cinema. Leo: I can\'t on Saturday, I\'m going to my cousin\'s wedding. What about Sunday? Jess: Sunday is fine. The film starts at half past two. Leo: Perfect. Shall we meet in front of the cinema at two? Jess: Great, see you then!',
   vragen:['Waarom kan Leo zaterdag niet?|Hij gaat naar een bruiloft.|Hij moet werken.|Hij is ziek.|Hij gaat op vakantie.','Hoe laat begint de film?|half drie|twee uur|half twee|drie uur','Waar spreken ze af?|voor de bioscoop|bij Jess thuis|op het station|bij de bruiloft']},
  {titel:'Een schoolproject over plastic',soort:'presentatie',tekst:'Good morning, everyone. Our project is about plastic in the sea. Every year, millions of tonnes of plastic end up in the ocean. Fish and birds eat it, and they get ill. So what can you do? Use a reusable water bottle, say no to plastic bags and always recycle. Thank you for listening!',
   vragen:['Waar gaat het project over?|plastic in de zee|vissen in de rivier|vogels in de stad|recyclen van papier','Wat gebeurt er met vissen en vogels?|Ze eten het plastic en worden ziek.|Ze bouwen er nesten van.|Ze zwemmen weg.|Ze worden groter.','Wat is één van de tips?|een hervulbare waterfles gebruiken|minder vis eten|niet meer naar het strand gaan|plastic tassen kopen']}]);
luisterZinnen(6,'bedoeling','Hoe bedoelt iemand het?',[
  'Oh no! I\'ve lost my keys again!|?Hoe voelt de spreker zich?|Hij baalt.|Hij is blij.|Hij is verbaasd over een cadeau.|Hij is moe.',
  'Wow! Is this for me? Thank you so much!|?Hoe voelt de spreker zich?|Ze is blij verrast.|Ze is boos.|Ze verveelt zich.|Ze is bang.',
  'Could you turn the music down, please? I\'m trying to sleep.|?Wat vraagt de spreker?|Hij vraagt beleefd om zachter te doen.|Hij wil dat de muziek harder gaat.|Hij vraagt welke muziek het is.|Hij zegt dat hij de muziek mooi vindt.',
  'Why don\'t we go swimming? It\'s so hot!|?Wat doet de spreker?|Ze doet een voorstel.|Ze klaagt over het zwembad.|Ze geeft een bevel.|Ze vraagt de weg.',
  'Don\'t touch that! It\'s very hot!|?Wat doet de spreker?|Ze waarschuwt.|Ze nodigt uit.|Ze bedankt.|Ze vraagt om hulp.',
  'I\'m afraid we don\'t have any tickets left.|?Wat zegt de spreker over de kaartjes?|De kaartjes zijn op.|Er zijn nog genoeg kaartjes.|Hij is bang.|De kaartjes zijn gratis.',
  'Well done! You did a great job!|?Wat doet de spreker?|Ze geeft een compliment.|Ze is teleurgesteld.|Ze geeft een waarschuwing.|Ze stelt een vraag.'],{opdracht:'🎧 Luister. Wat bedoelt de spreker?'});
luisterZinnen(6,'informatie','Weerbericht en tijden',[
  'Tomorrow will be cloudy in the morning, with sunshine in the afternoon.|?Wat voor weer wordt het morgen?|\'s ochtends bewolkt, \'s middags zon|de hele dag zon|\'s ochtends zon, \'s middags regen|de hele dag bewolkt',
  'Temperatures will drop to minus two tonight.|?Hoe koud wordt het vannacht?|Vannacht wordt het min 2 graden.|Vannacht wordt het 2 graden.|Vannacht wordt het min 12 graden.|Morgen wordt het 2 graden.',
  'Heavy rain is expected in Scotland this weekend.|?Wat voor weer wordt er verwacht, en waar?|Dit weekend veel regen in Schotland.|Dit weekend zon in Schotland.|Vandaag regen in Engeland.|Dit weekend sneeuw in Schotland.',
  'The concert starts at a quarter to eight.|?Hoe laat begint het concert?|kwart voor acht|kwart over acht|half acht|kwart voor zeven',
  'The next bus leaves in twenty minutes.|?Wanneer gaat de volgende bus?|over twintig minuten|over twaalf minuten|over twee minuten|over een uur',
  'Our shop is open from nine till half past five.|?Wanneer is de winkel open?|van 9 tot half 6|van 9 tot 5|van half 9 tot 5|van 9 tot half 5'],{opdracht:'🎧 Luister. Wat hoor je?'});

// ---------- Niveau 6: lezen ----------
TEKSTE(6,{titel:'Kids and screen time',tekst:['Most children in Britain spend more than three hours a day looking at a screen. They watch videos, play games and chat with friends. Is that a problem?','Doctors say that too much screen time can be bad for your eyes and your sleep. The blue light from a phone makes it harder to fall asleep. That is why they advise turning off all screens one hour before bedtime.','However, screens are not all bad. You can learn a lot online, and video calls help you stay in touch with friends and family who live far away. The most important thing, experts say, is balance: play outside, read a book and meet your friends in real life too.'],vragen:[
  ['letterlijk','Hoeveel tijd per dag kijken de meeste Britse kinderen naar een scherm?','meer dan drie uur','minder dan een uur','precies twee uur','meer dan tien uur'],
  ['verbanden','Waarom kun je slechter inslapen na schermgebruik?','Het blauwe licht van een scherm maakt inslapen moeilijker.','Je ogen worden moe.','Je denkt na over de spelletjes.','Je drinkt te veel frisdrank.'],
  ['verbanden','Alinea 3 begint met [[However]]. Wat laat dat woord zien?','een tegenstelling: nu komen de goede kanten','een voorbeeld van slechte kanten','een conclusie','een opsomming van regels'],
  ['hoofdzaak','Wat is de belangrijkste boodschap van de tekst?','Schermen hebben goede en slechte kanten; het gaat om de balans.','Schermen zijn slecht voor kinderen.','Kinderen moeten meer videobellen.','Britse kinderen slapen te weinig.'],
  ['kritisch','Wat wil de schrijver met deze tekst vooral doen?','informeren','amuseren§De tekst is niet bedoeld om te lachen.','een product verkopen','een verhaal vertellen'],
  ['afleiden','Wat zouden de dokters vinden van gamen tot vlak voor het slapen?','Geen goed idee: schermen moeten een uur voor bedtijd uit.','Prima, als het maar een leuk spel is.','Goed, want gamen maakt moe.','Dat zeggen ze niet.'],
  ['verbanden','[[That is why they advise turning off all screens one hour before bedtime.]] Waar verwijst [[That]] naar?','dat blauw licht het inslapen moeilijker maakt','dat kinderen veel video\'s kijken','dat je online veel kunt leren','dat videobellen goed is']]});
TEKSTE(6,{titel:'The Brave Little Swimmer',fictie:true,tekst:['Maya was the smallest girl in the swimming club. Every week, the bigger children laughed when she jumped into the water. "You\'re too small to win," they said.','On the day of the big race, Maya\'s legs were shaking. She looked at the other swimmers. They were all taller and stronger. "Just do your best," whispered her coach.','The whistle blew. Maya swam as fast as she could. She did not look left or right. When she touched the wall, the crowd was cheering. She looked up at the board: Maya had come second! Nobody laughed that evening.'],vragen:[
  ['letterlijk','Waarom lachten de andere kinderen Maya uit?','Ze was het kleinste meisje van de club.','Ze kon niet zwemmen.','Ze had een gek badpak.','Ze was altijd te laat.'],
  ['afleiden','Hoe voelde Maya zich vlak voor de wedstrijd?','zenuwachtig','verveeld','boos','zeker van de winst'],
  ['afleiden','Wat betekent [[Nobody laughed that evening]]?','Ze hadden nu respect voor Maya.','Iedereen was verdrietig.','De wedstrijd was saai.','Maya was boos op de anderen.'],
  ['letterlijk','Welke plaats haalde Maya?','de tweede','de eerste','de derde','de laatste'],
  ['hoofdzaak','Wat is de boodschap van het verhaal?','Ook als je klein bent, kun je veel bereiken.','Zwemmen is gevaarlijk.','Je moet altijd winnen.','Grote kinderen zijn altijd sterker.']]});
TEKSTE(6,{titel:'Welcome to the Science Museum',tekst:['Opening hours: daily 10.00 – 18.00 (closed 24–26 December). Entry is free, but some special exhibitions cost £12.','Don\'t miss: the Space Zone, where you can see a real rocket, and Wonderlab, our interactive gallery for children aged 7 to 14 (tickets £10). Café on the ground floor. Lockers available for bags and coats (£1).'],vragen:[
  ['letterlijk','Wanneer is het museum dicht?','van 24 tot en met 26 december','op maandag','elke dag na 16.00 uur','in de zomervakantie'],
  ['letterlijk','Wat kost een gewone toegang?','niets, het is gratis','£12','£10','£1'],
  ['afleiden','Een gezin met een kind van 9 wil naar Wonderlab. Wat moeten ze doen?','een kaartje kopen voor Wonderlab','niets betalen, het is gratis','eerst naar het café','een kluisje huren'],
  ['kritisch','Waar zou je deze tekst vinden?','op de website of in een folder van het museum','in een sprookjesboek','in een krant bij het sportnieuws','in een kookboek'],
  ['afleiden','Je wilt niet de hele dag met je jas lopen. Wat kun je doen?','voor £1 een kluisje huren','hem in het café ophangen','niets, jassen mogen niet mee','hem in de Space Zone leggen']]});
TEKSTE(6,{titel:'A blog: my first week at secondary school',tekst:['Hi everyone! Last week I started at Oakfield Secondary School. I was really nervous on my first day, because I didn\'t know anybody. The building is huge and I got lost three times!','But the teachers were very kind. On Wednesday I joined the drama club and I made two new friends, Priya and Josh. Now I\'m not nervous any more. I\'m actually looking forward to next week!'],vragen:[
  ['letterlijk','Waarom was de schrijver zenuwachtig op de eerste dag?','Hij kende nog niemand.','Hij was te laat.','Hij had zijn huiswerk niet af.','De leraren waren streng.'],
  ['afleiden','Waarom verdwaalde de schrijver drie keer?','Het gebouw is erg groot.','Hij had geen rooster.','Hij was moe.','Zijn vrienden stuurden hem de verkeerde kant op.'],
  ['verbanden','[[I\'m actually looking forward to next week!]] Hoe is het gevoel van de schrijver veranderd?','Eerst zenuwachtig, nu heeft hij er zin in.','Eerst blij, nu verdrietig.','Eerst boos, nu bang.','Het gevoel is niet veranderd.'],
  ['hoofdzaak','Waar gaat de blog over?','de eerste week op een nieuwe school','de toneelclub','verdwalen in een stad','vrienden maken op vakantie']]});

// ---------- Niveau 6: grammatica en schrijven ----------
PGO({id:'G6.past',niv:6,dom:'G',sub:'werkwoorden',naam:'Past simple: regelmatig en onregelmatig',opdracht:'Schrijf de verleden tijd (past simple).',
  uitleg:'Past simple gebruik je voor iets wat in het verleden gebeurde en klaar is ([[yesterday, last week, ago, in 2020]]). Regelmatige werkwoorden: <b>-ed</b> ([[play → played, stop → stopped, study → studied]]). Onregelmatige moet je leren: [[go → went, see → saw, have → had, buy → bought, eat → ate]].'},[
  '@Yesterday I ___ (play) football with my friends.|played|play§Yesterday: verleden tijd.|playd§Regelmatig: -ed.',
  '@Last summer we ___ (go) to Italy.|went|goed§go is onregelmatig: went.|go§Last summer: verleden tijd.',
  '@She ___ (see) a whale last week.|saw|seed§see is onregelmatig: saw.|seen§seen is het voltooid deelwoord (have seen).',
  '@We ___ (have) pizza for dinner yesterday.|had|haved§have is onregelmatig: had.|have§Yesterday: verleden tijd.',
  '@He ___ (stop) the car at the traffic lights.|stopped|stoped§Kort klinker + medeklinker: verdubbelen. stopped.|stop§Verleden tijd: -ed.',
  '@I ___ (buy) a new phone two days ago.|bought|buyed§buy is onregelmatig: bought.|brought§brought is de verleden tijd van bring.',
  '@They ___ (study) for the test last night.|studied|studyed§Medeklinker + y: -ied.|study§Last night: verleden tijd.',
  '@My grandparents ___ (live) in Leeds in 1990.|lived|liveed§Eindigt op e: alleen -d.|live§In 1990: verleden tijd.',
  '@Tom ___ (eat) three pancakes this morning.|ate|eated§eat is onregelmatig: ate.|eat§This morning (voorbij): verleden tijd.']);
PG({id:'G6.waswere',niv:6,dom:'G',sub:'werkwoorden',naam:'was en were, did en didn\'t',opdracht:'Kies het goede woord.',
  uitleg:'Verleden tijd van to be: [[I / he / she / it was]], [[you / we / they were]]. Vragen en ontkenningen met een gewoon werkwoord: [[Did you…? I didn\'t…]] + het hele werkwoord (zonder -ed): [[Did you see it? I didn\'t go.]]'},[
  '@I ___ at home yesterday.|was|were§Bij I hoort was.|am§Yesterday: verleden tijd.',
  '@We ___ very tired after the trip.|were|was§Bij we hoort were.|are§After the trip: verleden tijd.',
  '@___ you go to school yesterday?|Did|Do§Yesterday: verleden tijd, dus Did.|Were§Bij go (gewoon werkwoord) gebruik je Did.',
  '@She didn\'t ___ the film.|like|liked§Na didn\'t komt het hele werkwoord, zonder -ed.|likes§Na didn\'t komt het hele werkwoord.',
  '@The film ___ really funny.|was|were§The film is één ding: was.|did§Bij to be (grappig zijn) is het was.',
  '@Where ___ you last night?|were|was§Bij you hoort were.|did§Bij to be (ergens zijn) is het were.',
  '@Did he ___ his homework?|do|did§Na Did komt het hele werkwoord.|done§Na Did komt het hele werkwoord.']);
PGO({id:'G6.vergelijken',niv:6,dom:'G',sub:'vergelijken',naam:'Vergelijken: bigger, the biggest, more beautiful',opdracht:'Schrijf de goede vorm.',
  uitleg:'Korte woorden: <b>-er</b> en <b>the -est</b> ([[tall, taller, the tallest]]; [[big, bigger, the biggest]]; [[happy, happier, the happiest]]). Lange woorden: <b>more</b> en <b>the most</b> ([[more expensive, the most expensive]]). Onregelmatig: [[good, better, the best]]; [[bad, worse, the worst]]. Vergelijken doe je met [[than]]: [[taller than]].'},[
  '@An elephant is ___ (big) than a horse.|bigger|biger§Korte klinker + medeklinker: verdubbelen. bigger.|more big§Kort woord: -er.',
  '@Mount Everest is the ___ (high) mountain in the world.|highest|most high§Kort woord: the -est.|higher§Met the: overtreffende trap.',
  '@This book is ___ (interesting) than the film.|more interesting|interestinger§Lang woord: more.|most interesting§Met than: vergrotende trap (more).',
  '@My dog is ___ (good) than your dog!|better|gooder§good is onregelmatig: better.|best§Met than: better.',
  '@Today is the ___ (hot) day of the year.|hottest|hotest§Korte klinker + medeklinker: verdubbelen. hottest.|most hot§Kort woord: the -est.',
  '@This is the ___ (bad) film I have ever seen!|worst|baddest§bad is onregelmatig: the worst.|worse§Met the: overtreffende trap.',
  '@Lisa is ___ (happy) than she was last year.|happier|happyer§y wordt i: happier.|more happy§Kort woord op -y: -ier.',
  '@A Ferrari is the most ___ (expensive) car in the shop.|expensive|expensivest§Lang woord: the most + het gewone woord.|more expensive§Er staat al most: alleen expensive.']);
PG({id:'G6.vaak',niv:6,dom:'G',sub:'zinsbouw',naam:'always, often, never: waar in de zin?',opdracht:'Welke zin is goed?',
  uitleg:'Woorden als [[always, usually, often, sometimes, never]] staan vóór het gewone werkwoord ([[I always walk]]), maar áchter am/is/are ([[She is always late]]). Anders dan in het Nederlands: niet [[I walk always]].'},[
  'Welke zin is goed?|@I always walk to school.|@I walk always to school.§always staat vóór het werkwoord.|@Always I walk to school.§Normaal staat always vlak voor het werkwoord.',
  'Welke zin is goed?|@She is never late.|@She never is late.§Bij is staat never erachter.|@Never she is late.§Bij is staat never erachter.',
  'Welke zin is goed?|@We often play tennis.|@We play often tennis.§often staat vóór het werkwoord.|@We play tennis often to.§Dat klopt niet.',
  'Welke zin is goed?|@They are usually at home.|@They usually are at home.§Bij are staat usually erachter.|@Usually they at home.§Er ontbreekt een werkwoord.',
  'Welke zin is goed?|@He sometimes eats fish.|@He eats sometimes fish.§sometimes staat vóór het werkwoord.|@He sometimes eat fish.§Bij he: eats.',
  'Welke zin is goed?|@I never drink coffee.|@I drink never coffee.§never staat vóór het werkwoord.|@I don\'t never drink coffee.§Dubbele ontkenning: never alleen is genoeg.']);
PG({id:'G6.voornaamwoorden',niv:6,dom:'G',sub:'woordsoorten',naam:'me, him, her, us, them',opdracht:'Kies het goede woord.',
  uitleg:'Als onderwerp: [[I, you, he, she, it, we, they]]. Na een werkwoord of voorzetsel: [[me, you, him, her, it, us, them]]: [[Can you help me? I like them. This is for her.]]'},[
  '@Can you help ___, please?|me|I§Na help (werkwoord) gebruik je me.|my§my staat voor een zelfstandig naamwoord (my bag).',
  '@I like Tom. I play football with ___.|him|he§Na with gebruik je him.|his§his staat voor een zelfstandig naamwoord.',
  '@Where are my keys? I can\'t find ___.|them|they§Na find gebruik je them.|it§Keys is meervoud: them.',
  '@This present is for Anna. Give it to ___.|her|she§Na to gebruik je her.|him§Anna is een meisje: her.',
  '@Our teacher always helps ___.|us|we§Na helps gebruik je us.|our§our staat voor een zelfstandig naamwoord.',
  '@___ and my sister went to the cinema.|I|Me§Als onderwerp (wie gingen?) gebruik je I.|My§Wie gingen? I.']);
spellingEN(6,'werkwoorden','Werkwoordsvormen schrijven','Let op de spelling als je -ing of -ed toevoegt: een e aan het eind valt weg ([[make → making]]), na een korte klinker + medeklinker verdubbel je ([[swim → swimming, stop → stopped]]), medeklinker + y wordt -ied ([[try → tried]]).',[
  'swimming|I love ~ in the sea.|swiming,swimmming,swimmeing|Korte klinker + medeklinker: verdubbel de m.',
  'making|She is ~ a cake.|makeing,makking,maiking|De e valt weg: making.',
  'stopped|The bus ~ at the station.|stoped,stopt,stoppd|Korte klinker + medeklinker: verdubbel de p.',
  'tried|I ~ to call you.|tryed,tride,tryd|Medeklinker + y wordt -ied.',
  'writing|He is ~ an email.|writting,writeing,riting|De e valt weg, de t blijft enkel: writing.',
  'studied|We ~ for the test.|studyed,studed,studdied|Medeklinker + y wordt -ied.',
  'running|The dog is ~ in the park.|runing,runnning,runeing|Korte klinker + medeklinker: verdubbel de n.',
  'played|We ~ a game.|plaied,playd,plaid|Klinker + y: gewoon -ed (played).']);
V3E({id:'G6.schrijven',niv:6,dom:'G',sub:'schrijven',naam:'Een e-mail of verslagje schrijven',
  uitleg:'Een goede korte tekst: beantwoord wat er gevraagd wordt, schrijf in hele zinnen, gebruik signaalwoorden ([[and, but, because, then]]) en kies de goede tijd: over vroeger de past simple ([[went, saw, played]]).'},[
  'Je schrijft je Engelse penvriend wat je afgelopen weekend hebt gedaan.|Hi Sam! Last weekend I went to the beach with my family. The weather was sunny, so we swam in the sea. In the evening we ate fish and chips. What did you do?|Hi Sam! Last weekend I go to the beach with my family. The weather is sunny, so we swim in the sea. In the evening we eat fish and chips. What did you do?§Het ging over vorig weekend: gebruik de verleden tijd (went, was, swam, ate).|beach sea fish chips weekend good§Dit zijn losse woorden, geen zinnen.|Gebruik de verleden tijd voor vorig weekend.;Vertel wat, waar en met wie.;Gebruik signaalwoorden zoals and, so, then.',
  'Je schrijft een berichtje aan je Engelse oom om hem te bedanken voor je verjaardagscadeau, een boek.|Dear Uncle Mark, thank you very much for the book! I started reading it yesterday and it is really exciting. I hope to see you soon. Love, Tim|Dear Uncle Mark, thank you very much for the game! I started playing it yesterday and it is really exciting. I hope to see you soon. Love, Tim§Je kreeg een boek, geen spel.|Dear Uncle Mark, I have a book. Love, Tim§Je bedankt hem niet.|Begin met een groet en bedank duidelijk.;Vertel wat je van het cadeau vindt.;Sluit vriendelijk af.',
  'Je vraagt per e-mail aan een Engelse camping of er nog plaats is in juli.|Dear Sir or Madam, I would like to know if you have a place for a tent from 10 to 17 July. We are two adults and two children. Could you also tell me the price? Kind regards, Eva de Vries|Hi! We want to come to your campsite in July with two adults and two children. How much is it? Bye, Eva§Je noemt geen precieze data, en Hi en Bye zijn te informeel voor een camping.|Dear Sir or Madam, I want a place. Kind regards.§Je vertelt niet wanneer en voor hoeveel mensen.|Begin formeel met Dear Sir or Madam.;Noem data, aantal personen en je vraag.;Sluit af met Kind regards + je naam.',
  'Je schrijft voor de schoolkrant twee zinnen over de schoolreis naar de dierentuin.|On Tuesday class 8 went to the zoo. We saw lions and giraffes, but the best part was feeding the penguins!|On Tuesday class 8 goes to the zoo. We see lions and giraffes, but the best part is feeding the penguins!§Het is al gebeurd: gebruik de verleden tijd (went, saw, was).|zoo lions penguins nice!§Dit zijn geen hele zinnen.|Schrijf over het verleden in de past simple.;Vertel wat er gebeurde en wat het leukst was.;Gebruik hoofdletters en punten.']);

// ---------- Niveau 6: spreken ----------
zegEN({id:'M6.situaties',niv:6,dom:'M',sub:'situaties',naam:'Op vakantie: kaartjes, hotel en hulp vragen',opdracht:'Wat zeg je?'},[
  'Je staat op het station en wilt een retourtje naar Oxford.|A return ticket to Oxford, please. / Can I have a return ticket to Oxford, please?|A single ticket from Oxford, please.§Single is enkele reis, en from betekent vanuit.|Where is Oxford?§Je vraagt waar Oxford ligt.|I return to Oxford.§Dat betekent: ik ga terug naar Oxford.',
  'Je komt aan bij het hotel. Je ouders hebben een kamer geboekt op de naam De Jong.|Hello, we have a reservation in the name of De Jong. / Hi, we booked a room for De Jong.|Hello, I want a room.§Er is al een kamer geboekt.|Where is De Jong?§Je vraagt waar meneer De Jong is.|Good night, De Jong.§Dat zeg je als je gaat slapen.',
  'Je wilt weten hoe laat het ontbijt is in het hotel.|What time is breakfast? / When is breakfast served?|Where is breakfast?§Je vraagt waar het ontbijt is.|Is breakfast tasty?§Je vraagt of het lekker is.|I want breakfast now.§Je vraagt niet hoe laat het is.',
  'Je wilt een foto laten maken door een voorbijganger.|Excuse me, could you take a photo of us, please? / Excuse me, can you take a picture of us?|Excuse me, can I take your photo?§Dan wil jij een foto van hem maken.|Give me a photo.§Dat is onbeleefd en klopt niet.|Do you like photos?§Je vraagt of hij foto\'s leuk vindt.',
  'Je hebt je tas laten liggen in de trein.|Excuse me, I left my bag on the train. Can you help me? / I lost my bag on the train.|My bag is on the train, thank you.§Je vraagt geen hulp.|I want a new bag.§Je zoekt je eigen tas.|Where is the train?§Je zoekt je tas, niet de trein.',
  'Je wilt weten waar de dichtstbijzijnde bushalte is.|Excuse me, where is the nearest bus stop? / Excuse me, is there a bus stop near here?|Excuse me, where is the next bus?§Je vraagt wanneer de bus komt.|I am a bus stop.§Dat betekent: ik ben een bushalte.|The bus is late.§Dat is geen vraag.',
  'In het hotel werkt de douche niet.|Excuse me, the shower in our room isn\'t working. Could someone fix it? / Sorry, our shower doesn\'t work.|The shower is very nice.§Je zegt niet wat het probleem is.|I want a shower now!§Dat is onbeleefd en je legt het probleem niet uit.|Where is the swimming pool?§Je vraagt naar het zwembad.',
  'Je wilt weten hoe lang de rit naar Edinburgh duurt.|How long does it take to get to Edinburgh? / How long is the journey to Edinburgh?|How far is Edinburgh?§Je vraagt de afstand, niet de tijd.|How much is Edinburgh?§Je vraagt wat Edinburgh kost.|When is Edinburgh?§Dat is geen goed Engels.']);
zegEN({id:'M6.reageren',niv:6,dom:'M',sub:'reageren',naam:'Je mening geven en reageren',opdracht:'Wat zeg je?'},[
  'Je klasgenoot zegt: [[I think homework is a waste of time.]] Jij bent het ermee eens.|I agree with you. / I agree. / Yes, I think so too.|I disagree.§Dat betekent dat je het er niet mee eens bent.|I don\'t know.§Je geeft geen mening.|Thank you very much.§Je bedankt, maar zegt niet wat je vindt.',
  'Je vriend zegt: [[Football is the best sport in the world!]] Jij vindt van niet.|I don\'t agree. I think tennis is better. / I disagree, I prefer tennis.|I agree, football is the best.§Dan ben je het juist met hem eens.|Yes, please.§Dat past niet bij een mening.|Football is a sport.§Dat is een feit, geen mening.',
  'De juf vraagt: [[What do you think of the new school canteen?]]|I think it\'s really nice. / In my opinion it\'s great.|I eat in the canteen.§Je vertelt wat je doet, niet wat je ervan vindt.|Yes, I do.§Het is geen ja/nee-vraag.|The canteen is new.§Dat wist de juf al: wat vind je ervan?',
  'Je wilt een voorstel doen om naar het strand te gaan.|Why don\'t we go to the beach? / Shall we go to the beach? / Let\'s go to the beach!|We went to the beach.§Dat is verleden tijd, geen voorstel.|The beach is big.§Dat is geen voorstel.|Do you go to the beach?§Je vraagt of hij vaak naar het strand gaat.',
  'Je vriendin stelt voor: [[Let\'s go to the cinema tonight!]] Je hebt er zin in.|That\'s a great idea! / Good idea! / Sure, why not!|No, I don\'t.§Dat past niet bij een voorstel.|I\'m sorry to hear that.§Dat zeg je bij slecht nieuws.|You\'re welcome.§Dat zeg je als iemand je bedankt.',
  'Je vriend zegt: [[I think dogs are better pets than cats.]] Je weet het niet zeker.|I\'m not sure. Cats are nice too. / Maybe, but I also like cats.|I agree, dogs are the best!§Dan ben je het juist helemaal eens.|I\'m a cat.§Dat betekent: ik ben een kat.|You\'re stupid.§Dat is onaardig.',
  'De juf vraagt: [[Which do you prefer, summer or winter?]]|I prefer summer, because I love swimming. / Summer, because it\'s warm.|Yes, I prefer.§Je zegt niet wat je kiest.|I don\'t prefer.§Dat is geen goed Engels.|Summer is a season.§Je zegt niet wat jij het leukst vindt.',
  'Je wilt vragen wat je vriendin van je nieuwe tekening vindt.|What do you think of my drawing? / Do you like my drawing?|What do you draw?§Je vraagt wat zij tekent.|I think your drawing is nice.§Je vraagt niets, je geeft een mening.|Where is my drawing?§Je vraagt waar de tekening is.']);
PE({id:'M6.presenteren',niv:6,dom:'M',sub:'presenteren',naam:'Een korte presentatie houden',opdracht:'Je houdt een korte presentatie in het Engels.',
  uitleg:'Een presentatie heeft een begin (groeten en het onderwerp noemen: [[Today I\'m going to talk about…]]), een middenstuk (een paar punten met [[First, … Then, … Finally, …]]) en een slot ([[Thank you for listening. Are there any questions?]]).'},[
  'Hoe begin je je presentatie?|@Good morning, everyone. Today I\'m going to talk about my hobby.|@Thank you for listening.§Dat zeg je aan het eind.|@Any questions?§Dat vraag je aan het eind.|@Finally, I want to say…§Finally gebruik je voor het laatste punt.',
  'Hoe sluit je je presentatie af?|@Thank you for listening. Are there any questions?|@Hello, my name is Tim.§Dat zeg je aan het begin.|@First, I will tell you about…§Daarmee begin je een nieuw punt.|@Today I\'m going to talk about dogs.§Daarmee begin je.',
  'Je wilt je tweede punt aankondigen. Wat zeg je?|@Secondly, I\'d like to tell you about…|@In conclusion…§Daarmee begin je de afsluiting.|@Goodbye!§Dan stop je ineens.|@Good morning, everyone.§Daarmee begin je.',
  'Iemand stelt een vraag die je niet verstaat. Wat zeg je?|@Sorry, could you repeat the question, please?|@No questions, thank you.§Er is wel een vraag.|@Good question! Goodbye!§Je beantwoordt de vraag niet.|@I don\'t like questions.§Dat is onbeleefd.',
  'Je wilt laten zien dat je bij een plaatje bent. Wat zeg je?|@As you can see in this picture…|@As you can hear in this picture…§Een plaatje kun je niet horen.|@This is the end.§Dan stop je.|@Listen to the picture.§Een plaatje kun je niet horen.',
  'Je wilt je publiek een vraag stellen om ze erbij te betrekken. Wat zeg je?|@Who of you has ever been to London?|@Thank you for listening.§Dat zeg je aan het eind.|@I have ever been to London.§Dat is geen vraag en geen goed Engels.|@Questions are boring.§Dat past niet in een presentatie.',
  'Je wilt je laatste punt aankondigen. Wat zeg je?|@Finally, I want to tell you about my favourite place.|@Firstly, I want to tell you…§Daarmee begin je het eerste punt.|@Good morning, everyone.§Dat zeg je aan het begin.|@Any questions?§Dat vraag je na het laatste punt.',
  'Je wilt uitleggen waarom je dit onderwerp koos. Wat zeg je?|@I chose this topic because I love animals.|@I chose this topic but I love animals.§But geeft een tegenstelling, geen reden.|@This topic is chose by me.§Dat is geen goed Engels.|@Because animals.§Dit is geen hele zin.']);
PE({id:'M6.cultuur',niv:6,dom:'M',sub:'cultuur',naam:'Brits- en Amerikaans-Engels',opdracht:'Brits of Amerikaans?',
  uitleg:'In deze app leer je Brits-Engels, maar Amerikaans-Engels is ook goed. Sommige woorden verschillen: [[flat / apartment]], [[biscuit / cookie]], [[holiday / vacation]], [[football / soccer]], [[mum / mom]], [[colour / color]].'},[
  'Een Brit zegt [[flat]]. Wat zegt een Amerikaan?|@apartment|@house§Huis is in beide landen house.|@room|@floor',
  'Een Amerikaan zegt [[cookie]]. Wat zegt een Brit meestal?|@biscuit|@cake|@bread|@sweet',
  'Een Brit gaat op [[holiday]]. Wat zegt een Amerikaan?|@vacation|@trip around|@weekend|@journey',
  'Hoe noemen Amerikanen voetbal meestal?|@soccer|@football§Football is in Amerika een ander spel (American football).|@footy|@rugby',
  'Welk woord is Brits-Engels?|@colour|@color§Dat is de Amerikaanse spelling.|@coulor|@colr',
  'Een Amerikaan zegt [[fries]]. Wat zegt een Brit?|@chips|@crisps§Crisps zijn chips uit een zak.|@potatoes|@frites']);

// ===== Niveau 7 en 8 (onderbouw vo, A1+ en A2−): kerndoelen onderbouw =====
// Kerndoelen onderbouw: informatie halen uit eenvoudige gesproken en geschreven teksten, alledaagse gesprekken voeren,
// eenvoudige teksten schrijven, strategieën gebruiken (raden uit de context, hulp vragen).

// ---------- Niveau 7: woordenschat ----------
woordenEN(7,'school','De middelbare school',[
  'subject|vak|My favourite ~ is biology.|📚','uniform|schooluniform|In Britain most pupils wear a school ~.|👔','lesson|les|The first ~ starts at 8.30.|🕣','canteen|kantine|We have lunch in the ~.|🍽️',
  'detention|nablijven (straf)|He got a ~ for being late.|⏰','mark|cijfer|I got a good ~ for my test.|💯|grade|','exam|examen|She is studying for her final ~s.|📝|test|','pupil|leerling|There are 900 ~s at my school.|🧑‍🎓|student|teacher',
  'strict|streng|Our maths teacher is very ~.|😠||easy-going','fail|zakken, niet halen|Did you ~ the test?|❌||pass','pass|halen (een toets)|I hope I ~ my exam.|✅|succeed|fail','borrow|lenen (van iemand)|Can I ~ your ruler?|🤲||lend']);
woordenEN(7,'koken','Eten en koken',[
  'boil|koken (in water)|~ the eggs for ten minutes.|🥚','fry|bakken (in de pan)|~ the onions in a little oil.|🍳','recipe|recept|This ~ is from my grandma.|📜','ingredients|ingrediënten|What ~ do we need?|🧂',
  'delicious|heerlijk|This soup is ~!|😋|tasty|disgusting','sweet|zoet|Sugar is ~.|🍬||sour','spicy|pittig|Indian food can be very ~.|🌶️|hot|mild','raw|rauw|You can eat carrots ~.|🥕||cooked',
  'fresh|vers|We buy ~ bread every day.|🥖||stale','bowl|kom|A ~ of cereal.|🥣','meal|maaltijd|Breakfast is the first ~ of the day.|🍽️','vegetarian|vegetarisch|She doesn\'t eat meat. She is ~.|🥗']);
woordenEN(7,'sport','Sport en wedstrijden',[
  'match|wedstrijd|We won the ~ 3–1.|🏟️|game|','score|scoren|Who ~d the goal?|⚽','referee|scheidsrechter|The ~ blew the whistle.|🧑‍⚖️','coach|trainer, coach|Our ~ is very strict.|📣',
  'win|winnen|I hope we ~ today.|🏆|beat|lose','lose|verliezen|Nobody likes to ~.|😞||win','fit|fit, in vorm|Swimming keeps you ~.|💪|healthy|unfit','champion|kampioen|She is the national ~.|🥇|winner|',
  'competition|wedstrijd, competitie|I entered a swimming ~.|🏅|contest|','practise|oefenen (Brits)|You need to ~ every day.|🔁|train|','injury|blessure|He can\'t play because of an ~.|🩹','fan|fan, supporter|He is a big ~ of Liverpool.|📣|supporter|']);
PG({id:'W7.valkuilen',optEN:false,niv:7,dom:'W',sub:'valkuilen',naam:'Valse vrienden: lijkt Nederlands, betekent iets anders',opdracht:'Wat betekent het vetgedrukte woord?',
  uitleg:'Sommige Engelse woorden lijken op Nederlandse woorden, maar betekenen iets anders. Dat zijn <b>valse vrienden</b>. Bekende: [[brave]] = dapper (niet braaf), [[also]] = ook (niet alsof), [[become]] = worden (niet bekomen), [[map]] = landkaart (niet: een map voor papieren), [[kind]] = aardig.'},[
  '@The firefighter was very <b>brave</b>.|dapper|braaf§Valse vriend! brave betekent dapper. Braaf is well-behaved.|bang|boos',
  '@I <b>also</b> like pizza.|ook|alsof§Valse vriend! also betekent ook.|altijd|alleen',
  '@I want to <b>become</b> a doctor.|worden|bekomen§Valse vriend! become betekent worden.|bekijken|beginnen',
  '@Look at the <b>map</b> to find the way.|landkaart, plattegrond|map (om papieren in te doen)§Valse vriend! Een map voor papieren is a folder.|boek|bord',
  '@She is very <b>kind</b> to animals.|aardig|kinderachtig§Valse vriend! kind betekent aardig (a child = een kind).|bang|streng',
  '@The <b>chef</b> made a delicious meal.|kok|baas§Valse vriend! chef betekent kok. Baas is boss.|ober|eigenaar',
  '@I <b>will</b> help you tomorrow.|zal|wil§Valse vriend! will is toekomst (zal). Willen is want.|kan|moet',
  '@Where did you <b>stay</b> during your holiday?|verblijven, logeren|staan§Valse vriend! stay betekent blijven of verblijven. Staan is stand.|stoppen|stelen']);

// ---------- Niveau 7: luisteren ----------
luisterEN(7,'verhaal','Gesprekken tussen tieners',[
  {titel:'Een nieuwe leerling',soort:'gesprek',tekst:'Grace: Hi, you\'re new here, aren\'t you? I\'m Grace. Luca: Hi, I\'m Luca. Yes, we moved here from Italy last month. Grace: Cool! How do you like it so far? Luca: It\'s OK, but the weather is terrible! And I still get lost in this building. Grace: Don\'t worry, I\'ll show you around. What lesson have you got next? Luca: Geography, in room 214. Grace: Me too! Come on, follow me.',
   vragen:['Sinds wanneer woont Luca hier?|sinds vorige maand|sinds vorig jaar|sinds vorige week|al zijn hele leven','Wat vindt Luca niet leuk aan zijn nieuwe woonplaats?|het weer|de school|de leraren|het eten','Waarom kan Grace Luca makkelijk helpen?|Ze heeft dezelfde les in hetzelfde lokaal.|Ze komt ook uit Italië.|Ze is zijn buurmeisje.|Ze is lerares aardrijkskunde.']},
  {titel:'Een uitnodiging',soort:'telefoongesprek',tekst:'Ollie: Hey Fatima, it\'s Ollie. I\'m having a barbecue on Saturday for my birthday. Do you want to come? Fatima: Oh, thanks! What time? Ollie: From six o\'clock, in our garden. Fatima: I\'d love to, but I have a swimming competition until seven. Can I come a bit later? Ollie: Of course, no problem! Fatima: Great, see you on Saturday then.',
   vragen:['Waarom geeft Ollie een barbecue?|Hij is jarig.|Het is het einde van het schooljaar.|Hij heeft een wedstrijd gewonnen.|Zijn ouders zijn weg.','Waarom komt Fatima later?|Ze heeft tot zeven uur een zwemwedstrijd.|Ze moet oppassen.|Ze moet huiswerk maken.|Ze is ziek.','Wat antwoordt Ollie op Fatima\'s vraag?|Dat is geen probleem.|Dan moet ze maar niet komen.|Ze moet om zes uur komen.|Ze mag haar zwemspullen meenemen.']},
  {titel:'Een sportblessure',soort:'gesprek',tekst:'Mum: How was the match, Jack? Jack: Terrible. We lost four–nil and I hurt my ankle in the first half. Mum: Oh no! Can you walk on it? Jack: Yes, but it hurts a lot. The coach says I can\'t play for two weeks. Mum: Let\'s put some ice on it, and if it doesn\'t get better, we\'ll go to the doctor tomorrow.',
   vragen:['Hoe ging de wedstrijd?|Ze verloren met 4–0.|Ze wonnen met 4–0.|Het werd gelijkspel.|De wedstrijd ging niet door.','Wat zei de trainer?|Jack mag twee weken niet spelen.|Jack moet meer trainen.|Jack moet naar het ziekenhuis.|Jack was de beste speler.','Wat doen ze als het morgen niet beter is?|naar de dokter gaan|ijs op de enkel leggen|toch gaan voetballen|de trainer bellen']}]);
luisterZinnen(7,'informatie','Advertenties en mededelingen',[
  'Sale! Everything in the shop is half price this weekend.|Dit weekend is alles de helft van de prijs.|Dit weekend is de winkel dicht.|Alleen kleding is in de uitverkoop.|Alles kost dit weekend dubbel.',
  'Attention please: the school canteen will be closed tomorrow. Please bring your own lunch.|Morgen moet je je eigen lunch meenemen.|Morgen is er gratis lunch.|Morgen is er geen school.|Morgen begint de school later.',
  'The 10.15 train to Manchester will leave from platform 6 instead of platform 4.|De trein vertrekt van perron 6 in plaats van 4.|De trein vertrekt van perron 4 in plaats van 6.|De trein naar Manchester is vervallen.|De trein vertrekt om 10.45 uur.',
  'Buy two pizzas and get the third one free!|Bij twee pizza\'s krijg je de derde gratis.|Alle pizza\'s zijn gratis.|Drie pizza\'s kosten het dubbele.|Je krijgt een gratis drankje bij twee pizza\'s.',
  'Visitors are not allowed to feed the animals.|Je mag de dieren geen eten geven.|Je mag de dieren aaien.|Je mag de dieren voeren.|Je mag geen foto\'s maken.',
  'Tryouts for the school basketball team are on Thursday after school in the sports hall.|Donderdag na school is de selectie voor het basketbalteam.|Donderdag is de basketbalfinale.|Donderdag is er geen gym.|Elke donderdag is er basketbaltraining.'],{opdracht:'🎧 Luister naar het bericht. Wat is de belangrijkste informatie?'});
luisterZinnen(7,'bedoeling','Wat wil de spreker?',[
  'Would you like to come to my party on Friday?|Ze nodigt iemand uit.|Ze bedankt iemand.|Ze verontschuldigt zich.|Ze geeft een bevel.',
  'I\'m really sorry I forgot your birthday.|Hij biedt zijn excuses aan.|Hij feliciteert iemand.|Hij nodigt iemand uit.|Hij klaagt.',
  'You should wear a helmet when you ride your bike.|Ze geeft een advies.|Ze vraagt om hulp.|Ze maakt een grapje.|Ze bedankt iemand.',
  'Could you do me a favour and feed my cat this weekend?|Hij vraagt om een gunst.|Hij biedt hulp aan.|Hij geeft een compliment.|Hij weigert iets.',
  'Shall I carry that bag for you?|Hij biedt hulp aan.|Hij vraagt om hulp.|Hij klaagt over de tas.|Hij weigert te helpen.',
  'This is the third time this week that you\'re late!|?Hoe voelt de spreker zich?|Ze is geïrriteerd.|Ze is blij.|Ze maakt een compliment.|Ze is verrast.',
  'I\'m afraid I can\'t come. I have to babysit my little brother.|Ze slaat een uitnodiging af.|Ze neemt een uitnodiging aan.|Ze is bang.|Ze vraagt om hulp.'],{opdracht:'🎧 Luister. Wat doet de spreker?'});

// ---------- Niveau 7: lezen ----------
TEKSTE(7,{titel:'The boy who saved the bees',tekst:['When Tom Harris was twelve, he noticed something strange: there were hardly any bees in his grandmother\'s garden. "My gran told me that when she was young, the garden was full of them," Tom says.','He started reading about bees and discovered that many of them are dying because there are fewer wild flowers. So Tom decided to do something. He collected seeds, put them in small paper bags and sold them at school for 50p each.','In two years, Tom sold more than 3,000 bags. Now hundreds of gardens in his town are full of flowers again. "And full of bees," he adds with a smile.'],vragen:[
  ['letterlijk','Wat viel Tom op in de tuin van zijn oma?','Er waren bijna geen bijen.','Er stonden geen bloemen meer.','Er was een bijennest.','De tuin was te klein.'],
  ['verbanden','Waarom gaan veel bijen dood, volgens de tekst?','Er zijn minder wilde bloemen.','Het is te koud.','Mensen gebruiken gif.','Er zijn te veel vogels.'],
  ['letterlijk','Wat deed Tom met de zaadjes?','Hij verkocht ze in zakjes op school.','Hij gaf ze aan zijn oma.','Hij plantte ze in het park.','Hij stuurde ze naar andere landen.'],
  ['afleiden','Wat zegt de laatste zin over het resultaat?','Het plan van Tom werkt: er zijn weer bijen.','Tom is niet tevreden.','De bloemen zijn alweer weg.','Tom gaat stoppen.'],
  ['hoofdzaak','Welke titel past ook goed bij deze tekst?','Een jongen helpt de bijen met bloemzaad','Waarom oma\'s van tuinieren houden','Hoe je geld verdient op school','Bijen zijn gevaarlijk'],
  ['verbanden','[[So Tom decided to do something.]] Wat laat [[So]] hier zien?','een gevolg: daarom kwam Tom in actie','een tegenstelling','een voorbeeld','een tijd in het verleden']]});
TEKSTE(7,{titel:'The Secret Door',fictie:true,tekst:['Nobody had used the old library on the top floor of Hillcrest School for years. Lily only went there because it was raining and she wanted to be alone.','Behind the last bookcase she saw a small wooden door. It was locked, but there was a key on a hook above it, covered in dust. Her heart was beating fast as she turned the key.','The door opened onto a narrow staircase. At the top was a tiny room with a round window, an old desk and a diary. On the cover were three words: "Do not read." Lily smiled. Of course she was going to read it.'],vragen:[
  ['afleiden','Waarom ging Lily naar de oude bibliotheek?','Ze wilde alleen zijn en het regende.','Ze moest een boek terugbrengen.','Een leraar stuurde haar erheen.','Ze zocht de geheime deur.'],
  ['letterlijk','Waar hing de sleutel?','aan een haakje boven de deur','in het slot','onder de boekenkast','in het dagboek'],
  ['afleiden','Hoe voelde Lily zich toen ze de sleutel omdraaide?','gespannen','verveeld','boos','verdrietig'],
  ['afleiden','Wat vertelt de laatste zin over Lily?','Ze is nieuwsgierig.','Ze is gehoorzaam.','Ze is bang.','Ze is moe.'],
  ['letterlijk','Wat lag er in het kamertje?','een dagboek','een sleutel','een kaart','een brief']]});
TEKSTE(7,{titel:'Library rules',tekst:['Welcome to Greenfield Public Library! You can borrow up to six books at a time for three weeks.','If you return a book late, you pay 20p per day. Lost or damaged books must be paid for. Please keep quiet in the reading room and switch your phone to silent. Food is not allowed, but you may bring a bottle of water.','Free Wi-Fi is available. Ask at the front desk for the password.'],vragen:[
  ['letterlijk','Hoeveel boeken mag je tegelijk lenen?','zes','drie','twintig','onbeperkt'],
  ['afleiden','Je brengt een boek vijf dagen te laat terug. Wat betaal je?','£1','20p','£5','niets'],
  ['letterlijk','Wat mag je meenemen in de bibliotheek?','een flesje water','een broodje','je telefoon met geluid aan','een ijsje'],
  ['kritisch','Wat is het doel van deze tekst?','uitleggen wat de regels zijn','een spannend verhaal vertellen','reclame maken voor boeken','een mening geven over lezen'],
  ['hoofdzaak','Welk onderwerp komt NIET in de tekst voor?','de openingstijden','lenen en terugbrengen','eten en drinken','internet'],
  ['verbanden','[[Food is not allowed, but you may bring a bottle of water.]] Wat laat [[but]] hier zien?','een uitzondering op de regel','een reden voor de regel','een gevolg van de regel','een voorbeeld van eten']]});
TEKSTE(7,{titel:'Message board: what\'s your best holiday?',tekst:['@Jade_14: Mine was camping in Scotland. It rained every single day, but we saw dolphins and ate the best fish and chips ever. Weird, but amazing!','@Sam_the_man: Disney World in Florida, no doubt. The rollercoasters were incredible, although the queues were really long, sometimes two hours!','@Noor.NL: I loved our trip to Morocco. The markets were so colourful and the food was delicious. The only problem: it was 42 degrees!'],vragen:[
  ['letterlijk','Wat zag Jade in Schotland?','dolfijnen','walvissen','zeehonden','haaien'],
  ['verbanden','[[The rollercoasters were incredible, although the queues were really long.]] Wat betekent [[although]]?','hoewel','omdat','dus','zodra'],
  ['afleiden','Wat vond Noor minder fijn aan Marokko?','de hitte','het eten','de markten','het hotel'],
  ['kritisch','Wat hebben de drie berichten gemeen?','Ze noemen allemaal iets goeds en iets minder goeds.','Ze zijn allemaal negatief.','Ze gaan allemaal over Amerika.','Ze geven allemaal reisadvies over geld.'],
  ['afleiden','Waarom noemt Jade haar vakantie [[weird, but amazing]]?','Het regende steeds, maar ze beleefde toch mooie dingen.','Ze vond Schotland raar en saai.','Ze heeft er niets gezien.','Het was te warm.']]});

// ---------- Niveau 7: grammatica en schrijven ----------
PGO({id:'G7.simplecont',niv:7,dom:'G',sub:'werkwoorden',naam:'Present simple of present continuous?',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'<b>Present simple</b>: gewoontes en feiten ([[every day, usually, often, never]]): [[She plays tennis on Mondays.]] <b>Present continuous</b>: nu bezig of tijdelijk ([[now, at the moment, look!, this week]]): [[She is playing tennis now.]] Werkwoorden als [[like, know, want, need]] staan bijna nooit in de -ing-vorm.'},[
  '@I usually ___ (walk) to school, but today I\'m taking the bus.|walk|am walking§Usually: gewoonte, dus present simple.|walks§Bij I: geen -s.',
  '@Look! It ___ (snow)!|is snowing|snows§Look! Het gebeurt nu: present continuous.|snowing§Je mist is.',
  '@My dad ___ (work) in a hospital.|works|is working§Een feit (zijn baan): present simple.|work§Bij my dad: -s.',
  '@Be quiet! The baby ___ (sleep).|is sleeping|sleeps§Be quiet! Het gebeurt nu.|sleep§Bij the baby: is sleeping.',
  '@Water ___ (boil) at 100 degrees.|boils|is boiling§Een feit dat altijd waar is: present simple.|boil§Water (it): -s.',
  '@I ___ (know) the answer!|know|am knowing§Know staat bijna nooit in de -ing-vorm.|knows§Bij I: geen -s.',
  '@We ___ (have) dinner at the moment. Can I call you back?|are having|have§At the moment: present continuous (have = eten hier).|has§Bij we: are having.',
  '@She never ___ (drink) coffee.|drinks|is drinking§Never: gewoonte, present simple.|drink§Bij she: -s.']);
PGO({id:'G7.goingto',niv:7,dom:'G',sub:'werkwoorden',naam:'Toekomst met going to',opdracht:'Maak de zin af met <b>going to</b>.',
  uitleg:'Met [[am / is / are + going to + werkwoord]] vertel je wat je van plan bent, of wat er zeker gaat gebeuren omdat je het al ziet: [[I\'m going to visit my aunt. Look at those clouds! It\'s going to rain.]]'},[
  '@Next summer we ___ visit Canada.|are going to|is going to§Bij we hoort are.|going to§Je mist are.',
  '@Look at those black clouds! It ___ rain.|is going to|are going to§Bij it hoort is.|going§Je mist is en to.',
  '@I ___ study harder next year.|am going to|is going to§Bij I hoort am.|going to§Je mist am.',
  '@My sister ___ start a new job on Monday.|is going to|are going to§Bij my sister hoort is.|go to§Het is is going to.',
  '@They ___ build a new school here.|are going to|is going to§Bij they hoort are.|going to§Je mist are.',
  '@What ___ you going to do after school?|are|is§Bij you hoort are.|do§Het is: What are you going to do?']);
PG({id:'G7.vraagwoorden',niv:7,dom:'G',sub:'zinsbouw',naam:'Vraagwoorden: who, what, where, when, why, how',opdracht:'Welk vraagwoord past?',
  uitleg:'[[who]] = wie, [[what]] = wat, [[where]] = waar, [[when]] = wanneer, [[why]] = waarom, [[how]] = hoe, [[which]] = welke (keuze), [[whose]] = van wie, [[how much / how many]] = hoeveel.'},[
  '@___ is your birthday? – On 3 May.|When|Where§Het antwoord is een datum: When.|What§Het antwoord is een datum: When.',
  '@___ do you live? – In Leeds.|Where|When§Het antwoord is een plaats: Where.|Who§Het antwoord is een plaats: Where.',
  '@___ are you crying? – Because I lost my phone.|Why|How§Het antwoord begint met because: Why.|What§Het antwoord is een reden: Why.',
  '@___ is that girl? – That\'s my cousin.|Who|What§Het gaat om een persoon: Who.|Whose§Whose = van wie.',
  '@___ brothers have you got? – Two.|How many|How much§Broers kun je tellen: How many.|What§Het antwoord is een aantal: How many.',
  '@___ bag is this? – It\'s Tom\'s.|Whose|Who\'s§Who\'s = who is. Van wie = Whose.|Which§Het antwoord zegt van wie: Whose.',
  '@___ do you get to school? – By bus.|How|What§Het antwoord is een manier: How.|Where§Het antwoord is een manier: How.',
  '@___ does it cost? – Ten pounds.|How much|How many§Geld (een bedrag): How much.|What§Je vraagt naar de prijs: How much.']);
spellingEN(7,'homofonen','Woorden die hetzelfde klinken',"Deze woorden klinken (bijna) hetzelfde, maar je schrijft ze anders: [[their]] (hun) / [[there]] (daar) / [[they're]] (they are); [[your]] (jouw) / [[you're]] (you are); [[to]] / [[too]] (ook, te) / [[two]]; [[its]] (zijn, van een ding) / [[it's]] (it is).",[
  "their|The children love ~ teacher.|there,they're|their = hun.",
  "there|Put your bag over ~.|their,they're|there = daar.",
  "they're|~ going to the cinema tonight.|their,there|they're = they are.",
  "your|Is this ~ phone?|you're,youre|your = jouw.",
  "you're|~ my best friend.|your,youre|you're = you are.",
  "too|This tea is ~ hot.|to,two|too = te (of ook).",
  "it's|~ raining again.|its,its'|it's = it is.",
  "its|The dog is eating ~ dinner.|it's,its'|its = zijn (van een ding of dier), zonder apostrof.",
  "where|~ do you live?|were,wear|where = waar.",
  "wear|I ~ a uniform at school.|where,were|wear = dragen (kleren)."]);
V3E({id:'G7.schrijven',niv:7,dom:'G',sub:'schrijven',naam:'Een informele e-mail schrijven',
  uitleg:'Een informele e-mail: begin met [[Hi / Dear + naam]], reageer op wat de ander schreef, beantwoord alle vragen, voeg iets toe en sluit af ([[Write back soon! / Love / Best wishes]]). Schrijf in hele zinnen en gebruik signaalwoorden ([[because, but, so, also]]).'},[
  'Je Engelse vriendin Amy schreef: [[What is your new school like? Do you like your teachers?]] Je antwoordt.|Hi Amy, thanks for your email! My new school is great. It is much bigger than my old school, so I got lost on the first day. Most teachers are nice, but my maths teacher is quite strict. Write back soon! Love, Sanne|Hi Amy, thanks for your email! My new school is great. It is much bigger than my old school, so I got lost on the first day. Write back soon! Love, Sanne§Je vergeet de tweede vraag: wat vind je van je leraren?|Hi Amy, I like football and pizza. Love, Sanne§Je beantwoordt de vragen niet.|Beantwoord alle vragen van Amy.;Leg iets uit met because, but of so.;Begin en eindig zoals in een informele e-mail.',
  'Je nodigt je Engelse uitwisselingsleerling uit om zaterdag mee te gaan naar het strand.|Hi Ben, would you like to come to the beach with us on Saturday? My dad can pick you up at ten. Bring your swimming things and some sun cream! Let me know. Cheers, Daan|Hi Ben, would you like to come to the beach with us? Bring your swimming things and some sun cream! Let me know. Cheers, Daan§Je noemt niet wanneer: Ben weet niet dat het zaterdag om tien uur is.|Hi Ben, I went to the beach last Saturday. It was nice. Daan§Je nodigt hem niet uit en het gaat over vorige week.|Nodig duidelijk uit (Would you like to…?).;Geef dag, tijd en praktische informatie.;Vraag om een reactie.',
  'Je bedankt per e-mail je gastgezin in Engeland voor de leuke week.|Dear Mr and Mrs Taylor, thank you so much for having me last week. I really enjoyed the trip to York and your delicious Sunday roast. I hope you can visit us in the Netherlands one day. Best wishes, Lotte|Dear Mr and Mrs Taylor, thank you so much for having me last week. It was a very nice week. Best wishes, Lotte§Beleefd, maar je noemt niets concreets wat je leuk vond.|Dear Mr and Mrs Taylor, the food was bad but the trip was OK. Lotte§Dat is niet beleefd in een bedankmail.|Bedank duidelijk.;Noem iets concreets wat je leuk vond.;Sluit vriendelijk en beleefd af.',
  'Een vriend vraagt: [[What did you do in the holidays?]] Je antwoordt kort.|Hi Max! In the holidays I went to Spain with my family. We stayed in a small hotel near the beach. I also learned to surf! How were your holidays?|Hi Max! In the holidays I go to Spain with my family. We stay in a small hotel near the beach. I also learn to surf! How were your holidays?§Het gaat over het verleden: went, stayed, learned.|Spain beach surf hotel good§Dit zijn geen zinnen.|Gebruik de verleden tijd.;Vertel wat, waar en met wie.;Stel een vraag terug.']);

// ---------- Niveau 7: spreken ----------
zegEN({id:'M7.situaties',niv:7,dom:'M',sub:'situaties',naam:'Kleren kopen en ruilen',opdracht:'Wat zeg je?'},[
  'Je wilt een T-shirt passen.|Can I try this T-shirt on, please? / Could I try this on, please?|Can I try this T-shirt, please?§Kleren passen is try on.|Where can I buy this T-shirt?§Je bent al in de winkel.|Is this T-shirt fit?§Dat is geen goed Engels.',
  'De verkoper vraagt: [[What size are you?]]|I\'m a medium. / Medium, please.|I\'m fine, thanks.§Hij vraagt je maat, niet hoe het gaat.|It\'s twenty pounds.§Dat is een prijs.|I\'m thirteen years old.§Hij vraagt je maat, niet je leeftijd.',
  'De broek is te klein.|It\'s too small. Have you got a bigger size? / Do you have this in a larger size?|It\'s too big. Have you got a smaller size?§Je zegt het omgekeerde.|I want small trousers.§Je wilt juist een grotere.|The trousers are cheap.§Dat is het probleem niet.',
  'Je wilt een trui ruilen, want hij is kapot.|I\'d like to exchange this jumper. It\'s damaged. / This jumper has a hole in it. Can I exchange it?|I\'d like to buy this jumper.§Je wilt hem ruilen, niet kopen.|This jumper is beautiful.§Je zegt niet wat het probleem is.|Give me money.§Dat is onbeleefd.',
  'De verkoper vraagt: [[Would you like a bag?]] Je hebt zelf een tas.|No, thanks. I\'ve got one. / No, thank you, I have a bag.|Yes, I\'ve got one.§Yes betekent dat je wél een tas wilt.|I am a bag.§Dat betekent: ik ben een tas.|Bags are expensive.§Je beantwoordt de vraag niet.',
  'Je wilt weten of de schoenen ook in het zwart zijn.|Have you got these shoes in black? / Do you have these in black?|Are these shoes black?§Je ziet al dat ze niet zwart zijn.|I want black.§Dat is kort en onbeleefd.|These shoes are black, thank you.§Je vraagt niets.',
  'Je wilt je geld terug, want de jas past niet.|This coat doesn\'t fit. Could I have a refund, please? / Can I get my money back? It doesn\'t fit.|This coat fits perfectly.§Dan is er geen probleem.|Can I buy another coat?§Je wilt je geld terug, geen nieuwe jas.|I\'d like to pay by card.§Je wilt juist geld terug.',
  'De verkoper vraagt: [[How would you like to pay?]]|By card, please. / In cash, please.|Yes, I\'d like to pay.§Je zegt niet hoe je betaalt.|I like paying.§Dat beantwoordt de vraag niet.|Twenty pounds, please.§Je noemt een bedrag, niet hoe je betaalt.']);
zegEN({id:'M7.reageren',niv:7,dom:'M',sub:'reageren',naam:'Uitnodigingen aannemen en afslaan',opdracht:'Wat zeg je?'},[
  'Je vriend vraagt: [[Do you fancy going to the cinema tonight?]] Je wilt graag.|Yes, I\'d love to! What time? / Sure, sounds great!|No, I don\'t fancy.§Na fancy moet iets komen, en je wilt juist wél.|I\'m sorry to hear that.§Dat zeg je bij slecht nieuws.|Yes, I did.§Dat is verleden tijd.',
  'Je vriendin vraagt: [[Would you like to come to my party on Saturday?]] Je kunt niet.|I\'d love to, but I can\'t. I\'m visiting my grandparents. / Sorry, I can\'t. I\'m busy on Saturday.|No.§Dat is erg kort en onbeleefd: geef een reden.|Yes, I\'d love to!§Dan zeg je juist ja.|I don\'t like parties with you.§Dat is onaardig.',
  'Je wilt een klasgenoot uitnodigen om samen huiswerk te maken.|Would you like to do our homework together? / Shall we do the homework together?|Do you do your homework?§Je vraagt of hij huiswerk maakt.|I did my homework together.§Dat is geen uitnodiging.|Homework is boring.§Dat is een mening, geen uitnodiging.',
  'Je vriend vraagt of je zaterdag komt voetballen. Je weet het nog niet zeker.|Maybe, I\'m not sure yet. Can I let you know tomorrow? / I don\'t know yet. I\'ll tell you tomorrow.|Yes, definitely!§Je weet het nog niet zeker.|No, never.§Je weet het nog niet zeker.|I played football yesterday.§Je beantwoordt de vraag niet.',
  'Je vriend vraagt: [[Do you want to come to my birthday party?]] Je wilt graag.|Yes, I\'d love to! Thanks for inviting me. / Sure, I\'d love to come!|No, thank you, I\'d love to.§No en I\'d love to spreken elkaar tegen.|Happy birthday!§Hij vraagt of je komt.|I don\'t know you.§Dat is onaardig.',
  'Je moet een afspraak afzeggen.|I\'m really sorry, but I can\'t come tomorrow. Can we do it another day? / Sorry, something has come up. Shall we meet next week?|See you tomorrow!§Dan zeg je juist dat je komt.|I don\'t want to see you.§Dat is onaardig.|Tomorrow is Tuesday.§Je zegt niet dat je niet kunt.',
  'Je vriendin vraagt: [[Shall we meet at the station at 2?]] Je wilt liever om 3 uur.|Could we make it 3 o\'clock instead? / Is 3 OK? 2 is a bit early for me.|Yes, 2 is perfect.§Je wilt juist een andere tijd.|The station is big.§Je reageert niet op de tijd.|I don\'t like stations.§Je stelt geen andere tijd voor.']);
PE({id:'M7.cultuur',niv:7,dom:'M',sub:'cultuur',naam:'Naar school in het Verenigd Koninkrijk',opdracht:'Wat weet je over scholen in het Verenigd Koninkrijk?',
  uitleg:'In het VK beginnen kinderen met 4 of 5 jaar op de [[primary school]]. Met 11 gaan ze naar de [[secondary school]], waar ze vaak een uniform dragen. Op hun 16e doen ze examens ([[GCSEs]]), en met 18 de [[A levels]] voor de universiteit.'},[
  'Wat dragen de meeste Britse leerlingen naar school?|een schooluniform|wat ze zelf willen|een sportpak|een hoed',
  'Hoe heet de brugklas in Engeland?|Year 7|Grade 1§Grade gebruiken ze in Amerika.|Group 8§Groep 8 is de laatste klas van de Nederlandse basisschool.|Class A',
  'Welke examens doen Britse leerlingen rond hun 16e?|GCSEs|A levels§Die doen ze rond hun 18e.|SATs|het eindexamen vwo',
  'Wat is een [[boarding school]]?|een school waar leerlingen ook wonen en slapen|een school op een schip|een school voor surfen|een school zonder leraren',
  'Hoe noemen Britse leerlingen de pauze?|break|holiday|lunchtime only|free period',
  'Wat is een [[house]] op veel Britse scholen?|een groep leerlingen die punten verdient voor wedstrijden|het huis van de directeur|het schoolgebouw|een huiswerkclub']);
PE({id:'M7.presenteren',niv:7,dom:'M',sub:'presenteren',naam:'Over jezelf vertellen',opdracht:'Je vertelt in het Engels over jezelf. Welke zin past het best?',
  uitleg:'Vertel over jezelf in duidelijke zinnen: wie je bent ([[I\'m … and I live in …]]), wat je doet ([[In my free time I …]]) en wat je vindt ([[I really like … because …]]). Geef een reden of voorbeeld: dan wordt je verhaal levendiger.'},[
  'Je wilt vertellen wat je in je vrije tijd doet.|@In my free time I play hockey and I play the guitar.|@In my free time is hockey.§Er ontbreekt een onderwerp en werkwoord.|@My free time I am hockey.§Dat is geen goed Engels.|@I free time hockey.§Er ontbreekt een werkwoord.',
  'Je wilt zeggen waarom je van koken houdt.|@I love cooking because I like trying new recipes.|@I love cooking but I like recipes.§But geeft een tegenstelling, geen reden.|@I love cooking so recipes.§So geeft een gevolg en de zin klopt niet.|@Because I love cooking.§Dit is een halve zin.',
  'Je wilt je familie voorstellen.|@There are four people in my family: my parents, my sister and me.|@My family have four.§Dat is geen goed Engels.|@I am four people in my family.§Dat betekent: ik ben vier mensen.|@Four family my parents sister me.§Er ontbreekt een werkwoord.',
  'Je wilt vertellen wat je later wilt worden.|@When I grow up, I want to be a vet.|@When I grow up, I will a vet.§Er ontbreekt be: I will be a vet.|@I want become a vet.§Na want komt to: want to become.|@Later I am vet.§Er ontbreekt a, en je vertelt niet dat je het wilt.',
  'Je wilt vertellen waar je woont.|@I live in a small village near Utrecht.|@I live on a small village near Utrecht.§Bij een dorp: in, niet on.|@I am living small village.§Dat is geen goed Engels.|@My village is live near Utrecht.§Dat is geen goed Engels.',
  'Je wilt vertellen wat je lievelingsvak is en waarom.|@My favourite subject is history because I love stories about the past.|@My favourite subject is history but I love stories.§But geeft een tegenstelling, geen reden.|@History is my favourite because.§Na because moet een reden komen.|@I favourite history.§Er ontbreekt een werkwoord.',
  'Je wilt vertellen wat je afgelopen zomer deed.|@Last summer I went camping in France with my family.|@Last summer I go camping in France.§Last summer is verleden tijd: went.|@Next summer I went camping.§Next past niet bij went.|@Last summer camping France.§Er ontbreekt een werkwoord.']);

// ---------- Niveau 8: woordenschat ----------
woordenEN(8,'film','Film, series en muziek',[
  'actor|acteur|My favourite ~ is in this film.|🎭','series|serie|I\'m watching a new ~ on Netflix.|📺','episode|aflevering|The last ~ was amazing.|🎬','scary|eng|I don\'t like ~ films.|👻|frightening|',
  'funny|grappig|It\'s a very ~ comedy.|😂|hilarious|serious','boring|saai|The film was so ~ that I fell asleep.|🥱|dull|exciting','exciting|spannend|The ending was really ~.|🤩|thrilling|boring','review|recensie|I read a ~ of the film online.|⭐',
  'audience|publiek|The ~ clapped for ten minutes.|👏','lyrics|songtekst|I know all the ~ of this song.|🎤','famous|beroemd|She is a ~ singer.|🌟|well-known|unknown','release|uitbrengen|The band will ~ a new album next week.|💿']);
woordenEN(8,'werk','Werk en bijbaantjes',[
  'job|baan, klus|My first ~ was in a café.|💼|work|','earn|verdienen|How much do you ~ per hour?|💷','salary|salaris|Doctors have a high ~.|💰|pay|','customer|klant|The ~ is always right.|🛒',
  'part-time|parttime, deeltijd|I have a ~ job on Saturdays.|⌛||full-time','boss|baas|My ~ is very friendly.|👔|manager|employee','apply|solliciteren|I want to ~ for this job.|📨','interview|sollicitatiegesprek|I have a job ~ tomorrow.|🤝',
  'experience|ervaring|Do you have any ~ with children?|📈','busy|druk|Saturday is our ~est day.|🏃|hectic|quiet','reliable|betrouwbaar|We need a ~ babysitter.|✅|trustworthy|unreliable','skills|vaardigheden|Good computer ~ are important.|🛠️']);
woordenEN(8,'lijf','Gezond leven',[
  'exercise|bewegen, sporten|You should ~ for an hour a day.|🏃','diet|voeding, eetpatroon|A healthy ~ includes fruit and vegetables.|🥗','sleep|slaap, slapen|Teenagers need nine hours of ~.|😴','stress|stress|Exams can cause a lot of ~.|😫',
  'habit|gewoonte|Biting your nails is a bad ~.|🔁','avoid|vermijden|Try to ~ sugary drinks.|🚫','energy|energie|Breakfast gives you ~.|⚡','weight|gewicht|He wants to lose ~.|⚖️',
  'tired|moe|I\'m always ~ on Monday morning.|😩|exhausted|energetic','relax|ontspannen|Listening to music helps me ~.|🧘|chill out|','advice|advies|Can you give me some ~?|💡|tip|','improve|verbeteren|Sport can ~ your mood.|📈|get better|worsen']);
PG({id:'W8.collocaties',niv:8,dom:'W',sub:'collocaties',naam:'make of do? take, have en catch',opdracht:'Welk werkwoord hoort erbij?',
  uitleg:'Sommige woorden horen vast bij elkaar. [[make]]: iets maken of veroorzaken ([[make a mistake, make a cake, make friends, make noise]]). [[do]]: activiteiten en werk ([[do homework, do the dishes, do sport, do your best]]). Ook vast: [[take a photo, have breakfast, catch a bus, pay attention]].'},[
  '@Don\'t worry if you ___ a mistake.|make|do§Een fout maken: make a mistake.|take§Vaste combinatie: make a mistake.',
  '@I have to ___ my homework first.|do|make§Huiswerk maken: do your homework.|have§Vaste combinatie: do homework.',
  '@Can you ___ a photo of us?|take|make§Een foto maken: take a photo.|do§Vaste combinatie: take a photo.',
  '@We ___ breakfast at seven.|have|make§Ontbijten: have breakfast. (Make breakfast = het klaarmaken.)|take§Vaste combinatie: have breakfast.',
  '@Hurry up, or we\'ll miss the bus! We have to ___ the 8.15.|catch|take a§Je haalt de bus: catch the bus.|reach§Vaste combinatie: catch a bus.',
  '@It\'s easy to ___ friends at a new club.|make|do§Vrienden maken: make friends.|get§Vaste combinatie: make friends.',
  '@Please ___ attention to the teacher.|pay|give§Opletten: pay attention.|make§Vaste combinatie: pay attention.',
  '@Who is going to ___ the dishes tonight?|do|make§Afwassen: do the dishes.|clean§Vaste combinatie: do the dishes.',
  '@Could you please stop ___ so much noise?|making|doing§Lawaai maken: make noise.|having§Vaste combinatie: make noise.']);

// ---------- Niveau 8: luisteren ----------
luisterEN(8,'verhaal','Gesprekken en verhalen',[
  {titel:'Een bijbaantje',soort:'sollicitatiegesprek',tekst:'Manager: So, why do you want to work at our café, Emily? Emily: Well, I love making coffee and I enjoy talking to people. I also need some money because I want to go to France next summer. Manager: Have you got any experience? Emily: Not in a café, but I help at my aunt\'s bakery every Saturday. Manager: Good. Can you work on Sunday mornings, from eight till one? Emily: Yes, that\'s fine.',
   vragen:['Waarom wil Emily geld verdienen?|Ze wil volgende zomer naar Frankrijk.|Ze wil een nieuwe telefoon.|Ze wil een koffiezetapparaat kopen.|Ze moet haar tante terugbetalen.','Welke ervaring heeft Emily?|Ze helpt op zaterdag in de bakkerij van haar tante.|Ze werkte al in een café.|Ze heeft geen ervaring.|Ze werkte in een restaurant in Frankrijk.','Wanneer gaat Emily werken?|op zondagochtend van acht tot één|op zaterdag de hele dag|elke avond|op zondagmiddag']},
  {titel:'De verkeerde trein',soort:'verhaal',tekst:'Last month I travelled to Edinburgh to visit my cousin. I was so busy texting my friends that I got on the wrong train. After half an hour I looked out of the window and realised we were going south, not north! I got off at the next station and had to wait two hours for a train back. In the end, I arrived in Edinburgh at midnight instead of six o\'clock in the evening. My cousin still laughs about it.',
   vragen:['Waarom stapte de verteller in de verkeerde trein?|Hij was druk met berichtjes sturen.|Het bord gaf de verkeerde trein aan.|Hij was in slaap gevallen.|De conducteur stuurde hem verkeerd.','Hoe merkte hij dat het fout ging?|Hij zag dat de trein naar het zuiden reed.|Zijn neef belde hem.|De conducteur controleerde zijn kaartje.|De trein stopte in Londen.','Hoeveel later kwam hij aan dan gepland?|zes uur later|twee uur later|een halfuur later|een dag later']},
  {titel:'Te veel stress?',soort:'radio-interview',tekst:'Presenter: Many teenagers feel stressed about exams. Dr Patel, what\'s your advice? Dr Patel: First, make a realistic plan and start early, so you don\'t have to study everything the night before. Second, take regular breaks: after forty minutes of studying, go for a short walk. And finally, don\'t forget to sleep! Your brain needs sleep to remember what you\'ve learned.',
   vragen:['Over welk probleem gaat het interview?|stress bij tieners door examens|te weinig slaap bij volwassenen|te veel huiswerk op de basisschool|tieners die niet willen sporten','Wat is het eerste advies?|een realistische planning maken en op tijd beginnen|de avond van tevoren alles leren|veel koffie drinken|samen met vrienden leren','Waarom is slaap belangrijk, volgens Dr Patel?|Je hersenen hebben slaap nodig om te onthouden wat je leerde.|Dan heb je minder honger.|Dan word je sneller.|Dan kun je \'s nachts leren.']}]);
luisterZinnen(8,'informatie','Nieuws en berichten op de radio',[
  'Because of heavy snow, all schools in the north of England will be closed tomorrow.|Morgen zijn de scholen in Noord-Engeland dicht door sneeuw.|Morgen zijn alle Engelse scholen open.|Morgen sneeuwt het in het zuiden.|De scholen sluiten volgende week.',
  'The concert has been cancelled because the singer is ill. Tickets will be refunded.|Het concert gaat niet door; je krijgt je geld terug.|Het concert wordt verplaatst; je kaartje blijft geldig.|De zanger komt later.|Er zijn nog kaartjes te koop.',
  'There are long delays on the M25 after an accident near Heathrow.|Lange files op de M25 door een ongeluk bij Heathrow.|Een vliegtuig heeft vertraging op Heathrow.|De M25 is helemaal leeg.|Een ongeluk op het station.',
  'Scientists have discovered a new species of frog in the Amazon rainforest.|Wetenschappers ontdekten een nieuwe kikkersoort.|Een kikkersoort is uitgestorven.|Het regenwoud is gesloten.|Wetenschappers zoeken een verdwenen kikker.',
  'Liverpool won the match three–two after a goal in the last minute.|Liverpool won met 3–2 door een doelpunt in de laatste minuut.|Liverpool verloor met 3–2.|Liverpool speelde 2–2 gelijk.|Liverpool won met 3–0.',
  'From next month, plastic bags will cost twenty pence in all supermarkets.|Vanaf volgende maand kost een plastic tas 20 pence.|Plastic tassen worden verboden.|Plastic tassen worden gratis.|Plastic tassen kosten nu al 2 pond.'],{opdracht:'🎧 Luister naar het bericht. Wat is het nieuws?'});
luisterZinnen(8,'bedoeling','Toon en bedoeling',[
  'Oh great, it\'s raining again. Just what I needed.|Hij is sarcastisch: hij baalt van de regen.|Hij is blij met de regen.|Hij heeft regen nodig voor de tuin.|Hij weet niet wat voor weer het is.',
  'I can\'t believe you\'ve done all the washing-up! Thanks a million!|Ze is blij verrast en dankbaar.|Ze is boos.|Ze gelooft het echt niet.|Ze wil dat hij nog meer afwast.',
  'If I were you, I\'d talk to the teacher about it.|Hij geeft een advies.|Hij klaagt over de leraar.|Hij weet niet wat hij moet doen.|Hij stelt een vraag.',
  'You\'ve broken my phone? Are you serious?|Ze is geschokt en boos.|Ze maakt een grap.|Ze is blij.|Ze wil een nieuwe telefoon kopen.',
  'Well, the food was OK, I suppose, but I wouldn\'t go back.|Hij was niet erg tevreden.|Hij vond het eten heerlijk.|Hij wil er snel weer heen.|Hij heeft niet gegeten.',
  'Don\'t forget to lock the door when you leave, will you?|Ze herinnert iemand aan iets.|Ze vraagt of de deur open mag.|Ze bedankt iemand.|Ze nodigt iemand uit.'],{opdracht:'🎧 Luister. Hoe bedoelt de spreker het?'});

// ---------- Niveau 8: lezen ----------
TEKSTE(8,{titel:'Should schools ban mobile phones?',tekst:['More and more schools in England are banning mobile phones during the school day. Pupils have to hand in their phones in the morning and get them back after their last lesson.','Supporters of the ban say pupils concentrate better in class and talk more with each other during break. "Before the ban, everybody was looking at a screen at lunchtime," says headteacher Mark Evans. "Now they actually play games and chat."','However, not everyone agrees. Some parents want to be able to contact their children in case of an emergency. And some pupils say they use their phones for school work, for example to check their timetable or to look up words.','Research shows mixed results. Some schools report better marks, while others see little difference. What is clear is that the debate is not over yet.'],vragen:[
  ['letterlijk','Wanneer krijgen leerlingen hun telefoon terug?','na hun laatste les','in de lunchpauze','aan het eind van de week','nooit'],
  ['hoofdzaak','Waar gaat alinea 2 vooral over?','de voordelen van een telefoonverbod','de nadelen van een telefoonverbod','het onderzoek naar cijfers','ouders die het niet eens zijn'],
  ['verbanden','Alinea 3 begint met [[However]]. Wat volgt er?','argumenten tegen het verbod','meer argumenten voor het verbod','een voorbeeld van het verbod','de conclusie'],
  ['letterlijk','Waarom willen sommige ouders dat kinderen hun telefoon houden?','om ze te kunnen bereiken in een noodgeval','zodat ze spelletjes kunnen spelen','zodat ze betere cijfers halen','omdat telefoons duur zijn'],
  ['kritisch','Wat is de bedoeling van de schrijver?','beide kanten van een discussie laten zien','lezers overtuigen dat telefoons verboden moeten worden','reclame maken voor een telefoon','een grappig verhaal vertellen'],
  ['afleiden','Wat bedoelt de schrijver met [[the debate is not over yet]]?','Er is nog geen duidelijk antwoord; de discussie gaat door.','Iedereen is het nu eens.','Het verbod wordt morgen ingevoerd.','Het onderzoek is mislukt.'],
  ['afleiden','Wat vindt headteacher Mark Evans van het verbod?','Hij is er positief over.','Hij is ertegen.','Hij twijfelt nog.','Hij zegt er niets over.']]});
TEKSTE(8,{titel:'The Night Bus',fictie:true,tekst:['It was almost midnight when Josh got on the night bus. He was the only passenger, apart from an old woman in a green coat who sat at the back, knitting.','"Going far?" she asked. Josh didn\'t really want to talk, but he told her he was going home after a fight with his best friend. The old woman nodded slowly. "When I was your age, I lost my best friend because I was too proud to say sorry," she said. "I still think about her."','When the bus stopped, Josh got off and took out his phone. He looked back to say goodbye, but the seat at the back was empty. Only a ball of green wool lay on the floor.'],vragen:[
  ['letterlijk','Waarom zat Josh zo laat in de bus?','Hij ging naar huis na ruzie met zijn beste vriend.','Hij had overgewerkt.','Hij kwam van een feestje.','Hij had de laatste trein gemist.'],
  ['afleiden','Waarom vertelt de oude vrouw haar eigen verhaal?','Ze wil Josh aanraden om sorry te zeggen.','Ze wil dat Josh haar helpt breien.','Ze verveelt zich.','Ze wil Josh bang maken.'],
  ['afleiden','Wat gaat Josh waarschijnlijk doen met zijn telefoon?','zijn vriend bellen of een bericht sturen','een taxi bellen','een foto van de bus maken','de vrouw opzoeken'],
  ['afleiden','Wat maakt het einde mysterieus?','De vrouw is ineens verdwenen; alleen haar wol ligt er nog.','De bus rijdt zonder chauffeur.','Josh is zijn telefoon kwijt.','Het is ineens ochtend.'],
  ['hoofdzaak','Wat is het thema van het verhaal?','vriendschap en sorry durven zeggen','reizen met het openbaar vervoer','breien als hobby','angst in het donker']]});
TEKSTE(8,{titel:'Volunteers wanted!',tekst:['Do you love animals? Are you over 14? Then Happy Paws Animal Shelter needs YOU!','We are looking for volunteers to walk our dogs, clean the cages and play with the cats. You can work for as little as two hours a week. No experience needed: we will train you.','As a volunteer, you will make new friends, learn how to look after animals and gain experience that looks great on your CV. Interested? Fill in the form on our website before 1 March.'],vragen:[
  ['letterlijk','Hoe oud moet je minstens zijn?','ouder dan 14','ouder dan 16','ouder dan 18','het maakt niet uit'],
  ['letterlijk','Wat hoef je NIET te hebben?','ervaring','twee uur per week','liefde voor dieren','een ingevuld formulier'],
  ['kritisch','Met welk doel is deze tekst geschreven?','lezers overhalen om vrijwilliger te worden','uitleggen hoe je een hond uitlaat','geld inzamelen','verslag doen van een dierenasiel'],
  ['verbanden','Welke voordelen voor de vrijwilliger noemt de tekst?','nieuwe vrienden, leren zorgen voor dieren en ervaring voor je cv','geld verdienen en gratis eten','een eigen hond','vrij van school'],
  ['afleiden','Je bent 15 en wilt vrijwilliger worden. Wat moet je nu doen?','vóór 1 maart het formulier op de website invullen','langskomen op 1 maart','eerst een cursus volgen bij een dierenarts','wachten tot je 18 bent']]});
TEKSTE(8,{titel:'Why do cats purr?',tekst:['Everybody knows that cats purr when they are happy. But did you know that they also purr when they are scared, hurt or even giving birth?','Scientists believe that purring has several functions. Kittens purr to tell their mother that they are OK. Adult cats sometimes purr to ask for food; this purr contains a sound similar to a baby\'s cry, which humans find hard to ignore.','Some researchers even think that purring helps cats to heal. The vibrations may make bones and muscles stronger. That might explain the old saying that cats have nine lives!'],vragen:[
  ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Katten spinnen om verschillende redenen, niet alleen als ze blij zijn.','Katten zijn altijd blij als ze spinnen.','Katten hebben negen levens.','Kittens zijn slimmer dan volwassen katten.'],
  ['letterlijk','Waarom spinnen kittens?','om hun moeder te laten weten dat het goed gaat','om eten te vragen','omdat ze bang zijn','om hun botten sterk te maken'],
  ['verbanden','[[…which humans find hard to ignore]]. Waar verwijst [[which]] naar?','een geluid dat lijkt op het huilen van een baby','het eten van de kat','de moeder van de kitten','de wetenschappers'],
  ['afleiden','Waarom noemt de schrijver aan het eind het gezegde over negen levens?','Het spinnen helpt misschien bij genezen, wat het gezegde zou verklaren.','Katten worden echt negen keer geboren.','Het is een grapje zonder verband met de tekst.','Wetenschappers hebben het bewezen.'],
  ['verbanden','[[That might explain the old saying…]] Waar verwijst [[That]] naar?','dat spinnen katten misschien helpt genezen','dat kittens naar hun moeder spinnen','dat katten om eten vragen','dat katten spinnen als ze bang zijn']]});

// ---------- Niveau 8: grammatica en schrijven ----------
PGO({id:'G8.pastcont',niv:8,dom:'G',sub:'werkwoorden',naam:'Past simple en past continuous',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'<b>Past continuous</b> ([[was / were + -ing]]): iets was bezig in het verleden. <b>Past simple</b>: een korte actie die gebeurde. Vaak samen: [[I was watching TV when the phone rang.]] Na [[while]] staat meestal de past continuous.'},[
  '@I ___ (read) a book when the lights went out.|was reading|read§Het lezen was bezig toen het licht uitging: past continuous.|were reading§Bij I: was.',
  '@While we were walking home, it ___ (start) to rain.|started|was starting§De korte actie (het begon te regenen): past simple.|starts§Het gebeurde in het verleden.',
  '@They ___ (play) football when Tom broke his leg.|were playing|was playing§Bij they: were.|played§Het voetballen was bezig: past continuous.',
  '@What ___ you doing at eight o\'clock last night?|were|was§Bij you: were.|did§Bij doing hoort was/were.',
  '@She ___ (fall) asleep while she was watching the film.|fell|was falling§Korte actie: past simple. fall → fell.|falled§fall is onregelmatig: fell.',
  '@When I arrived, my parents ___ (cook) dinner.|were cooking|cooked§Ze waren al bezig toen ik aankwam: past continuous.|was cooking§Bij my parents (they): were.']);
PGO({id:'G8.toekomst',niv:8,dom:'G',sub:'werkwoorden',naam:'will of going to?',opdracht:'Kies de beste vorm.',
  uitleg:'[[going to]]: een plan dat je al had, of iets wat je al ziet aankomen. [[will]]: een besluit op het moment zelf, een belofte, een aanbod of een voorspelling/mening ([[I think it will…]]). [[I\'ll help you!]] – [[We\'re going to move next year.]]'},[
  '@The phone is ringing. – I ___ answer it!|\'ll|am going to§Een besluit op het moment zelf: will (I\'ll).|going to§Je mist am, en het is een besluit van dit moment: I\'ll.',
  '@We have bought the tickets. We ___ visit New York in May.|are going to|will§Het plan stond al vast: going to.|going to§Je mist are.',
  '@I promise I ___ tell anyone.|won\'t|am not going to§Een belofte: will (won\'t).|don\'t§Het gaat om de toekomst: won\'t.',
  '@I think Spain ___ win the World Cup.|will|is going§Een voorspelling met I think: will.|wins§Het gaat om de toekomst: will win.',
  '@Look out! You ___ fall!|are going to|will§Je ziet het al gebeuren: going to.|going to§Je mist are.',
  '@That bag looks heavy. I ___ carry it for you.|\'ll|am going to§Een aanbod op het moment zelf: I\'ll.|carry§Het gaat om de toekomst: I\'ll carry.']);
PG({id:'G8.hoeveel',niv:8,dom:'G',sub:'woordsoorten',naam:'much, many, a lot of, a few, a little',opdracht:'Kies het goede woord.',
  uitleg:'Telbaar (je kunt er een getal voor zetten: [[apples, friends]]): [[many, a few]]. Ontelbaar ([[water, money, time, homework]]): [[much, a little]]. [[a lot of]] past bij allebei. [[How many friends? How much money?]]'},[
  '@How ___ money have you got?|much|many§Money is ontelbaar: much.|few§Money is ontelbaar.',
  '@There aren\'t ___ people here today.|many|much§People kun je tellen: many.|little§People kun je tellen.',
  '@I have ___ homework tonight, so I can\'t come.|a lot of|many§Homework is ontelbaar: niet many.|a few§Homework is ontelbaar: niet a few.',
  '@Can I have ___ milk in my tea, please?|a little|a few§Milk is ontelbaar: a little.|many§Milk is ontelbaar.',
  '@I only invited ___ friends to my party.|a few|a little§Friends kun je tellen: a few.|much§Friends kun je tellen.',
  '@We don\'t have ___ time, so hurry up!|much|many§Time (tijd) is ontelbaar: much.|few§Time is ontelbaar.',
  '@How ___ cousins do you have?|many|much§Cousins kun je tellen: many.|lot§Het is How many.']);
PGO({id:'G8.bijwoord',niv:8,dom:'G',sub:'vergelijken',naam:'Bijvoeglijk naamwoord of bijwoord: quick of quickly?',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'Een bijvoeglijk naamwoord zegt iets over een zelfstandig naamwoord ([[a quick runner]]) of staat na [[be, look, feel, seem]] ([[She looks happy]]). Een bijwoord zegt iets over een werkwoord: hoe doe je het? Meestal + <b>-ly</b>: [[She runs quickly.]] Let op: [[good → well]], [[fast → fast]], [[hard → hard]].'},[
  '@She speaks English very ___ (good).|well|good§Hoe spreekt ze? Bijwoord: well.|goodly§good wordt well.',
  '@Please drive ___ (careful).|carefully|careful§Hoe rijd je? Bijwoord: carefully.|carefuly§careful + ly: carefully.',
  '@He is a ___ (careful) driver.|careful|carefully§Het zegt iets over driver (een zelfstandig naamwoord).|carefuly§Het zegt iets over driver.',
  '@The children played ___ (quiet) in the garden.|quietly|quiet§Hoe speelden ze? Bijwoord: quietly.|quitely§quiet + ly: quietly.',
  '@You look ___ (sad). What\'s wrong?|sad|sadly§Na look (eruitzien) komt een bijvoeglijk naamwoord.|sadder§Er wordt niets vergeleken.',
  '@He runs very ___ (fast).|fast|fastly§fast blijft fast.|faster§Er wordt niets vergeleken.',
  '@The exam was ___ (easy) than I expected.|easier|more easy§Kort woord op -y: easier.|easily§Je vergelijkt het examen (than): easier.']);
SBE({id:'G8.saboteur',niv:8,dom:'G',sub:'schrijven',naam:'Vind de fout in de tekst',tag:'grammatica',
  uitleg:'Lees de tekst zin voor zin. Let op de tijd (verleden of nu), de -s bij he/she/it, much/many en de plaats van always/never.'},[
  'Uit een e-mail:|Last summer we went to Wales. # We {stay→stayed} in a small cottage. # Every day we walked in the mountains. # It was fantastic!|Last summer: verleden tijd, dus stayed.',
  'Uit een verslag:|My brother works in a hotel. # He {start→starts} at six every morning. # He likes his job. # His boss is very kind.|Bij he: starts.',
  'Uit een blog:|I love cooking. # Yesterday I made a cake. # I didn\'t use {many→much} sugar. # It was delicious!|Sugar is ontelbaar: much.',
  'Uit een berichtje:|Sorry I\'m late! # My bus {were→was} late. # I waited for twenty minutes. # See you soon.|My bus (it): was.',
  'Uit een verhaal:|It was a cold night. # Tom was sitting by the fire # when somebody {was knocking→knocked} at the door. # He opened it slowly.|De korte actie die het bezig-zijn onderbreekt: past simple (knocked).']);
V3E({id:'G8.schrijven',niv:8,dom:'G',sub:'schrijven',naam:'Een berichtje of korte recensie schrijven',
  uitleg:'Een korte recensie of reactie: zeg wat het is, geef je mening ([[I think…, In my opinion…]]), onderbouw die met een reden of voorbeeld ([[because, for example]]) en sluit af met een advies ([[I would recommend it to…]]).'},[
  'Je schrijft een korte recensie van een film voor de schoolwebsite.|I watched "The Lost City" last weekend. In my opinion, it is one of the best adventure films of the year. The story is exciting and the actors are really funny. I would recommend it to everyone over twelve.|I watched "The Lost City" last weekend. It is about a writer who is kidnapped and taken to a jungle island. There she meets a man, and together they look for a lost city.§Je vertelt alleen het verhaal na: je geeft geen mening en geen advies.|Film good funny exciting watch!§Dit zijn geen hele zinnen.|Zeg om welke film het gaat.;Geef je mening met een reden.;Sluit af met een advies.',
  'Je reageert op een forum op de vraag: [[What is the best way to learn English?]]|I think the best way is to watch series in English with English subtitles. You hear how people really talk, and you learn new words without noticing. It also helps to talk to people online.|Watching series is a good way to learn English. My brother watches a lot of series in English. His favourite series is about teenagers in America.§Je noemt een manier, maar je legt niet uit waarom die helpt.|The best way is English. English is a language.§Je beantwoordt de vraag niet.|Geef een duidelijk antwoord.;Leg uit waarom (because, so).;Geef nog een tip of voorbeeld.',
  'Je schrijft een berichtje aan je docent dat je morgen niet op school bent.|Dear Ms Lewis, I am sorry, but I can\'t come to school tomorrow because I have a hospital appointment. Could you please tell me what homework I need to do? Kind regards, Milan|Hi Ms Lewis, I can\'t come to school tomorrow because I\'ve got a hospital appointment. What\'s the homework? Cheers, Milan§Je geeft wel een reden, maar Hi, What\'s en Cheers zijn te informeel voor een docent.|Dear Ms Lewis, tomorrow is a school day. Kind regards, Milan§Je vertelt niet dat je er niet bent.|Zeg wat er aan de hand is en waarom.;Vraag wat je moet doen.;Schrijf beleefd (Dear…, Kind regards).',
  'Je schrijft je Engelse vriendin hoe je eerste dag bij je bijbaantje ging.|Hi Kate! Yesterday was my first day at the supermarket. I was really nervous, but my colleagues were very helpful. I mostly filled the shelves. It was tiring, but I earned 40 euros! How are you? Love, Fleur|Hi Kate! Yesterday is my first day at the supermarket. I am really nervous, but my colleagues are very helpful. I mostly fill the shelves. How are you? Love, Fleur§Het was gisteren: gebruik de verleden tijd (was, were, filled).|Supermarket nervous shelves money.§Dit zijn geen zinnen.|Gebruik de verleden tijd.;Vertel hoe het ging en hoe je je voelde.;Gebruik but of because.']);

// ---------- Niveau 8: spreken ----------
zegEN({id:'M8.situaties',niv:8,dom:'M',sub:'situaties',naam:'Bellen en afspraken maken',opdracht:'Wat zeg je?'},[
  'Je belt de tandarts om een afspraak te maken.|Hello, I\'d like to make an appointment, please. / Hi, can I make an appointment with the dentist?|Hello, I\'d like to make a date with the dentist.§A date is een romantisch afspraakje.|Hello, are you the dentist?§Je zegt niet wat je wilt.|I have toothache. Bye!§Je maakt geen afspraak.',
  'De receptioniste vraagt: [[Is Thursday at 3 pm OK for you?]] Dat kan niet, je hebt dan school.|I\'m afraid I can\'t. Have you got anything after four? / Sorry, I\'m at school then. Is there a later time?|Yes, that\'s perfect.§Dan zeg je dat het wel kan.|Thursday is a nice day.§Je beantwoordt de vraag niet.|I don\'t like Thursdays.§Je geeft niet aan dat je dan niet kunt.',
  'Je belt een vriend, maar zijn moeder neemt op.|Hello, this is Sara. Can I speak to Tom, please? / Hi, it\'s Sara. Is Tom there, please?|Hello, I am Tom.§Jij bent Tom niet.|Hello, who are you?§Dat is onbeleefd.|Give the phone to Tom.§Dat is onbeleefd.',
  'Je verstaat de persoon aan de telefoon niet goed.|Sorry, could you speak a bit more slowly, please? / Sorry, I can\'t hear you very well.|Sorry, could you speak faster?§Dan wordt het nog moeilijker.|Thank you, goodbye.§Dan hang je op.|What is your name?§Dat helpt niet om hem te verstaan.',
  'Je wilt een boodschap achterlaten.|Could you tell him that Sara called? / Can I leave a message, please?|Could you call me Sara?§Dat betekent: wil je me Sara noemen.|Is he there?§Je weet al dat hij er niet is.|I\'ll call you yesterday.§Yesterday is verleden tijd.',
  'Je belt een restaurant om een tafel te reserveren.|Hello, I\'d like to book a table for four for Saturday evening, please. / Hi, can I reserve a table for Saturday at 7?|Hello, I\'d like to eat a table.§Je wilt een tafel reserveren, niet eten.|Is the food good?§Je reserveert niets.|Saturday, bye!§Dat is te kort en onduidelijk.',
  'Aan de telefoon vraagt iemand: [[Can I take a message?]]|Yes, please. Could you ask her to call me back? / Yes, please tell her that Max called.|Yes, I take a message.§Jij laat juist een boodschap achter.|No, I\'m a message.§Dat betekent: ik ben een boodschap.|Messages are boring.§Dat is onbeleefd.',
  'Je wilt een afspraak verzetten.|I\'m sorry, but I need to change my appointment. Is Friday possible? / Could we move the appointment to another day?|I want an appointment on Friday.§Je zegt niet dat je een bestaande afspraak wilt verzetten.|I don\'t want to come.§Dat is onbeleefd en je stelt geen andere dag voor.|Friday is a nice day.§Je vraagt niets.']);
zegEN({id:'M8.reageren',niv:8,dom:'M',sub:'reageren',naam:'Meningen uitwisselen',opdracht:'Wat zeg je?'},[
  'Je vriend zegt: [[I think school uniforms are a great idea.]] Je bent het niet met hem eens en geeft een reden.|I don\'t agree, because I like to choose my own clothes. / I disagree. I think we should be able to wear what we want.|I agree, they are a great idea.§Dan ben je het juist eens.|School uniforms are clothes.§Dat is geen mening.|I don\'t agree.§Je geeft geen reden.',
  'Iemand vraagt: [[What do you think about online lessons?]]|In my opinion, they are useful, but I prefer real lessons. / I think they\'re OK, but I miss my classmates.|Yes, I think.§Dat is geen antwoord.|Online lessons are online.§Dat is geen mening.|I don\'t think.§Dat betekent: ik denk niet na.',
  'Je wilt beleefd onderbreken in een gesprek.|Sorry to interrupt, but can I say something? / Excuse me, can I add something?|Stop talking!§Dat is onbeleefd.|You are wrong, be quiet.§Dat is onbeleefd.|Interrupt, please.§Dat betekent niets.',
  'Je vriendin zegt: [[We should stop eating meat to save the planet.]] Je bent het gedeeltelijk met haar eens.|You have a point, but I think eating less meat is enough. / I partly agree, but not completely.|Yes, totally!§Dan ben je het helemaal eens.|No way!§Dan ben je het helemaal oneens.|Meat is delicious, bye.§Je reageert niet echt.',
  'Iemand vertelt iets en je wilt laten merken dat je het begrijpt.|I see what you mean. / I know what you mean.|I see you.§Dat betekent: ik zie je.|I mean what you know.§Dat klopt niet.|What do you mean?§Dan begrijp je het juist niet.',
  'Iemand zegt: [[Social media are bad for teenagers.]] Je vraagt om uitleg.|Why do you think that? / What makes you say that?|I think that too.§Dan ben je het eens; je vraagt niets.|What is social media?§Je weet wel wat het is.|Teenagers are bad.§Dat zegt die persoon niet.',
  'Je wilt iemand overtuigen om mee te doen aan een sponsorloop.|Come on, it\'s for a good cause and it\'ll be fun! / You should join us. It\'s for charity and we can run together.|You must run or I\'ll be angry.§Dat is dreigen, niet overtuigen.|Running is boring, I think.§Dan overtuig je de ander niet.|I ran yesterday.§Dat is geen argument.',
  'Je hebt je vergist en wilt dat toegeven.|Sorry, you\'re right. I was wrong. / OK, I made a mistake. You\'re right.|Sorry, you\'re wrong.§Dan zeg je dat de ander zich vergist.|I\'m always right.§Dan geef je niets toe.|Right is a direction.§Dat is geen reactie.']);
PE({id:'M8.cultuur',niv:8,dom:'M',sub:'cultuur',naam:'De Verenigde Staten',opdracht:'Wat weet je over de Verenigde Staten?',
  uitleg:'De Verenigde Staten (VS) bestaan uit 50 staten. De hoofdstad is Washington D.C.; de grootste stad is New York. Op 4 juli ([[Independence Day]]) vieren Amerikanen hun onafhankelijkheid van Groot-Brittannië (1776).'},[
  'Wat is de hoofdstad van de Verenigde Staten?|Washington D.C.|New York§New York is de grootste stad, niet de hoofdstad.|Los Angeles|Chicago',
  'Wat vieren Amerikanen op 4 juli?|hun onafhankelijkheid (Independence Day)|Thanksgiving§Dat is in november.|de verjaardag van de president|het begin van de zomer',
  'Uit hoeveel staten bestaan de Verenigde Staten?|50|52|48|13§Er waren 13 kolonies bij het begin.',
  'Hoe heet de laatste klas van een Amerikaanse high school?|senior year (12th grade)|Year 13§Year gebruiken ze in het VK.|sixth form§Dat is Brits.|A level',
  'In welke staat ligt Hollywood?|Californië|Texas|Florida|New York',
  'Welke sport noemen Amerikanen [[football]]?|American football|voetbal§Dat noemen ze soccer.|honkbal|basketbal']);
PE({id:'M8.presenteren',niv:8,dom:'M',sub:'presenteren',naam:'Een presentatie opbouwen',opdracht:'Je geeft een presentatie over je favoriete stad. Welke zin past het best?',
  uitleg:'Maak je presentatie duidelijk met signaalzinnen: [[I\'m going to talk about…]] (inleiding), [[First…, Next…, Another reason is…]] (opbouw), [[For example…]] (voorbeeld), [[To sum up… / In conclusion…]] (slot). Kijk je publiek aan en praat rustig.'},[
  'Welke zin past bij de inleiding?|@Today I\'m going to tell you about my favourite city: Barcelona.|@To sum up, Barcelona is great.§Dat past bij het slot.|@For example, the beach.§Een voorbeeld hoort in het middenstuk.|@Another reason is the food.§Dat hoort in het middenstuk.',
  'Je wilt een voorbeeld geven.|@For example, you can visit the famous church by Gaudí.|@In conclusion, visit Barcelona.§Dat is het slot.|@First of all, good morning.§Dat klopt niet.|@That\'s all, thank you.§Dat is het einde.',
  'Je wilt een tweede reden noemen.|@Another reason why I love Barcelona is the food.|@Firstly, I want to say hello.§Dat past bij het begin.|@To conclude, the end.§Dat past bij het slot.|@Are there any questions?§Dat vraag je aan het eind.',
  'Welke zin past bij het slot?|@To sum up, Barcelona has great food, beautiful buildings and a lovely beach.|@First, let me tell you about the beach.§Dat is het begin van het middenstuk.|@Good morning, everyone.§Dat is het begin.|@For example, the beach.§Dat is een voorbeeld.',
  'Je bent de draad kwijt. Wat zeg je?|@Sorry, let me think for a moment.|@I am lost in Barcelona.§Dat betekent dat je verdwaald bent in de stad.|@The end.§Dan stop je ineens.|@You are boring.§Dat is onaardig.',
  'Je wilt de aandacht van je publiek trekken aan het begin.|@Did you know that Barcelona has beaches right in the city?|@To sum up, Barcelona has beaches.§Dat past bij het slot.|@Barcelona. Beaches. Good.§Dat zijn geen zinnen.|@I don\'t know much about Barcelona.§Daarmee trek je geen aandacht.',
  'Je wilt naar een dia met een kaart verwijzen.|@On this map you can see where Barcelona is.|@On this map you can hear Barcelona.§Een kaart kun je niet horen.|@This map is see Barcelona.§Dat is geen goed Engels.|@Maps are useful.§Je verwijst niet naar je dia.',
  'Iemand vraagt iets waar je het antwoord niet op weet.|@That\'s a good question. I\'m not sure, but I\'ll find out for you.|@I don\'t know. Next question.§Dat is kortaf.|@Your question is wrong.§Dat is onbeleefd.|@Yes.§Dat is geen antwoord.']);

// ===== Niveau 9 en 10 (A2 en B1): eindniveau vmbo basis (A2) en vmbo kader / mavo (B1) =====
// Examenprogramma vmbo (CE): leesvaardigheid (K/4) met teksten uit kranten, tijdschriften, websites, folders en brieven;
// luistervaardigheid in het schoolexamen. Vragen in examenstijl: informatie zoeken, hoofdgedachte, doel, verbanden.

// ---------- Niveau 9: woordenschat ----------
woordenEN(9,'klimaat','Klimaat en milieu',[
  'climate change|klimaatverandering|~ is causing more extreme weather.|🌡️','flood|overstroming|After the storm there was a ~ in the village.|🌊|','drought|droogte|The ~ killed all the crops.|🏜️||flood','renewable|hernieuwbaar|Wind and solar power are ~ energy.|♻️',
  'reduce|verminderen|We must ~ our use of plastic.|📉|cut|increase','increase|toenemen, verhogen|The number of electric cars will ~.|📈|rise|reduce','species|soort (dier, plant)|This ~ of bird is very rare.|🦜','protect|beschermen|Laws ~ wild animals.|🛡️|defend|harm',
  'harmful|schadelijk|Smoke is ~ to your lungs.|☠️|damaging|harmless','solution|oplossing|There is no easy ~ to this problem.|💡|answer|problem','temperature|temperatuur|The ~ rose to 35 degrees.|🌡️','waste|afval, verspilling|Food ~ is a big problem.|🗑️|rubbish|']);
woordenEN(9,'techniek','Technologie',[
  'device|apparaat|Switch off all electronic ~s.|📱|gadget|','invent|uitvinden|Who ~ed the telephone?|💡|create|','robot|robot|A ~ can clean the floor.|🤖','battery|batterij, accu|My phone ~ is almost empty.|🔋',
  'update|bijwerken, update|You need to ~ the app.|🔄','connection|verbinding|The internet ~ is very slow.|📶','digital|digitaal|We use ~ textbooks at school.|💻||analogue','delete|verwijderen|Did you ~ that photo?|🗑️|remove|save',
  'reliable|betrouwbaar|Is this website ~?|✅|trustworthy|unreliable','screen time|schermtijd|Parents worry about ~.|⏱️','user|gebruiker|The app has millions of ~s.|👤','privacy|privacy|Protect your ~ online.|🔒']);
woordenEN(9,'reizen','Reizen en vervoer',[
  'destination|bestemming|Our final ~ is Rome.|📍','departure|vertrek|The ~ is at 7.30.|🛫||arrival','arrival|aankomst|Check the ~ time on the board.|🛬||departure','delay|vertraging|There is a two-hour ~.|⏳',
  'cancel|afzeggen, annuleren|The flight was ~led because of the storm.|❌||book','book|boeken, reserveren|We ~ed a hotel online.|📅|reserve|cancel','accommodation|accommodatie, verblijf|The price includes ~.|🏨','luggage|bagage|You can take one piece of hand ~.|🧳|baggage|',
  'abroad|in of naar het buitenland|I\'d love to study ~.|🌍||at home','passenger|passagier|All ~s must wear a seat belt.|🧍','sightseeing|bezienswaardigheden bekijken|We spent the day ~.|📸','commute|forenzen, woon-werkverkeer|My ~ takes an hour.|🚆']);
PG({id:'W9.valkuilen',optEN:false,niv:9,dom:'W',sub:'valkuilen',naam:'Valse vrienden in teksten',opdracht:'Wat betekent het vetgedrukte woord hier?',
  uitleg:'Let op valse vrienden in teksten en examens: [[actually]] = eigenlijk, in werkelijkheid (niet actueel); [[eventually]] = uiteindelijk (niet eventueel); [[sympathetic]] = meelevend (niet sympathiek); [[sensible]] = verstandig (niet sensibel); [[cost]] = kosten (niet de kost).'},[
  '@I thought the film would be boring, but <b>actually</b> it was great.|eigenlijk, in werkelijkheid|actueel§Valse vriend! actually betekent eigenlijk.|natuurlijk|eventueel',
  '@After three hours, we <b>eventually</b> found the hotel.|uiteindelijk|eventueel§Valse vriend! eventually betekent uiteindelijk. Eventueel = possibly.|meteen|toevallig',
  '@My teacher was very <b>sympathetic</b> when my grandmother died.|meelevend|sympathiek§Valse vriend! sympathetic betekent meelevend. Sympathiek = nice, likeable.|streng|vrolijk',
  '@Wearing a helmet is a <b>sensible</b> thing to do.|verstandig|gevoelig§Valse vriend! sensible betekent verstandig. Gevoelig = sensitive.|gevaarlijk|grappig',
  '@She is reading a <b>novel</b> by Roald Dahl.|roman|novelle§Valse vriend! novel betekent roman. Een novelle is a novella.|nieuwsbericht|krant',
  '@Suddenly he <b>realised</b> that he had lost his keys.|besefte|realiseerde (maakte waar)§Valse vriend! realise betekent hier beseffen.|vergat|zocht',
  '@She works at a big <b>firm</b> in London.|bedrijf|stevig§firm betekent hier een bedrijf (a firm).|winkel|school',
  '@Can I <b>borrow</b> your bike tomorrow?|lenen (van iemand)|uitlenen (aan iemand)§Uitlenen is lend. Borrow = van iemand lenen.|borgen|bewaren']);

// ---------- Niveau 9: luisteren ----------
luisterEN(9,'verhaal','Gesprekken en interviews',[
  {titel:'Een klacht in het hotel',soort:'gesprek',tekst:'Guest: Excuse me, I\'m in room 312. I\'m afraid there\'s a problem: the shower doesn\'t work and the room is very noisy because it\'s next to the lift. Receptionist: I\'m very sorry about that. Unfortunately the hotel is full tonight, but I can move you to a quieter room tomorrow morning. And breakfast is free for you today, of course. Guest: Thank you, that\'s kind. But can someone look at the shower? Receptionist: I\'ll send someone right away.',
   vragen:['Wat zijn de twee problemen?|De douche doet het niet en de kamer is lawaaiig.|De kamer is te klein en te koud.|De lift doet het niet en het ontbijt is koud.|De kamer is vies en de tv werkt niet.','Waarom kan de gast niet meteen een andere kamer krijgen?|Het hotel zit vol.|De receptioniste wil het niet.|De andere kamers worden schoongemaakt.|De gast wil niet verhuizen.','Wat krijgt de gast als goedmaker?|gratis ontbijt|een gratis nacht|een fles wijn|een grotere kamer vanavond']},
  {titel:'Een jonge uitvinder',soort:'radio-interview',tekst:'Presenter: Today we\'re talking to sixteen-year-old Aisha, who invented a bin that sorts rubbish automatically. Aisha, how did you get the idea? Aisha: Well, at school nobody separated their waste. People were just too lazy! So I thought: what if the bin did it for them? Presenter: And how does it work? Aisha: A camera recognises the material, and then the bin opens the right section: plastic, paper or food. Presenter: Amazing. What\'s next? Aisha: A company in Manchester wants to produce it. Hopefully it\'ll be in shops next year.',
   vragen:['Waarom bedacht Aisha haar uitvinding?|Op school scheidde niemand het afval.|Ze wilde rijk worden.|Haar leraar vroeg erom.|Ze deed mee aan een wedstrijd.','Hoe herkent de afvalbak het materiaal?|met een camera|met een weegschaal|met een magneet|de gebruiker drukt op een knop','Wat gebeurt er waarschijnlijk volgend jaar?|De afvalbak komt in de winkels.|Aisha begint een eigen bedrijf in Londen.|Aisha gaat studeren in Manchester.|Alle scholen krijgen de bak gratis.']},
  {titel:'Op het vliegveld',soort:'omroepbericht',tekst:'Good afternoon, ladies and gentlemen. This is an announcement for all passengers on flight EZY 4562 to Amsterdam. Due to bad weather, this flight has been delayed by approximately ninety minutes. The new departure time is 17.45. Passengers can collect a food voucher worth ten pounds at the information desk. We apologise for any inconvenience.',
   vragen:['Waarom heeft de vlucht vertraging?|slecht weer|een staking|een technisch probleem|een zieke piloot','Hoe lang is de vertraging ongeveer?|anderhalf uur|negen minuten|een halfuur|negen uur','Wat kunnen passagiers ophalen bij de informatiebalie?|een bon voor eten van £10|een nieuw ticket|hun bagage|£90']}]);
luisterZinnen(9,'bedoeling','Wat is de bedoeling van de spreker?',[
  'I\'m writing to complain about the service in your restaurant last Saturday.|klagen|bedanken|uitnodigen|informatie vragen',
  'Why don\'t you try the new climbing centre? I think you\'d love it.|een tip geven|klagen|waarschuwen|zich verontschuldigen',
  'I\'m so sorry, I completely forgot about our meeting.|zich verontschuldigen|iemand uitnodigen|een klacht indienen|een advies geven',
  'Be careful, the floor is wet. You might slip.|waarschuwen|uitnodigen|bedanken|een mening geven',
  'Could you tell me what time the museum opens on Sundays?|informatie vragen|klagen|een voorstel doen|iemand overtuigen',
  'Honestly, I don\'t think it\'s a good idea to go out in this weather.|twijfel of bezwaar uiten|iemand feliciteren|om hulp vragen|zich verontschuldigen',
  'Congratulations on passing your driving test!|feliciteren|waarschuwen|klagen|uitnodigen'],{opdracht:'🎧 Luister. Wat doet de spreker?'});
luisterZinnen(9,'informatie','Gerichte informatie halen',[
  'The guided tour starts every hour, and the last tour is at four. It lasts about forty-five minutes.|Laatste rondleiding om 4 uur, duur ongeveer 45 minuten|Laatste rondleiding om 5 uur, duur ongeveer 45 minuten|Elk halfuur een rondleiding van 4 uur|Laatste rondleiding om 4 uur, duur ongeveer 15 minuten',
  'Students get a twenty per cent discount if they show their student card.|20% korting met studentenkaart|20 pond korting voor iedereen|gratis toegang met studentenkaart|2% korting met studentenkaart',
  'The road will be closed from Monday the 3rd until Friday the 14th for repairs.|Van maandag de 3e tot vrijdag de 14e is de weg dicht.|De weg is drie dagen dicht.|De weg gaat op de 14e dicht.|De weg is alleen op maandag dicht.',
  'Applications must be sent before the thirtieth of June. Late applications will not be accepted.|Aanmeldingen vóór 30 juni; te laat telt niet mee.|Aanmeldingen na 30 juni zijn welkom.|Aanmelden kan tot 13 juni.|Je kunt je alleen op 30 juni aanmelden.',
  'Parking is free after six p.m. and on Sundays.|Gratis parkeren na 18.00 uur en op zondag|Gratis parkeren tot 18.00 uur|Op zondag betaald parkeren|Altijd gratis parkeren'],{opdracht:'🎧 Luister. Welke informatie klopt?'});

// ---------- Niveau 9: lezen ----------
TEKSTE(9,{titel:'Teen saves £5,000 for school trip by baking',tekst:['When 15-year-old Ellie Morgan heard that her school trip to Kenya would cost £5,000, she almost gave up. "My parents just couldn\'t afford it," she says. But instead of staying at home, Ellie decided to start baking.','Every weekend for a year, she baked cakes and cookies and sold them at the local market. Her chocolate brownies became so popular that a café in town started ordering them every week. "Some weeks I baked until midnight," she laughs.','In the end, Ellie not only paid for the trip, she also had £300 left. She gave that money to a school in Kenya that she visited. "It was the best experience of my life," she says. "And now I want to start my own bakery."'],vragen:[
  ['letterlijk','Waarom wilde Ellie eerst bijna niet meer op schoolreis?','Haar ouders konden het niet betalen.','Ze was bang om te vliegen.','Ze vond Kenia niet interessant.','Ze moest werken in een café.'],
  ['letterlijk','Hoe verdiende Ellie het geld?','Ze verkocht zelfgebakken taarten en koekjes.','Ze werkte in een bakkerij.','Ze gaf bijles.','Ze kreeg geld van de school.'],
  ['afleiden','Waarom vertelt Ellie dat ze soms tot middernacht bakte?','Om te laten zien hoe hard ze werkte.','Omdat ze \'s nachts niet kon slapen.','Omdat de markt \'s nachts open was.','Omdat het café dat eiste.'],
  ['letterlijk','Wat deed Ellie met het geld dat over was?','Ze gaf het aan een school in Kenia.','Ze kocht een oven.','Ze gaf het aan haar ouders.','Ze spaarde het voor een eigen bakkerij.'],
  ['hoofdzaak','Welke zin geeft de hoofdgedachte van de tekst het best weer?','Door hard te werken kon een meisje haar dure schoolreis zelf betalen.','Schoolreizen naar Kenia zijn te duur.','Brownies zijn het populairst op de markt.','Ellie wil later in Kenia wonen.']]});
TEKSTE(9,{titel:'Westbay Leisure Centre',tekst:['SWIMMING POOL – Open daily 7.00–21.00. Lane swimming only (no inflatables) from 7.00 to 9.00.','GYM – Minimum age 16. Under-18s must complete an introduction session before using the gym (£5, book at reception).','CLIMBING WALL – Children under 12 must be accompanied by an adult. Climbing shoes can be hired for £2.','PRICES – Adults £6.50, under-18s £4.00. Family ticket (2 adults + 2 children) £18. Members swim for free.'],vragen:[
  ['letterlijk','Wanneer mag je NIET met een opblaasbeest zwemmen?','tussen 7.00 en 9.00 uur','na 21.00 uur','in het weekend','nooit'],
  ['afleiden','Max is 17 en wil voor het eerst naar de gym. Wat moet hij eerst doen?','een introductieles boeken en £5 betalen','niets, hij mag gewoon gaan','lid worden','wachten tot hij 18 is'],
  ['letterlijk','Wat kun je bij de klimwand huren?','klimschoenen','een helm','een touw','een trainer'],
  ['afleiden','Een gezin met twee volwassenen en twee kinderen van 10 en 14 gaat zwemmen. Wat is de goedkoopste keuze?','een gezinskaart van £18','losse kaartjes','lid worden','een kinderkaartje voor iedereen'],
  ['kritisch','Voor wie is deze tekst vooral bedoeld?','bezoekers van het sportcentrum','medewerkers van het sportcentrum','scholen die een uitje plannen','zwemleraren'],
  ['kritisch','Waarom staan de prijzen onderaan in een apart blokje?','zodat bezoekers ze snel kunnen vinden','omdat ze niet belangrijk zijn','omdat ze vaak veranderen','om leden te werven']]});
TEKSTE(9,{titel:'Dear Jamie (advice column)',tekst:['Dear Jamie, My best friend has started spending all her time with a new group of girls. She doesn\'t answer my messages any more and at school she ignores me. I feel really lonely. What should I do? – Sad Sophie, 14','Dear Sophie, I\'m sorry you\'re feeling this way; losing a friend can really hurt. First of all, try to talk to her face to face, not by text. Tell her calmly how you feel. Maybe she doesn\'t realise she has hurt you.','If nothing changes, it might be time to spend more time with other people. Why not join a club or a sports team? You will probably meet people who share your interests. Remember: friendships change, and that is nobody\'s fault. – Jamie'],vragen:[
  ['letterlijk','Wat is het probleem van Sophie?','Haar beste vriendin negeert haar.','Ze wordt gepest door een groep meisjes.','Ze heeft ruzie met haar ouders.','Ze is nieuw op school.'],
  ['letterlijk','Wat is Jamies eerste advies?','persoonlijk met haar vriendin praten','haar vriendin een lang bericht sturen','met een leraar praten','haar vriendin ook negeren'],
  ['verbanden','Wat bedoelt Jamie met [[If nothing changes]]?','als het gesprek niet helpt','als Sophie niet van school wisselt','als de vriendin boos wordt','als de club vol zit'],
  ['afleiden','Wat wil Jamie met de laatste zin zeggen?','Sophie hoeft zichzelf niets te verwijten.','Sophie heeft het zelf veroorzaakt.','De vriendin is slecht.','Vriendschappen duren altijd.'],
  ['kritisch','Wat voor tekst is dit?','een vraag en antwoord uit een adviesrubriek','een nieuwsbericht','een verhaal','een reclame voor een sportclub']]});
TEKSTE(9,{titel:'Fast fashion: the real price of a cheap T-shirt',tekst:['A T-shirt for £3? It sounds like a great deal. But according to environmental groups, cheap clothes have a hidden price.','First, producing clothes uses enormous amounts of water: making just one cotton T-shirt takes about 2,700 litres. Second, many cheap clothes are worn only a few times before they are thrown away. In Britain alone, about 300,000 tonnes of clothing end up in the bin every year.','So what can you do? Experts suggest buying fewer, better-quality clothes, shopping second-hand and repairing clothes instead of replacing them. "The most sustainable T-shirt," says one campaigner, "is the one already in your wardrobe."'],vragen:[
  ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Goedkope kleding is slecht voor het milieu en je kunt daar iets aan doen.','Een T-shirt van £3 is een goede koop.','Katoen is duur geworden.','Britten gooien te veel eten weg.'],
  ['letterlijk','Hoeveel water is er nodig voor één katoenen T-shirt?','ongeveer 2.700 liter','ongeveer 270 liter','ongeveer 300.000 liter','ongeveer 27 liter'],
  ['verbanden','De tekst noemt [[First]] en [[Second]]. Wat wordt er opgesomd?','redenen waarom goedkope kleding een verborgen prijs heeft','tips om kleding te kopen','soorten katoen','winkels waar je kleding koopt'],
  ['afleiden','Wat bedoelt de campagnevoerder met de laatste zin?','Het beste voor het milieu is om kleding te dragen die je al hebt.','Je moet je kledingkast vaker opruimen.','Nieuwe T-shirts zijn duurzamer.','Je moet je kast tweedehands kopen.'],
  ['kritisch','Wat wil de schrijver bij de lezer bereiken?','dat de lezer anders gaat nadenken over kleding kopen','dat de lezer een T-shirt van £3 koopt','dat de lezer katoen gaat verbouwen','dat de lezer in een kledingwinkel gaat werken']]});

// ---------- Niveau 9: grammatica en schrijven ----------
PGO({id:'G9.perfect',niv:9,dom:'G',sub:'werkwoorden',naam:'Present perfect: have done, ever, never, just',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'<b>Present perfect</b> ([[have / has + voltooid deelwoord]]): iets in het verleden dat nu nog belangrijk is, ervaringen ([[ever, never]]) en net gebeurd ([[just, already, yet]]). Je noemt géén precies moment in het verleden: [[I have seen that film]] (maar: [[I saw it yesterday]]).'},[
  '@Have you ever ___ (be) to London?|been|was§Na have komt het voltooid deelwoord: been.|be§Na have komt het voltooid deelwoord.',
  '@I ___ (never / eat) sushi.|have never eaten|never ate§Een ervaring zonder tijdstip: present perfect.|has never eaten§Bij I: have.',
  '@We ___ (know) each other since we were five.|have known|knew§Met since (sinds) en iets wat nog steeds zo is: present perfect.|are knowing§Know gebruik je niet in de -ing-vorm, en bij since hoort de present perfect.',
  '@We ___ (already / see) this film.|have already seen|already saw§Met already gebruik je de present perfect.|have already saw§Na have: seen, niet saw.',
  '@___ you finished yet?|Have|Did§Met yet en finished: present perfect, dus Have.|Has§Bij you: Have.',
  '@My parents ___ (live) in this house since 2010.|have lived|live§Met since (sinds) en tot nu: present perfect.|lived§Ze wonen er nog steeds: present perfect.',
  '@He ___ (lose) his keys. He can\'t get in.|has lost|lost§Het gevolg is nu nog belangrijk (hij kan niet naar binnen).|have lost§Bij he: has.']);
PG({id:'G9.perfectpast',niv:9,dom:'G',sub:'werkwoorden',naam:'Present perfect of past simple? for en since',opdracht:'Kies het goede antwoord.',
  uitleg:'Noem je een afgelopen tijdstip ([[yesterday, last year, in 2019, ago]])? Dan <b>past simple</b>. Geen tijdstip, of tot nu toe? Dan <b>present perfect</b>. [[for]] + een periode ([[for two years]]), [[since]] + een beginpunt ([[since 2020, since Monday]]).'},[
  '@I ___ my grandparents last weekend.|visited|have visited§Last weekend is een afgelopen tijdstip: past simple.|have visit§Last weekend: past simple.',
  '@She has worked here ___ five years.|for|since§Five years is een periode: for.|ago§Ago gebruik je met de past simple.',
  '@We have known each other ___ primary school.|since|for§Primary school is een beginpunt: since.|ago§Ago gebruik je met de past simple.',
  '@___ you ever ridden a horse?|Have|Did§Ever + ervaring: present perfect.|Were§Bij ridden hoort have.',
  '@They moved to Spain three years ___.|ago|since§Ago (geleden) met de past simple.|for§Bij moved (afgelopen moment): ago.',
  '@I ___ that book. It\'s great!|have read|read yesterday§Het gaat om de ervaring, zonder tijdstip.|have readed§read is onregelmatig: read – read – read.',
  '@When ___ you start learning English?|did|have§Met when vraag je naar een tijdstip: past simple.|has§Met when: past simple.']);
PG({id:'G9.modaal',niv:9,dom:'G',sub:'werkwoorden',naam:'must, have to, should, mustn\'t, don\'t have to',opdracht:'Kies het woord dat het best past.',
  uitleg:'[[must / have to]] = moeten. [[mustn\'t]] = niet mogen (verboden). [[don\'t have to]] = niet hoeven. [[should]] = zou moeten (advies). [[may / can]] = mogen. Let op: mustn\'t en don\'t have to betekenen iets heel anders!'},[
  '@You ___ smoke in the hospital. It\'s forbidden.|mustn\'t|don\'t have to§Het is verboden: mustn\'t.|should§Should is een advies, geen verbod.',
  '@Tomorrow is Saturday, so I ___ get up early.|don\'t have to|mustn\'t§Je hoeft niet vroeg op: don\'t have to. Mustn\'t = het mag niet.|must§Het is zaterdag: je hoeft niet.',
  '@You look tired. You ___ go to bed earlier.|should|mustn\'t§Het is een advies: should.|don\'t have to§Het is een advies: should.',
  '@All passengers ___ wear a seat belt.|must|mustn\'t§Het is verplicht: must.|don\'t have to§Het is verplicht: must.',
  '@You ___ pay. The museum is free.|don\'t have to|mustn\'t§Je hoeft niet te betalen: don\'t have to.|have to§Het museum is gratis.',
  '@You ___ touch that wire! It\'s dangerous.|mustn\'t|don\'t have to§Het is gevaarlijk: je mag het niet aanraken.|should§Het is gevaarlijk: mustn\'t.']);
PG({id:'G9.betrekkelijk',niv:9,dom:'G',sub:'zinsbouw',naam:'who, which, that, where, whose',opdracht:'Kies het goede woord.',
  uitleg:'Betrekkelijke voornaamwoorden verbinden zinnen: [[who]] voor personen, [[which]] voor dingen en dieren, [[that]] voor allebei (niet na een komma), [[where]] voor plaatsen, [[whose]] = van wie.'},[
  '@The girl ___ won the race is my sister.|who|which§Het gaat om een persoon: who.|where§Het gaat om een persoon.',
  '@This is the book ___ I told you about.|that|who§Het gaat om een ding: that of which.|where§Het gaat om een ding.',
  '@That\'s the hotel ___ we stayed last year.|where|which§Je bedoelt de plaats waar: where.|who§Het gaat om een plaats.',
  '@I have a friend ___ father is a pilot.|whose|who\'s§Van wie = whose. Who\'s = who is.|which§Het gaat om de vader van een persoon.',
  '@London, ___ is the capital of England, is very expensive.|which|that§Na een komma gebruik je which, niet that.|where§Je bedoelt: London is the capital.',
  '@The man ___ lives next door is a doctor.|who|which§Het gaat om een persoon: who.|whose§Er staat niet van wie.']);
V3E({id:'G9.schrijven',niv:9,dom:'G',sub:'schrijven',naam:'Een formele e-mail: informatie vragen of klagen',
  uitleg:'Een formele e-mail: [[Dear Sir or Madam]] (naam onbekend) of [[Dear Mr / Ms + achternaam]]. Noem in de eerste zin waarom je schrijft ([[I am writing to…]]). Schrijf geen afkortingen als [[I\'m, can\'t]]. Sluit af met [[I look forward to hearing from you. Yours faithfully / Kind regards]].'},[
  'Je schrijft een camping in Cornwall om informatie te vragen over een verblijf in augustus.|Dear Sir or Madam, I am writing to ask for information about your campsite. We would like to stay from 5 to 12 August with two tents. Could you tell me the price and whether dogs are allowed? I look forward to hearing from you. Yours faithfully, Jesse Bakker|Dear Sir or Madam, I\'m writing to ask about your campsite. We\'d like to stay in August with two tents. Can you tell me the price and if dogs are allowed? Thanks a lot! Jesse§De inhoud is bijna goed, maar je noemt geen precieze data, en afkortingen (I\'m, We\'d) en Thanks a lot zijn te informeel.|Dear Sir or Madam, I want to come. Yours faithfully, Jesse§Je zegt niet wanneer, met hoeveel, en wat je wilt weten.|Begin formeel en zeg waarom je schrijft.;Geef de nodige informatie (data, aantal).;Stel duidelijke vragen en sluit formeel af.',
  'Je klaagt bij een webwinkel: je bestelde schoenen kwamen kapot aan.|Dear Sir or Madam, I am writing to complain about the shoes I ordered on 3 March (order number 4471). When they arrived, one of the shoes was damaged. I would like to return them and receive a refund. I look forward to your reply. Kind regards, Noah Visser|Dear Sir or Madam, I am writing to complain about the shoes I ordered from your website. When they arrived, one of the shoes was damaged. I am very disappointed. Kind regards, Noah Visser§Beleefd, maar je noemt geen bestelgegevens en je zegt niet wat je wilt (ruilen of je geld terug).|Dear Sir or Madam, I have shoes. Kind regards, Noah§Je zegt niet wat het probleem is of wat je wilt.|Zeg waarover je klaagt (met bestelgegevens).;Zeg wat je wilt (ruilen, geld terug).;Blijf beleefd en formeel.',
  'Je reageert op een vacature voor een vakantiebaan in een Engels zomerkamp.|Dear Ms Hughes, I am writing to apply for the job of activity leader at your summer camp. I am 17 years old and I have experience working with children at my local football club. I am enthusiastic and I speak English and Dutch. I look forward to hearing from you. Kind regards, Lieke de Wit|Dear Ms Hughes, I am writing to apply for the job of activity leader at your summer camp. I would love to spend my summer in England, because I have never been there. I look forward to hearing from you. Kind regards, Lieke de Wit§Je vertelt waarom jíj het leuk vindt, maar niet waarom je geschikt bent voor de baan.|Dear Ms Hughes, I am 17. I live in Utrecht. My cat is called Mimi. Kind regards, Lieke§Je vertelt niet waarom je geschikt bent voor de baan.|Zeg voor welke baan je solliciteert.;Vertel welke ervaring en eigenschappen je hebt.;Sluit formeel af.',
  'Je bedankt een Engels bedrijf schriftelijk voor je stage.|Dear Mrs Clark, I would like to thank you for the opportunity to do my work placement at your company. I learned a lot about marketing, and everyone made me feel very welcome. I hope to stay in touch. Kind regards, Tess van Dam|Dear Mrs Clark, thanks a lot for my placement, it was really cool! I learned loads about marketing and everyone was super nice. Hope to see you again! Tess§De inhoud klopt, maar het is te informeel voor een bedrijf (thanks a lot, cool, loads, super).|Dear Mrs Clark, my work placement is finished. Kind regards, Tess§Je bedankt niet en vertelt niets.|Bedank duidelijk en formeel.;Noem wat je geleerd of gewaardeerd hebt.;Sluit beleefd af.']);

// ---------- Niveau 9: spreken ----------
zegEN({id:'M9.situaties',niv:9,dom:'M',sub:'situaties',naam:'Klagen, informatie vragen en oplossen',opdracht:'Wat zeg je?'},[
  'In een restaurant krijg je het verkeerde gerecht.|Excuse me, I think there\'s been a mistake. I ordered the chicken, not the fish. / Sorry, but this isn\'t what I ordered.|Excuse me, the fish is very nice.§Je zegt niet wat het probleem is.|I want to order the fish.§Je hebt juist de vis gekregen terwijl je die niet bestelde.|Where is the kitchen?§Je vraagt waar de keuken is.',
  'Bij het toeristenbureau wil je weten wat je in de stad kunt doen met regen.|Could you recommend something to do when it\'s raining? / What can we do here when it rains?|Is it raining?§Je vraagt of het regent.|Where can I buy an umbrella?§Je vraagt waar je een paraplu koopt.|I don\'t like rain.§Je stelt geen vraag.',
  'Je ziet dat je te veel wisselgeld hebt gekregen.|Excuse me, I think you gave me too much change. / Sorry, I think this is too much change.|Excuse me, you gave me too little change.§Je hebt juist te veel gekregen.|Thanks for the extra money!§Dat is niet eerlijk.|Can I have more change?§Je hebt al te veel gekregen.',
  'Je kamergenoot zet elke nacht hard muziek aan. Je vraagt het beleefd.|Would you mind turning the music down at night? I can\'t sleep. / Could you please keep the music down after eleven?|Turn it off now!§Dat is niet beleefd.|I like your music.§Je zegt niet wat het probleem is.|Can you play it louder?§Je wilt juist dat het zachter gaat.',
  'Een collega vraagt: [[Could you help me with this report?]] Je hebt nu geen tijd.|I\'m sorry, I\'m really busy right now. Could I help you this afternoon? / I can\'t right now, but I can help you later.|No.§Te kort en onbeleefd.|Yes, I\'d love to help now.§Je hebt juist geen tijd.|Reports are boring.§Dat is onaardig.']);
zegEN({id:'M9.reageren',niv:9,dom:'M',sub:'reageren',naam:'Een gesprek gaande houden',opdracht:'Wat zeg je?'},[
  'Je gesprekspartner vertelt: [[I just got back from a trip to Iceland.]] Je wilt meer horen.|Really? How was it? What did you do there? / That sounds amazing! What was the best part?|Oh. OK.§Dan stopt het gesprek.|I have never been to Ireland.§Iceland is IJsland, niet Ierland, en je vraagt niets.|Iceland is cold.§Je vraagt niet door.',
  'Je wilt checken of je iets goed begrepen hebt.|So, if I understand correctly, the meeting is on Tuesday? / Do you mean the meeting is on Tuesday?|I don\'t understand anything.§Je checkt niets concreets.|The meeting is boring.§Dat is een mening.|Tuesday!§Dat is geen vraag.',
  'Je weet een woord niet. Je wilt [[blikopener]] zeggen.|Sorry, I don\'t know the word. It\'s a thing you use to open a tin. / What do you call the thing you use to open tins?|I can\'t say it. Next question.§Probeer het te omschrijven.|Blikopener!§Dat is Nederlands.|It is a tin.§Een blik is niet het ding dat je bedoelt.',
  'Iemand vraagt je mening en je hebt even tijd nodig om na te denken.|Hmm, that\'s a good question. Let me think. / Well, let me see…|I don\'t know and I don\'t care.§Dat is onbeleefd.|Good question, goodbye.§Je beantwoordt de vraag niet.|Next.§Dat is onbeleefd.']);
PE({id:'M9.cultuur',niv:9,dom:'M',sub:'cultuur',naam:'Het Verenigd Koninkrijk, Ierland en Australië',opdracht:'Wat weet je over Engelstalige landen?',
  uitleg:'Het Verenigd Koninkrijk bestaat uit Engeland, Schotland, Wales en Noord-Ierland. Ierland is een apart land met de euro. Australië en Nieuw-Zeeland horen bij het [[Commonwealth]], een samenwerkingsverband van landen die vroeger bij het Britse Rijk hoorden.'},[
  'Welke landen vormen samen het Verenigd Koninkrijk?|Engeland, Schotland, Wales en Noord-Ierland|Engeland, Schotland en Ierland§Ierland (de republiek) is een apart land.|Engeland en Wales|Engeland, Ierland en Australië',
  'Wat is de hoofdstad van Schotland?|Edinburgh|Glasgow§Glasgow is de grootste stad, niet de hoofdstad.|Dublin|Cardiff',
  'Met welk geld betaal je in Ierland?|de euro|het pond§Het pond gebruik je in het Verenigd Koninkrijk, ook in Noord-Ierland.|de dollar|de Ierse kroon',
  'Wat is het [[Commonwealth]]?|een samenwerking van landen die vroeger bij het Britse Rijk hoorden|een Engelse voetbalclub|het Britse parlement|een bank in Londen',
  'Wat is bijzonder aan de seizoenen in Australië?|Het is zomer als het bij ons winter is.|Het is er altijd winter.|Er zijn geen seizoenen.|Ze hebben acht seizoenen.',
  'Welke taal spreken veel mensen in Wales naast Engels?|Welsh|Gaelic§Gaelic spreekt men vooral in Schotland en Ierland.|Frans|Schots']);
PE({id:'M9.presenteren',niv:9,dom:'M',sub:'presenteren',naam:'Iets uitleggen of beschrijven',opdracht:'Welke zin is het duidelijkst?',
  uitleg:'Bij uitleggen en beschrijven: begin met het belangrijkste ([[It\'s a… that…]]), geef dan details in een logische volgorde ([[first, then, after that, finally]]) en gebruik voorbeelden. Weet je een woord niet? Omschrijf het: [[It\'s a kind of… / It\'s something you use to…]].'},[
  'Je legt uit wat een [[stroopwafel]] is.|@It\'s a thin Dutch waffle with a layer of sweet syrup in the middle.|@It\'s nice.§Je legt niet uit wat het is.|@Stroopwafel is stroopwafel.§Je herhaalt het woord alleen.|@It\'s a kind of bike.§Dat klopt niet.',
  'Je legt uit hoe je een fietsband plakt. Wat zeg je als tweede stap?|@Then you find the hole by putting the tube in water.|@Finally, you put the tyre back.§Finally gebruik je voor de laatste stap.|@First of all, hello.§Dat is geen stap.|@In conclusion, cycling is fun.§Dat is een slot.',
  'Je beschrijft de foto van een feest.|@In this photo you can see my family at my grandmother\'s 80th birthday party.|@This photo is a photo.§Je vertelt niets.|@I like parties.§Je beschrijft de foto niet.|@Photo party family good.§Dat zijn geen zinnen.',
  'Je weet het Engelse woord voor [[gieter]] niet.|@It\'s something you use to give water to plants.|@It\'s a gieter.§Dat is Nederlands.|@It\'s a plant.§Een gieter is geen plant.|@I don\'t know, forget it.§Probeer het te omschrijven.']);

// ---------- Niveau 10: woordenschat ----------
woordenEN(10,'samenleving','Samenleving en nieuws',[
  'government|regering, overheid|The ~ wants to build more houses.|🏛️','election|verkiezing|Who will win the next ~?|🗳️|vote|','law|wet|There is a new ~ against smoking.|⚖️|rule|','crime|misdaad|~ in the city has fallen.|🚨',
  'citizen|burger|Every ~ has the right to vote.|🧑‍🤝‍🧑','protest|protesteren, protest|Students ~ed against the plans.|📢|demonstrate|support','poverty|armoede|Millions of children live in ~.|🪙||wealth','equal|gelijk|Men and women should get ~ pay.|🟰|fair|unequal',
  'decrease|afnemen, verminderen|The number of smokers has ~d.|📉|decline|increase','opinion|mening|In my ~, the law is unfair.|💭|view|','issue|kwestie, probleem|Climate change is an important ~.|❗|problem|','reliable|betrouwbaar|Is this news source ~?|✅|trustworthy|unreliable']);
woordenEN(10,'studie','Studie en loopbaan',[
  'career|carrière, loopbaan|She wants a ~ in medicine.|📈','degree|(universitaire) graad, diploma|He has a ~ in law.|🎓|qualification|','qualification|kwalificatie, diploma|You need the right ~s for this job.|📜|certificate|','apprenticeship|leerwerktraject, leerlingplaats|He started an ~ as an electrician.|🔧',
  'employer|werkgever|My ~ pays for my training.|🏢||employee','employee|werknemer|The company has 200 ~s.|👷||employer','responsible|verantwoordelijk|Who is ~ for this project?|🫡|in charge|','achieve|bereiken, behalen|She ~d her goal.|🏆|accomplish|fail',
  'ambitious|ambitieus|He is very ~ and works hard.|🚀|driven|lazy','skill|vaardigheid|Communication is an important ~.|🛠️|ability|','deadline|deadline, uiterste datum|The ~ is next Friday.|📅','improve|verbeteren|I want to ~ my English.|📈|enhance|worsen']);
woordenEN(10,'wetenschap','Gezondheid en wetenschap',[
  'research|onderzoek|New ~ shows that sleep is important.|🔬|study|','scientist|wetenschapper|~s are studying the virus.|🧪','evidence|bewijs|There is no ~ that this works.|🔎|proof|','discover|ontdekken|They ~ed a new planet.|🔭|find|',
  'cause|veroorzaken, oorzaak|Smoking can ~ cancer.|➡️|lead to|prevent','prevent|voorkomen|Vaccines ~ disease.|🛡️|stop|cause','treatment|behandeling|The ~ worked well.|💉|therapy|','patient|patiënt|The doctor is with a ~.|🛏️',
  'common|veel voorkomend, gewoon|Colds are very ~ in winter.|🔁|usual|rare','rare|zeldzaam|This is a very ~ disease.|💎|unusual|common','risk|risico|Exercise reduces the ~ of heart disease.|⚠️|danger|','benefit|voordeel|Sport has many ~s.|➕|advantage|disadvantage']);
PG({id:'W10.collocaties',niv:10,dom:'W',sub:'collocaties',naam:'Vaste combinaties en phrasal verbs',opdracht:'Welk woord maakt de combinatie af?',
  uitleg:'Engels heeft veel vaste combinaties ([[make a decision, take a risk, pay a visit]]) en phrasal verbs, werkwoorden met een voorzetsel die samen een nieuwe betekenis hebben: [[give up]] (opgeven, stoppen met), [[look after]] (zorgen voor), [[find out]] (ontdekken), [[put off]] (uitstellen), [[turn down]] (afwijzen, zachter zetten).'},[
  '@I have to ___ a decision before Friday.|make|do§Een besluit nemen: make a decision.|take§Vaste combinatie: make a decision.',
  '@My grandfather ___ up smoking ten years ago.|gave|put§Stoppen met: give up.|looked§Look up = opzoeken.',
  '@Can you look ___ my cat while I\'m on holiday?|after|for§Look for = zoeken. Zorgen voor = look after.|up§Look up = opzoeken.',
  '@I need to find ___ when the train leaves.|out|up§Find out = te weten komen.|over§Vaste combinatie: find out.',
  '@Don\'t put ___ your homework until tomorrow.|off|on§Put on = aantrekken. Uitstellen = put off.|up§Put up = ophangen.',
  '@She ___ down the job offer because the salary was too low.|turned|put§Afwijzen: turn down.|looked§Look down on = neerkijken op.',
  '@You shouldn\'t ___ risks when you\'re driving.|take|make§Risico\'s nemen: take risks.|do§Vaste combinatie: take risks.',
  '@We\'re ___ out of milk. Can you buy some?|running|going§Run out of = opraken.|getting§Vaste combinatie: run out of.']);

// ---------- Niveau 10: luisteren ----------
luisterEN(10,'verhaal','Interviews en gesprekken',[
  {titel:'Een gap year',soort:'podcast',tekst:'Host: Today\'s guest is Leo, who took a gap year before university. Leo, was it worth it? Leo: Definitely. I worked in a hostel in New Zealand for six months and then travelled around South America. I became much more independent, and my Spanish improved a lot. Host: Weren\'t you worried about falling behind your friends? Leo: A little, at first. But when I started university, I actually found it easier to focus, because I knew exactly why I was studying. Host: Any downsides? Leo: Money. I had to save for two years before I left, and I came home completely broke!',
   vragen:['Wat deed Leo eerst tijdens zijn tussenjaar?|Hij werkte zes maanden in een hostel in Nieuw-Zeeland.|Hij reisde door Zuid-Amerika.|Hij studeerde Spaans in Spanje.|Hij werkte twee jaar om te sparen.','Waarom vond Leo studeren daarna makkelijker?|Hij wist precies waarom hij studeerde.|Hij had het al eens gedaan.|Zijn vrienden hielpen hem.|De studie was in het Spaans.','Wat was het nadeel van zijn tussenjaar?|Het kostte veel geld.|Hij liep achter op zijn vrienden.|Hij was vaak ziek.|Hij miste zijn familie erg.']},
  {titel:'Debat op school',soort:'discussie',tekst:'Chair: The motion is: \'Homework should be banned.\' Priya, you\'re for the motion. Priya: Yes. Students already spend seven hours a day at school. Homework causes stress and takes away time for sport, family and rest. Chair: Tom, you disagree. Tom: I do. Homework helps you practise what you learned, and it teaches you to plan your own time, which you\'ll need at university. However, I agree that some teachers give far too much. Chair: So you\'d prefer less homework, not none? Tom: Exactly.',
   vragen:['Wat is Priya\'s standpunt?|Huiswerk moet worden afgeschaft.|Huiswerk moet worden verdubbeld.|Leraren moeten minder lesgeven.|Leerlingen moeten langer op school blijven.','Welk argument noemt Tom VOOR huiswerk?|Je leert je eigen tijd te plannen.|Je hebt dan minder stress.|Je hebt meer tijd voor sport.|Leraren willen het.','Waar zijn Priya en Tom het (een beetje) over eens?|Sommige leraren geven te veel huiswerk.|Huiswerk moet helemaal weg.|Leerlingen zitten te kort op school.|Huiswerk is goed voor je planning.']},
  {titel:'Nieuws: vrijwilligers ruimen strand op',soort:'nieuwsbericht',tekst:'More than two thousand volunteers spent their Saturday cleaning beaches along the coast of Cornwall. In just four hours they collected over three tonnes of rubbish, most of it plastic. Organiser Jenny Cole said she was amazed by the number of young people who joined. "This shows that the next generation really cares," she said. However, she warned that clean-ups alone are not enough: "We need to stop the plastic before it reaches the sea."',
   vragen:['Hoeveel afval werd er verzameld?|meer dan drie ton|meer dan tweeduizend ton|vier ton|dertig ton','Wat verbaasde Jenny Cole?|het aantal jongeren dat meedeed|de hoeveelheid plastic|het mooie weer|dat er zo weinig mensen kwamen','Wat is volgens Jenny echt nodig?|voorkomen dat plastic in zee komt|meer strandschoonmaakdagen|meer vrijwilligers|strenger toezicht op stranden']}]);
luisterZinnen(10,'bedoeling','Houding en mening van de spreker',[
  'To be honest, I\'m not entirely convinced that this plan will work.|De spreker twijfelt aan het plan.|De spreker is enthousiast over het plan.|De spreker heeft het plan bedacht.|De spreker is boos op de bedenker.',
  'I couldn\'t agree more. That\'s exactly what I was thinking.|De spreker is het er helemaal mee eens.|De spreker is het er helemaal niet mee eens.|De spreker begrijpt het niet.|De spreker twijfelt.',
  'Well, it wasn\'t bad, but I\'ve definitely seen better.|De spreker is niet heel enthousiast.|De spreker vond het geweldig.|De spreker vond het verschrikkelijk.|De spreker heeft het niet gezien.',
  'You\'re joking! They cancelled the festival? After all that planning?|De spreker is verbaasd en teleurgesteld.|De spreker is blij.|De spreker maakt een grap.|De spreker wist het al.',
  'It might be a good idea to double-check the address before you leave.|De spreker geeft voorzichtig advies.|De spreker geeft een bevel.|De spreker klaagt.|De spreker weet het adres niet.',
  'Frankly, I find it unacceptable that we still haven\'t received a reply.|De spreker is ontevreden en geïrriteerd.|De spreker is tevreden.|De spreker is verdrietig.|De spreker is verrast.'],{opdracht:'🎧 Luister. Hoe staat de spreker ertegenover?'});
luisterZinnen(10,'informatie','Informatie uit een college of rondleiding',[
  'The castle was built in 1086, but most of what you see today dates from the fourteenth century.|Het kasteel is uit 1086, maar het meeste is 14e-eeuws.|Het kasteel is in de 14e eeuw gebouwd en in 1086 verbouwd.|Het hele kasteel is uit 1086.|Het kasteel is pas in 1400 gebouwd.',
  'About seventy per cent of the Earth\'s surface is covered by water, but only three per cent of that is fresh water.|70% water, waarvan 3% zoet water|30% water, waarvan 7% zoet water|70% zoet water|3% water, waarvan 70% zoet',
  'The exam consists of two parts: a written test in May and an oral exam in June.|een schriftelijk deel in mei en een mondeling in juni|alleen een mondeling in mei|twee schriftelijke toetsen|een mondeling in mei en een schriftelijk deel in juni',
  'Unlike most birds, penguins cannot fly, but they can swim at speeds of up to thirty-five kilometres per hour.|Pinguïns kunnen niet vliegen, wel tot 35 km/u zwemmen.|Pinguïns kunnen 35 km/u vliegen.|Pinguïns zwemmen maximaal 3,5 km/u.|Pinguïns kunnen vliegen en zwemmen.'],{opdracht:'🎧 Luister. Welke informatie klopt?'});

// ---------- Niveau 10: lezen (examenstijl vmbo kader en mavo) ----------
TEKSTE(10,{titel:'The four-day school week',tekst:['In some parts of the United States, students only go to school four days a week. More than 1,600 schools, mostly in rural areas, have made the switch. On those four days the school day is longer, so the total number of hours stays almost the same.','The main reason is money. Schools save on transport, heating and cleaning. They also say it is easier to find teachers, because many teachers like having a long weekend.','But is it good for students? The results are mixed. Some studies show that test scores drop slightly, especially in maths. Other research found that students are absent less often. Parents are divided too: some love the extra family time, while others struggle to find childcare on the fifth day.','Experts say the four-day week is not a magic solution. "It can work," says researcher Emily Morton, "but only if schools think carefully about what students do on that fifth day."'],vragen:[
  ['letterlijk','Waarom blijft het aantal schooluren ongeveer gelijk?','De schooldagen zijn langer.','Leerlingen krijgen meer huiswerk.','Er zijn minder vakanties.','Leerlingen gaan op zaterdag naar school.'],
  ['letterlijk','Wat is de belangrijkste reden voor de vierdaagse schoolweek?','Scholen besparen geld.','Leerlingen halen hogere cijfers.','Ouders willen het.','Er zijn te weinig leerlingen.'],
  ['verbanden','Wat is de functie van alinea 3?','Het geeft voor- en nadelen voor leerlingen en ouders.','Het noemt alleen voordelen.','Het legt uit hoe de schooldag eruitziet.','Het geeft de conclusie van de schrijver.'],
  ['verbanden','[[some love the extra family time, while others struggle to find childcare]] Wat drukt [[while]] hier uit?','een tegenstelling','een tijd (terwijl tegelijk)','een oorzaak','een voorwaarde'],
  ['hoofdzaak','Welke uitspraak past het best bij de tekst als geheel?','De vierdaagse schoolweek heeft voor- en nadelen en vraagt een goede invulling.','De vierdaagse schoolweek is een groot succes.','De vierdaagse schoolweek is slecht voor leerlingen.','Alleen leraren profiteren van de vierdaagse schoolweek.'],
  ['afleiden','Wat bedoelt Emily Morton met [[not a magic solution]]?','Het lost niet vanzelf alle problemen op.','Het is een slecht idee.','Het werkt alleen op het platteland.','Het is te duur.']]});
TEKSTE(10,{titel:'Review: The Last Lighthouse',tekst:['★★★★☆ It is not often that a debut novel keeps me awake until three in the morning, but The Last Lighthouse by Megan Ross did exactly that.','The story follows sixteen-year-old Kit, who moves with her father to a remote Scottish island after her mother\'s death. When strange lights appear on the abandoned lighthouse, Kit decides to investigate, despite warnings from the islanders.','Ross describes the wild island beautifully, and Kit is a character you instantly care about. My only criticism is the ending, which feels rushed after such a slow, atmospheric build-up. Even so, this is a gripping read that I would recommend to anyone over fourteen who enjoys mystery.'],vragen:[
  ['letterlijk','Waarom verhuist Kit naar het eiland?','Haar moeder is overleden en ze gaat met haar vader mee.','Haar vader werkt in de vuurtoren.','Ze wil de lichtjes onderzoeken.','Ze gaat daar naar school.'],
  ['afleiden','Wat zegt de eerste zin over het boek?','De recensent vond het zo spannend dat hij doorlas tot diep in de nacht.','Het boek is te lang.','De recensent kon niet slapen door het boek.','Het boek is saai.'],
  ['kritisch','Welk punt van kritiek heeft de recensent?','Het einde gaat te snel.','Het eiland wordt slecht beschreven.','Kit is geen sympathiek personage.','Het verhaal is te kort.'],
  ['verbanden','[[Even so, this is a gripping read…]] Wat betekent [[Even so]] hier?','toch, ondanks dat','daarom','bijvoorbeeld','bovendien'],
  ['kritisch','Wat is het oordeel van de recensent in het kort?','positief, met één punt van kritiek','heel negatief','neutraal, zonder mening','alleen negatief over het einde']]});
TEKSTE(10,{titel:'Why we should all eat less sugar',tekst:['The average British teenager eats about three times the recommended amount of sugar every day. Much of it is hidden: a single can of cola contains nine teaspoons, and even "healthy" yoghurts and cereals are often full of it.','Too much sugar is bad for your teeth, of course. But it can also lead to obesity and type 2 diabetes. ____ , sugar gives you a quick burst of energy followed by a crash, which makes it harder to concentrate at school.','The good news is that small changes make a big difference. Swap fizzy drinks for water, check food labels and choose fruit instead of sweets. Your body will thank you for it.'],vragen:[
  ['verbanden','Welk woord past het best op de open plek in alinea 2?','Moreover','However§However geeft een tegenstelling, maar er volgt nog een nadeel.','For example§Er volgt geen voorbeeld van het vorige.','Therefore§Er volgt geen gevolg van het vorige.'],
  ['letterlijk','Wat staat er over [[healthy]] yoghurts?','Er zit vaak veel suiker in.','Ze bevatten geen suiker.','Ze zijn beter dan fruit.','Ze zijn goed voor je tanden.'],
  ['afleiden','Waarom staat [[healthy]] tussen aanhalingstekens?','De schrijver bedoelt dat ze niet echt gezond zijn.','Het is een citaat van een dokter.','Het is de merknaam.','Het woord is Engels.'],
  ['kritisch','Wat is het doel van deze tekst?','lezers overtuigen minder suiker te eten','uitleggen hoe suiker gemaakt wordt','reclame maken voor yoghurt','vertellen over diabetes bij ouderen'],
  ['hoofdzaak','Wat is de functie van de laatste alinea?','tips geven als oplossing','een nieuw probleem noemen','de cijfers herhalen','een tegenargument geven']]});
TEKSTE(10,{titel:'Job advert: Summer staff wanted',tekst:['Sunny Bay Holiday Park is looking for friendly and energetic staff for the summer season (June – September).','Positions: kids\' club assistant, café staff, reception. Requirements: minimum age 18; good English; experience with customers is an advantage but not essential. For the kids\' club you need a first aid certificate (we can provide training).','We offer: £11.50 per hour, free accommodation on the park, staff discounts and a great team! To apply, send your CV and a short cover letter to jobs@sunnybay.co.uk before 15 April.'],vragen:[
  ['letterlijk','Wat heb je extra nodig voor de kinderclub?','een EHBO-diploma','een rijbewijs','ervaring als leraar','een diploma horeca'],
  ['afleiden','Lisa is 18, spreekt goed Engels, maar heeft nooit met klanten gewerkt. Kan ze solliciteren?','Ja, ervaring is een voordeel, maar niet verplicht.','Nee, ervaring is verplicht.','Nee, ze moet 21 zijn.','Alleen als ze een EHBO-diploma heeft.'],
  ['letterlijk','Wat krijgen medewerkers naast het loon?','gratis verblijf, personeelskorting','gratis maaltijden en een auto','een bonus aan het eind','vrije toegang tot alle pretparken'],
  ['afleiden','Wat moet je meesturen met je sollicitatie?','je cv en een korte motivatiebrief','alleen je EHBO-diploma','een foto en je cijferlijst','niets, je belt gewoon'],
  ['kritisch','Wat wil het vakantiepark met deze tekst bereiken?','dat geschikte mensen gaan solliciteren','dat gezinnen een vakantie boeken','dat medewerkers langer blijven','dat kinderen naar de kinderclub komen']]});

// ---------- Niveau 10: grammatica en schrijven ----------
PGO({id:'G10.conditionals',niv:10,dom:'G',sub:'zinsbouw',naam:'Als-zinnen (first en second conditional)',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'<b>First conditional</b> (echt mogelijk): [[If + present simple, … will + werkwoord]]: [[If it rains, we will stay home.]] <b>Second conditional</b> (onwaarschijnlijk of denkbeeldig): [[If + past simple, … would + werkwoord]]: [[If I won the lottery, I would travel the world.]] Na if nooit will of would.'},[
  '@If it ___ (rain) tomorrow, we will stay at home.|rains|will rain§Na if geen will: present simple.|rained§Echt mogelijk (morgen): first conditional, dus rains.',
  '@If I had a million euros, I ___ (buy) a house by the sea.|would buy|will buy§Denkbeeldig (had): would buy.|bought§In de andere helft: would + werkwoord.',
  '@If you heat ice, it ___ (melt).|melts|would melt§Een feit dat altijd geldt: present simple in beide delen.|melted§Een algemeen feit: present simple.',
  '@If I ___ (be) you, I would talk to her.|were|am§Denkbeeldig: If I were you.|would be§Na if geen would.',
  '@She will be angry if you ___ (not / call) her.|don\'t call|won\'t call§Na if geen will: don\'t call.|didn\'t call§Echt mogelijk: present simple.',
  '@What would you do if you ___ (see) a ghost?|saw|see§Denkbeeldig (would): past simple na if.|would see§Na if geen would.']);
PGO({id:'G10.passief',niv:10,dom:'G',sub:'werkwoorden',naam:'De lijdende vorm (passive)',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'De lijdende vorm gebruik je als het belangrijker is wat er gebeurt dan wie het doet: [[be + voltooid deelwoord]]. [[English is spoken all over the world.]] [[The bridge was built in 1890.]] Wie het deed, kan erbij met [[by]]: [[…by Shakespeare]].'},[
  '@English ___ (speak) in many countries.|is spoken|speaks§Engels spreekt niet zelf: het wordt gesproken.|is speaked§speak is onregelmatig: spoken.',
  '@The Eiffel Tower ___ (build) in 1889.|was built|is built§In 1889: verleden tijd, was built.|built§Het gebouw bouwde niet zelf: was built.',
  '@Romeo and Juliet ___ (write) by Shakespeare.|was written|wrote§Het toneelstuk schreef niet zelf: was written.|was wrote§Voltooid deelwoord van write: written.',
  '@Thousands of plastic bottles ___ (throw) away every day.|are thrown|is thrown§Bottles is meervoud: are.|throw§De flessen gooien niet zelf: are thrown.',
  '@My bike ___ (steal) last night!|was stolen|stole§De fiets stal niet zelf: was stolen.|was stealed§steal is onregelmatig: stolen.',
  '@The results ___ (publish) next week.|will be published|will publish§De resultaten publiceren niet zelf: will be published.|are publish§Na are komt het voltooid deelwoord.']);
PG({id:'G10.gerund',niv:10,dom:'G',sub:'werkwoorden',naam:'-ing of to? (enjoy doing, want to do)',opdracht:'Kies de goede vorm.',
  uitleg:'Na sommige werkwoorden komt <b>-ing</b>: [[enjoy, finish, mind, avoid, suggest, can\'t stand, look forward to]]. Na andere komt <b>to</b>: [[want, decide, hope, plan, refuse, learn, would like]]. Na een voorzetsel altijd -ing: [[interested in learning]].'},[
  '@I really enjoy ___ in the sea.|swimming|to swim§Na enjoy: -ing.|swim§Na enjoy: -ing.',
  '@She has decided ___ medicine.|to study|studying§Na decide: to.|study§Na decide: to + werkwoord.',
  '@I\'m looking forward to ___ you next week.|seeing|see§Hier is to een voorzetsel: -ing.|to see§Look forward to + -ing.',
  '@Would you mind ___ the window?|opening|to open§Na mind: -ing.|open§Na mind: -ing.',
  '@He refused ___ the bill.|to pay|paying§Na refuse: to.|pay§Na refuse: to + werkwoord.',
  '@Are you interested in ___ for this job?|applying|to apply§Na een voorzetsel (in): -ing.|apply§Na in: -ing.',
  '@We hope ___ you again soon.|to see|seeing§Na hope: to.|see§Na hope: to + werkwoord.']);
SBE({id:'G10.saboteur',niv:10,dom:'G',sub:'schrijven',naam:'Verbeter de tekst',tag:'grammatica',
  uitleg:'Lees als een redacteur: klopt de tijd, het onderwerp en het werkwoord, en staat er na if geen will?'},[
  'Uit een sollicitatiebrief:|I am writing to apply for the position of sales assistant. # I have worked in a shop {since→for} two years. # I enjoy helping customers. # I look forward to hearing from you.|Two years is een periode: for.',
  'Uit een betoog:|Many people think that cars should be banned from city centres. # If cars {will be→are} banned, the air will be cleaner. # However, shop owners are worried. # They fear that fewer customers will come.|Na if geen will: present simple.',
  'Uit een verslag:|Last year our school organised a charity run. # More than 300 students took part. # The money was given to a local hospital. # Everyone {enjoy→enjoyed} the day.|Last year: verleden tijd, enjoyed.',
  'Uit een e-mail:|Dear Mr Jones, # Thank you for your quick reply. # I am interested in {to join→joining} the course. # Could you send me more information?|Na interested in: -ing.',
  'Uit een nieuwsbericht:|A new bridge is being built in the city centre. # It {will finished→will be finished} next spring. # The project costs 20 million pounds. # Many residents are happy with the plans.|Passief: will be finished.']);
V3E({id:'G10.schrijven',niv:10,dom:'G',sub:'schrijven',naam:'Je mening onderbouwen in een korte tekst',
  uitleg:'Een korte opiniërende tekst: noem je standpunt ([[I believe…, In my opinion…]]), geef minstens twee argumenten met signaalwoorden ([[firstly, moreover, for example]]), noem eventueel een tegenargument ([[Some people say…, however…]]) en sluit af met een conclusie ([[All in all…]]).'},[
  'Schrijf voor de schoolkrant je mening over: [[Should students wear school uniforms?]]|In my opinion, students should not have to wear school uniforms. Firstly, clothes are a way to express who you are. Moreover, uniforms are expensive for parents. Some people say uniforms prevent bullying; however, students will always find other things to judge each other on. All in all, I think the disadvantages are bigger than the advantages.|In my opinion, students should not have to wear school uniforms. Firstly, clothes are a way to express who you are. Moreover, uniforms are expensive for parents. That is why I am against school uniforms.§Goede opbouw, maar je gaat niet in op een tegenargument (bijvoorbeeld dat uniformen pesten tegengaan).|Uniforms are clothes that students wear. Many schools in England have uniforms.§Dit is informatie, geen mening.|Noem je standpunt duidelijk.;Geef minstens twee argumenten met signaalwoorden.;Sluit af met een conclusie.',
  'Reageer op een forum: [[Is it a good idea to have a part-time job while you are at school?]]|I think a part-time job is a good idea, as long as it doesn\'t take too much time. You earn your own money and you learn to be responsible. For example, I work at a supermarket on Saturdays and I have learned to deal with customers. However, school should always come first.|I think a part-time job is a good idea. You earn your own money. You learn to be responsible. You meet new people. It is also fun.§Je noemt argumenten, maar zonder voorbeeld en zonder signaalwoorden die ze verbinden.|A part-time job is a job that you do part-time. There are many jobs.§Je geeft geen mening.|Geef een duidelijke mening.;Onderbouw met argumenten of een voorbeeld.;Laat zien dat je ook aan de andere kant denkt.',
  'Schrijf een korte klachtmail aan een treinmaatschappij over een trein die twee uur vertraging had.|Dear Sir or Madam, I am writing to complain about the 9.15 train from Leeds to London on 12 May. It was two hours late, and as a result I missed an important job interview. No information was given during the delay. I would like a full refund of my ticket. Yours faithfully, Sem Jansen|Dear Sir or Madam, I am writing to complain about one of your trains last month. It was very late and I was really annoyed. I would like a refund. Yours faithfully, Sam Peters§Beleefd, maar zonder gegevens: welke trein, welke datum, hoeveel vertraging en wat was het gevolg?|Dear Sir or Madam, I took a train on 12 May. It was nice. Yours faithfully, Sem§Je klaagt niet en zegt niet wat je wilt.|Noem precies wat er gebeurde (trein, datum).;Leg het gevolg uit.;Zeg wat je wilt en blijf formeel.',
  'Schrijf een korte alinea voor een essay: [[Should children have their own smartphone before the age of twelve?]]|Many parents wonder when their child should get a smartphone. In my view, it is better to wait until the age of twelve. Young children are more easily influenced by social media and may spend too much time online. On the other hand, a simple phone can help them stay in touch with their parents, so a phone without internet may be a good compromise.|Many parents wonder when their child should get a smartphone. In my view, it is better to wait until the age of twelve. Smartphones are simply bad for young children.§Je geeft een standpunt, maar de onderbouwing is te stellig en te algemeen.|A smartphone is a phone with internet. Children like phones. Parents buy phones.§Je geeft geen standpunt.|Geef een duidelijk standpunt.;Onderbouw met een argument en noem de andere kant.;Gebruik signaalwoorden (on the other hand, so).']);

// ---------- Niveau 10: spreken ----------
zegEN({id:'M10.situaties',niv:10,dom:'M',sub:'situaties',naam:'Een sollicitatiegesprek',opdracht:'Wat zeg je?'},[
  'De interviewer vraagt: [[Could you tell me a bit about yourself?]]|I\'m seventeen, I\'m in my final year at school and I enjoy working with people. / Sure. I\'m a student and I work in a café on Saturdays.|Yes, I could.§Je vertelt niets over jezelf.|What do you want to know?§Dat is ontwijkend.|I\'m fine, thank you.§Dat is een antwoord op How are you?',
  'De interviewer vraagt: [[Why do you want this job?]]|Because I love working with children and I\'d like to gain more experience. / I\'m interested in this job because I enjoy helping people.|I saw the job online yesterday.§Je vertelt waar je de vacature zag, niet waarom je de baan wilt.|I\'m fine, thank you.§Dat is een antwoord op How are you?|Yes, I want it.§Je legt niet uit waarom.',
  'De interviewer vraagt: [[What is your greatest weakness?]]|Sometimes I\'m a bit too perfectionist, but I\'m learning to manage my time better. / I can be impatient, but I\'m working on it.|My greatest strength is that I work hard.§Je noemt een sterke kant, maar de vraag gaat over een zwakke kant.|Yes, I am.§Dat is geen antwoord op een vraag met what.|My weakness is football.§Dat begrijpt niemand: zo beantwoord je de vraag niet.',
  'Aan het eind vraagt de interviewer: [[Do you have any questions for us?]]|Yes, what would a typical working day look like? / Could you tell me more about the training?|No.§Een vraag stellen laat interesse zien.|Yes, I have.§Je zegt dat je een vraag hebt, maar je stelt hem niet.|Did I get the job?§Dat vraag je niet in het gesprek.',
  'Je wilt aan het eind bedanken.|Thank you for your time. I look forward to hearing from you. / Thank you for the interview.|Bye!§Te informeel.|Please give me the job.§Dat is te opdringerig.|See you tomorrow at work!§Je hebt de baan nog niet.']);
zegEN({id:'M10.reageren',niv:10,dom:'M',sub:'reageren',naam:'Argumenteren en overtuigen',opdracht:'Wat zeg je?'},[
  'Je wilt een tegenargument geven.|I see your point, but on the other hand, it is very expensive. / That\'s true, but have you considered the costs?|You are completely wrong.§Dat is niet overtuigend en onbeleefd.|I agree with everything.§Dat is geen tegenargument.|Whatever.§Dat is onbeleefd.',
  'Je wilt een voorbeeld geven om je argument te ondersteunen.|For example, in Denmark most people cycle to work. / Take Denmark, for instance: most people cycle there.|In conclusion, cycling.§Dat is geen voorbeeld.|Firstly, hello.§Dat past niet.|I think so.§Je geeft geen voorbeeld.',
  'Je wilt iemand overtuigen om mee te doen aan een sponsorloop.|You should join us! It\'s fun, it keeps you fit and it raises money for a good cause. / Why don\'t you join? It\'s for a great cause.|You must come or I\'ll be angry.§Dat is dreigen, niet overtuigen.|Running is boring.§Dat helpt niet.|I ran last year.§Dat overtuigt niet.',
  'Je wilt het gesprek samenvatten.|So, to sum up, we agree that we need more bike lanes. / So what we\'re saying is that we need more bike lanes.|And another thing…§Dan begin je een nieuw punt.|For example, bikes.§Dat is geen samenvatting.|I don\'t want to talk any more.§Dat is onbeleefd.']);
PE({id:'M10.cultuur',niv:10,dom:'M',sub:'cultuur',naam:'Britse en Amerikaanse instellingen en media',opdracht:'Wat weet je hierover?',
  uitleg:'Het VK is een constitutionele monarchie met een parlement in Westminster (House of Commons en House of Lords); de Prime Minister leidt de regering. De VS hebben een president, het Congres en het Hooggerechtshof. De [[BBC]] is de publieke omroep van het VK, de [[NHS]] de nationale gezondheidszorg.'},[
  'Wat is de [[NHS]]?|de nationale gezondheidszorg in het VK|de Britse publieke omroep§Dat is de BBC.|de Britse politie|een Brits treinbedrijf',
  'Wie leidt de regering in het Verenigd Koninkrijk?|de Prime Minister|de koning§De koning is staatshoofd, maar regeert niet.|de president|de burgemeester van Londen',
  'Waar zit het Britse parlement?|in Westminster, Londen|in Buckingham Palace§Dat is een paleis van de koning.|in Edinburgh|in Downing Street§Daar woont de premier.',
  'Wat is de [[BBC]]?|de publieke omroep van het VK|een Amerikaanse krant|de Britse bank|een Britse universiteit',
  'Hoe vaak kiezen Amerikanen een president?|elke vier jaar|elke vijf jaar|elke twee jaar|elke zes jaar',
  'Wat is een [[tabloid]]?|een krant met veel sensatie en roddels|een serieuze kwaliteitskrant|een schoolboek|een radioprogramma']);
PE({id:'M10.presenteren',niv:10,dom:'M',sub:'presenteren',naam:'Een betoog of pitch houden',opdracht:'Welke zin werkt het best?',
  uitleg:'Een sterke pitch of betoog begint met iets wat de aandacht trekt (een vraag, een opvallend feit), noemt duidelijk je standpunt, geeft argumenten met bewijs en eindigt met een oproep ([[So let\'s…, I urge you to…]]).'},[
  'Welke opening trekt de aandacht het best?|@Did you know that every year eight million tonnes of plastic end up in the ocean?|@Hello, my talk is about plastic.§Duidelijk, maar niet pakkend.|@Plastic is a material.§Dat is saai en voor de hand liggend.|@I am going to talk now.§Dat zegt niets.',
  'Welke zin is een goede afsluitende oproep?|@So next time you go shopping, bring your own bag.|@Thank you, that\'s all.§Dat is geen oproep.|@Plastic was invented in 1907.§Dat is een feit, geen oproep.|@Some people like plastic.§Dat zwakt je betoog af.',
  'Welke zin onderbouwt je argument het best?|@According to a recent study, 90% of seabirds have plastic in their stomachs.|@I think it\'s bad.§Dat is een mening zonder bewijs.|@Everybody knows plastic is bad.§Dat is geen bewijs.|@My friend said it\'s terrible.§Dat is geen sterk bewijs.',
  'Je wilt een tegenargument weerleggen.|@Some say recycling solves the problem; however, only nine per cent of plastic is actually recycled.|@Some say recycling solves the problem, and they are right.§Dan weerleg je het niet.|@Recycling is boring.§Dat is geen weerlegging.|@I don\'t know about recycling.§Dat helpt je betoog niet.']);

// ===== Niveau 11 en 12 (B2 en C1): eindniveau havo en vwo =====
// Centraal examen havo en vwo: leesvaardigheid. Teksten uit Britse en Amerikaanse kranten en tijdschriften;
// vragen naar hoofdgedachte, functie van alinea's, verbanden, toon, standpunt en de bedoeling van de schrijver.
// Vragen in het Nederlands, soms met Engelse antwoorden ("Which of the following fits the gap?"), zoals op het examen.

// ---------- Niveau 11: woordenschat ----------
woordenEN(11,'argument','Woorden in betogen en artikelen',[
  'claim|beweren, bewering|Some scientists ~ that the effect is small.|🗣️|assert|deny','assume|aannemen, veronderstellen|We often ~ that young people are lazy.|🤔|suppose|','significant|aanzienlijk, belangrijk|There has been a ~ rise in prices.|📊|considerable|insignificant','decline|afname, afnemen|The ~ in bee numbers is worrying.|📉|decrease|growth',
  'consequence|gevolg|Every decision has ~s.|➡️|result|cause','approach|aanpak, benadering|We need a new ~ to the problem.|🧭|method|','argue|betogen, ruziën|The author ~s that tax should be higher.|💬|maintain|','evidence|bewijs|There is little ~ to support this.|🔎|proof|',
  'concern|zorg, bezorgdheid|There is growing ~ about air pollution.|😟|worry|','reluctant|onwillig, met tegenzin|He was ~ to admit his mistake.|🙅|unwilling|eager','widespread|wijdverbreid|The belief is ~ but wrong.|🌐|common|rare','controversial|omstreden|The new law is highly ~.|⚡|disputed|uncontroversial']);
woordenEN(11,'maatschappij','Maatschappij en politiek',[
  'inequality|ongelijkheid|Income ~ is rising.|⚖️||equality','welfare|welzijn, sociale zekerheid|The ~ state supports people without work.|🤝','immigrant|immigrant|Many ~s came to Britain after the war.|🧳|newcomer|emigrant','policy|beleid|The government changed its ~ on energy.|📑|strategy|',
  'vote|stemmen, stem|Young people should ~ more.|🗳️','legislation|wetgeving|New ~ will protect workers.|📜|laws|','debate|debat, debatteren|The ~ in Parliament lasted hours.|🎙️|discussion|','minority|minderheid|The rights of ~ groups must be protected.|👥||majority',
  'tolerance|verdraagzaamheid|~ is the basis of a free society.|☮️|acceptance|intolerance','privacy|privacy|Social media threaten our ~.|🔒','surveillance|toezicht, bewaking|Cameras increase ~ in public spaces.|📹|monitoring|','sustainable|duurzaam|We need ~ solutions.|🌱|green|unsustainable']);
PG({id:'W11.idioom',optEN:false,niv:11,dom:'W',sub:'collocaties',naam:'Uitdrukkingen en idioom',opdracht:'Wat betekent de uitdrukking?',
  uitleg:'Idiomatische uitdrukkingen kun je niet woord voor woord vertalen. Gebruik de context: wat zou de spreker hier bedoelen? Bekende: [[a piece of cake]] (een fluitje van een cent), [[break the ice]] (het ijs breken), [[under the weather]] (niet lekker), [[once in a blue moon]] (zelden), [[hit the nail on the head]] (de spijker op de kop slaan).'},[
  '@The exam was <b>a piece of cake</b>.|heel makkelijk|heel lekker§Het gaat niet over eten: a piece of cake = heel makkelijk.|een beetje moeilijk|heel kort',
  '@I\'m feeling a bit <b>under the weather</b> today.|niet lekker, een beetje ziek|somber door het slechte weer§Het gaat niet over het weer: je voelt je niet lekker.|erg moe|erg vrolijk',
  '@We only go to the cinema <b>once in a blue moon</b>.|zelden|één keer per maand|bij volle maan§Het gaat niet over de maan: het betekent zelden.|heel vaak',
  '@She told a joke to <b>break the ice</b>.|de eerste spanning doorbreken|een ruzie beginnen|het gesprek beëindigen|de kou verdrijven§Letterlijk ijs breken is het niet.',
  '@You\'ve <b>hit the nail on the head</b>.|precies de kern geraakt|je hebt je pijn gedaan§Het is figuurlijk: je hebt precies gezegd waar het om gaat.|je hebt een fout gemaakt|je bent te ver gegaan',
  '@Don\'t <b>beat around the bush</b>. Tell me what happened.|eromheen draaien|in de tuin werken|ruzie zoeken|te snel praten',
  '@Let\'s <b>call it a day</b>.|ermee stoppen voor vandaag|het een mooie dag noemen|de dag plannen|iemand bellen',
  '@I\'ll <b>keep an eye on</b> your bag.|een oogje in het zeil houden op|een oog dichtdoen voor|niet letten op|meenemen']);
PG({id:'W11.valkuilen',niv:11,dom:'W',sub:'valkuilen',naam:'Valse vrienden en verwarrende woorden',opdracht:'Welk woord past?',
  uitleg:'Sommige Engelse woorden lijken op elkaar of op Nederlandse woorden: [[affect]] (werkwoord: beïnvloeden) / [[effect]] (zelfstandig naamwoord: effect); [[lose]] (verliezen) / [[loose]] (los); [[economic]] (economisch) / [[economical]] (zuinig); [[historic]] (historisch belangrijk) / [[historical]] (uit de geschiedenis); [[sensible]] (verstandig) / [[sensitive]] (gevoelig).'},[
  '@The weather can ___ your mood.|affect|effect§Effect is een zelfstandig naamwoord; hier is een werkwoord nodig: affect.|infect§Infect = besmetten.',
  '@This medicine has no side ___s.|effect|affect§Hier is een zelfstandig naamwoord nodig: effect.|defect§Defect = mankement.',
  '@I always ___ my keys!|lose|loose§Loose = los. Verliezen = lose.|loss§Loss is een zelfstandig naamwoord.',
  '@This small car is very ___: it uses little fuel.|economical|economic§Economic = economisch (over de economie). Zuinig = economical.|economy§Economy is een zelfstandig naamwoord.',
  '@Be careful what you say. She is very ___ about her weight.|sensitive|sensible§Sensible = verstandig. Gevoelig = sensitive.|sensational§Sensational = sensationeel.',
  '@The signing of the treaty was a ___ moment.|historic|historical§Historical = uit de geschiedenis. Een historisch belangrijk moment = historic.|history§History is een zelfstandig naamwoord.',
  '@He works as a ___ for a big company.|consultant|consulent§Dat is geen Engels woord.|council§Council = (gemeente)raad.']);

// ---------- Niveau 11: luisteren ----------
luisterEN(11,'informatie','Lezingen en podcasts',[
  {titel:'Why we procrastinate',soort:'lezing',tekst:'Most people think procrastination is about laziness or poor time management. But research suggests it\'s actually about emotions. When a task makes us feel anxious, bored or insecure, putting it off gives us immediate relief. The problem, of course, is that the relief is temporary, and the stress returns, usually bigger than before. So the solution isn\'t a better planner. It\'s learning to tolerate unpleasant feelings. One technique is the "five-minute rule": promise yourself you\'ll work on the task for just five minutes. Once you\'ve started, the negative feelings often fade.',
   vragen:['Wat is volgens de spreker de echte oorzaak van uitstelgedrag?|emoties zoals angst en verveling|luiheid|slechte planning|te veel taken','Waarom helpt uitstellen op korte termijn?|Het geeft direct opluchting.|Het geeft meer tijd om na te denken.|Het verbetert de kwaliteit van het werk.|Het verlaagt het aantal taken.','Wat is het idee achter de vijfminutenregel?|Als je eenmaal begonnen bent, nemen de negatieve gevoelens vaak af.|Je werkt nooit langer dan vijf minuten.|Je neemt elke vijf minuten pauze.|Je plant elke taak vijf minuten vooruit.']},
  {titel:'The four-day working week',soort:'nieuwsreportage',tekst:'In one of the largest trials of its kind, sixty-one British companies moved their staff to a four-day week for six months, without cutting pay. The results surprised many sceptics. Revenue stayed broadly the same, while the number of sick days fell by almost two thirds. Staff reported less burnout and better sleep. Perhaps most tellingly, fifty-six of the sixty-one companies decided to continue with the scheme. Critics point out, however, that the companies volunteered for the trial, so they may have been unusually well suited to it.',
   vragen:['Wat gebeurde er met de omzet tijdens het experiment?|Die bleef ongeveer gelijk.|Die steeg sterk.|Die daalde met een derde.|Die halveerde.','Welk resultaat noemt de verslaggever het meest veelzeggend?|Bijna alle bedrijven gingen door met de vierdaagse werkweek.|Het ziekteverzuim daalde.|Medewerkers sliepen beter.|De lonen bleven gelijk.','Welke kritiek wordt er genoemd?|De bedrijven deden vrijwillig mee en waren misschien extra geschikt.|Het experiment duurde te kort.|De medewerkers kregen minder loon.|Er deden te weinig bedrijven mee.']},
  {titel:'A conversation about AI in schools',soort:'radiogesprek',tekst:'Host: Should students be allowed to use AI for their homework? Dr Hughes: Banning it outright is unrealistic; students will use it anyway. I\'d rather teach them to use it critically: to check facts, to recognise when an answer sounds confident but is simply wrong. Host: But won\'t they stop thinking for themselves? Dr Hughes: That\'s a genuine risk, I won\'t deny it. That\'s why I think we need more work done in class, where teachers can see the thinking process, not just the final product.',
   vragen:['Wat vindt Dr Hughes van een verbod op AI?|onrealistisch, want leerlingen gebruiken het toch|een goed idee|noodzakelijk voor jonge leerlingen|alleen nodig bij toetsen','Wat erkent Dr Hughes?|Er is een echt risico dat leerlingen minder zelf nadenken.|AI geeft altijd juiste antwoorden.|Leraren gebruiken AI te weinig.|Huiswerk is niet meer nodig.','Welke oplossing stelt Dr Hughes voor?|meer werk in de klas, zodat leraren het denkproces zien|AI alleen thuis gebruiken|strengere straffen|meer huiswerk zonder computer']}]);
luisterZinnen(11,'bedoeling','Toon, ironie en standpunt',[
  'Oh brilliant, another meeting that could have been an email.|ironisch en geïrriteerd|oprecht enthousiast|neutraal informerend|bezorgd',
  'While I appreciate the effort, I\'m afraid the report doesn\'t quite meet our standards.|beleefd maar kritisch|uitgesproken positief|boos en beledigend|onverschillig',
  'I\'m not saying it\'s impossible, but I\'d be surprised if it worked.|sceptisch|overtuigd|enthousiast|verontschuldigend',
  'Let me be absolutely clear: this behaviour will not be tolerated.|streng en vastberaden|twijfelend|grappig|verontschuldigend',
  'It\'s hardly surprising that young people feel ignored by politicians.|begripvol voor de jongeren en kritisch op politici|verbaasd over de jongeren|positief over politici|onverschillig',
  'Well, that went well, didn\'t it? Only three people turned up.|sarcastisch: het ging slecht|tevreden: het ging goed|verbaasd dat zoveel mensen kwamen|neutraal'],{opdracht:'🎧 Luister. Hoe klinkt de spreker?'});
luisterEN(11,'verhaal','Een interview met een schrijver',[
  {titel:'Writing about home',soort:'interview',tekst:'Interviewer: Your new novel is set in the town where you grew up. Was that difficult? Author: Much harder than I expected. You think you know a place, but when you try to describe it, you realise how much you\'ve forgotten, or how much you\'ve romanticised it. Interviewer: Some local people were upset by your portrayal of the town. Author: I understand that. But a novel isn\'t a tourist brochure. I wrote about the town with love, but love doesn\'t mean you can\'t be honest about its flaws.',
   vragen:['Waarom vond de schrijver het moeilijk om over haar geboorteplaats te schrijven?|Ze merkte hoeveel ze vergeten of mooier gemaakt had.|Ze was er nooit geweest.|Ze mocht er niet over schrijven.|De plaats was erg veranderd door nieuwbouw.','Hoe reageert de schrijver op de kritiek van inwoners?|Ze begrijpt het, maar vindt eerlijkheid belangrijk.|Ze biedt haar excuses aan en past het boek aan.|Ze vindt de inwoners overgevoelig en dom.|Ze negeert de kritiek.','Wat bedoelt ze met [[a novel isn\'t a tourist brochure]]?|Een roman hoeft een plaats niet alleen positief neer te zetten.|Een roman moet toeristen trekken.|Een roman is korter dan een brochure.|Toeristen lezen geen romans.','Hoe kijkt de schrijver terug op haar geboorteplaats?|met liefde, maar ook kritisch|alleen negatief|onverschillig|alleen nostalgisch en positief']}]);

// ---------- Niveau 11: lezen (examenstijl havo) ----------
TEKSTE(11,{titel:'The loneliness of the connected generation',tekst:['Today\'s teenagers are the most connected generation in history. They can message friends at any hour, follow the lives of hundreds of people and share every moment of their own. And yet, according to a growing number of surveys, they are also among the loneliest.','How can this be? Part of the answer lies in the difference between contact and connection. Scrolling through a friend\'s photos is not the same as talking to them. Psychologists point out that online interaction often lacks the things that make relationships meaningful: eye contact, shared silence, the effort of being physically present.','There is also the problem of comparison. Social media show us carefully selected highlights of other people\'s lives, which can make our own seem dull and disappointing. A teenager sitting alone on a Saturday night does not see the friends who are also at home; they see the ones at the party.','____ , it would be too simple to blame technology alone. Online communities can be a lifeline for young people who feel isolated in their everyday surroundings, such as LGBTQ+ teenagers in small towns. The question, then, is not whether teenagers should be online, but how they can use technology to strengthen their relationships rather than replace them.'],vragen:[
  ['hoofdzaak','Welke tegenstelling staat centraal in alinea 1?','Tieners zijn sterk verbonden, maar voelen zich toch vaak eenzaam.','Tieners hebben meer vrienden dan vroeger, maar minder tijd.','Volwassenen zijn eenzamer dan tieners.','Tieners gebruiken minder sociale media dan vroeger.'],
  ['verbanden','Wat is de functie van alinea 2 ten opzichte van alinea 1?','Alinea 2 geeft een eerste verklaring voor het probleem uit alinea 1.','Alinea 2 weerlegt alinea 1.','Alinea 2 geeft een voorbeeld van een tiener.','Alinea 2 trekt een conclusie.'],
  ['afleiden','Wat wil de schrijver duidelijk maken met het voorbeeld van de tiener op zaterdagavond?','Sociale media geven een vertekend beeld, waardoor je je eenzamer voelt.','Tieners gaan te weinig naar feestjes.','Tieners moeten op zaterdag thuisblijven.','Vrienden nodigen elkaar niet meer uit.'],
  ['verbanden','Which of the following fits the gap at the start of paragraph 4?','@However','@Therefore§Er volgt geen gevolg, maar een nuancering.','@For example§Er volgt geen voorbeeld bij alinea 3.','@In addition§Er volgt geen extra argument in dezelfde richting.'],
  ['kritisch','Welke uitspraak past het best bij de conclusie van de schrijver?','Het gaat erom hoe tieners technologie gebruiken, niet óf ze die gebruiken.','Tieners moeten minder online zijn.','Technologie is de enige oorzaak van eenzaamheid.','Online gemeenschappen zijn gevaarlijk.'],
  ['letterlijk','Voor wie kunnen online gemeenschappen volgens de tekst juist belangrijk zijn?','jongeren die zich in hun eigen omgeving geïsoleerd voelen','jongeren met veel vrienden','ouders van tieners','psychologen'],
  ['letterlijk','Wat ontbreekt volgens psychologen vaak bij online contact?','oogcontact, samen stil zijn en fysieke aanwezigheid','snelheid','foto\'s en video\'s','het aantal vrienden']]});
TEKSTE(11,{titel:'In defence of boredom',tekst:['We live in an age that treats boredom as a problem to be solved. Every spare minute, whether in a queue, on the bus or during an advert break, is filled with a quick look at a screen. Parents worry when their children complain that there is "nothing to do".','Yet boredom may be more valuable than we think. In one well-known experiment, participants who first completed a deliberately dull task, copying numbers from a phone book, came up with more creative ideas afterwards than a group who had skipped the boring task. The researchers concluded that a bored mind starts to wander, and wandering minds make unexpected connections.','This does not mean that we should seek out boredom for its own sake. Chronic boredom, the kind experienced by people in monotonous jobs or isolated circumstances, is linked to depression and risky behaviour. The point is rather that short periods of doing nothing give our brains the space to process, reflect and imagine.','So the next time you are waiting for a train, consider leaving your phone in your pocket. You might be bored for a few minutes. But you might also have your best idea of the week.'],vragen:[
  ['hoofdzaak','Wat is het standpunt van de schrijver?','Korte momenten van verveling kunnen waardevol zijn.','Verveling moet altijd worden voorkomen.','Telefoons maken mensen creatief.','Saai werk is goed voor iedereen.'],
  ['letterlijk','Wat deden de deelnemers in het experiment eerst?','nummers overschrijven uit een telefoonboek','een creatieve tekening maken','op hun telefoon kijken','niets'],
  ['verbanden','Wat is de functie van alinea 3?','een nuancering: niet alle verveling is goed','een nieuw voorbeeld van creativiteit','de conclusie van het experiment','een oproep aan ouders'],
  ['afleiden','Waarom noemt de schrijver mensen met eentonig werk?','om te laten zien dat langdurige verveling schadelijk kan zijn','om te laten zien dat zij het creatiefst zijn','omdat zij aan het experiment meededen','omdat zij te veel op hun telefoon kijken'],
  ['kritisch','Wat is de toon van de laatste alinea?','licht uitdagend en positief','boos en verwijtend','somber','zakelijk en neutraal'],
  ['kritisch','Met welk doel noemt de schrijver het experiment met het telefoonboek?','om zijn standpunt met onderzoek te onderbouwen','om de lezer te vermaken','om te laten zien hoe saai onderzoek is','om telefoonboeken aan te prijzen']]});
TEKSTE(11,{titel:'Should museums return looted treasures?',tekst:['For more than a century, the British Museum has displayed the Benin Bronzes, hundreds of metal plaques and sculptures taken by British soldiers from the Kingdom of Benin, in present-day Nigeria, in 1897. Nigeria has asked for their return for decades.','Supporters of return argue that the objects were stolen during a violent military raid, and that keeping them is a continuation of colonial injustice. They also point out that the bronzes have enormous cultural and spiritual significance for the people of Benin, while in London they are just one exhibit among thousands.','Opponents raise practical concerns. Some claim that "universal museums" allow millions of visitors from around the world to see objects from many cultures side by side. Others worry that returning one collection would set a precedent, leading to claims that could empty entire galleries.','Recently, however, the tide has been turning. Several German and American museums have returned bronzes to Nigeria, and in Britain public opinion appears to be shifting. What once seemed unthinkable now looks increasingly like a question of when, not if.'],vragen:[
  ['letterlijk','Hoe kwam het British Museum aan de Benin Bronzes?','Britse soldaten namen ze mee bij een gewelddadige inval in 1897.','Ze werden gekocht van de koning van Benin.','Nigeria schonk ze in 1960.','Ze werden opgegraven door Britse archeologen.'],
  ['verbanden','Wat is de functie van alinea 2 en 3 samen?','Ze zetten argumenten voor en tegen teruggave naast elkaar.','Ze vertellen de geschiedenis van Benin.','Ze beschrijven hoe de bronzen gemaakt zijn.','Ze geven de conclusie van de schrijver.'],
  ['afleiden','Wat wordt bedoeld met [[set a precedent]]?','een voorbeeld scheppen waar anderen zich op kunnen beroepen','een nieuwe wet maken','een tentoonstelling openen','een prijs vaststellen'],
  ['afleiden','Wat suggereert de schrijver met [[a question of when, not if]]?','Teruggave lijkt vroeg of laat onvermijdelijk.','Het is onzeker of de bronzen ooit teruggaan.','De bronzen worden nooit teruggegeven.','Niemand weet wanneer het museum opengaat.'],
  ['kritisch','Welke houding heeft de schrijver?','redelijk neutraal, met aan het eind een voorzichtige verwachting dat teruggave komt','fel tegen teruggave','spottend over Nigeria','onverschillig'],
  ['verbanden','[[Recently, however, the tide has been turning.]] Wat geeft [[however]] hier aan?','een verandering ten opzichte van de bezwaren in de vorige alinea','een voorbeeld van een bezwaar','een oorzaak van de roof','een samenvatting van alinea 1']]});
TEKSTE(11,{titel:'The Visitor',fictie:true,tekst:['The doorbell rang at six, exactly as it had every Sunday for eleven years. Margaret did not need to look through the window to know it was her son. She smoothed her apron, glanced at the roast in the oven, and opened the door with the smile she had been practising since lunchtime.','"Hi, Mum." Daniel kissed her cheek and walked past her into the kitchen, his phone already in his hand. "Can\'t stay long, I\'m afraid. Work thing tomorrow."','"Of course," she said. She had laid the table for two, with the good plates. She took one of them away while he was looking at his screen, and put it back in the cupboard as quietly as she could.'],vragen:[
  ['afleiden','Wat zegt [[the smile she had been practising since lunchtime]] over Margaret?','Ze wil haar zoon laten zien dat ze blij is, maar het kost haar moeite.','Ze is een actrice.','Ze heeft er geen zin in.','Ze is boos op haar zoon.'],
  ['afleiden','Waarom haalt Margaret een bord weg?','Ze verwacht dat haar zoon niet blijft eten.','Het bord is kapot.','Er komt nog een gast.','Haar zoon wil van een ander bord eten.'],
  ['afleiden','Waarom doet ze dat zo stil mogelijk?','Ze wil niet laten merken dat ze teleurgesteld is.','Ze wil haar zoon niet wakker maken.','Ze mag de borden niet gebruiken.','Ze wil hem verrassen.'],
  ['hoofdzaak','Welk thema staat centraal in dit fragment?','eenzaamheid en een groeiende afstand tussen moeder en zoon','koken en tradities','het drukke werk van Daniel','een ruzie in de familie'],
  ['afleiden','Wat zegt het detail [[his phone already in his hand]] over Daniel?','Zijn aandacht is eigenlijk ergens anders.','Hij wil een foto maken van het eten.','Hij is verdwaald.','Hij belt zijn baas om af te zeggen.']]});

// ---------- Niveau 11: grammatica en schrijven ----------
PGO({id:'G11.third',niv:11,dom:'G',sub:'zinsbouw',naam:'Third conditional en wishes',opdracht:'Kies of schrijf de goede vorm.',
  uitleg:'<b>Third conditional</b> (onmogelijk, over het verleden): [[If + past perfect, … would have + voltooid deelwoord]]: [[If I had studied, I would have passed.]] Spijt: [[I wish I had…]] (verleden), [[I wish I were / had…]] (nu), [[If only…]].'},[
  '@If I had left earlier, I ___ (not / miss) the train.|wouldn\'t have missed|didn\'t miss§Over het verleden, denkbeeldig: would have + voltooid deelwoord.|won\'t miss§Het gaat om het verleden.',
  '@If she ___ (know) about the party, she would have come.|had known|knew§Third conditional: had + voltooid deelwoord na if.|would know§Na if geen would.',
  '@I wish I ___ (listen) to your advice last year.|had listened|listened§Spijt over het verleden: wish + past perfect.|would listen§Spijt over het verleden: had listened.',
  '@I wish I ___ (be) taller. Then I could play basketball.|were|am§Wens over nu: wish + past (were).|had been§Het gaat over nu, niet het verleden.',
  '@We would have won if our best player ___ (not / be) injured.|hadn\'t been|wasn\'t§Third conditional: hadn\'t been.|wouldn\'t be§Na if geen would.',
  '@If only I ___ (have) more time now!|had|have§Na if only (wens over nu): past simple.|would have§Na if only geen would.']);
PG({id:'G11.indirect',niv:11,dom:'G',sub:'werkwoorden',naam:'Indirecte rede (reported speech)',opdracht:'Hoe geef je dit indirect weer?',
  uitleg:'Bij indirecte rede gaat de tijd vaak een stap terug: [["I am tired." → She said she was tired.]] [["I will help." → He said he would help.]] [["We have finished." → They said they had finished.]] Vragen worden gewone zinnen: [["Where do you live?" → He asked where I lived.]]'},[
  '@"I am hungry," Tom said. → Tom said that he ___ hungry.|was|is§Na said gaat de tijd een stap terug: was.|has been§Am wordt was.',
  '@"We will call you," they said. → They said they ___ call me.|would|will§Will wordt would.|shall§Will wordt would.',
  '@"I have lost my wallet," she said. → She said she ___ her wallet.|had lost|has lost§Have lost wordt had lost.|lost§Present perfect wordt past perfect.',
  '@"Where do you live?" he asked. → He asked me where I ___.|lived|do live§In indirecte vragen: gewone woordvolgorde en een stap terug.|did I live§Geen vraagvolgorde in een indirecte vraag.',
  '@"Can you help me?" she asked. → She asked if I ___ help her.|could|can§Can wordt could.|will§Can wordt could.',
  '@"Don\'t touch it!" the teacher said. → The teacher told us ___ it.|not to touch|don\'t touch§Een indirect verbod: told us not to + werkwoord.|to not touched§Na to: het hele werkwoord.']);
PG({id:'G11.verbinden',niv:11,dom:'G',sub:'zinsbouw',naam:'Verbindingswoorden: although, despite, whereas, unless',opdracht:'Welk woord past?',
  uitleg:'Tegenstelling: [[although / even though + zin]], [[despite / in spite of + zelfstandig naamwoord of -ing]], [[whereas]] (terwijl, bij een vergelijking). Voorwaarde: [[unless]] (tenzij), [[as long as]] (zolang). Gevolg: [[therefore, as a result, consequently]]. Toevoeging: [[moreover, furthermore]].'},[
  '@___ the rain, we went for a walk.|Despite|Although§Na although komt een hele zin. Hier staat alleen the rain: despite.|Because§Er is een tegenstelling, geen reden.',
  '@___ it was raining, we went for a walk.|Although|Despite§Na despite komt geen hele zin.|Unless§Unless = tenzij.',
  '@You won\'t pass ___ you study harder.|unless|if§Je bedoelt: tenzij. If zou betekenen: je zakt als je harder leert.|although§Er is geen tegenstelling.',
  '@My brother loves sport, ___ I prefer reading.|whereas|despite§Despite past niet voor een hele zin.|therefore§Er is geen gevolg.',
  '@The company lost money. ___, it had to close two shops.|As a result|Despite this§Er is een gevolg, geen tegenstelling.|Unless§Unless = tenzij.',
  '@The plan is cheap. ___, it is easy to carry out.|Moreover|However§Er volgt geen tegenstelling maar nog een voordeel.|Otherwise§Otherwise = anders.',
  '@She went to work ___ feeling ill.|in spite of|although§Na although komt een hele zin.|because of§Er is een tegenstelling.']);
SBE({id:'G11.saboteur',niv:11,dom:'G',sub:'schrijven',naam:'Redigeer een alinea uit een betoog',tag:'grammatica',
  uitleg:'Controleer elke zin: onderwerp en werkwoord, tijden, verbindingswoorden (despite + zelfstandig naamwoord, although + zin) en vaste combinaties.'},[
  'Uit een essay:|Many people believe that tourism is good for local communities. # It creates jobs and brings money into the area. # {Despite→Although} tourists spend a lot, much of the money goes to large companies. # Local people often see little of it.|Er volgt een hele zin: although.',
  'Uit een essay:|Social media has changed the way we communicate. # Young people {spends→spend} hours online every day. # This has both advantages and disadvantages. # In this essay I will discuss both.|Young people is meervoud: spend.',
  'Uit een verslag:|The experiment was carried out in 2023. # The results {has→have} been published in several journals. # They show a clear link between sleep and memory. # Further research is needed.|The results is meervoud: have.',
  'Uit een brief:|Dear Sir or Madam, # I am writing to complain about the noise from your building site. # If the work {would→had} stopped at six, we could have slept. # I look forward to your reply.|Third conditional: had stopped.',
  'Uit een betoog:|Some argue that homework is unnecessary. # However, research shows that it can improve results. # {Moreover→However}, too much homework may cause stress. # A balance is therefore important.|Er volgt een tegenstelling, geen extra argument in dezelfde richting.']);
V3E({id:'G11.schrijven',niv:11,dom:'G',sub:'schrijven',naam:'Een betoog en een formele brief',
  uitleg:'Een betoog op B1+/B2-niveau: een inleiding met je standpunt, alinea\'s met elk één argument (kernzin + uitleg + voorbeeld), een weerlegd tegenargument en een conclusie. Gebruik formele taal: geen afkortingen, gevarieerde verbindingswoorden ([[furthermore, nevertheless, consequently]]).'},[
  'Schrijf de inleiding van een betoog: [[Should voting be compulsory?]]|In many democracies, fewer and fewer people turn out to vote. Some countries, such as Australia, have therefore made voting compulsory. In this essay, I will argue that compulsory voting strengthens democracy, as it ensures that the government represents all citizens, not just the most active ones.|Should voting be compulsory? This is a very interesting question, and people have many different opinions about it. In this essay, I will write about this topic.§Je noemt het onderwerp, maar je geeft geen aanleiding en geen standpunt.|I\'m gonna write about voting. Lots of people don\'t vote lol.§Te informeel voor een betoog.|Begin met een aanleiding.;Noem je standpunt duidelijk.;Schrijf formeel en zonder afkortingen.',
  'Schrijf een alinea met een tegenargument en een weerlegging.|Opponents argue that people should have the freedom not to vote. While this is a valid point, compulsory voting does not force anyone to choose a party: voters can still hand in a blank ballot. Therefore, their freedom of expression remains intact.|Opponents argue that people should have the freedom not to vote. This is a valid point, and it shows that compulsory voting has both advantages and disadvantages.§Je noemt het tegenargument, maar je weerlegt het niet.|Freedom is important. People should be free.§Je noemt het tegenargument, maar weerlegt het niet.|Noem het tegenargument eerlijk.;Weerleg het met een reden.;Gebruik verbindingswoorden zoals while, therefore.',
  'Schrijf het slot van een formele klachtbrief aan een gemeente over een gevaarlijk kruispunt.|In view of the above, I would urge you to install traffic lights at this junction as soon as possible, before a serious accident occurs. I would be grateful if you could inform me of the steps you intend to take. Yours faithfully, R. de Boer|In view of the above, I would urge you to install traffic lights at this junction as soon as possible. Thanks in advance! Cheers, R. de Boer§Het verzoek is goed, maar Thanks in advance en Cheers passen niet in een formele brief.|That\'s all. Bye, Rob§Te informeel en zonder duidelijke vraag.|Vat samen wat je wilt.;Vraag om een concrete reactie.;Sluit formeel af.',
  'Schrijf een conclusie bij een betoog over: [[Should fast food advertising be banned?]]|In conclusion, although a ban on fast food advertising would not solve the obesity problem on its own, it would protect children from constant pressure to make unhealthy choices. For that reason, I believe such a ban is both justified and necessary.|In conclusion, fast food advertising should be banned. Firstly, it makes children unhealthy. Secondly, it is everywhere. Thirdly, nobody needs fast food.§Je somt alleen argumenten op, zonder nuance; een conclusie vat samen en weegt af.|In conclusion, fast food is food that is fast.§Dat is geen conclusie van je betoog.|Vat je standpunt en belangrijkste argument samen.;Erken eventueel de beperking.;Eindig krachtig en formeel.']);

// ---------- Niveau 11: spreken ----------
zegEN({id:'M11.reageren',niv:11,dom:'M',sub:'reageren',naam:'Discussiëren en diplomatiek reageren',opdracht:'Wat zeg je?'},[
  'Je wilt het oneens zijn, maar beleefd.|I see where you\'re coming from, but I\'m not sure I agree. / With respect, I see it differently.|That\'s nonsense.§Dat is onbeleefd.|You\'re wrong and you know it.§Dat is onbeleefd en niet diplomatiek.|Whatever you say.§Dat is afwijzend.',
  'Je wilt om verduidelijking vragen.|Could you elaborate on that a little? / What exactly do you mean by that?|Say it again.§Dat klinkt bot.|I don\'t care.§Dat is onbeleefd.|That\'s clear.§Dan vraag je juist niets.',
  'Je wilt een compromis voorstellen.|Perhaps we could meet halfway: we try your idea for a month and then evaluate. / How about a compromise?|We do it my way.§Dat is geen compromis.|Forget it.§Dat beëindigt het gesprek.|You decide, I don\'t care.§Dat is geen compromis.',
  'Iemand onderbreekt je steeds. Je wilt je punt afmaken.|Sorry, if I could just finish my point… / Could I just finish what I was saying?|Shut up!§Dat is onbeleefd.|Fine, you talk.§Dan geef je op.|Why are you so rude?§Dat verergert de discussie.',
  'Je wilt toegeven dat de ander een goed punt heeft.|That\'s a fair point. / You\'ve got a point there.|You\'re right, I\'m stupid.§Te overdreven.|Maybe, maybe not.§Dat is vaag.|I have a point.§Dan heb je het over jezelf.']);
PE({id:'M11.presenteren',niv:11,dom:'M',sub:'presenteren',naam:'Gegevens en grafieken presenteren',opdracht:'Welke zin beschrijft de gegevens het best?',
  uitleg:'Bij een grafiek of onderzoek gebruik je precieze taal: [[rose sharply, increased slightly, fell, remained stable, peaked at, doubled, a third of]]. Noem de bron ([[According to…]]) en trek een voorzichtige conclusie ([[This suggests that…]]).'},[
  'Het aantal elektrische auto\'s ging van 10.000 naar 20.000.|@The number of electric cars doubled.|@The number of electric cars fell slightly.§Het aantal steeg juist.|@The number of electric cars remained stable.§Het aantal veranderde wel.|@The number of electric cars halved.§Het aantal halveerde niet maar verdubbelde.',
  'Het aantal lezers bleef vijf jaar ongeveer gelijk.|@Readership remained stable over the five years.|@Readership rose sharply.§Het aantal bleef gelijk.|@Readership peaked.§Er was geen piek.|@Readership collapsed.§Het aantal bleef gelijk.',
  'Je wilt een voorzichtige conclusie trekken.|@These figures suggest that young people are reading less.|@These figures prove forever that young people never read.§Te stellig en overdreven.|@Young people are stupid.§Dat is geen conclusie uit gegevens.|@I don\'t know what the figures mean.§Dan trek je geen conclusie.',
  'Je noemt de bron van je gegevens.|@According to the Office for National Statistics, …|@Everybody knows that…§Dat is geen bron.|@My uncle says that…§Dat is geen betrouwbare bron.|@I think that…§Dat is een mening, geen bron.']);
PE({id:'M11.cultuur',niv:11,dom:'M',sub:'cultuur',naam:'Geschiedenis en samenleving van de Engelstalige wereld',opdracht:'Wat weet je hierover?',
  uitleg:'Belangrijke momenten: de [[Industrial Revolution]] begon in Groot-Brittannië (18e eeuw); de Amerikaanse [[Declaration of Independence]] (1776); de [[Civil Rights Movement]] in de VS (jaren 50-60, Martin Luther King); het einde van het Britse Rijk na 1945; [[Brexit]] (referendum 2016).'},[
  'Waar begon de Industriële Revolutie?|in Groot-Brittannië|in de Verenigde Staten|in Frankrijk|in Nederland',
  'Wie hield de toespraak [[I Have a Dream]] (1963)?|Martin Luther King Jr.|Abraham Lincoln|John F. Kennedy|Nelson Mandela',
  'Wat was [[Brexit]]?|het vertrek van het Verenigd Koninkrijk uit de Europese Unie|de onafhankelijkheid van Schotland|een Britse verkiezingscampagne uit 1945|de val van het Britse Rijk',
  'Wat betekent het dat Engels een [[lingua franca]] is?|Het is een gemeenschappelijke taal tussen mensen met verschillende moedertalen.|Het is de officiële taal van Frankrijk.|Het is een dode taal.|Het is alleen de taal van de wetenschap.',
  'Welk land werd in 1947 onafhankelijk van het Britse Rijk?|India|Australië|Canada|Ierland',
  'Wat was de [[Civil Rights Movement]]?|een beweging voor gelijke rechten voor zwarte Amerikanen|een Britse arbeidersbeweging|een vrouwenkiesrechtbeweging in Australië|een Amerikaanse partij']);
zegEN({id:'M11.situaties',niv:11,dom:'M',sub:'situaties',naam:'Formele gesprekken en onderhandelen',opdracht:'Wat zeg je?'},[
  'Je spreekt een docent aan die je niet kent, om een afspraak te maken over je profielwerkstuk.|Excuse me, Dr Evans. Would you have time to discuss my research project this week? / Sorry to bother you, could we arrange a meeting about my project?|Hey, we need to talk about my project.§Te informeel.|Meet me tomorrow.§Dat klinkt als een bevel.|Are you Dr Evans? Bye.§Je vraagt niets.',
  'Je onderhandelt over je salaris voor een bijbaan. Je vindt het bod te laag.|I appreciate the offer, but I was hoping for something closer to twelve pounds an hour. / Would there be any flexibility on the hourly rate?|That\'s ridiculous.§Dat is onbeleefd.|OK, fine.§Dan onderhandel je niet.|Give me more money.§Te direct.',
  'Je moet een vergadering openen.|Good afternoon, everyone. Shall we get started? The first item on the agenda is… / Right, let\'s begin. Thank you all for coming.|Let\'s go home.§Dan sluit je juist af.|Is anyone here?§Dat is geen opening.|Shut up, please.§Dat is onbeleefd.',
  'Je wilt beleefd aangeven dat je het niet eens bent met een beslissing van je baas.|I understand the reasoning, but I have some concerns about the timing. / Could I raise a concern about this decision?|This decision is stupid.§Dat is onbeleefd.|I\'ll do whatever you want.§Dan geef je je mening niet.|I quit!§Dat is overdreven.']);

// ---------- Niveau 12: woordenschat ----------
woordenEN(12,'academisch','Academisch en formeel Engels',[
  'undermine|ondermijnen|Such comments ~ public trust.|🕳️|weaken|strengthen','mitigate|verzachten, beperken|Measures were taken to ~ the damage.|🩹|alleviate|aggravate','ubiquitous|alomtegenwoordig|Smartphones have become ~.|🌐|omnipresent|rare','ambiguous|dubbelzinnig|The wording of the law is ~.|❔|unclear|unambiguous',
  'scrutinise|nauwkeurig onderzoeken|Journalists ~d the minister\'s claims.|🔍|examine|ignore','plausible|aannemelijk|That is a ~ explanation.|✔️|credible|implausible','inevitable|onvermijdelijk|Change is ~.|⏳|unavoidable|avoidable','profound|diepgaand|The war had a ~ effect on him.|🌊|deep|superficial',
  'advocate|pleitbezorger, bepleiten|She is a strong ~ of free speech.|📣|supporter|opponent','notion|begrip, idee|The ~ that money brings happiness is questionable.|💡|idea|','unprecedented|ongekend|The pandemic caused ~ disruption.|⚠️|unparalleled|common','detrimental|schadelijk|Lack of sleep is ~ to health.|☠️|harmful|beneficial']);
woordenEN(12,'idioom','Phrasal verbs en idioom op C1-niveau',[
  'bring about|teweegbrengen|The internet brought ~ huge changes.|🔄|cause|','come across|tegenkomen; overkomen|She ~s as very confident.|🗺️|encounter|','put forward|voorstellen, naar voren brengen|He ~ a new theory.|📤|propose|withdraw','rule out|uitsluiten|The police have not ~d out murder.|🚫|exclude|include',
  'look into|onderzoeken|We will ~ the matter.|🔍|investigate|ignore','carry out|uitvoeren|The research was ~ by students.|⚙️|conduct|','account for|verklaren; uitmaken|Young people ~ 30% of users.|🧮|explain|','set out|uiteenzetten; op pad gaan|The report ~s the main risks.|📋|outline|',
  'turn out|blijken|It ~ed that he was right.|🎭|prove|','fall through|niet doorgaan, mislukken|Our plans fell ~.|🕳️|collapse|succeed']);
PG({id:'W12.register',niv:12,dom:'W',sub:'collocaties',naam:'Register: formeel of informeel',opdracht:'Welke formulering past het best in een formele tekst?',
  uitleg:'In formele teksten (essay, sollicitatie, rapport) gebruik je geen afkortingen of spreektaal en kies je vaak woorden van Latijnse oorsprong: [[get → obtain]], [[ask for → request]], [[find out → discover]], [[a lot of → a great deal of / numerous]], [[help → assist]], [[need → require]].'},[
  'Informeel: [[We need more money.]] Formeel:|@Additional funding is required.|@We gotta get more cash.§Spreektaal.|@We need loads more money.§Informeel.|@Money, please!§Dat is geen zin voor een rapport.',
  'Informeel: [[They found out that…]] Formeel:|@They discovered that…|@They figured out that…§Spreektaal.|@They got that…§Informeel en onduidelijk.|@They kinda found out that…§Spreektaal.',
  'Informeel: [[Lots of people think…]] Formeel:|@A considerable number of people believe…|@Loads of folks reckon…§Spreektaal.|@Lots of people think…§Informeel.|@Everybody and their dog thinks…§Spreektaal en overdreven.',
  'Informeel: [[Can you help me?]] Formeel:|@I would be grateful if you could assist me.|@Help me out, will you?§Informeel.|@Can you help?§Informeel.|@Give me a hand.§Spreektaal.',
  'Informeel: [[I\'m writing to ask for info.]] Formeel:|@I am writing to request further information.|@Just wanted to ask for info.§Informeel.|@Info please.§Te kort en informeel.|@I\'m writing coz I want info.§Spreektaal.',
  'Informeel: [[It\'s a big problem.]] Formeel:|@This constitutes a significant problem.|@It\'s a massive problem.§Informeel.|@It\'s a big deal.§Spreektaal.|@That\'s a bummer.§Spreektaal.']);
PG({id:'W12.nuance',niv:12,dom:'W',sub:'betekenis',naam:'Nuance en precieze woordkeus',opdracht:'Welk woord past het best?',
  uitleg:'Op C1-niveau kies je het woord met precies de goede nuance. [[imply]] (suggereren, de spreker) / [[infer]] (afleiden, de luisteraar); [[continuous]] (zonder onderbreking) / [[continual]] (steeds weer); [[disinterested]] (onpartijdig) / [[uninterested]] (ongeïnteresseerd); [[principal]] (voornaamste) / [[principle]] (principe).'},[
  '@Are you ___ that I\'m lying?|implying|inferring§Infer = afleiden (de luisteraar). Suggereren = imply.|insisting§Insisting = aandringen.',
  '@From his silence, I ___ that he was upset.|inferred|implied§Imply = suggereren (de spreker). Afleiden = infer.|referred§Refer = verwijzen.',
  '@A judge must be ___: she should not favour either side.|disinterested|uninterested§Uninterested = niet geïnteresseerd. Onpartijdig = disinterested.|interesting§Dat past niet.',
  '@I can\'t work with these ___ interruptions!|continual|continuous§Continuous = zonder onderbreking. Steeds weer = continual.|continuation§Dat is een zelfstandig naamwoord, geen bijvoeglijk naamwoord.',
  '@It\'s not about the money; it\'s a matter of ___.|principle|principal§Principal = voornaamste of directeur. Principe = principle.|principality§Principality = vorstendom.',
  '@The ___ reason for the delay was a lack of staff.|principal|principle§Principle = principe. Voornaamste = principal.|primal§Primal = oer-, primitief.']);

// ---------- Niveau 12: luisteren ----------
luisterEN(12,'informatie','Colleges en debatten',[
  {titel:'The paradox of choice',soort:'college',tekst:'Conventional economic wisdom holds that more choice is always better: if you don\'t want an option, you can simply ignore it. Yet a growing body of research challenges this assumption. In a now famous study, shoppers who were offered twenty-four varieties of jam were far less likely to buy anything than those offered only six. Psychologists argue that an abundance of options increases the cognitive effort required to decide and, crucially, the anticipated regret: the more alternatives we reject, the more likely we are to wonder whether we chose wrongly. That said, later attempts to replicate the jam study have produced mixed results, which suggests the effect depends heavily on context.',
   vragen:['Welke aanname wordt in het college ter discussie gesteld?|dat meer keuze altijd beter is|dat jam populair is|dat mensen rationeel winkelen|dat economen gelijk hebben over prijzen','Wat is volgens psychologen een reden dat veel keuze verlamt?|De verwachte spijt neemt toe.|Producten worden duurder.|Mensen houden niet van jam.|Winkels worden te druk.','Welke nuance brengt de spreker aan het eind aan?|Herhalingen van het onderzoek gaven wisselende resultaten.|Het onderzoek is vervalst.|Meer keuze is toch altijd beter.|Het effect geldt alleen voor jam.']},
  {titel:'Should we colonise Mars?',soort:'debat',tekst:'Speaker A: Becoming a multi-planetary species is the ultimate insurance policy. If a catastrophe strikes Earth, humanity survives. Speaker B: With respect, that argument is seductive but deeply flawed. Even after a nuclear war or an asteroid strike, Earth would remain far more habitable than Mars, which has no breathable air, lethal radiation and soil laced with toxic chemicals. If our goal is survival, every pound spent on Mars would be better spent protecting the planet we already have. Speaker A: But those aren\'t mutually exclusive goals. Space research has given us everything from water purification to solar panels.',
   vragen:['Wat is het hoofdargument van spreker A?|Mars als uitwijkplaats is een verzekering voor het voortbestaan van de mensheid.|Mars is mooier dan de aarde.|Ruimtevaart is goedkoop.|De aarde wordt binnenkort onbewoonbaar.','Hoe weerlegt spreker B dit?|Zelfs na een ramp is de aarde leefbaarder dan Mars.|Mars is te ver weg om te bereiken.|Er is geen geld voor ruimtevaart.|Asteroïden bestaan niet.','Wat bedoelt spreker A met [[those aren\'t mutually exclusive goals]]?|Je kunt aan Mars werken én de aarde beschermen.|De doelen zijn onmogelijk.|Mars en de aarde zijn even belangrijk.|Ruimteonderzoek is mislukt.']}]);
luisterZinnen(12,'bedoeling','Impliciete betekenis en ironie',[
  'Well, he\'s certainly not the sharpest tool in the box.|Hij is niet erg slim (understatement).|Hij is erg handig met gereedschap.|Hij is heel slim.|Hij is een timmerman.',
  'I\'d hardly call twenty minutes late "punctual".|Ze vindt twintig minuten te laat helemaal niet stipt.|Ze vindt twintig minuten te laat prima.|Ze was zelf te laat.|Ze weet niet hoe laat het is.',
  'The minister\'s statement raised more questions than it answered.|De verklaring was onduidelijk en schoot tekort.|De verklaring was heel helder.|De minister stelde vragen aan het publiek.|De verklaring was te lang.',
  'Not that I\'m complaining, but this is the third time the lift has broken this week.|Hij klaagt wel degelijk, maar verhuld.|Hij is tevreden over de lift.|Hij repareert de lift.|Hij klaagt nooit.',
  'With all due respect, I think you may have misread the data.|beleefd verpakte, stevige kritiek|een compliment|een excuus|een vraag om hulp',
  'It\'s not exactly rocket science, is it?|Het is helemaal niet zo moeilijk.|Het gaat over ruimtevaart.|Het is heel ingewikkeld.|Hij weet het antwoord niet.'],{opdracht:'🎧 Luister. Wat bedoelt de spreker eigenlijk?'});
luisterEN(12,'verhaal','Een literair hoorspel',[
  {titel:'The Letter',soort:'fragment uit een hoorspel',tekst:'Narrator: For forty years the letter had lain unopened in the drawer of her father\'s desk. Eleanor turned it over in her hands. The handwriting was her mother\'s. Eleanor: He never told me. All those years, and he never said a word. Brother: Maybe he had his reasons. Eleanor: Reasons? She wrote to him, Tom. She wanted to come back, and he let us believe she didn\'t care. Brother: You don\'t know that. You haven\'t even read it. Narrator: Eleanor looked at the envelope for a long time. Then, very slowly, she put it back in the drawer.',
   vragen:['Van wie is de brief?|van de moeder van Eleanor|van de vader van Eleanor|van Eleanors broer|van een onbekende','Waarom is Eleanor boos op haar vader?|Ze denkt dat hij verzwegen heeft dat haar moeder terug wilde komen.|Hij heeft de brief zelf geschreven.|Hij heeft haar nooit geschreven.|Hij heeft de brief weggegooid.','Wat suggereert het einde, waarin Eleanor de brief terugstopt?|Ze is bang voor wat de waarheid zal zijn.|Ze vindt de brief niet belangrijk.|Ze heeft de brief al gelezen.|Ze wil hem aan haar broer geven.','Hoe reageert Tom, de broer, op Eleanors boosheid?|Hij tempert haar oordeel: ze weet nog niet wat erin staat.|Hij is net zo boos als zij.|Hij scheurt de brief open.|Hij geeft toe dat hij het al wist.']}]);

// ---------- Niveau 12: lezen (examenstijl vwo) ----------
TEKSTE(12,{titel:'The tyranny of the algorithm',tekst:['There was a time when the music we listened to was shaped by the radio DJ, the record shop owner, or the friend with impeccable taste. Today, for millions of people, it is shaped by an algorithm. Streaming services analyse every skip and replay, and serve up an endless stream of songs we are statistically likely to enjoy.','On the face of it, this is a triumph of personalisation. Never before has it been so easy to find music that suits our taste. But there is a catch. Algorithms are designed to keep us listening, and the surest way to do that is to give us more of what we already like. The result, critics argue, is a kind of cultural echo chamber, in which our tastes are not so much discovered as reinforced.','This matters because taste has always developed through friction: the song you hated at first and grew to love, the album a friend insisted you hear. By removing that friction, algorithms may be making us more comfortable, but also more predictable.','Not everyone accepts this gloomy diagnosis. Some researchers point out that streaming users actually listen to a wider range of artists than radio listeners ever did. Perhaps, then, the real question is not what the algorithm does to us, but what we allow it to do: whether we passively accept its suggestions or actively go looking for the unfamiliar.'],vragen:[
  ['hoofdzaak','Welke vraag staat centraal in de tekst?','Maken algoritmes onze muzieksmaak rijker of juist eenzijdiger?','Hoeveel verdienen artiesten aan streaming?','Waarom luisteren mensen niet meer naar de radio?','Hoe werkt een algoritme technisch?'],
  ['verbanden','Wat is de functie van [[But there is a catch]] in alinea 2?','Het kondigt een nadeel aan na een voordeel.','Het geeft een voorbeeld van personalisatie.','Het trekt een conclusie.','Het herhaalt het voordeel.'],
  ['afleiden','Wat bedoelt de schrijver met [[friction]] in alinea 3?','het ongemak van kennismaken met muziek die je in eerste instantie niet bevalt','ruzie tussen vrienden over muziek','technische problemen bij streaming','de kosten van een abonnement'],
  ['afleiden','Wat bedoelt de schrijver met [[our tastes are not so much discovered as reinforced]]?','We ontdekken weinig nieuws; onze bestaande voorkeur wordt alleen versterkt.','We ontdekken steeds nieuwe muziek.','Onze smaak wordt zwakker.','We ontdekken onze smaak pas later in ons leven.'],
  ['verbanden','Wat is de functie van alinea 4?','Een tegengeluid en een herformulering van de kernvraag.','Een samenvatting van alinea 1 tot en met 3.','Een extra argument voor de kritiek.','Een historisch overzicht.'],
  ['kritisch','Welke conclusie past het best bij de tekst?','Of algoritmes onze smaak verarmen, hangt af van hoe actief we zelf zoeken.','Algoritmes zijn schadelijk en moeten verboden worden.','Radio was beter dan streaming.','Streaminggebruikers luisteren naar minder artiesten.'],
  ['letterlijk','Wat houden streamingdiensten volgens alinea 1 bij?','elke keer dat je een nummer overslaat of opnieuw afspeelt','de recensies van muziekcritici','de verkoop in platenzaken','wat dj\'s op de radio draaien'],
  ['letterlijk','Wat stellen sommige onderzoekers volgens alinea 4 vast?','Streaminggebruikers luisteren naar meer verschillende artiesten dan radioluisteraars vroeger.','Streaminggebruikers luisteren minder vaak naar muziek.','Radioluisteraars hadden een bredere smaak.','Algoritmes kiezen beter dan dj\'s.']]});
TEKSTE(12,{titel:'In praise of the generalist',tekst:['From an early age, we are told that the route to success is specialisation. Choose your subject, focus relentlessly, and you will outpace those who dabble. The story of Tiger Woods, who was swinging a golf club before he could walk, is often held up as proof.','Yet for every Tiger Woods there is a Roger Federer, who played squash, basketball, skateboarding and football before settling on tennis in his teens. A growing body of research suggests that Federer\'s path is in fact the more common one among top performers in many fields. Broad early experience, it seems, helps people discover what they are good at and develop skills that transfer across domains.','The argument extends beyond sport. In a world of rapid technological change, the narrow expert risks being overtaken by events, while the generalist, who can connect ideas from different disciplines, may be better equipped to solve novel problems. It is no coincidence, proponents say, that many breakthrough inventions came from people working outside their original field.','None of this is to dismiss expertise. Surgeons and pilots, after all, should be specialists. The point is rather that we may have made a fetish of early specialisation, pushing children into narrow channels before they have had the chance to find out where their talents lie.'],vragen:[
  ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Brede ervaring kan minstens zo waardevol zijn als vroege specialisatie.','Specialisatie is de enige weg naar succes.','Sporters moeten meerdere sporten beoefenen.','Experts zijn overbodig geworden.'],
  ['verbanden','Wat is de functie van het voorbeeld van Roger Federer ten opzichte van Tiger Woods?','Het is een tegenvoorbeeld.','Het is een extra voorbeeld van hetzelfde.','Het is een samenvatting.','Het is een oorzaak.'],
  ['afleiden','Wat bedoelt de schrijver met [[the narrow expert risks being overtaken by events]]?','Specialistische kennis kan snel verouderen door veranderingen.','Experts worden ingehaald door snellere collega\'s.','Experts missen belangrijke evenementen.','Experts zijn te druk.'],
  ['verbanden','Wat is de functie van alinea 4?','een nuancering die het eigen standpunt afbakent','een nieuw argument voor specialisatie','een samenvatting zonder nieuwe informatie','een oproep om alle experts te ontslaan'],
  ['kritisch','Wat bedoelt de schrijver met [[we may have made a fetish of early specialisation]]?','We hebben vroege specialisatie overdreven belangrijk gemaakt.','We hebben specialisatie verboden.','We weten niet wat specialisatie is.','We specialiseren te laat.'],
  ['afleiden','Welke opvatting zou de schrijver het meest steunen?','Laat kinderen eerst breed kennismaken met verschillende activiteiten.','Laat kinderen zo vroeg mogelijk één sport kiezen.','Schaf topsportopleidingen af.','Laat alleen volwassenen specialiseren in de geneeskunde.'],
  ['letterlijk','Welke sporten deed Roger Federer volgens de tekst voordat hij voor tennis koos?','squash, basketbal, skateboarden en voetbal','golf en zwemmen','alleen voetbal','hockey en rugby'],
  ['letterlijk','Welke beroepen moeten volgens de schrijver wel specialisten zijn?','chirurgen en piloten','sporters en musici','uitvinders en onderzoekers','leraren en journalisten']]});
TEKSTE(12,{titel:'Sonnet 18 (William Shakespeare, 1609)',fictie:true,tekst:['Shall I compare thee to a summer\'s day?<br>Thou art more lovely and more temperate:<br>Rough winds do shake the darling buds of May,<br>And summer\'s lease hath all too short a date;','[…]<br>But thy eternal summer shall not fade,<br>Nor lose possession of that fair thou ow\'st;<br>Nor shall Death brag thou wander\'st in his shade,<br>When in eternal lines to time thou grow\'st:<br>So long as men can breathe or eyes can see,<br>So long lives this, and this gives life to thee.'],vragen:[
  ['letterlijk','Waarmee vergelijkt de dichter de geliefde?','met een zomerdag','met de wind','met een bloem in de winter','met de dood'],
  ['afleiden','Wat bedoelt de dichter met [[summer\'s lease hath all too short a date]]?','De zomer duurt maar kort.','De zomer is te warm.','Je moet de zomer huren.','De zomer begint te laat.'],
  ['afleiden','Waarom zal de schoonheid van de geliefde volgens de dichter niet vergaan?','Ze leeft voort in dit gedicht.','De geliefde wordt nooit oud.','De zomer duurt eeuwig.','De dood bestaat niet.'],
  ['afleiden','Waar verwijst [[this]] in de laatste regel naar?','het gedicht zelf','de zomer','de dood','de wind'],
  ['hoofdzaak','Wat is het centrale thema van het sonnet?','de kracht van poëzie om schoonheid onsterfelijk te maken','de wisseling van de seizoenen','de angst voor de dood','een ruzie tussen geliefden']]});
TEKSTE(12,{titel:'Letters: Why we must protect local newspapers',tekst:['Sir, Your editorial ("The slow death of local news", 12 March) rightly mourns the closure of hundreds of local papers, but it stops short of the obvious conclusion. If we value local journalism, we must be prepared to pay for it, whether through subscriptions or public funding.','It is not merely nostalgia. Studies in the United States have found that when a local paper closes, the cost of municipal borrowing rises and voter turnout falls, presumably because nobody is scrutinising the council any more. In other words, the loss of local news has a measurable price, even for those who never read a newspaper.','Some will object that public funding threatens journalistic independence. It is a fair concern, but hardly an insurmountable one: the BBC has managed to remain broadly independent for a century. The alternative, a democracy in which local power goes unwatched, seems to me far more dangerous.','Yours faithfully, Dr Helen Marsh, Professor of Media Studies'],vragen:[
  ['kritisch','Wat is het standpunt van de briefschrijver?','Lokale journalistiek verdient financiële steun, ook van de overheid.','Lokale kranten zijn ouderwets en mogen verdwijnen.','De BBC moet lokale kranten overnemen.','Lezers moeten minder voor kranten betalen.'],
  ['verbanden','Hoe verhoudt de brief zich tot het hoofdartikel van 12 maart?','De schrijver is het ermee eens, maar vindt dat het niet ver genoeg gaat.','De schrijver is het er volledig mee oneens.','De schrijver vat het alleen samen.','De schrijver heeft het hoofdartikel geschreven.'],
  ['letterlijk','Welk gevolg van het sluiten van lokale kranten noemt de schrijver?','Gemeenten moeten meer betalen om te lenen en minder mensen stemmen.','Meer mensen lezen landelijke kranten.','Journalisten verhuizen naar de stad.','De BBC wordt populairder.'],
  ['verbanden','Wat is de functie van alinea 3?','Een tegenargument noemen en weerleggen.','Een nieuw voorbeeld uit de VS geven.','De conclusie van het hoofdartikel herhalen.','Uitleggen wat de BBC is.'],
  ['afleiden','Waarom noemt de schrijver de BBC?','als bewijs dat publieke financiering en onafhankelijkheid samen kunnen gaan','als voorbeeld van een lokale krant','omdat ze er zelf werkt','om de BBC te bekritiseren'],
  ['kritisch','Wat is de toon van de brief?','zakelijk en overtuigend','sarcastisch','wanhopig','luchtig en grappig'],
  ['letterlijk','Hoe lang is de BBC volgens de schrijver al grotendeels onafhankelijk?','ongeveer een eeuw','ongeveer tien jaar','sinds 12 maart','ongeveer vijftig jaar']]});

// ---------- Niveau 12: grammatica en schrijven ----------
PG({id:'G12.inversie',niv:12,dom:'G',sub:'zinsbouw',naam:'Inversie en nadruk',opdracht:'Welke zin is correct?',
  uitleg:'In formeel Engels kun je nadruk leggen door een ontkennend of beperkend woord vooraan te zetten. Dan volgt inversie (hulpwerkwoord vóór het onderwerp): [[Never have I seen…]], [[Not only did she…, but…]], [[Rarely do we…]], [[Had I known…]] (= If I had known). Nadruk met een cleft sentence: [[What I need is…, It was Tom who…]].'},[
  'Welke zin is correct?|@Never have I seen such a beautiful sunset.|@Never I have seen such a beautiful sunset.§Na never vooraan: inversie (have I).|@Never seen I have such a beautiful sunset.§De volgorde klopt niet.',
  'Welke zin is correct?|@Not only did she win the race, but she also broke the record.|@Not only she won the race, but she also broke the record.§Na not only vooraan: inversie (did she win).|@Not only won she the race, but also broke the record.§Gebruik did + onderwerp + werkwoord.',
  'Welke zin is correct?|@Had I known about the problem, I would have helped.|@Had I knew about the problem, I would have helped.§Na had: voltooid deelwoord (known).|@If had I known about the problem, I would have helped.§If en inversie gaan niet samen.',
  'Welke zin is correct?|@Rarely do we see such commitment.|@Rarely we see such commitment.§Na rarely vooraan: inversie (do we).|@Rarely see we such commitment.§Gebruik do + onderwerp + werkwoord.',
  'Welke zin is correct?|@What we need is a clear plan.|@What we need it is a clear plan.§Er komt geen it na What we need.|@What need we is a clear plan.§Geen inversie in een what-zin.',
  'Welke zin is correct?|@Only after the meeting did I realise my mistake.|@Only after the meeting I realised my mistake.§Na only after … vooraan: inversie (did I realise).|@Only after the meeting realised I my mistake.§Gebruik did + onderwerp + werkwoord.',
  'Welke zin is correct?|@It was Shakespeare who wrote Hamlet.|@It was Shakespeare which wrote Hamlet.§Bij een persoon: who.|@It were Shakespeare who wrote Hamlet.§It was, niet it were.']);
PG({id:'G12.hedging',niv:12,dom:'G',sub:'schrijven',naam:'Voorzichtig formuleren (hedging) en stijl',opdracht:'Welke formulering past het best in een academische tekst?',
  uitleg:'In academisch Engels formuleer je voorzichtig als het bewijs niet absoluut is: [[may, might, could, appears to, tends to, it is likely that, this suggests that, to some extent]]. Vermijd absolute woorden als [[always, never, proves, everyone]] als je dat niet kunt onderbouwen.'},[
  'De gegevens wijzen op een verband, maar bewijzen het niet.|@These findings suggest that there may be a link between sleep and memory.|@These findings prove that sleep always improves memory.§Te stellig: de gegevens bewijzen het niet.|@Sleep is good, everyone knows that.§Te informeel en niet onderbouwd.|@We think maybe sleep helps memory or something.§Te informeel en vaag.',
  'Je wilt zeggen dat iets meestal zo is.|@Young people tend to use social media more than older generations.|@All young people are addicted to social media.§Te absoluut.|@Young people never stop using social media.§Te absoluut.|@Young people use social media loads.§Te informeel.',
  'Je wilt aangeven dat iets gedeeltelijk waar is.|@To some extent, the policy has achieved its aims.|@The policy is a total success.§Te stellig.|@The policy totally failed.§Te stellig.|@The policy is kinda OK.§Te informeel.',
  'Je wilt een mogelijke verklaring geven.|@One possible explanation is that the sample was too small.|@The reason is obviously that the sample was too small.§Te stellig.|@The sample was stupid.§Niet academisch.|@It\'s because of the sample, I guess.§Te informeel.',
  'Je wilt een conclusie voorzichtig formuleren.|@It would appear that the treatment is effective in most cases.|@The treatment works for everyone.§Te absoluut.|@The treatment is awesome.§Te informeel.|@The treatment always works perfectly.§Te absoluut.']);
PG({id:'G12.precisie',niv:12,dom:'G',sub:'werkwoorden',naam:'Lastige grammatica op C1-niveau',opdracht:'Welke vorm is correct?',
  uitleg:'Lastige punten op C1-niveau: [[It\'s time we left]] (past na it\'s time), [[I\'d rather you didn\'t]] (past na would rather + ander onderwerp), [[I suggest that he be / he should be]] (subjunctief), [[should have done]] (spijt of kritiek over het verleden), [[must have been]] (vrijwel zeker over het verleden), [[needn\'t have done]] (het was niet nodig, maar je deed het wel).'},[
  '@It\'s high time we ___ home.|went|go§Na it\'s (high) time + onderwerp: past simple.|will go§Na it\'s time geen will.',
  '@I\'d rather you ___ smoke in here.|didn\'t|don\'t§Na would rather + ander onderwerp: past simple.|won\'t§Na would rather geen will.',
  '@The doctor recommended that she ___ more rest.|take|takes§Na recommend that: subjunctief (take, zonder -s).|took§Na recommend that: subjunctief.',
  '@You ___ told me earlier! Now it\'s too late.|should have|must have§Must have = vrijwel zeker. Kritiek achteraf = should have.|should§Het gaat om het verleden: should have.',
  '@The streets are wet. It ___ rained last night.|must have|should have§Should have = had moeten. Vrijwel zeker = must have.|must§Het gaat om het verleden: must have.',
  '@You ___ bought milk; we already had some.|needn\'t have|mustn\'t have§Mustn\'t = mag niet. Het was niet nodig: needn\'t have.|didn\'t need§Je kocht het wél: needn\'t have bought.']);
SBE({id:'G12.saboteur',niv:12,dom:'G',sub:'schrijven',naam:'Redigeer een academische alinea',tag:'grammatica',
  uitleg:'Lees als een eindredacteur: let op congruentie bij lastige onderwerpen ([[the number of… is]], [[data are/is]], [[neither… nor]]), inversie, register en verwijswoorden.'},[
  'Uit een essay:|The number of students who choose to study abroad {have→has} risen sharply. # This trend is partly explained by cheaper flights. # Moreover, universities actively recruit international students. # However, the costs remain high for many families.|The number (enkelvoud) has risen.',
  'Uit een essay:|Not only {the government failed→did the government fail} to act, but it also ignored expert advice. # As a result, the crisis deepened. # Critics have called for an independent inquiry. # The government has so far refused.|Na not only vooraan: inversie.',
  'Uit een rapport:|The survey was conducted among 2,000 adults. # Neither the age nor the income of respondents {were→was} found to be significant. # This was unexpected. # Further research is therefore recommended.|Bij neither … nor met enkelvoudige delen: was.',
  'Uit een essay:|Many scholars argue that the novel is a critique of colonialism. # This interpretation is {kinda→somewhat} convincing. # However, it overlooks the role of the narrator. # A closer reading reveals a more ambiguous picture.|Kinda is spreektaal; in een essay: somewhat.',
  'Uit een betoog:|It is often claimed that technology isolates us. # Yet the evidence is far from conclusive. # Few studies {has→have} examined the long-term effects. # A more nuanced view is therefore needed.|Few studies is meervoud: have.']);
V3E({id:'G12.schrijven',niv:12,dom:'G',sub:'schrijven',naam:'Een essay op C1-niveau',
  uitleg:'Een essay op C1-niveau: een scherpe stelling, alinea\'s met een duidelijke kernzin, onderbouwing met bewijs, nuance (hedging, tegenargumenten), gevarieerde zinsbouw en een formeel register. De conclusie vat samen en tilt het betoog een stap hoger (een implicatie of aanbeveling).'},[
  'Schrijf een openingszin voor een essay over: [[Is social media a threat to democracy?]]|While social media have undeniably given ordinary citizens an unprecedented voice, they have also created conditions in which misinformation can spread faster than it can be corrected.|Social media have given ordinary citizens a voice, and they have also caused misinformation to spread.§Correct, maar vlak: de spanning tussen de twee kanten is niet uitgewerkt en de formulering is weinig precies.|Social media are websites like Instagram and TikTok.§Dat is een definitie, geen stelling.|Formuleer een genuanceerde stelling.;Gebruik formeel register.;Maak duidelijk waar het essay over gaat.',
  'Kies de beste kernzin voor een alinea met een tegenargument.|Admittedly, banning social media during elections would be neither practical nor compatible with freedom of expression.|Some people believe that social media are dangerous for democracy.§Te algemeen: wie, en welk argument precies? Een kernzin geeft de alinea richting.|Banning social media is the best idea ever.§Dat is geen tegenargument en te stellig.|Erken het tegenargument expliciet.;Formuleer precies.;Gebruik een signaalwoord als admittedly.',
  'Kies de beste conclusie.|In conclusion, the threat lies not in social media themselves but in our failure to regulate them; the challenge for democracies is therefore to safeguard free speech while holding platforms accountable for what they amplify.|In conclusion, social media have both advantages and disadvantages for democracy, so it is important to use them wisely.§Correct en formeel, maar vaag: de conclusie herhaalt alleen en tilt het betoog niet hoger.|In conclusion, I have written about social media.§Je vat niets samen en trekt geen conclusie.|Vat het betoog samen.;Geef een implicatie of aanbeveling.;Varieer in zinsbouw.',
  'Kies de beste formulering voor bewijs in een essay.|According to a 2018 MIT study, false news stories were 70 per cent more likely to be retweeted than true ones.|Research has shown that false news spreads much faster than true news on social media.§Beter dan een mening, maar zonder concrete bron of cijfer.|I read somewhere that fake news is faster.§Geen concrete bron.|Noem een concrete bron.;Geef precieze gegevens.;Laat het bewijs je argument dragen.']);

// ---------- Niveau 12: spreken ----------
zegEN({id:'M12.situaties',niv:12,dom:'M',sub:'situaties',naam:'Academische en professionele gesprekken',opdracht:'Wat zeg je?'},[
  'Je stelt na een lezing een kritische vraag aan de spreker.|Thank you for a fascinating talk. I wondered how your findings would apply to countries with a different education system? / You mentioned a sample of 200 students. Do you think that\'s large enough to generalise?|Your talk was boring. Why?§Onbeleefd en niet inhoudelijk.|Can you repeat everything?§Dat is geen kritische vraag.|I have no questions.§Dan stel je geen vraag.',
  'Je moet in een vergadering een voorstel van een collega afwijzen zonder hem te kwetsen.|I can see the merits of this proposal, but I\'m concerned it may not be feasible within our budget. / It\'s an interesting idea, although I have some reservations about the cost.|That\'s a terrible idea.§Kwetsend.|No.§Te bot.|I like it.§Dan wijs je het niet af.',
  'Je wilt in een discussie een complexe gedachte samenvatten.|If I understand you correctly, you\'re suggesting that the problem isn\'t the technology itself, but how it\'s regulated. / So what you\'re essentially saying is…|I don\'t get it.§Dat is geen samenvatting.|You talk too much.§Onbeleefd.|Technology.§Te kort.',
  'Je wilt tijd winnen bij een moeilijke vraag in een interview.|That\'s an interesting question. Let me think about that for a moment. / That\'s a difficult one. I\'d say…|Next question.§Ontwijkend.|I don\'t know and I don\'t care.§Onbeleefd.|Why do you ask?§Ontwijkend.']);
zegEN({id:'M12.reageren',niv:12,dom:'M',sub:'reageren',naam:'Tact, nuance en standpunten',opdracht:'Wat zeg je?'},[
  'Een collega maakt een feitelijke fout in een presentatie. Je corrigeert hem tactvol.|Sorry, I may have misunderstood, but I thought the figure was closer to 30 per cent? / Just to clarify, I believe the latest figure is 30 per cent.|That\'s wrong.§Te bot.|You don\'t know anything.§Kwetsend.|Ha, wrong again!§Spottend.',
  'Je wilt je standpunt nuanceren.|I\'m not saying it\'s entirely wrong, just that it\'s more complicated than it seems. / That\'s true up to a point, but…|You\'re 100 per cent wrong.§Dat is niet genuanceerd.|Whatever.§Dat is afwijzend.|Yes, totally.§Dan nuanceer je niets.',
  'Iemand bekritiseert je werk. Je reageert professioneel.|Thank you for the feedback. Could you give me an example so I can improve it? / I appreciate your comments; I\'ll take them on board.|You\'re just jealous.§Onprofessioneel.|I don\'t care what you think.§Onprofessioneel.|Fine, do it yourself.§Onprofessioneel.',
  'Je wilt beleefd een gesprek beëindigen.|It\'s been really interesting talking to you, but I\'m afraid I have to go. / I\'d better let you go. Let\'s continue this another time.|Bye.§Te bot.|I\'m bored.§Onbeleefd.|Stop talking, please.§Onbeleefd.']);
PE({id:'M12.cultuur',niv:12,dom:'M',sub:'cultuur',naam:'Engelstalige literatuur',opdracht:'Wat weet je over Engelstalige literatuur?',
  uitleg:'Belangrijke namen: [[William Shakespeare]] (1564–1616, Hamlet, Macbeth), [[Jane Austen]] (Pride and Prejudice, 1813), [[Charles Dickens]] (Oliver Twist, A Christmas Carol), [[Mary Shelley]] (Frankenstein, 1818), [[George Orwell]] (1984, Animal Farm), [[Toni Morrison]] (Beloved), [[Chinua Achebe]] (Things Fall Apart).'},[
  'Wie schreef [[Pride and Prejudice]]?|Jane Austen|Charlotte Brontë§Zij schreef Jane Eyre.|Virginia Woolf|Mary Shelley',
  'In welke roman komt [[Big Brother]] voor?|1984 van George Orwell|Animal Farm§Ook van Orwell, maar daar komt Big Brother niet in voor.|Brave New World|Lord of the Flies',
  'Wat is een [[sonnet]]?|een gedicht van veertien regels|een toneelstuk in vijf bedrijven|een kort verhaal|een lied zonder rijm',
  'Wie schreef [[Frankenstein]] (1818)?|Mary Shelley|Bram Stoker§Hij schreef Dracula.|Edgar Allan Poe|Charles Dickens',
  'Welke schrijver is bekend om romans over armoede in Victoriaans Londen, zoals [[Oliver Twist]]?|Charles Dickens|Thomas Hardy|Oscar Wilde|Jane Austen',
  'Wat is een [[unreliable narrator]]?|een verteller die de lezer (bewust of onbewust) een vertekend beeld geeft|een verteller die alles weet|een verteller die niet bestaat|een verteller in de tweede persoon',
  'Over welk land schreef Chinua Achebe in [[Things Fall Apart]]?|Nigeria|India|Jamaica|Zuid-Afrika']);
PE({id:'M12.presenteren',niv:12,dom:'M',sub:'presenteren',naam:'Overtuigend en genuanceerd presenteren',opdracht:'Welke formulering is het sterkst?',
  uitleg:'Sterke sprekers gebruiken retorische middelen met mate: een retorische vraag, een drieslag ([[faster, cheaper and safer]]), een contrast ([[not… but…]]) en een persoonlijk voorbeeld. Ze erkennen tegenargumenten en eindigen met een duidelijke boodschap.'},[
  'Welke zin gebruikt een effectieve drieslag?|@This policy would make our cities cleaner, quieter and safer.|@This policy is good and also nice.§Vaag en zonder drieslag.|@This policy, I think, maybe could help.§Te aarzelend.|@Cities.§Geen zin.',
  'Welke zin bevat een sterk contrast?|@The question is not whether we can afford to act, but whether we can afford not to.|@We should act and also think.§Geen contrast.|@Acting is good.§Te vlak.|@Maybe we act, maybe not.§Te vaag.',
  'Welke zin erkent een tegenargument op een overtuigende manier?|@Critics will say this is too expensive, and they are right that it is not cheap. But the cost of doing nothing is far higher.|@Critics are stupid.§Dat overtuigt niet.|@Nobody disagrees with me.§Ongeloofwaardig.|@It is cheap, end of story.§Je gaat niet in op het argument.',
  'Welke slotzin is het krachtigst?|@So let us stop asking who should act first, and start acting together.|@That\'s it, I think.§Zwak slot.|@Any questions? No? OK.§Zwak slot.|@I hope you didn\'t fall asleep.§Ondermijnt je presentatie.']);

// ===== Extra leesteksten: zorgen dat hoofdzaak, verbanden en kritisch lezen op elk niveau een eigen leerdoel hebben =====
// (examenvaardigheden: hoofdgedachte en functie van tekstdelen, signaalwoorden, doel en mening van de schrijver)

TEKSTE(4,{titel:'Our class blog: plastic-free week',tekst:['This week our class tried to live without plastic. It was harder than we thought! Many snacks come in plastic bags, so we brought fruit and homemade biscuits in boxes.','We also used paper straws. Some of us did not like them, because they get soft. But we all agree: less plastic is better for the sea. Next month we want to try it again!'],vragen:[
  ['verbanden','[[Many snacks come in plastic bags, so we brought fruit…]] Wat laat [[so]] zien?','een gevolg: daarom namen ze fruit mee','een tegenstelling','een voorbeeld','een vraag'],
  ['verbanden','[[Some of us did not like them, because they get soft.]] Waar verwijst [[them]] naar?','de papieren rietjes','de koekjes','de plastic zakken','de kinderen'],
  ['kritisch','Wat vindt de klas van minder plastic?','Dat is beter voor de zee.','Dat is te moeilijk, ze stoppen ermee.','Dat is saai.','Daar zeggen ze niets over.'],
  ['kritisch','Waarom schreef de klas deze blog?','om te vertellen hoe hun plasticvrije week ging','om reclame te maken voor rietjes','om een recept te geven','om te klagen over de school']]});

TEKSTE(5,{titel:'Come to the Star Cinema!',tekst:['NEW at the Star Cinema: Family Saturdays! Every Saturday morning at 10 o\'clock we show a film for the whole family.','Tickets are only £4, and every child gets free popcorn. Bring your friends and enjoy the biggest screen in town! Book online and save 50p per ticket.'],vragen:[
  ['kritisch','Wat wil de schrijver dat jij doet?','naar de film komen en kaartjes kopen','zelf een film maken','popcorn kopen in de supermarkt','een recensie schrijven'],
  ['kritisch','Welke woorden laten zien dat dit reclame is?','[[only £4]] en [[free popcorn]]','[[every Saturday]]','[[at 10 o\'clock]]','[[the whole family]]'],
  ['hoofdzaak','Wat is het belangrijkste nieuws in deze tekst?','Er zijn nu elke zaterdag familievoorstellingen.','De bioscoop heeft een nieuw scherm.','Popcorn is gratis voor iedereen.','Je kunt alleen online boeken.'],
  ['afleiden','Hoeveel betaal je per kaartje als je online boekt?','£3,50','£4','£4,50','niets']]});

TEKSTE(6,{titel:'Why do we have leap years?',tekst:['It takes the Earth about 365 and a quarter days to travel around the Sun. But a normal calendar year has only 365 days.','That extra quarter of a day does not sound like much. However, after four years it adds up to a whole day. If we did nothing, our calendar would slowly move away from the seasons.','So every four years we add one day to February: the 29th. A year with this extra day is called a leap year. People born on 29 February only have their real birthday once every four years!'],vragen:[
  ['hoofdzaak','Waar gaat deze tekst vooral over?','waarom er schrikkeljaren zijn','hoe de aarde om de zon draait','verjaardagen op 29 februari','de vier seizoenen'],
  ['hoofdzaak','Wat is de functie van de laatste alinea?','Ze geeft de oplossing voor het probleem uit alinea 2.','Ze geeft een nieuw probleem.','Ze vertelt een grap.','Ze herhaalt de eerste alinea.'],
  ['kritisch','Wat is het doel van deze tekst?','iets uitleggen','de lezer overhalen iets te kopen','een spannend verhaal vertellen','een mening verdedigen'],
  ['kritisch','Waarom eindigt de schrijver met de zin over verjaardagen?','om de tekst leuker en persoonlijker te maken','om te laten zien dat schrikkeljaren slecht zijn','omdat het de hoofdzaak is','om een vraag te stellen']]});

TEKSTE(7,{titel:'Should pupils choose their own seats?',tekst:['At many schools, teachers decide where pupils sit. At Riverside Academy, however, pupils can choose their own seats in every lesson.','"We sit next to our friends, so we feel more relaxed," says Year 8 pupil Hannah. Her teacher, Mr Brooks, is less positive. "Friends often chat instead of working," he says. "And pupils who are not part of a group sometimes end up sitting alone."','The school will look at the results at the end of the year. Until then, the seats are free.'],vragen:[
  ['hoofdzaak','Waar gaat de tekst over?','een school waar leerlingen zelf hun plaats kiezen','een leraar die streng is','vriendschap op school','het einde van het schooljaar'],
  ['hoofdzaak','Wat doet de tekst in alinea 2?','Een leerling en een leraar geven hun mening.','De school legt de regels uit.','Er wordt een conclusie getrokken.','Er wordt een onderzoek beschreven.'],
  ['kritisch','Welk nadeel noemt Mr Brooks?','Vrienden kletsen in plaats van te werken.','Leerlingen komen te laat.','De lokalen zijn te klein.','Leerlingen worden te ontspannen.'],
  ['kritisch','Kiest de schrijver zelf partij?','Nee, de schrijver laat beide kanten zien.','Ja, de schrijver is voor.','Ja, de schrijver is tegen.','Ja, de schrijver vindt het leuk voor Hannah.']]});

TEKSTE(8,{titel:'The rise of the e-scooter',tekst:['A few years ago, they were hardly seen. Now electric scooters are everywhere in British cities. Supporters say they are a cheap, clean alternative to cars for short journeys.','Yet not everyone is a fan. Pedestrians complain about scooters on pavements, and hospitals report a growing number of injuries. Many riders do not wear a helmet.','Some cities have responded by introducing speed limits and special parking zones. Whether that will be enough remains to be seen.'],vragen:[
  ['hoofdzaak','Welke zin geeft de inhoud van de tekst het best weer?','E-steps zijn populair, maar ze zorgen ook voor problemen.','E-steps zijn gevaarlijk en moeten verboden worden.','E-steps zijn goedkoper dan auto\'s.','Steden hebben het probleem van e-steps opgelost.'],
  ['hoofdzaak','Wat is de functie van alinea 2?','Ze geeft de nadelen, na de voordelen in alinea 1.','Ze geeft meer voordelen.','Ze geeft de oplossing.','Ze vertelt de geschiedenis van de e-step.'],
  ['kritisch','Wat bedoelt de schrijver met [[Whether that will be enough remains to be seen]]?','Het is nog onzeker of de maatregelen werken.','De maatregelen werken zeker.','De maatregelen zijn te streng.','Niemand ziet de nieuwe regels.'],
  ['kritisch','Wat is de houding van de schrijver?','neutraal: hij laat voor- en nadelen zien','enthousiast over e-steps','fel tegen e-steps','spottend over voetgangers']]});

TEKSTE(9,{titel:'Learning a language with an app',tekst:['Millions of people use apps to learn a new language. They are free or cheap, you can use them anywhere and the short daily lessons feel like a game.','However, experts warn that apps alone are not enough. Most apps focus on single words and short sentences, whereas real conversations require you to react quickly and understand people who speak fast.','Therefore, the best approach is probably a combination: use an app to build your vocabulary, but also watch series, read and, above all, talk to real people.'],vragen:[
  ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Taalapps zijn nuttig, maar je hebt ook echt contact met de taal nodig.','Taalapps zijn de beste manier om een taal te leren.','Taalapps zijn te duur.','Je kunt een taal alleen leren in het buitenland.'],
  ['hoofdzaak','Wat is de functie van de laatste alinea?','een conclusie met advies','een nieuw nadeel','een voorbeeld van een app','een tegenargument'],
  ['verbanden','[[whereas real conversations require you to react quickly]] Wat drukt [[whereas]] uit?','een tegenstelling','een gevolg','een voorbeeld','een reden'],
  ['verbanden','Alinea 3 begint met [[Therefore]]. Wat betekent dat hier?','daarom (er volgt een conclusie)','echter','bijvoorbeeld','bovendien']]});

TEKSTE(10,{titel:'Night owls and early birds',tekst:['Are you someone who loves staying up late, or do you jump out of bed at six? Scientists say that our preference is partly determined by our genes, and it changes with age.','Teenagers, for instance, naturally fall asleep later than children and adults. Their body produces the sleep hormone melatonin about two hours later in the evening. This is not laziness; it is biology.','For this reason, some schools in the United States have started lessons an hour later. The results are encouraging: pupils sleep more, are absent less often and, in some cases, get better marks.'],vragen:[
  ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Tieners gaan door hun biologie later slapen, en sommige scholen passen zich daarop aan.','Tieners zijn lui.','Alle scholen moeten later beginnen.','Melatonine is gevaarlijk.'],
  ['hoofdzaak','Wat is de functie van alinea 3?','Ze beschrijft een gevolg en de resultaten daarvan.','Ze geeft een tegenargument.','Ze legt uit wat melatonine is.','Ze stelt een vraag aan de lezer.'],
  ['kritisch','Waarom schrijft de schrijver [[This is not laziness; it is biology]]?','om een vooroordeel over tieners te weerleggen','om tieners lui te noemen','om biologie als schoolvak aan te prijzen','om ouders te bekritiseren']]});

TEKSTE(11,{titel:'The case for a sugar tax',tekst:['In 2018 the UK introduced a tax on sugary soft drinks. Manufacturers who put more than five grams of sugar per 100 millilitres in their drinks had to pay extra.','The result was striking, though not quite as expected. Rather than paying the tax, most companies simply reduced the sugar in their recipes. The amount of sugar sold in soft drinks fell by almost a third within a few years.','Critics argue that such taxes hit poorer families hardest and treat adults like children. Supporters reply that the tax hardly raised prices at all, precisely because companies changed their products. If anything, the sugar tax shows that a well-designed rule can change behaviour without forcing anyone to do anything.'],vragen:[
  ['hoofdzaak','Welke uitspraak geeft de hoofdgedachte het best weer?','De suikertaks werkte vooral doordat fabrikanten minder suiker gingen gebruiken.','De suikertaks maakte frisdrank veel duurder.','De suikertaks treft vooral arme gezinnen.','Frisdrank is sinds 2018 verboden.'],
  ['hoofdzaak','Wat is de functie van alinea 3?','Kritiek noemen en die weerleggen.','Nieuwe cijfers geven.','De geschiedenis van de taks uitleggen.','Een oproep doen aan fabrikanten.'],
  ['afleiden','Wat bedoelt de schrijver met [[not quite as expected]]?','Het effect kwam op een andere manier dan je zou denken: via aangepaste recepten.','De taks werkte helemaal niet.','De prijs steeg enorm.','Niemand dronk nog frisdrank.']]});

TEKSTE(12,{titel:'The myth of multitasking',tekst:['We like to think we can do several things at once: answer emails during a meeting, text while watching a lecture, listen to a podcast while writing an essay. Yet a substantial body of research suggests that what we call multitasking is, for the most part, rapid switching between tasks.','Each switch comes at a cost. The brain needs time to disengage from one task and re-engage with another, and errors multiply in the transition. In one frequently cited study, heavy media multitaskers performed worse on tests of attention than those who rarely multitasked: precisely the opposite of what the participants themselves believed.','The implication is uncomfortable for a culture that prizes busyness. Doing one thing at a time may feel unproductive, but it is, paradoxically, the quickest way to get things done well.'],vragen:[
  ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Multitasken is eigenlijk snel wisselen tussen taken, en dat werkt minder goed dan we denken.','Multitasken maakt mensen slimmer.','Mensen moeten minder e-mailen.','Podcasts helpen bij het schrijven van essays.'],
  ['hoofdzaak','Wat is de functie van alinea 2?','Ze onderbouwt de stelling uit alinea 1 met uitleg en onderzoek.','Ze geeft een tegenargument.','Ze trekt de conclusie.','Ze geeft voorbeelden van multitasken.'],
  ['letterlijk','Wat bleek uit het genoemde onderzoek?','Mensen die veel multitasken, scoorden slechter op aandachtstests.','Mensen die veel multitasken, scoorden beter.','Er was geen verschil.','Niemand deed mee aan de aandachtstests.'],
  ['letterlijk','Wat gebeurt er volgens de tekst bij elke wisseling van taak?','Het brein heeft tijd nodig en er ontstaan meer fouten.','Het brein wordt sneller.','Er gebeurt niets bijzonders.','Je vergeet de eerste taak helemaal.'],
  ['kritisch','Waarom noemt de schrijver de conclusie [[uncomfortable]]?','Omdat onze cultuur juist waardeert dat je druk bezig bent.','Omdat multitasken pijn doet.','Omdat het onderzoek slecht was.','Omdat de schrijver zelf multitaskt.']]});

// Engels op Niveau © 2026 Op Niveau. Meer afwisseling in de vraagvormen bij Grammatica en schrijven:
// - "Tik de fout aan": in een Engelse zin staat één foute werkwoordsvorm; de leerling tikt hem aan (niveau 3-12).
// - "Bouw de zin": woordgroepen in de goede volgorde zetten (niveau 4-12; niveau 3 heeft G3.zinnen al).
// Elk leerdoel kan ook als meerkeuze verschijnen (welk woord klopt niet / wat komt eerst), zodat de motor kan blijven wisselen.

// aantikken in het Engels: de zin en de opties krijgen lang="en", de uitleg mag [[Engels]] bevatten
function TE(def,regels){
  const ld=T(def,regels);
  ld.foutZoek=true;   // na een fout: "Dit klopt niet: …" in plaats van "Het goede antwoord is …"
  ld.vraag=v=>`Welk woord klopt niet?<br>${E('<i>'+esc(v.zin)+'</i>')}`;   // meerkeuzevorm; bij aantikken staat de opdracht in tik.vraag
  // de uitleg (met de goede zin) komt één keer, via goedUitleg; niet nog eens als feedback bij de fout
  const o=ld.opties; ld.opties=v=>o(v).map(x=>[E(esc(x[0])),x[1],'',x[3]]);
  const t=ld.tik; ld.tik=v=>{ const x=t(v); x.uitleg=''; x.en=true; return x };
  ld.goedUitleg=v=>enM(v.uitleg);
  return ld;
}
const TIK_OPDRACHT='Tik het woord aan dat niet klopt.';
function tikEN(niv,naam,uitleg,regels){
  TE({id:`G${niv}.foutwoord`,niv,dom:'G',sub:'werkwoorden',naam,tag:'vorm',uitleg},regels.map(r=>TIK_OPDRACHT+'|'+r));
}
function bouwEN(niv,naam,uitleg,regels){
  VGE({id:`G${niv}.bouw`,niv,dom:'G',sub:'zinsbouw',naam,tag:'zinsbouw',uitleg},regels.map(r=>'Bouw de zin: zet de delen in de goede volgorde.|'+r));
}

// ---------- niveau 3 (groep 5) ----------
tikEN(3,'Tik de foute vorm aan: am, is, are, has, have','Bij [[I]] hoort [[am]]. Bij [[he, she, it]] en één ding hoort [[is]] en [[has]]. Bij [[you, we, they]] en meer dingen hoort [[are]] en [[have]].',[
  'I *is* nine years old.|Bij [[I]] hoort [[am]]: [[I am nine years old.]]|vorm',
  'My cat *are* black.|Eén kat: [[is]]. [[My cat is black.]]|vorm',
  'We *is* in the garden.|Bij [[we]] hoort [[are]]: [[We are in the garden.]]|vorm',
  'She *have* a red bike.|Bij [[she]] hoort [[has]]: [[She has a red bike.]]|s3',
  'They *has* two dogs.|Bij [[they]] hoort [[have]]: [[They have two dogs.]]|vorm',
  'Tom *are* my best friend.|Tom is één persoon: [[is]]. [[Tom is my best friend.]]|vorm']);

// ---------- niveau 4 (groep 6) ----------
tikEN(4,'Tik de foute vorm aan: present simple en can','Bij [[he, she, it]] krijgt het werkwoord een -s: [[she plays]]. Na [[can]] en na [[do/does]] staat het hele werkwoord zonder -s: [[she can swim]], [[do you like]].',[
  'He *play* football every day.|Bij [[he]] krijgt het werkwoord een -s: [[He plays football every day.]]|s3',
  'My mum *like* pizza.|My mum = she, dus -s: [[My mum likes pizza.]]|s3',
  'I *likes* apples.|Bij [[I]] geen -s: [[I like apples.]]|s3',
  'She can *swims* very well.|Na [[can]] komt het hele werkwoord zonder -s: [[She can swim very well.]]|vorm',
  'There *is* three books on the table.|Drie boeken = meer dingen: [[There are three books on the table.]]|vorm',
  'Do you *likes* music?|Na [[do]] geen -s: [[Do you like music?]]|s3']);
bouwEN(4,'Bouw de zin','Een Engelse zin: eerst wie het doet, dan het werkwoord, dan de rest: [[She + can swim + very well]]. Een vraag begint met [[Do]], [[Can]] of een vraagwoord: [[Do you like pizza?]]',[
  'Do # you # like # pizza?',
  'She # can swim # very well',
  'My dad # works # in # a hospital',
  'There are # two cats # in # the garden|ook=2,3,0,1',
  'Can # I # have # some water?',
  'What # is # your # name?']);

// ---------- niveau 5 (groep 7) ----------
tikEN(5,'Tik de foute vorm aan: present simple en continuous','Iets wat je vaak of altijd doet: present simple ([[she plays]], [[she doesn\'t play]]). Iets wat nu bezig is: [[am/is/are + -ing]] ([[she is playing]]). Na [[does]] en [[doesn\'t]] komt het hele werkwoord zonder -s.',[
  'Look! The baby is *sleep*.|Nu bezig: [[is + -ing]]. [[The baby is sleeping.]]|tijd',
  'She *don\'t* like fish.|Bij [[she]] hoort [[doesn\'t]]: [[She doesn\'t like fish.]]|s3',
  'He doesn\'t *plays* tennis.|Na [[doesn\'t]] geen -s: [[He doesn\'t play tennis.]]|s3',
  'Listen! They are *sing* a song.|Nu bezig: [[are + -ing]]. [[They are singing a song.]]|tijd',
  'My brother *go* to school by bus.|My brother = he, dus [[goes]]: [[My brother goes to school by bus.]]|s3',
  'Does she *has* a phone?|Na [[does]] het hele werkwoord: [[Does she have a phone?]]|s3']);
bouwEN(5,'Bouw de zin','Vragen in de present simple maak je met [[do/does]]: [[Where + do + you + live?]] Een ontkenning met [[don\'t/doesn\'t]]: [[She + doesn\'t + like + tomatoes]].',[
  'She # doesn\'t # like # tomatoes',
  'Where # do # you # live?',
  'They # are playing # football # in the park',
  'What time # do # you # get up?',
  'My brother # is # taller # than me',
  'Does # your sister # speak # English?']);

// ---------- niveau 6 (groep 8) ----------
tikEN(6,'Tik de foute vorm aan: past simple','Voor iets wat voorbij is (gisteren, vorige week): past simple. Regelmatig: -ed ([[watched]]). Onregelmatig: leren ([[go → went]], [[buy → bought]]). Na [[did]] en [[didn\'t]] komt het hele werkwoord: [[Did you see…?]]',[
  'Yesterday I *go* to the beach.|Yesterday = voorbij: [[went]]. [[Yesterday I went to the beach.]]|tijd',
  'We *watch* a film last night.|Last night = voorbij: [[We watched a film last night.]]|tijd',
  'She *buyed* a new bag.|[[buy]] is onregelmatig: [[bought]]. [[She bought a new bag.]]|vorm',
  'Did you *saw* the match?|Na [[did]] het hele werkwoord: [[Did you see the match?]]|vorm',
  'He didn\'t *came* to school.|Na [[didn\'t]] het hele werkwoord: [[He didn\'t come to school.]]|vorm',
  'Last summer they *swimmed* in the lake.|[[swim]] is onregelmatig: [[swam]]. [[Last summer they swam in the lake.]]|vorm']);
bouwEN(6,'Bouw de zin','In de past simple maak je vragen met [[did]]: [[Did + you + see + the film?]] Na [[did]] komt het hele werkwoord. Een tijd zoals [[last Sunday]] mag achteraan of vooraan.',[
  'We # went # to the zoo # last Sunday|ook=3,0,1,2',
  'Did # you # see # the film?',
  'She # bought # a new # jacket',
  'Where # did # they # go?',
  'I # didn\'t # do # my homework',
  'What # did # you # have # for lunch?']);

// ---------- niveau 7 (klas 1) ----------
tikEN(7,'Tik de foute vorm aan: tijden in de brugklas','Was je ergens mee bezig? [[was/were + -ing]]. Ervaring of resultaat: [[have/has + voltooid deelwoord]] ([[have eaten]], [[has gone]]). Na [[will]] komt het hele werkwoord zonder [[to]].',[
  'We were *play* football when it started to rain.|Bezig in het verleden: [[were playing]].|tijd',
  'Have you ever *eat* sushi?|Na [[have]] komt het voltooid deelwoord: [[Have you ever eaten sushi?]]|vorm',
  'They didn\'t *went* to the party.|Na [[didn\'t]] het hele werkwoord: [[They didn\'t go to the party.]]|vorm',
  'She has *went* home.|Voltooid deelwoord van [[go]] is [[gone]]: [[She has gone home.]]|vorm',
  'It will *to* rain tomorrow.|Na [[will]] geen [[to]]: [[It will rain tomorrow.]]|vorm',
  'She *is* born in 2012.|Geboren worden is voorbij: [[She was born in 2012.]]|tijd']);
bouwEN(7,'Bouw de zin','Present perfect: [[have/has + (ever/never) + voltooid deelwoord]]: [[Have you ever been to London?]] Past continuous: [[was/were + -ing]]. Een tijd of bijzin mag vaak ook vooraan.',[
  'I # was walking # home # when it started to rain|ook=3,0,1,2',
  'Have # you # ever # been # to London?',
  'She # has # never # eaten # sushi',
  'It # is going to # rain # tomorrow|ook=3,0,1,2',
  'How long # does # the journey # take?',
  'We # will # help # you']);

// ---------- niveau 8 (klas 2) ----------
tikEN(8,'Tik de foute vorm aan: present perfect of past simple?','Staat er een afgelopen tijdstip ([[yesterday, last year, ago, in 2019]])? Dan past simple, geen [[have/has]]. Met [[since]] of [[for]] voor iets wat nog doorloopt: present perfect ([[I have lived here since 2015]]). Na [[if]] geen [[will]].',[
  'I *live* here since 2015.|[[since]] en het loopt nog door: present perfect. [[I have lived here since 2015.]]|tijd',
  'She *has* finished her homework an hour ago.|[[an hour ago]] is een afgelopen tijdstip: [[She finished her homework an hour ago.]]|tijd',
  'We *have* visited London last year.|[[last year]] is voorbij: [[We visited London last year.]]|tijd',
  'If it *will* rain, we will stay at home.|Na [[if]] geen [[will]]: [[If it rains, we will stay at home.]]|tijd',
  'He has never *flew* in a plane.|Voltooid deelwoord van [[fly]] is [[flown]]: [[He has never flown in a plane.]]|vorm',
  'I *am knowing* the answer.|[[know]] gebruik je niet met -ing: [[I know the answer.]]|tijd']);
bouwEN(8,'Bouw de zin','Present perfect met [[for]] (een periode) of [[since]] (een beginpunt): [[I + have lived + here + for ten years]]. Overtreffende trap: [[the best player]]. Advies: [[should + hele werkwoord]].',[
  'I # have lived # here # for ten years',
  'She # is # the best # player # in the team',
  'How many # countries # have # you # visited?',
  'He # has just # finished # his homework',
  'You # should # wear # a helmet',
  'If it rains, # we # will stay # at home']);

// ---------- niveau 9 (klas 3, A2) ----------
tikEN(9,'Tik de foute vorm aan: passive, used to en -ing','Lijdende vorm: [[be + voltooid deelwoord]] ([[was built]], [[is spoken]]). Vroeger wel, nu niet meer: [[used to]]. Na [[good at]], [[enjoy]] en [[look forward to]] komt de -ing-vorm.',[
  'The museum was *build* in 1890.|Lijdende vorm: [[was + built]]. [[The museum was built in 1890.]]|vorm',
  'English *speaks* in many countries.|Het Engels spreekt niet zelf: lijdende vorm. [[English is spoken in many countries.]]|vorm',
  'I *use* to play the piano when I was young.|Vroeger: [[used to]]. [[I used to play the piano.]]|vorm',
  'She is good at *swim*.|Na [[good at]] de -ing-vorm: [[She is good at swimming.]]|vorm',
  'I look forward to *meet* you.|Na [[look forward to]] de -ing-vorm: [[I look forward to meeting you.]]|vorm',
  'He enjoys *to read* comics.|Na [[enjoy]] de -ing-vorm: [[He enjoys reading comics.]]|vorm']);
bouwEN(9,'Bouw de zin','Lijdende vorm: [[onderwerp + be + voltooid deelwoord]]: [[The bridge + was built + in 1890]]. In een beleefde, ingesloten vraag staat de gewone woordvolgorde: [[Could you tell me where the station is?]]',[
  'The bridge # was built # in 1890',
  'I # used to # live # in Spain',
  'She # is # interested # in # photography',
  'Football # is played # all over # the world',
  'He # enjoys # playing # the guitar',
  'Could # you # tell me # where # the station is?']);

// ---------- niveau 10 (eind vmbo kader en mavo, B1) ----------
tikEN(10,'Tik de foute vorm aan: if-zinnen, past perfect en wish','Onwaarschijnlijk of onwerkelijk: [[If I had…, I would…]] (geen [[would]] na [[if]]). Eerder in het verleden: [[had + voltooid deelwoord]]. Na [[I wish]] een stap terug in de tijd: [[I wish I could…]]',[
  'If I *would* have more time, I would learn Spanish.|Na [[if]] geen [[would]]: [[If I had more time, I would learn Spanish.]]|tijd',
  'When I got to the station, the train *has* left.|Eerder in het verleden: [[had left]].|tijd',
  'I wish I *can* speak French.|Na [[I wish]]: [[could]]. [[I wish I could speak French.]]|tijd',
  'The letter was *wrote* by my grandmother.|Voltooid deelwoord: [[written]]. [[The letter was written by my grandmother.]]|vorm',
  'You mustn\'t *to* shout in the library.|Na [[mustn\'t]] geen [[to]]: [[You mustn\'t shout.]]|vorm',
  'If he *studied* harder, he would have passed the test.|Onwerkelijk verleden: [[If he had studied harder, he would have passed.]]|tijd']);
bouwEN(10,'Bouw de zin','Tweede voorwaardelijke zin: [[If + past simple, + would + hele werkwoord]]. Indirecte rede: [[She told me that she was tired]]. Een ingesloten vraag heeft de gewone woordvolgorde: [[He asked me where I lived]].',[
  'If I had more money, # I # would # travel # the world',
  'She # told me # that # she # was tired',
  'The film # had already # started # when we arrived',
  'I wish # I # could # speak # Japanese',
  'He # asked me # where # I lived',
  'You # don\'t have to # come # if you don\'t want to']);

// ---------- niveau 11 (eind havo, B2) ----------
tikEN(11,'Tik de foute vorm aan: congruentie en lastige constructies','Het werkwoord past bij de kern van het onderwerp: [[The number of students has…]], [[Everybody has…]]. Na [[It\'s time]] en [[I\'d rather (you)]] volgt de verleden tijd. Na [[deny]] de -ing-vorm. Na [[Hardly]] vooraan volgt inversie: [[Hardly had I…]]',[
  'The number of students *have* increased this year.|De kern is [[the number]] (enkelvoud): [[has increased]].|vorm',
  'Everybody *have* a role to play.|[[Everybody]] is enkelvoud: [[Everybody has a role to play.]]|vorm',
  'I\'d rather you *don\'t* tell anyone.|Na [[I\'d rather you]] de verleden tijd: [[I\'d rather you didn\'t tell anyone.]]|tijd',
  'It\'s time we *go* home.|Na [[It\'s time we]] de verleden tijd: [[It\'s time we went home.]]|tijd',
  'He denied *to steal* the money.|Na [[deny]] de -ing-vorm: [[He denied stealing the money.]]|vorm',
  'Hardly *I had* arrived when it started to rain.|Na [[Hardly]] vooraan: inversie. [[Hardly had I arrived when…]]|zinsbouw']);
bouwEN(11,'Bouw de zin','Begint een zin met een ontkennend of beperkend woord ([[Hardly, Not only, Never]]), dan volgt inversie: [[Hardly + had + we + arrived]]. Vergelijkende constructie: [[The more…, the better…]]. [[Neither… nor…]] verbindt twee onderwerpen.',[
  'Hardly # had # we # arrived # when the storm began',
  'Not only # is # she # clever, # she is also kind',
  'The more # you # practise, # the better # you get',
  'It # is # high time # we left',
  'Neither # my brother # nor # my sister # likes # spiders',
  'She # is used to # working # late']);

// ---------- niveau 12 (eind vwo, C1) ----------
tikEN(12,'Tik de foute vorm aan: formeel en geavanceerd Engels','Inversie in een voorwaardelijke zin: [[Had I known…]] (= [[If I had known]]). Na [[Little]] of [[Under no circumstances]] vooraan: inversie met een hulpwerkwoord. [[Be used to]] + -ing. Een deelwoordzin: [[Having finished…]]',[
  'Had I *knew* about the problem, I would have helped.|Na [[had]] het voltooid deelwoord: [[Had I known…]]|vorm',
  'Little *he knew* what was waiting for him.|Na [[Little]] vooraan: inversie. [[Little did he know…]]|zinsbouw',
  'I would sooner you *have* asked me first.|Na [[I would sooner you]] (over het verleden): [[had asked]].|tijd',
  'Under no circumstances *you should* open this door.|Na [[Under no circumstances]]: inversie. [[Under no circumstances should you open this door.]]|zinsbouw',
  'She is used to *work* late.|Na [[be used to]] de -ing-vorm: [[She is used to working late.]]|vorm',
  'Having *finish* the report, he went home.|Deelwoordzin: [[Having finished the report, he went home.]]|vorm']);
bouwEN(12,'Bouw de zin','Formele inversie: [[Had I known…]], [[Were the government to…]], [[Little did he know…]], [[Not until…did we…]], [[Only then did she…]]. Het hulpwerkwoord staat dan vóór het onderwerp.',[
  'Had I # known # about the delay, # I would have # taken # the train',
  'Little # did # he # know # what was waiting for him',
  'Under no circumstances # should # you # open # this door',
  'Were # the government # to raise taxes, # many people # would protest',
  'Not until # the next morning # did # we # realise # our mistake',
  'Only then # did # she # understand # the problem']);

// ===== Extra woordenschat groep 5 t/m klas 2 (niveau 3-8), december 2026 =====
// Zes extra thema's per twee niveaus, elk 12 woorden: zo groeit de woordenschat van niveau 3-8 van ruim 200 naar ruim 400 woorden.
// Regel: 'Engels woord|betekenis|voorbeeldzin met ~|plaatje|synoniem|tegenstelling' (Brits Engels).

// ---------- Niveau 3 (groep 5) ----------
woordenEN(3,'maanden','De maanden van het jaar',[
  'January|januari|My birthday is in ~.|❄️','February|februari|~ is a short month.|🗓️','March|maart|Spring starts in ~.|🌷','April|april|It often rains in ~.|🌧️',
  'May|mei|In ~ the trees are green.|🌳','June|juni|In ~ the days are long.|☀️','July|juli|We go on holiday in ~.|🏖️','August|augustus|It is hot in ~.|🍦',
  'September|september|School starts again in ~.|🎒','October|oktober|In ~ the leaves fall.|🍂','November|november|~ is cold and dark.|🌧️','December|december|Christmas is in ~.|🎄']);
woordenEN(3,'lichaam','Mijn hoofd en lijf',[
  'head|hoofd|Put your hat on your ~.|🙂','eye|oog|I have blue ~s.|👁️','ear|oor|I can hear with my ~s.|👂','nose|neus|My ~ is cold.|👃',
  'mouth|mond|Open your ~, please.|👄','hair|haar|She has long ~.|💇','hand|hand|Raise your ~.|✋','foot|voet|My ~ hurts.|🦶',
  'leg|been|A dog has four ~s.|🦵','finger|vinger|I have ten ~s.|☝️','face|gezicht|Wash your ~.|😊','back|rug|Lie on your ~.|🛌']);
woordenEN(3,'speelgoed','Speelgoed en buiten spelen',[
  'toy|speelgoed|This is my favourite ~.|🧸','doll|pop|My ~ has a red dress.|🪆','kite|vlieger|Let\'s fly a ~!|🪁','swing|schommel|I love the ~ in the park.|🌳',
  'slide|glijbaan|Go down the ~!|🛝','puzzle|puzzel|This ~ has 100 pieces.|🧩','teddy bear|teddybeer|I sleep with my ~.|🧸','balloon|ballon|The ~ is red.|🎈',
  'skipping rope|springtouw|Can you jump with a ~?|🪢','marbles|knikkers|We play ~ in the playground.|🔵','sandpit|zandbak|The little children play in the ~.|🏖️','playground|schoolplein, speelplaats|We play tag in the ~.|🛝']);

// ---------- Niveau 4 (groep 6) ----------
woordenEN(4,'getallen','Getallen tot honderd',[
  'eleven|elf (11)|My brother is ~ years old.|1️⃣1️⃣','twelve|twaalf (12)|There are ~ months in a year.|🗓️','thirteen|dertien (13)|I am ~ today!|🎂','fifteen|vijftien (15)|The bus comes in ~ minutes.|⏱️',
  'twenty|twintig (20)|There are ~ children in my class.|👧','thirty|dertig (30)|My dad is ~.|🧔','forty|veertig (40)|This book has ~ pages.|📖','fifty|vijftig (50)|My grandma is ~ years old.|👵',
  'hundred|honderd (100)|A ~ people came to the party.|💯','first|eerste|I was ~ in the race!|🥇','second|tweede|She came ~.|🥈','third|derde|My room is on the ~ floor.|🥉']);
woordenEN(4,'vervoer','Vervoer',[
  'train|trein|We go to London by ~.|🚆','plane|vliegtuig|The ~ is in the sky.|✈️','boat|boot|We sail on a ~.|⛵','taxi|taxi|Let\'s take a ~ to the hotel.|🚕',
  'underground|metro (in Londen)|In London we take the ~.|🚇','helicopter|helikopter|A ~ can fly very low.|🚁','motorbike|motor (motorfiets)|My uncle rides a ~.|🏍️','lorry|vrachtwagen|A big ~ is on the road.|🚚',
  'ferry|veerboot|We take the ~ to England.|⛴️','tram|tram|The ~ stops in front of the station.|🚊','scooter|scooter, step|I go to school on my ~.|🛴','driver|chauffeur, bestuurder|The bus ~ says hello.|🧑‍✈️']);
woordenEN(4,'dierentuin','In de dierentuin',[
  'lion|leeuw|The ~ is the king of the animals.|🦁','tiger|tijger|A ~ has orange and black stripes.|🐯','elephant|olifant|An ~ has big ears.|🐘','monkey|aap|The ~ is eating a banana.|🐒',
  'giraffe|giraf|A ~ has a very long neck.|🦒','bear|beer|The brown ~ is sleeping.|🐻','snake|slang|A ~ has no legs.|🐍','zebra|zebra|A ~ is black and white.|🦓',
  'penguin|pinguïn|A ~ can swim but it can\'t fly.|🐧','shark|haai|A ~ lives in the sea.|🦈','whale|walvis|The blue ~ is very big.|🐋','crocodile|krokodil|The ~ has big teeth.|🐊']);

// ---------- Niveau 5 (groep 7) ----------
woordenEN(5,'feest','Feest vieren',[
  'birthday|verjaardag|Happy ~!|🎂','party|feest, feestje|Do you want to come to my ~?|🥳','present|cadeau|Thank you for the ~!|🎁|gift|','invite|uitnodigen|I want to ~ all my friends.|💌',
  'candle|kaars|Blow out the ~s on your cake!|🕯️','celebrate|vieren|How do you ~ your birthday?|🎉','guest|gast|We have ten ~s at the party.|🙋||host','Christmas|Kerstmis|We eat turkey at ~.|🎄',
  'Easter|Pasen|At ~ we look for chocolate eggs.|🐣','decorate|versieren|Let\'s ~ the room with balloons.|🎈','wrap|inpakken|Can you help me ~ this present?|🎁||unwrap','card|kaart(je)|I wrote a birthday ~ for my aunt.|💌']);
woordenEN(5,'winkel','In de winkel',[
  'supermarket|supermarkt|We buy our food at the ~.|🛒','bakery|bakkerij|I buy bread at the ~.|🥖','price|prijs|What is the ~ of this T-shirt?|🏷️','pay|betalen|Can I ~ by card?|💳',
  'change|wisselgeld|Here is your ~.|🪙','queue|rij (wachtrij)|There is a long ~ at the till.|🧍','sale|uitverkoop|Everything is cheaper in the ~.|🏷️','size|maat|What ~ are you? Medium?|👕',
  'try on|passen (kleding)|Can I ~ these jeans?|👖','expensive|duur|This bike is too ~.|💰||cheap','cash|contant geld|Do you want to pay in ~?|💶','basket|mandje|Put the apples in the ~.|🧺']);
woordenEN(5,'karakter','Hoe is iemand?',[
  'kind|aardig|My neighbour is very ~. She always helps me.|🤗|nice|mean','shy|verlegen|He is ~ and doesn\'t talk much.|🙈||confident','brave|dapper|The ~ girl saved the cat.|🦸||scared','lazy|lui|My brother is ~. He stays in bed all day.|😴||hard-working',
  'clever|slim|She is very ~. She knows all the answers.|🧠|smart|stupid','polite|beleefd|It is ~ to say please and thank you.|🙏||rude','rude|onbeleefd|Don\'t be ~ to the teacher!|😤||polite','honest|eerlijk|He is ~. He never tells lies.|😇||dishonest',
  'selfish|egoïstisch|Don\'t be ~. Share your sweets!|🙅||generous','patient|geduldig|Our teacher is very ~ with us.|⏳||impatient','cheerful|vrolijk|She is always ~ and smiling.|😄|happy|','generous|gul, vrijgevig|Grandpa is ~. He gives us lots of presents.|🎁||selfish']);

// ---------- Niveau 6 (groep 8) ----------
woordenEN(6,'wonen','Wonen en klusjes',[
  'neighbour|buurman, buurvrouw|Our ~ has a big dog.|🏡','flat|flat, appartement|We live in a ~ on the fifth floor.|🏢','neighbourhood|buurt, wijk|There is a park in our ~.|🏘️','furniture|meubels|We bought new ~ for the living room.|🛋️',
  'tidy up|opruimen|Please ~ your room!|🧹','do the dishes|afwassen|After dinner I ~.|🍽️|wash up|','hoover|stofzuigen|I ~ the living room on Saturday.|🧹|vacuum|','laundry|was (wasgoed)|Can you put the ~ in the washing machine?|🧺',
  'mess|rommel|What a ~! Clean it up.|🌪️||order','attic|zolder|Our old toys are in the ~.|🏠||basement','lawn|gazon, grasveld|Dad mows the ~ every week.|🌱','messy|rommelig|My sister\'s room is always ~.|🗑️|untidy|tidy']);
woordenEN(6,'seizoenen','Seizoenen en weerbericht',[
  'spring|lente|In ~ the flowers come out.|🌷','summer|zomer|We go to the beach in ~.|☀️','autumn|herfst|The leaves turn brown in ~.|🍂','winter|winter|It is cold in ~.|⛄',
  'foggy|mistig|It is ~. I can\'t see the road.|🌫️','storm|storm|There was a big ~ last night.|⛈️','degrees|graden|It is twenty ~ today.|🌡️','freezing|ijskoud|It\'s ~ outside! Wear a coat.|🥶|very cold|boiling',
  'thunder|donder|I heard ~ in the night.|🌩️','lightning|bliksem|The ~ lit up the sky.|⚡','forecast|weersverwachting|The ~ says it will rain tomorrow.|📺','shower|bui|There will be a few ~s this afternoon.|🌦️']);
woordenEN(6,'vriendschap','Vrienden en ruzie',[
  'trust|vertrouwen|I ~ my best friend.|🤝','lie|liegen, leugen|Never ~ to your friends.|🤥||tell the truth','share|delen|We ~ a room.|🍫','promise|beloven, belofte|I ~ I will help you.|🤞',
  'apologise|sorry zeggen, je verontschuldigen|You should ~ to your sister.|🙇','forgive|vergeven|Can you ~ me?|💗','jealous|jaloers|He is ~ of his brother\'s new phone.|😒','lonely|eenzaam|She felt ~ at her new school.|😔',
  'popular|populair, geliefd|He is the most ~ boy in class.|🌟||unpopular','secret|geheim|Can you keep a ~?|🤫','tease|plagen, pesten|Don\'t ~ your little brother!|😝','argue|ruziemaken|My brother and I ~ about the TV.|😠|quarrel|agree']);

// ---------- Niveau 7 (klas 1) ----------
woordenEN(7,'woonplaats','Stad en platteland',[
  'village|dorp|I live in a small ~ near the sea.|🏡|town|city','countryside|platteland|My grandparents live in the ~.|🌾','traffic|verkeer|There is a lot of ~ in the city centre.|🚗','crossroads|kruispunt|Turn left at the ~.|🚦',
  'pavement|stoep|Walk on the ~, not on the road.|🚶','building|gebouw|That ~ has forty floors.|🏢','factory|fabriek|My aunt works in a car ~.|🏭','town hall|gemeentehuis, stadhuis|The ~ is next to the market.|🏛️',
  'square|plein|There is a market on the ~ every Friday.|⛲','harbour|haven|The boats are in the ~.|⚓','castle|kasteel|The king lived in this ~.|🏰','museum|museum|We visited a science ~.|🖼️']);
woordenEN(7,'uiterlijk','Kleding en uiterlijk',[
  'jeans|spijkerbroek|I usually wear ~ and a T-shirt.|👖','jumper|trui|Put on a warm ~.|🧶|sweater|','trainers|sportschoenen|My new ~ are white.|👟','earrings|oorbellen|She is wearing silver ~.|💍',
  'sunglasses|zonnebril|Don\'t forget your ~!|🕶️','glasses|bril|I can\'t read without my ~.|👓','curly|krullend|He has ~ hair.|👩‍🦱||straight','straight|steil, recht|Her hair is long and ~.|💇‍♀️||curly',
  'beard|baard|My grandpa has a white ~.|🧔','freckles|sproeten|She has red hair and ~.|🧒','fashionable|modieus, in de mode|These shoes are very ~ this year.|💃|trendy|old-fashioned','wear|dragen (kleding)|What are you going to ~ to the party?|👗']);
woordenEN(7,'wild','Wilde dieren en natuur',[
  'wild|wild|Wolves are ~ animals.|🐺||tame','tail|staart|The dog is wagging its ~.|🐕','wing|vleugel|A bird has two ~s.|🪽','feather|veer|This ~ is from a peacock.|🪶',
  'fur|vacht|The cat has soft ~.|🐈','nest|nest|The birds built a ~ in the tree.|🪺','hunt|jagen|Owls ~ at night.|🦉','insect|insect|An ant is an ~.|🐜',
  'field|veld, weiland|The cows are in the ~.|🐄','river|rivier|We swam in the ~.|🏞️','mountain|berg|Ben Nevis is the highest ~ in Britain.|⛰️','island|eiland|Texel is an ~.|🏝️']);

// ---------- Niveau 8 (klas 2) ----------
woordenEN(8,'geld','Geld en zakgeld',[
  'spend|uitgeven|How much do you ~ on sweets?|💸||save','afford|betalen kunnen, je kunnen veroorloven|I can\'t ~ a new phone.|🤷','pocket money|zakgeld|I get ten euros ~ a week.|🪙|allowance|','cost|kosten|How much does this jacket ~?|🏷️',
  'bargain|koopje|Only five pounds? What a ~!|🤑','discount|korting|Students get a 10% ~.|🏷️','refund|je geld terug|The shoes were broken, so I asked for a ~.|↩️','budget|budget|We have a ~ of 50 euros for the party.|📊',
  'wallet|portemonnee|I lost my ~ on the bus.|👛|purse|','coin|munt|I found a two-euro ~.|🪙||note','owe|schuldig zijn|You still ~ me five euros!|🧾','worth|waard|This old coin is ~ a lot of money.|💎']);
woordenEN(8,'praten','Praten en overleggen',[
  'agree|het eens zijn|I ~ with you. It\'s a great idea.|👍||disagree','disagree|het oneens zijn|Sorry, but I ~. I think it\'s too expensive.|👎||agree','explain|uitleggen|Can you ~ this exercise to me?|👩‍🏫','suggest|voorstellen|I ~ we go to the cinema.|💡|propose|',
  'complain|klagen|My neighbours ~ about the noise.|😤','mention|noemen, vermelden|She didn\'t ~ the test.|🗣️','discuss|bespreken|Let\'s ~ the plan in class.|💬|talk about|','describe|beschrijven|Can you ~ the man you saw?|📝',
  'reply|antwoorden|Please ~ to my message.|↩️|answer|','whisper|fluisteren|Don\'t ~ in class!|🤫||shout','shout|schreeuwen|You don\'t have to ~, I can hear you.|📢|yell|whisper','persuade|overhalen, overtuigen|I tried to ~ my parents to get a dog.|🙏|convince|']);
woordenEN(8,'avontuur','Avontuur en spanning',[
  'adventure|avontuur|Our trip to Scotland was a real ~.|🧭','escape|ontsnappen|The prisoner tried to ~.|🏃','explore|verkennen, ontdekken|Let\'s ~ the old house!|🔦','treasure|schat|The pirates buried the ~ on an island.|💰',
  'danger|gevaar|There is ~ everywhere in the jungle.|⚠️||safety','survive|overleven|How did they ~ in the desert?|🏜️','cave|grot|They found a dark ~ in the rocks.|🕳️','rescue|redden|The firefighters ~d the boy.|🚒|save|',
  'lost|verdwaald, kwijt|We got ~ in the forest.|🗺️||found','path|pad|Follow the ~ to the lake.|🥾','hide|(zich) verstoppen|The children ~ behind the tree.|🙈||seek','chase|achtervolgen, achternazitten|The dog ~d the cat.|🐕']);

// ===== Extra leesteksten groep 5 t/m klas 2 (niveau 3-8), december 2026 =====
// Meer en langere teksten, zodat een kind niet steeds dezelfde tekst terugziet en elke leesvaardigheid
// (letterlijk, afleiden, hoofdzaak, verbanden, kritisch, fictie) genoeg verschillende vragen heeft.

// ---------- Niveau 3 (groep 5) ----------
TEKSTE(3,{titel:'At the zoo',tekst:['Today Sam and his dad are at the zoo. First they see the lions. The lions are sleeping in the sun. Then they see the monkeys. The monkeys are funny! One monkey has a banana. Sam\'s favourite animal is the elephant. It is very big and grey.'],vragen:[
  ['letterlijk','Wat doen de leeuwen?','Ze slapen in de zon.','Ze eten.','Ze zwemmen.','Ze rennen.'],
  ['letterlijk','Wat heeft een aap?','een banaan','een appel','een bal','een hoed'],
  ['letterlijk','Wat is Sams lievelingsdier?','de olifant','de leeuw','de aap','de giraf'],
  ['afleiden','Met wie is Sam in de dierentuin?','met zijn vader','met zijn moeder','met zijn klas','met zijn oma'],
  ['afleiden','Wat vindt Sam van de apen?','Hij vindt ze grappig.','Hij vindt ze eng.','Hij vindt ze saai.','Hij vindt ze groot.']]});
TEKSTE(3,{titel:'My family',tekst:['Hello! My name is Lily. I am eight. I have one brother and two sisters. My brother is ten and he likes football. My sisters are four. They are twins! We have a dog. His name is Max and he is brown.'],vragen:[
  ['letterlijk','Hoeveel zussen heeft Lily?','twee','één','drie','geen'],
  ['letterlijk','Wat vindt Lily\'s broer leuk?','voetbal','zwemmen','tekenen','dansen'],
  ['letterlijk','Welke kleur heeft Max?','bruin','zwart','wit','grijs'],
  ['afleiden','Wat zijn [[twins]]?','een tweeling: twee kinderen die even oud zijn','twee honden','twee broers','twee vriendinnen'],
  ['afleiden','Wie is het oudste kind?','Lily\'s broer','Lily','de zussen','Max']]});

// ---------- Niveau 4 (groep 6) ----------
TEKSTE(4,{titel:'A rainy Saturday',tekst:['On Saturday it was raining all day, so Finn and his sister Zoe could not play outside. They were bored. Then Zoe had an idea: "Let\'s build a hut in the living room!" They used chairs, blankets and lots of cushions. Their hut was big enough for two children and the cat. In the afternoon Mum brought hot chocolate and biscuits. "This is the best rainy day ever," said Finn.'],vragen:[
  ['letterlijk','Waarom konden Finn en Zoe niet buiten spelen?','Het regende de hele dag.','Ze waren ziek.','Het was te koud.','Ze moesten huiswerk maken.'],
  ['letterlijk','Wat gebruikten ze voor de hut?','stoelen, dekens en kussens','dozen en papier','takken en bladeren','een tent'],
  ['afleiden','Wie zat er ook in de hut?','de kat','mama','een vriendje','de hond'],
  ['hoofdzaak','Waar gaat dit verhaal vooral over?','hoe een saaie regendag toch leuk werd','hoe je warme chocolademelk maakt','een ruzie tussen broer en zus','een dag in het park'],
  ['verbanden','[[It was raining all day, so they could not play outside.]] Wat laat [[so]] zien?','een gevolg: daardoor konden ze niet naar buiten','een tegenstelling','een tijd','een vraag']]});
TEKSTE(4,{titel:'Lost: a grey cat!',tekst:['LOST! Our cat Smokey has been missing since Monday. He is grey with white paws and he has a red collar. Smokey is very friendly but a bit shy. He likes fish and he often sleeps in sheds and garages. Have you seen him? Please call Jess on 07781 553 210. Thank you!'],vragen:[
  ['letterlijk','Sinds wanneer is Smokey weg?','sinds maandag','sinds gisteren','sinds een week','sinds zondag'],
  ['letterlijk','Hoe ziet Smokey eruit?','grijs met witte pootjes en een rode halsband','wit met grijze pootjes','helemaal zwart','grijs met een blauwe halsband'],
  ['afleiden','Waar kun je het best zoeken naar Smokey?','in schuurtjes en garages','in de supermarkt','in de dierentuin','in het water'],
  ['kritisch','Waarom heeft Jess deze tekst gemaakt?','zodat mensen helpen om Smokey te vinden','om een kat te verkopen','om te vertellen dat Smokey graag vis eet','om een nieuwe kat te zoeken'],
  ['hoofdzaak','Wat is de belangrijkste boodschap?','De kat Smokey is kwijt; bel Jess als je hem ziet.','Smokey is een vriendelijke kat.','Katten slapen graag in garages.','Jess zoekt een nieuwe vriend.']]});

// ---------- Niveau 5 (groep 7) ----------
TEKSTE(5,{titel:'A day at the beach',fictie:true,tekst:['Maya couldn\'t wait. It was the first hot day of the summer, and the whole family was going to the beach. Dad packed the car with towels, a big umbrella and a cool box full of sandwiches.','At the beach Maya and her little brother Leo built an enormous sandcastle with four towers. "It\'s the best castle in the world!" Leo shouted. But then a big wave came and washed one of the towers away. Leo started to cry.','Maya had an idea. "Let\'s build a wall to protect it," she said. Together they dug a deep hole and made a strong wall of wet sand. When the next wave came, the castle was safe. Leo smiled again.'],vragen:[
  ['letterlijk','Wat nam papa mee naar het strand?','handdoeken, een parasol en een koelbox','een tent en een bal','een surfplank','alleen boterhammen'],
  ['afleiden','Waarom begon Leo te huilen?','Een golf maakte een toren van het zandkasteel kapot.','Hij had honger.','Hij was zijn emmer kwijt.','Het water was te koud.'],
  ['afleiden','Wat voor zus is Maya?','een zus die helpt en oplossingen bedenkt','een zus die haar broertje plaagt','een zus die liever alleen speelt','een zus die snel boos wordt'],
  ['hoofdzaak','Waar gaat het verhaal vooral over?','hoe Maya en Leo hun zandkasteel redden','hoe je een koelbox inpakt','waarom golven gevaarlijk zijn','een ruzie aan het strand'],
  ['verbanden','[[Then a big wave came…]] Wat verandert er in het verhaal op dit moment?','Het gaat mis: er komt een probleem.','Het verhaal is afgelopen.','Ze gaan naar huis.','Ze gaan zwemmen.']]});
TEKSTE(5,{titel:'Hedgehogs in your garden',tekst:['Hedgehogs are small brown animals with lots of sharp spines on their backs. When they are scared, they roll into a ball.','Hedgehogs sleep during the day and look for food at night. They eat insects, worms and snails, so gardeners like them a lot.','In winter there is not much food, so hedgehogs hibernate: they sleep for about four months. You can help them by leaving a pile of leaves in a corner of your garden. Never give them milk, because it makes them ill. A little water is much better.'],vragen:[
  ['letterlijk','Wat doet een egel als hij bang is?','Hij rolt zich op tot een bal.','Hij rent weg.','Hij bijt.','Hij klimt in een boom.'],
  ['letterlijk','Wat mag je een egel NIET geven?','melk','water','bladeren','niets, alles mag'],
  ['afleiden','Waarom zijn tuinmannen blij met egels?','Egels eten slakken en insecten die planten opeten.','Egels zijn lief om te zien.','Egels maken geen geluid.','Egels graven gaten.'],
  ['verbanden','[[In winter there is not much food, so hedgehogs hibernate.]] Wat is de oorzaak van de winterslaap?','Er is in de winter weinig eten.','Egels zijn moe.','Het is te licht.','Egels houden niet van sneeuw.'],
  ['kritisch','Wat wil de schrijver vooral?','uitleggen hoe egels leven en hoe je ze kunt helpen','egels verkopen','vertellen dat egels gevaarlijk zijn','een grappig verhaal vertellen']]});
TEKSTE(5,{titel:'School trip to the science museum',tekst:['Dear parents,','On Friday 14 March, Year 6 will visit the Science Museum in London. We will leave school at 8.30 and come back at about 4 o\'clock.','Children need a packed lunch, a drink and a coat. Please do not bring money or phones. The trip costs £12. Please pay before 7 March.','Mrs Patel, Year 6 teacher'],vragen:[
  ['letterlijk','Hoe laat vertrekken de kinderen?','om half negen','om acht uur','om negen uur','om vier uur'],
  ['letterlijk','Wat moeten de kinderen meenemen?','een lunchpakket, drinken en een jas','geld en een telefoon','alleen een jas','een boek'],
  ['afleiden','Voor wie is deze brief bedoeld?','voor de ouders','voor het museum','voor de kinderen van groep 3','voor de juf'],
  ['letterlijk','Wanneer moet het uitje betaald zijn?','vóór 7 maart','op 14 maart','na het uitje','vóór 1 maart'],
  ['kritisch','Wat is het doel van deze brief?','ouders informeren over een schooluitje','reclame maken voor het museum','vertellen wat de kinderen geleerd hebben','een nieuwe juf voorstellen']]});

// ---------- Niveau 6 (groep 8) ----------
TEKSTE(6,{titel:'The flood of 1953',tekst:['On the night of 31 January 1953, a terrible storm hit the south-west of the Netherlands. The sea broke through the dykes in many places, and the water flooded towns, villages and farms. More than 1,800 people died.','Many families climbed onto their roofs and waited in the cold for help. Some of them waited for days. Fishermen, soldiers and volunteers came with boats to rescue them.','After the disaster, the Dutch government decided that this must never happen again. It started the Delta Works: huge dams and barriers that protect the country from the sea. Today engineers from all over the world visit the Delta Works to learn from them.'],vragen:[
  ['letterlijk','Wat deden veel families toen het water kwam?','Ze klommen op hun daken en wachtten op hulp.','Ze vluchtten met de trein.','Ze bouwden zelf een dijk.','Ze bleven in hun kelder.'],
  ['letterlijk','Wie kwamen de mensen redden?','vissers, soldaten en vrijwilligers','alleen de brandweer','ingenieurs uit het buitenland','de koning'],
  ['afleiden','Waarom begon de regering met de Deltawerken?','om het land te beschermen tegen een nieuwe overstroming','om meer vis te vangen','om toeristen te trekken','om nieuwe dorpen te bouwen'],
  ['hoofdzaak','Wat is de functie van alinea 3?','Ze vertelt wat er na de ramp gebeurde.','Ze beschrijft de storm.','Ze vertelt hoe mensen gered werden.','Ze geeft een mening over de regering.'],
  ['hoofdzaak','Welke zin past het best als samenvatting?','Na de watersnood van 1953 bouwde Nederland de Deltawerken om zich tegen de zee te beschermen.','In 1953 was er een storm in Nederland.','Vissers hebben veel mensen gered.','Ingenieurs komen naar Nederland om te leren.']]});
TEKSTE(6,{titel:'Is homework a good idea?',tekst:['Many pupils in the UK get homework every day. But is it really useful? We asked two people.','"Homework helps you to practise what you learned in class," says Mr Evans, a teacher. "It also teaches you to plan your time. That will help you at secondary school."','Ruby, aged 11, disagrees. "After school I want to play outside and see my friends. I\'m already at school for six hours! I think homework is stressful and makes kids tired."','What do you think? Send your opinion to our website.'],vragen:[
  ['letterlijk','Welk voordeel van huiswerk noemt meneer Evans?','Je leert je tijd plannen.','Je krijgt betere vrienden.','Je hoeft minder lang naar school.','Je wordt minder moe.'],
  ['letterlijk','Waarom is Ruby tegen huiswerk?','Ze wil na school buiten spelen en vrienden zien.','Ze snapt de sommen niet.','Haar ouders willen het niet.','Ze heeft geen computer.'],
  ['verbanden','[[Ruby, aged 11, disagrees.]] Wat laat [[disagrees]] zien?','Ruby denkt er anders over dan meneer Evans.','Ruby is het met meneer Evans eens.','Ruby weet het niet.','Ruby is de juf.'],
  ['kritisch','Geeft de schrijver zelf een mening?','Nee, de schrijver laat twee kanten zien en vraagt de lezer om een mening.','Ja, de schrijver is voor huiswerk.','Ja, de schrijver is tegen huiswerk.','Ja, de schrijver vindt dat Ruby gelijk heeft.'],
  ['hoofdzaak','Waar gaat deze tekst over?','twee meningen over het nut van huiswerk','hoe je huiswerk snel af hebt','de school van Ruby','een nieuwe website']]});
TEKSTE(6,{titel:'The secret note',fictie:true,tekst:['When Noor opened her desk on Monday morning, she found a small yellow note. It said: Meet me at the old oak tree at break. Come alone.','All morning Noor couldn\'t concentrate. Who wrote it? Was it a joke? At break she walked slowly to the oak tree at the end of the field. Nobody was there. Then she heard a quiet voice behind her. "Hi… I\'m Daniel. I\'m new. I didn\'t know how to ask if you want to be friends."','Noor laughed. "You could just say hello, you know!" From that day on, they sat together at lunch every day.'],vragen:[
  ['letterlijk','Wat stond er op het briefje?','Kom in de pauze naar de oude eik, alleen.','Je bent mijn beste vriendin.','Kom na school naar het veld.','Wil je mijn huiswerk maken?'],
  ['afleiden','Waarom kon Noor zich die ochtend niet goed concentreren?','Ze bleef denken aan het geheimzinnige briefje.','Ze was moe.','Ze had honger.','Ze was ziek.'],
  ['afleiden','Waarom schreef Daniel een briefje?','Hij was nieuw en verlegen en durfde het niet gewoon te vragen.','Hij wilde Noor bang maken.','Hij wilde een grap uithalen.','Hij was Noors oude vriend.'],
  ['afleiden','Hoe loopt het af?','Noor en Daniel worden vrienden.','Noor wordt boos op Daniel.','Daniel gaat naar een andere school.','Noor vertelt het aan de juf.'],
  ['hoofdzaak','Wat is het thema van het verhaal?','vriendschap en verlegenheid','een spannende schattenjacht','pesten op school','een ruzie in de pauze']]});

// ---------- Niveau 7 (klas 1) ----------
TEKSTE(7,{titel:'The four-day school week',tekst:['Imagine having a three-day weekend every week. At Hillside Academy, a secondary school in the south of England, this is now reality. Since September, pupils have had lessons from Monday to Thursday only, with slightly longer school days.','The head teacher, Mrs Collins, says the change was necessary because the school could not find enough teachers. "With a four-day week, working here is more attractive," she explains. "And on Fridays pupils can do sports, music or a part-time job."','Not everyone is happy, though. Some parents work on Fridays and have to find someone to look after their younger children. Others worry that pupils will spend their free day gaming instead of learning.','The school will look at the results after one year. If pupils do just as well in their exams, other schools may follow.'],vragen:[
  ['letterlijk','Waarom koos de school voor een vierdaagse schoolweek?','De school kon niet genoeg leraren vinden.','De leerlingen wilden het.','Het was goedkoper.','De ouders vroegen erom.'],
  ['afleiden','Wat ruilen de leerlingen in voor hun vrije vrijdag?','iets langere schooldagen','minder vakantie','meer huiswerk','lessen op zaterdag'],
  ['hoofdzaak','Wat doet alinea 3?','Ze noemt nadelen en zorgen.','Ze geeft voordelen.','Ze geeft de conclusie.','Ze stelt de school voor.'],
  ['verbanden','[[Not everyone is happy, though.]] Wat geeft [[though]] hier aan?','een tegenstelling met wat ervoor staat','een oorzaak','een voorbeeld','een opsomming'],
  ['kritisch','Wat is het standpunt van de schrijver?','De schrijver geeft geen eigen mening, maar laat voor- en nadelen zien.','De schrijver is voor de vierdaagse week.','De schrijver is tegen de vierdaagse week.','De schrijver vindt dat ouders moeten stoppen met werken.']]});
TEKSTE(7,{titel:'Review: Starfall (video game)',tekst:['Starfall is the new space adventure from the makers of Ocean Quest, and I have been playing it all week. You are a young pilot who has to save a planet from a mysterious storm.','The good news first: the game looks fantastic. The planets are colourful and the music is exciting. The missions are varied, too: one moment you are racing through an asteroid field, the next you are solving puzzles in an alien city.','However, the game has some problems. The story is quite short – I finished it in about eight hours – and the controls are difficult at the beginning. Also, at £49.99 it is not cheap.','Overall, Starfall is a lot of fun, especially if you like space and puzzles. I give it four stars out of five.'],vragen:[
  ['letterlijk','Wat is de opdracht van de speler in Starfall?','een planeet redden van een mysterieuze storm','een schat vinden onder water','een race winnen','een stad bouwen'],
  ['letterlijk','Welk nadeel noemt de schrijver?','Het verhaal is vrij kort.','De muziek is saai.','De planeten zijn lelijk.','Er zijn geen puzzels.'],
  ['verbanden','Met welk woord begint de schrijver over de nadelen?','[[However]]','[[First]]','[[Also]]','[[Overall]]'],
  ['kritisch','Wat is de mening van de schrijver over Starfall?','vooral positief, maar met een paar nadelen','heel negatief','neutraal, geen mening','alleen positief'],
  ['hoofdzaak','Wat is de functie van de laatste alinea?','Ze geeft het eindoordeel.','Ze vertelt het verhaal van de game.','Ze noemt de prijs.','Ze beschrijft de besturing.']]});
TEKSTE(7,{titel:'The new kid',fictie:true,tekst:['Everybody stared when Ollie walked into the classroom on his first day. He was wearing a bright orange jacket, and his hair was green.','"Nice hair," said Ryan, and a few boys laughed. Ollie just smiled. "Thanks. My sister did it. She wants to be a hairdresser."','At lunch, Ollie sat alone. Amira, who sat next to him in maths, hesitated for a moment. Then she picked up her tray and walked over. "Can I sit here?"','By the end of the week, half the class wanted to know where Ollie had bought his jacket. Ryan was the first to ask.'],vragen:[
  ['afleiden','Hoe bedoelde Ryan [[Nice hair]] waarschijnlijk?','spottend: hij wilde Ollie belachelijk maken','als echt compliment','als vraag','als grap over zichzelf'],
  ['afleiden','Hoe reageert Ollie op het lachen?','rustig en zelfverzekerd','boos','verdrietig','verlegen'],
  ['afleiden','Waarom twijfelt Amira even voordat ze naar Ollie loopt?','Het is spannend om bij de nieuwe jongen te gaan zitten waar anderen om lachten.','Ze heeft geen honger.','Ze kent Ollie al.','Ze mag niet van de juf.'],
  ['afleiden','Wat zegt het einde over Ryan?','Ook Ryan vindt Ollie eigenlijk stoer.','Ryan blijft Ollie pesten.','Ryan wil ook groen haar.','Ryan gaat naar een andere klas.'],
  ['hoofdzaak','Wat is de boodschap van het verhaal?','Wie zichzelf durft te zijn, wint vaak respect.','Je moet nooit opvallende kleren dragen.','Nieuwe leerlingen hebben het altijd moeilijk.','Kappers verdienen veel geld.']]});

// ---------- Niveau 8 (klas 2) ----------
TEKSTE(8,{titel:'Fast fashion: the true cost of a cheap T-shirt',tekst:['A T-shirt for three pounds sounds like a bargain. But who really pays for it? According to the United Nations, the fashion industry is responsible for around 8 to 10 per cent of global greenhouse gas emissions – more than international flights and shipping combined.','Producing clothes also uses enormous amounts of water. It can take about 2,700 litres to make a single cotton T-shirt: the amount of water one person drinks in two and a half years. On top of that, many of the people who make our clothes work long hours for very low wages.','Because clothes are so cheap, we buy more and more of them and wear them less and less. Many items end up in landfill after being worn only a few times.','So what can you do? Buy fewer clothes and choose quality. Swap clothes with friends, shop second-hand, or repair what you have. As one designer put it: "The most sustainable piece of clothing is the one already in your wardrobe."'],vragen:[
  ['letterlijk','Hoeveel water kan er nodig zijn voor één katoenen T-shirt?','ongeveer 2700 liter','ongeveer 27 liter','ongeveer 270 liter','ongeveer 27.000 liter'],
  ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Goedkope kleding heeft hoge kosten voor het milieu en voor mensen.','Katoenen T-shirts zijn het best.','Vliegen is slechter dan kleding kopen.','Je moet nooit meer kleding kopen.'],
  ['verbanden','Wat is de functie van alinea 4?','Ze geeft oplossingen voor het probleem.','Ze geeft nog meer cijfers over het probleem.','Ze vertelt de geschiedenis van de mode.','Ze geeft een tegenargument.'],
  ['verbanden','[[Because clothes are so cheap, we buy more and more of them…]] Welk verband staat hier?','oorzaak en gevolg','tegenstelling','voorbeeld','vergelijking'],
  ['kritisch','Waarom noemt de schrijver cijfers van de Verenigde Naties?','om de bewering betrouwbaarder te maken','om de tekst grappiger te maken','om reclame te maken','om de lezer te laten twijfelen'],
  ['kritisch','Welke houding heeft de schrijver tegenover fast fashion?','kritisch','enthousiast','neutraal','onverschillig']]});
TEKSTE(8,{titel:'Message from the youth centre',tekst:['Hi everyone! 👋','As some of you already know, the youth centre will be closed for repairs from 1 to 21 July. The roof has been leaking since the big storm in May, and it is finally being fixed.','Don\'t worry – the summer programme will still go ahead! For three weeks, all activities will take place in the sports hall of Westfield School, just around the corner. The football tournament has moved to Saturday 12 July because the hall is not available on the 5th.','Please note that the hall closes at 9 p.m., so evening sessions will finish an hour earlier than usual.','Questions? Reply to this message or ask Jamie at the reception.','See you soon!'],vragen:[
  ['letterlijk','Waarom gaat het jongerencentrum dicht?','Het dak lekt en wordt gerepareerd.','Er zijn te weinig jongeren.','Het is zomervakantie.','Er komt een nieuwe sporthal.'],
  ['letterlijk','Wanneer is het voetbaltoernooi nu?','op zaterdag 12 juli','op 5 juli','op 1 juli','op 21 juli'],
  ['afleiden','Hoe laat eindigen de avondactiviteiten normaal?','om 10 uur','om 9 uur','om 8 uur','om 11 uur'],
  ['hoofdzaak','Wat is het belangrijkste nieuws?','Het zomerprogramma gaat door, maar drie weken op een andere plek.','Het zomerprogramma gaat niet door.','Er komt een nieuw voetbalteam.','Jamie werkt bij de receptie.'],
  ['kritisch','Welke toon heeft het bericht?','vriendelijk en geruststellend','boos','zakelijk en streng','verdrietig']]});
TEKSTE(8,{titel:'The last match',fictie:true,tekst:['Two minutes to go, and the score was 1–1. If Riverside won this match, they would be champions for the first time in twenty years. Jayden had the ball on the left wing. He could hear his dad shouting from the side of the pitch.','He looked up. In front of the goal, Kofi was completely free, waving his arms. But Jayden had scored in every match this season, and the scouts from the city club were watching. This was his chance.','He hesitated for a split second. Then he passed the ball.','Kofi\'s shot flew into the top corner. The crowd went wild. Later, in the changing room, the coach put his hand on Jayden\'s shoulder. "That," he said quietly, "is why the scouts want to talk to you."'],vragen:[
  ['letterlijk','Wat stond er op het spel?','Riverside kon voor het eerst in twintig jaar kampioen worden.','Jayden kon zijn laatste wedstrijd ooit spelen.','Kofi mocht naar een andere club.','De coach zou ontslagen worden.'],
  ['afleiden','Waarom twijfelt Jayden even?','Hij wil zelf scoren omdat de scouts kijken.','Hij is moe.','Hij ziet Kofi niet.','Hij is geblesseerd.'],
  ['afleiden','Waarom willen de scouts met Jayden praten, volgens de coach?','Omdat hij een teamspeler is die de juiste keuze maakt.','Omdat hij elke wedstrijd scoort.','Omdat zijn vader zo hard schreeuwt.','Omdat hij de snelste speler is.'],
  ['verbanden','[[He hesitated for a split second. Then he passed the ball.]] Waarom zijn deze zinnen zo kort?','om de spanning van het moment te laten voelen','omdat de schrijver haast had','omdat het niet belangrijk is','om het verhaal grappig te maken'],
  ['hoofdzaak','Wat is het thema van het verhaal?','samen winnen is belangrijker dan zelf de held zijn','voetbal is een gevaarlijke sport','vaders moeten stil zijn langs de lijn','scouts zijn oneerlijk']]});

// ===== Engels voor Nederlanders: de valkuilen waar Nederlandstalige leerlingen het vaakst in trappen (stap 2, 10-12-2026) =====
// Bron: de fouten van Nederlandstalige leerlingen in het Cambridge Learner Corpus (voorzetsels, present perfect en verleden tijd,
// verwarde woordparen, spelling), aangevuld met bekende overdracht uit het Nederlands (woordvolgorde, do-vragen, -ing).
// Elke foute keuze heeft eigen uitleg: welke Nederlandse gewoonte erachter zit en hoe het in het Engels moet.
PE({id:'G6.nl-vragen',niv:6,dom:'G',sub:'zinsbouw',naam:'Engels voor Nederlanders: vragen en ontkennen met do',optEN:true,opdracht:'Welke zin is goed Engels?',
  uitleg:'In het Nederlands zet je het werkwoord vooraan: "Speel jij voetbal?" In het Engels heb je bij de meeste werkwoorden do of does nodig: [[Do you play football?]] Ontkennen gaat ook met do: [[I don\'t like fish.]] Alleen bij be, can, have got en must hoeft het niet.'},[
  'Welke vraag is goed?|Do you like pizza?|Like you pizza?§Zo zeg je het in het Nederlands (Vind jij…). In het Engels begint de vraag met Do.|You like pizza?§Zonder Do is het geen nette vraag. Zet Do vooraan.',
  'Welke vraag is goed?|Does she live in Leeds?|Lives she in Leeds?§Werkwoord vooraan is Nederlands. Engels: Does she live…?|Does she lives in Leeds?§Na does staat het werkwoord zonder -s: live.',
  'Welke zin is goed?|I don\'t like fish.|I like not fish.§Not achter het werkwoord is Nederlands (Ik lust geen…). In het Engels: don\'t + werkwoord.|I not like fish.§Je hebt don\'t nodig: I don\'t like fish.',
  'Welke zin is goed?|He doesn\'t play tennis.|He plays not tennis.§In het Engels ontken je met doesn\'t + werkwoord: he doesn\'t play.|He doesn\'t plays tennis.§Na doesn\'t geen -s meer: play.',
  'Welke vraag is goed?|Where do you live?|Where live you?§Dat is de Nederlandse volgorde (Waar woon jij?). Engels: Where do you live?|Where you live?§Je mist do: Where do you live?',
  'Welke vraag is goed?|What did you do yesterday?|What did you yesterday?§Je mist het hoofdwerkwoord do: What did you do?|What do you did yesterday?§Did is al de verleden tijd. Daarna komt het hele werkwoord: did you do.',
  'Welke vraag is goed?|Can you swim?|Do you can swim?§Bij can gebruik je geen do. Zet can vooraan: Can you swim?|Can you to swim?§Na can komt het werkwoord zonder to.',
  'Welke vraag is goed?|Are you hungry?|Do you are hungry?§Bij be (am, is, are) gebruik je geen do. Zet are vooraan: Are you hungry?|Have you hungry?§Honger hebben is in het Engels be hungry: Are you hungry?',
  'Welke zin is goed?|I didn\'t see him.|I saw him not.§Zo zou je het in het Nederlands zeggen. Engels: didn\'t + werkwoord.|I didn\'t saw him.§Na didn\'t komt het hele werkwoord: see, niet saw.',
  'Welke vraag is goed?|How old are you?|How old have you?§Je leeftijd heb je niet in het Engels, je bent het: How old are you?|How much years are you?§Zo vraag je niet naar leeftijd. Gebruik How old are you?'
]);
PE({id:'G7.nl-woordvolgorde',niv:7,dom:'G',sub:'zinsbouw',naam:'Engels voor Nederlanders: woordvolgorde',optEN:true,opdracht:'Welke zin is goed Engels?',
  uitleg:'In het Nederlands schuift het werkwoord naar voren als de zin met iets anders begint: "Morgen ga ik naar Londen." In het Engels blijft de volgorde onderwerp + werkwoord: [[Tomorrow I am going to London.]] En de tijd staat meestal achteraan: [[I play football on Saturday.]]'},[
  'Welke zin is goed?|Yesterday I went to the cinema.|Yesterday went I to the cinema.§Dit is de Nederlandse volgorde (Gisteren ging ik). In het Engels: eerst I, dan went.|I went yesterday to the cinema.§Yesterday staat niet tussen werkwoord en plaats. Zet hem vooraan of achteraan.',
  'Welke zin is goed?|On Saturday we play football.|On Saturday play we football.§Na On Saturday blijft de volgorde in het Engels: we play.|On Saturday we football play.§Het werkwoord staat in het Engels niet achteraan. We play football.',
  'Welke zin is goed?|I think that he is ill.|I think that he ill is.§Achteraan het werkwoord is Nederlandse bijzin-volgorde. Engels: that he is ill.|I think that is he ill.§Na that komt gewoon onderwerp + werkwoord: he is.',
  'Welke zin is goed?|I often go to the beach.|I go often to the beach.§Woordjes als often, always en never staan vóór het hoofdwerkwoord: I often go.|Often go I to the beach.§Dit is de Nederlandse volgorde. In het Engels: I often go.',
  'Welke zin is goed?|She is always late.|She always is late.§Bij be staat always erachter: she is always late.|Always she is late.§Always staat bij be achter het werkwoord: she is always late.',
  'Welke zin is goed?|Because it was raining, we stayed at home.|Because it was raining, stayed we at home.§Na de bijzin blijft de volgorde in het Engels: we stayed.|Because it raining was, we stayed at home.§Het werkwoord staat in het Engels niet achteraan in de bijzin.',
  'Welke zin is goed?|I have never been to Spain.|I have been never to Spain.§Never staat tussen have en been: I have never been.|I never have been to Spain.§Never staat na have: I have never been.',
  'Welke zin is goed?|I can speak English very well.|I can very well speak English.§Very well staat achter het voorwerp: speak English very well.|I can speak very well English.§Zet very well achteraan: speak English very well.',
  'Welke zin is goed?|We go swimming every Sunday.|We go every Sunday swimming.§Tijd achteraan: we go swimming every Sunday.|Every Sunday go we swimming.§Dit is de Nederlandse volgorde. Engels: Every Sunday we go swimming.',
  'Welke zin is goed?|Do you know where she lives?|Do you know where does she live?§In een vraag binnen een zin gebruik je geen does: where she lives.|Do you know where lives she?§Na where komt gewoon onderwerp + werkwoord: where she lives.'
]);
POE({id:'G7.nl-voorzetsels',niv:7,dom:'G',sub:'woordsoorten',naam:'Engels voor Nederlanders: voorzetsels',optEN:true,opdracht:'Welk voorzetsel is goed?',
  uitleg:'Voorzetsels zijn de grootste valkuil voor Nederlanders: ze lijken op het Nederlands, maar vaak net niet. Leer ze vast met het woord erbij: [[on Monday]], [[in July]], [[at night]], [[good at]], [[afraid of]], [[depend on]], [[listen to]], [[wait for]].'},[
  'My birthday is ___ Monday.|on|in§In is voor maanden en jaren (in July). Voor dagen gebruik je on.|at§At gebruik je voor tijden (at six). Voor dagen: on Monday.',
  'School starts ___ September.|in|on§On is voor dagen en datums. Voor maanden: in September.|at§At is voor kloktijden. Voor maanden: in September.',
  'I don\'t like walking alone ___ night.|at|in§In het Nederlands zeg je \'s nachts of in de nacht, maar in het Engels is het vast: at night.|on§Vaste combinatie: at night.',
  'She is very good ___ maths.|at|in§Goed in is in het Nederlands in, maar in het Engels good at.|on§Vaste combinatie: good at.',
  'I\'m afraid ___ spiders.|of|for§Bang voor is in het Engels afraid of.|from§Vaste combinatie: afraid of.',
  'It depends ___ the weather.|on|of§In het Nederlands afhankelijk van, maar in het Engels depend on.|from§Vaste combinatie: depend on.',
  'Listen ___ the teacher.|to|at§Luisteren naar is in het Engels listen to.|on§Vaste combinatie: listen to.',
  'We\'re waiting ___ the bus.|for|on§Wachten op is in het Engels wait for.|at§Wait at gebruik je voor een plek (wait at the bus stop). Wachten op iets: wait for.',
  'I\'m interested ___ history.|in|for§Geïnteresseerd in is in het Engels ook in: interested in.|on§Vaste combinatie: interested in.',
  'He arrived ___ the station at ten.|at|on§Aankomen op een plek: arrive at (een gebouw, station) of arrive in (een stad of land).|to§Arrive to bestaat niet. Je zegt arrive at the station.',
  'This book is different ___ that one.|from|with§Different with is geen vaste combinatie. Gebruik different from.|of§Het Nederlandse anders dan wordt in het Engels different from.',
  'Thanks ___ your help!|for|of§Bedankt voor is in het Engels thanks for.|to§Thanks to betekent dankzij. Bedankt voor: thanks for.'
]);
POE({id:'W8.nl-verwarwoorden',niv:8,dom:'W',sub:'valkuilen',naam:'Engels voor Nederlanders: woorden die je snel verwart',optEN:true,opdracht:'Welk woord past?',
  uitleg:'Deze woordparen gaan bij Nederlandse leerlingen het vaakst mis: live (wonen, leven) en life (het leven), to en too (ook, te), then (dan, toen) en than (dan bij vergelijken), lend (uitlenen) en borrow (lenen van), make en do, say en tell, learn en teach.'},[
  'I want to ___ in a big city one day.|live|life§Life is een zelfstandig naamwoord (het leven). Na to komt een werkwoord: live.|lives§Na to komt het werkwoord zonder -s: live.',
  'She has had an amazing ___.|life|live§Live is een werkwoord (wonen, leven). Het leven is life.|living§Living kan ook, maar bij an amazing hoort het zelfstandig naamwoord life.',
  'This tea is ___ hot. I can\'t drink it.|too|to§To is naar of te (voor een werkwoord). Te heet is too hot.|two§Two is het getal 2.',
  'I like pizza, and my sister likes it ___.|too|to§To is naar. Ook is too.|two§Two is het getal 2.',
  'My brother is taller ___ me.|than|then§Then is dan in de betekenis van daarna of toen. Bij vergelijken gebruik je than.|as§As gebruik je in as tall as. Na een vergrotende trap (bigger, taller) gebruik je than.',
  'First we had dinner, and ___ we watched a film.|then|than§Than gebruik je alleen bij vergelijken (bigger than). Daarna is then.|that§That is dat of die, niet daarna.',
  'Can I ___ your pen, please?|borrow|lend§Lend is uitlenen aan iemand. Iets lenen van iemand is borrow.|rent§Rent is huren, met geld.',
  'Can you ___ me your pen, please?|lend|borrow§Borrow is lenen van iemand. Iets uitlenen aan iemand is lend: lend me your pen.|loan§Loan gebruik je vooral bij geld van een bank.',
  'Don\'t forget to ___ your homework.|do|make§Huiswerk maken is in het Engels do your homework.|take§Vaste combinatie: do your homework.',
  'I always ___ mistakes in my spelling.|make|do§Fouten maken is in het Engels make mistakes.|have§Vaste combinatie: make mistakes.',
  'Can you ___ me the time, please?|tell|say§Na say komt geen persoon direct. Iemand iets vertellen is tell: tell me.|speak§Speak is spreken of praten, niet iemand iets vertellen.',
  'My mum ___ me how to swim.|taught|learned§Learn is zelf leren. Iemand iets leren is teach (taught).|studied§Study is studeren of leren voor school.',
  'Be careful, don\'t ___ your keys.|lose|loose§Loose betekent los of wijd (loose trousers). Kwijtraken is lose.|miss§Miss is missen (de bus missen). Kwijtraken is lose.',
  'Can you ___ the lights off?|turn|make§Het licht uitdoen is turn off.|do§Vaste combinatie: turn off the lights.'
]);
PE({id:'G8.nl-perfect',niv:8,dom:'G',sub:'werkwoorden',naam:'Engels voor Nederlanders: since, for en de present perfect',optEN:true,opdracht:'Welke zin is goed Engels?',
  uitleg:'In het Nederlands zeg je "Ik woon hier al drie jaar". In het Engels gebruik je dan de present perfect, omdat het in het verleden begon en nu nog zo is: [[I have lived here for three years.]] For gebruik je voor een periode (for three years), since voor een beginpunt (since 2020). Gebeurde het op een afgelopen moment (yesterday, in 2019)? Dan de past simple: [[I visited London in 2019.]]'},[
  'Welke zin is goed?|I have lived here for three years.|I live here for three years.§Nederlands: Ik woon hier al drie jaar. In het Engels zeg je I have lived, want het begon in het verleden en duurt nog.|I lived here since three years.§Bij een periode gebruik je for, niet since. En het duurt nog: have lived.',
  'Welke zin is goed?|She has been ill since Monday.|She is ill since Monday.§Het begon maandag en duurt nog: has been.|She has been ill for Monday.§Monday is een beginpunt, dus since.',
  'Welke zin is goed?|We have known each other since 2015.|We know each other since 2015.§Het duurt nog sinds 2015: have known.|We have known each other for 2015.§2015 is een beginpunt: since 2015.',
  'Welke zin is goed?|I visited London last year.|I have visited London last year.§Last year is een afgelopen tijd. Dan gebruik je de past simple: visited.|I have been visit London last year.§Gebruik de past simple: I visited.',
  'Welke zin is goed?|Have you ever been to Italy?|Have you ever be to Italy?§Na have komt het voltooid deelwoord: been.|Did you ever be in Italy?§Did + be bestaat zo niet. Vraag je naar ervaringen in je hele leven, dan gebruik je de present perfect: Have you ever been?',
  'Welke zin is goed?|I have just finished my homework.|I just finish my homework.§Net klaar is present perfect: I have just finished.|I have just finish my homework.§Na have komt het voltooid deelwoord: finished.',
  'Welke zin is goed?|How long have you had your dog?|How long do you have your dog?§Hoe lang heb je hem al? Het duurt nog, dus have you had.|How long did you have your dog?§Did gebruik je als het voorbij is. Je hebt de hond nog: have you had.',
  'Welke zin is goed?|He has worked here for two months.|He works here since two months.§Een periode krijgt for, en het duurt nog: has worked.|He has worked here since two months.§Two months is een periode: for two months.',
  'Welke zin is goed?|I saw that film yesterday.|I have seen that film yesterday.§Yesterday is voorbij: past simple, I saw.|I have saw that film yesterday.§Saw is de verleden tijd. Bij yesterday is het gewoon I saw.',
  'Welke zin is goed?|We have been friends for ages.|We are friends for ages.§Het duurt al heel lang en nog steeds: have been.|We were friends since ages.§Het duurt nog, dus present perfect, en een periode krijgt for.'
]);
PE({id:'G9.nl-ing',niv:9,dom:'G',sub:'werkwoorden',naam:'Engels voor Nederlanders: wanneer wel en geen -ing',optEN:true,opdracht:'Welke zin is goed Engels?',
  uitleg:'Nederlanders gebruiken -ing vaak te veel. Werkwoorden die een toestand of gevoel uitdrukken (know, like, want, need, understand, believe, belong) krijgen geen -ing: [[I know]], niet I am knowing. Na enjoy, finish, mind en avoid komt wel -ing: [[I enjoy swimming.]] Na want, decide, hope en plan komt to: [[I want to go.]]'},[
  'Welke zin is goed?|I know the answer.|I am knowing the answer.§Know is een toestand: daar zet je geen -ing achter.|I am know the answer.§Am + know klopt niet. Gewoon: I know.',
  'Welke zin is goed?|I want to go home.|I want going home.§Na want komt to + werkwoord: want to go.|I am wanting to go home.§Want is een gevoel: geen -ing. I want to go.',
  'Welke zin is goed?|I enjoy swimming.|I enjoy to swim.§Na enjoy komt een werkwoord met -ing: enjoy swimming.|I enjoy swim.§Na enjoy komt -ing: swimming.',
  'Welke zin is goed?|This bag belongs to me.|This bag is belonging to me.§Belong (van iemand zijn) is een toestand: geen -ing.|This bag belongs from me.§Van iemand zijn is belong to.',
  'Welke zin is goed?|Do you mind waiting?|Do you mind to wait?§Na mind komt -ing: mind waiting.|Do you mind wait?§Na mind komt -ing: waiting.',
  'Welke zin is goed?|I don\'t understand this word.|I am not understanding this word.§Understand is een toestand: geen -ing.|I not understand this word.§Ontkennen met don\'t: I don\'t understand.',
  'Welke zin is goed?|She has finished reading the book.|She has finished to read the book.§Na finish komt -ing: finished reading.|She has finished read the book.§Na finish komt -ing: reading.',
  'Welke zin is goed?|We decided to stay at home.|We decided staying at home.§Na decide komt to + werkwoord: decided to stay.|We were deciding stay at home.§Na decide komt to + werkwoord: decided to stay.',
  'Welke zin is goed?|I need a new phone.|I am needing a new phone.§Need is een toestand: geen -ing.|I need to a new phone.§Na need komt hier gewoon een zelfstandig naamwoord: need a new phone.',
  'Welke zin is goed?|Look! It is raining.|Look! It rains.§Iets wat nu bezig is: present continuous, it is raining.|Look! It raining.§Je mist is: it is raining.'
]);

// ===== Kijk- en luistertoetsen per leerjaar (Sander 10-12-2026, stap 1 van "Engels volledig") =====
// Opgezet zoals de kijk- en luistertoetsen van Cito (schoolexamen vo) en de luisterdelen van Cambridge (Key, Preliminary, First):
// fragmenten met één of meer sprekers, elk fragment hoor je twee keer, vooraf lees je de vragen.
// Verschillende stemmen en accenten (Brits, Amerikaans, Australisch, Indiaas Engels): kerndoel 34A (taalvariëteiten, Engels als wereldtaal).
// Alleen gegevens (geen andere code nodig): tools/stem/luistertoets.mjs leest dit bestand om alle regels op te nemen.
//
// toets:     {id, naam, voor, klassen:[S.klas-patronen], niv, ref, taal (taal van de vragen), tempo (spreektempo opname), fragmenten}
// fragment:  {titel, beeld, situatie (Nederlands), wie:{Naam:stemcode}, tekst:'Naam: regel\nNaam: regel', vragen}
// vraag:     {v, o:[goed, fout, fout(, fout)], s:vaardigheid, u:uitleg}  of open: {v, a:[goede antwoorden], s, u}
// vaardigheid: detail (informatie), getal (getallen, tijden, prijzen), hoofd (waar gaat het over), bedoeling (mening, gevoel, toon), afleiden (combineren, niet letterlijk)
const LT_STEMMEN = {
  gbV:'en-GB-Chirp3-HD-Aoede', gbV2:'en-GB-Chirp3-HD-Kore', gbM:'en-GB-Chirp3-HD-Charon', gbM2:'en-GB-Chirp3-HD-Puck',
  usV:'en-US-Chirp3-HD-Leda', usM:'en-US-Chirp3-HD-Fenrir', auV:'en-AU-Chirp3-HD-Zephyr', auM:'en-AU-Chirp3-HD-Orus',
  inV:'en-IN-Chirp3-HD-Despina', inM:'en-IN-Chirp3-HD-Iapetus'
};
const LT_ACCENT = {gb:'Brits Engels', us:'Amerikaans Engels', au:'Australisch Engels', in:'Indiaas Engels'};
const LT_VAARDIGHEDEN = {
  detail:{naam:'Informatie opzoeken',tip:'Lees vooraf de vraag en onthoud de sleutelwoorden. Let op: vaak hoor je eerst een fout antwoord en daarna het goede ("No, wait…", "Actually…").'},
  getal:{naam:'Getallen, tijden en prijzen',tip:'Schrijf getallen en tijden meteen op terwijl je luistert. Let op het verschil tussen fifteen (15) en fifty (50), en reken zo nodig na (twee kaartjes van 8 pond = 16 pond).'},
  hoofd:{naam:'Waar gaat het over?',tip:'Let niet alleen op één zin. Vraag je na het eerste luisteren af: wat is het onderwerp van het hele fragment? Het begin en het eind helpen vaak.'},
  bedoeling:{naam:'Mening, gevoel en toon',tip:'Let op hoe iemand iets zegt en op woorden als actually, I\'m afraid, to be honest, I still don\'t… Die laten zien wat iemand echt vindt.'},
  afleiden:{naam:'Combineren en afleiden',tip:'Het antwoord staat niet letterlijk in de tekst. Combineer twee dingen die je hoort, of bedenk wat de spreker bedoelt.'}
};
const LUISTERTOETSEN = [
// ---------- groep 3 en 4 (pre-A1): kort, plaatjes kiezen ----------
{id:'g34',naam:'Luisterspel groep 3 en 4',voor:'Groep 3 en 4',klassen:['groep 3','groep 4'],niv:2,ref:'pre-A1',taal:'nl',tempo:.8,fragmenten:[
 {titel:'Mijn lievelingskleur',beeld:'🎨',situatie:'Tom vertelt over kleuren.',wie:{Tom:'gbM2'},tekst:"Tom: Hello! I'm Tom. I like red and blue. But my favourite colour is green.",
  vragen:[{v:'Wat is de lievelingskleur van Tom?',o:['🟩 groen','🟥 rood','🟦 blauw'],s:'detail',u:'Tom zegt: my favourite colour is green. Rood en blauw vindt hij ook leuk, maar groen is zijn lievelingskleur.'}]},
 {titel:'Mijn huisdier',beeld:'🐾',situatie:'Lily vertelt over haar huisdier.',wie:{Lily:'gbV'},tekst:"Lily: I have a pet. It is small and white. It is not a cat. It is a rabbit!",
  vragen:[{v:'Welk huisdier heeft Lily?',o:['🐰 een konijn','🐱 een kat','🐶 een hond'],s:'detail',u:'It is not a cat. It is a rabbit: het is geen kat, het is een konijn.'}]},
 {titel:'Tellen',beeld:'🍎',situatie:'De juf telt appels.',wie:{Teacher:'gbV2'},tekst:"Teacher: How many apples? One, two, three, four, five. Five apples!",
  vragen:[{v:'Hoeveel appels zijn er?',o:['5','4','3'],s:'getal',u:'De juf telt tot five: vijf appels.'}]},
 {titel:'Honger',beeld:'🍌',situatie:'Mama vraagt of Sam honger heeft.',wie:{Mum:'gbV2',Sam:'gbM2'},tekst:"Mum: Sam, are you hungry? Do you want a banana?\nSam: No, thank you. Can I have an apple, please?\nMum: Yes, here you are.",
  vragen:[{v:'Wat krijgt Sam?',o:['🍎 een appel','🍌 een banaan','🥪 een boterham'],s:'detail',u:'Sam wil geen banaan (No, thank you). Hij vraagt om een appel: Can I have an apple, please?'}]},
 {titel:'Het weer',beeld:'🌤️',situatie:'Papa kijkt naar buiten.',wie:{Dad:'gbM'},tekst:"Dad: Look outside, Lily. It isn't raining today. The sun is shining! Let's go to the park.",
  vragen:[{v:'Wat voor weer is het?',o:['☀️ de zon schijnt','🌧️ het regent','❄️ het sneeuwt'],s:'detail',u:'It isn\'t raining: het regent niet. The sun is shining: de zon schijnt.'}]},
 {titel:'Mijn verjaardag',beeld:'🎂',situatie:'Ben is jarig.',wie:{Ben:'gbM2'},tekst:"Ben: Hi! I'm Ben. Today is my birthday. I am seven years old!",
  vragen:[{v:'Hoe oud is Ben?',o:['7','6','8'],s:'getal',u:'I am seven years old: ik ben zeven jaar.'}]},
 {titel:'Naar buiten',beeld:'🧥',situatie:'De juf zegt wat je moet aandoen.',wie:{Teacher:'gbV'},tekst:"Teacher: Put on your coat, please. And your hat. It's cold outside.",
  vragen:[{v:'Wat moet je aandoen?',o:['🧥 je jas en je muts','👟 je schoenen','🧤 je handschoenen'],s:'detail',u:'Coat is jas en hat is muts.'}]},
 {titel:'In de dierentuin',beeld:'🦓',situatie:'Een meisje ziet een dier in de dierentuin.',wie:{Girl:'gbV'},tekst:"Girl: At the zoo I see a big grey animal. It has big ears and a long nose. What is it?",
  vragen:[{v:'Welk dier ziet het meisje?',o:['🐘 een olifant','🦒 een giraf','🦁 een leeuw'],s:'afleiden',u:'Een groot grijs dier met grote oren en een lange neus: een olifant. Het woord elephant hoor je niet, je moet het zelf bedenken.'}]}
]},
// ---------- groep 5 (A1−) ----------
{id:'g5',naam:'Luistertoets groep 5',voor:'Groep 5',klassen:['groep 5'],niv:3,ref:'A1−',taal:'nl',tempo:.85,fragmenten:[
 {titel:'Een nieuwe klasgenoot',beeld:'🏫',situatie:'Kim praat met een nieuwe jongen in de klas.',wie:{Kim:'gbV',Ravi:'inM'},tekst:"Kim: Hi! Are you new in our class?\nRavi: Yes, I am. My name is Ravi.\nKim: Nice to meet you, Ravi. I'm Kim. Where are you from?\nRavi: I'm from India. But now I live in the Netherlands.\nKim: Cool! Do you like football?\nRavi: Yes, I love football. And cricket!",
  vragen:[{v:'Waar komt Ravi vandaan?',o:['uit India','uit Nederland','uit Engeland'],s:'detail',u:'I\'m from India: hij komt uit India. Nu woont hij in Nederland (now I live in the Netherlands).'},
   {v:'Welke sport vindt Ravi leuk, naast voetbal?',o:['cricket','tennis','hockey'],s:'detail',u:'Ravi zegt: I love football. And cricket!'}]},
 {titel:'Bij de ijswinkel',beeld:'🍦',situatie:'Een meisje koopt ijs.',wie:{Shopkeeper:'gbM',Girl:'gbV2'},tekst:"Shopkeeper: Hello. Can I help you?\nGirl: Yes, please. Two ice creams, please.\nShopkeeper: Chocolate or strawberry?\nGirl: One chocolate and one strawberry, please.\nShopkeeper: That's four pounds, please.",
  vragen:[{v:'Hoeveel ijsjes koopt het meisje?',o:['2','1','4'],s:'getal',u:'Two ice creams: twee ijsjes, één chocolade en één aardbei.'},
   {v:'Hoeveel moet ze betalen?',o:['4 pond','2 pond','14 pond'],s:'getal',u:'That\'s four pounds: vier pond.'}]},
 {titel:'Tom zijn week',beeld:'📅',situatie:'Mama vertelt wat Tom deze week doet.',wie:{Mum:'gbV2'},tekst:"Mum: Tom, on Monday you have swimming. On Wednesday you go to Grandma. And on Saturday you have football.",
  vragen:[{v:'Wanneer gaat Tom naar oma?',o:['woensdag','maandag','zaterdag'],s:'detail',u:'On Wednesday you go to Grandma: op woensdag. Maandag is zwemmen, zaterdag voetbal.'}]},
 {titel:'Waar is Max?',beeld:'🐕',situatie:'Een jongen zoekt zijn hond.',wie:{Boy:'gbM2'},tekst:"Boy: Help! I can't find my dog. His name is Max. He is brown with white ears. He is small.",
  vragen:[{v:'Hoe ziet Max eruit?',o:['bruin met witte oren','wit met bruine oren','zwart en groot'],s:'detail',u:'He is brown with white ears: bruin met witte oren. En hij is klein (small).'}]},
 {titel:'Wat eten we?',beeld:'🍝',situatie:'Papa vraagt wat Emma wil eten.',wie:{Dad:'gbM',Emma:'gbV'},tekst:"Dad: What do you want for dinner, Emma? Pizza or pasta?\nEmma: Pizza! No, wait. We had pizza on Friday. Pasta, please.",
  vragen:[{v:'Wat gaat Emma eten?',o:['pasta','pizza','patat'],s:'detail',u:'Eerst zegt Emma pizza, maar dan: No, wait. Pasta, please. Let op: het laatste antwoord telt.'}]},
 {titel:'Naar het museum',beeld:'🚌',situatie:'De juf vertelt over het uitje van morgen.',wie:{Teacher:'gbV2'},tekst:"Teacher: Listen, class. Tomorrow we go to the museum. The bus leaves at nine o'clock. Please be at school at half past eight.",
  vragen:[{v:'Waar gaat de klas morgen naartoe?',o:['naar het museum','naar de dierentuin','naar het zwembad'],s:'hoofd',u:'Tomorrow we go to the museum.'},
   {v:'Hoe laat moeten de kinderen op school zijn?',o:['half negen','negen uur','acht uur'],s:'getal',u:'Be at school at half past eight: half negen. Om negen uur vertrekt de bus.'}]}
]},
// ---------- groep 6 (A1−) ----------
{id:'g6',naam:'Luistertoets groep 6',voor:'Groep 6',klassen:['groep 6'],niv:4,ref:'A1−',taal:'nl',tempo:.88,fragmenten:[
 {titel:'Oma belt',beeld:'📞',situatie:'Sophie is jarig. Oma belt haar op.',wie:{Grandma:'gbV2',Sophie:'gbV'},tekst:"Grandma: Hello, Sophie! Happy birthday, darling!\nSophie: Thank you, Grandma!\nGrandma: What did you get for your birthday?\nSophie: I got a new bike from Mum and Dad. It's blue. And a book from my brother.\nGrandma: Lovely! Are you having a party?\nSophie: Yes, on Saturday. Six friends are coming.",
  vragen:[{v:'Wat kreeg Sophie van haar ouders?',o:['een fiets','een boek','een feestje'],s:'detail',u:'A new bike from Mum and Dad. Het boek kreeg ze van haar broer.'},
   {v:'Hoeveel vrienden komen er op het feest?',o:['6','7','10'],s:'getal',u:'Six friends are coming: zes vrienden.'}]},
 {titel:'De weg vragen',beeld:'🧭',situatie:'Een jongen vraagt de weg naar de bibliotheek.',wie:{Boy:'gbM2',Woman:'gbV2'},tekst:"Boy: Excuse me, where is the library?\nWoman: The library? Go straight on and take the second street on the left. It's next to the bank.",
  vragen:[{v:'Welke straat moet hij in?',o:['de tweede straat links','de eerste straat links','de tweede straat rechts'],s:'detail',u:'Take the second street on the left: de tweede straat links.'},
   {v:'Waar staat de bibliotheek?',o:['naast de bank','tegenover de bank','naast de school'],s:'detail',u:'It\'s next to the bank: naast de bank.'}]},
 {titel:'Het weerbericht',beeld:'🌦️',situatie:'Je hoort het weerbericht op de radio.',wie:{Radio:'gbM'},tekst:"Radio: Good morning! Here is the weather for today. In the morning it's cloudy. In the afternoon it's going to rain, so take an umbrella. Tomorrow will be sunny and warm.",
  vragen:[{v:'Wat moet je vandaag meenemen?',o:['een paraplu','een zonnebril','een muts'],s:'detail',u:'Take an umbrella: neem een paraplu mee, want het gaat regenen.'},
   {v:'Hoe is het weer morgen?',o:['zonnig en warm','bewolkt','regenachtig'],s:'detail',u:'Tomorrow will be sunny and warm. Bewolkt (cloudy) is het vanochtend.'}]},
 {titel:'Na school',beeld:'🎸',situatie:'De juf vraagt Jack wat hij na school doet.',wie:{Teacher:'gbV',Jack:'gbM2'},tekst:"Teacher: Jack, what do you do after school?\nJack: On Tuesday I go swimming, and on Thursday I play the guitar. I don't like football.",
  vragen:[{v:'Wat doet Jack op donderdag?',o:['gitaar spelen','zwemmen','voetballen'],s:'detail',u:'On Thursday I play the guitar. Zwemmen doet hij op dinsdag en voetbal vindt hij niet leuk.'}]},
 {titel:'Boodschappen',beeld:'🛒',situatie:'Mama vraagt of haar kind boodschappen wil doen.',wie:{Mum:'gbV2'},tekst:"Mum: Can you go to the shop for me? We need milk, eggs and bread. Oh, wait. We've got bread. Just milk and eggs, please.",
  vragen:[{v:'Wat moet het kind kopen?',o:['melk en eieren','melk, eieren en brood','brood en eieren'],s:'detail',u:'Eerst noemt mama ook brood, maar dan: We\'ve got bread. Just milk and eggs: alleen melk en eieren.'}]},
 {titel:'Van wie is dit?',beeld:'✏️',situatie:'De juf heeft een etui gevonden.',wie:{Teacher:'gbV',Girl:'gbV2'},tekst:"Teacher: Whose pencil case is this? It's green and it has stars on it.\nGirl: It's mine! Thank you, Miss.",
  vragen:[{v:'Hoe ziet de etui eruit?',o:['groen met sterren','groen met strepen','blauw met sterren'],s:'detail',u:'It\'s green and it has stars on it: groen met sterren.'}]}
]},
// ---------- groep 7 (A1) ----------
{id:'g7',naam:'Luistertoets groep 7',voor:'Groep 7',klassen:['groep 7'],niv:5,ref:'A1',taal:'nl',tempo:.9,fragmenten:[
 {titel:'Naar de bioscoop',beeld:'🎬',situatie:'Noah en Mia maken een afspraak.',wie:{Noah:'gbM2',Mia:'gbV'},tekst:"Noah: Hi Mia, do you want to go to the cinema on Saturday?\nMia: Saturday? I can't. I'm visiting my cousin. What about Sunday?\nNoah: Sunday is fine. The film starts at four o'clock.\nMia: Great. Shall we meet at the cinema at half past three?\nNoah: OK, see you then!",
  vragen:[{v:'Op welke dag gaan ze naar de bioscoop?',o:['zondag','zaterdag','vrijdag'],s:'detail',u:'Op zaterdag kan Mia niet. What about Sunday? Sunday is fine.'},
   {v:'Hoe laat begint de film? Typ de tijd, bijvoorbeeld 2:00.',a:['4:00','4.00','16:00','16.00','4','16','4 uur','vier uur'],s:'getal',u:'The film starts at four o\'clock: om vier uur. Om half vier spreken ze af.'},
   {v:'Waar spreken ze af?',o:['bij de bioscoop','bij Mia thuis','op het station'],s:'detail',u:'Shall we meet at the cinema: bij de bioscoop.'}]},
 {titel:'Vakantie in Spanje',beeld:'🏖️',situatie:'Ella uit Amerika vertelt over haar vakantie.',wie:{Ella:'usV'},tekst:"Ella: Last summer we went to Spain. We stayed in a small hotel near the beach. Every day I swam in the sea. The food was great, but my little brother only ate fries! On the last day it rained, so we went to a museum.",
  vragen:[{v:'Wat at haar broertje?',o:['alleen patat','alleen pizza','alleen vis'],s:'detail',u:'My little brother only ate fries. Fries is Amerikaans Engels voor patat (in Brits Engels: chips).'},
   {v:'Wat deden ze op de laatste dag?',o:['ze gingen naar een museum','ze zwommen in zee','ze gingen naar het strand'],s:'detail',u:'On the last day it rained, so we went to a museum.'}]},
 {titel:'Een mededeling op school',beeld:'📢',situatie:'De directeur doet een mededeling.',wie:{Headteacher:'gbM'},tekst:"Headteacher: Good morning, everyone. This is an announcement. Today there is no PE in the gym. The gym is closed, because there is water on the floor. PE is in the playground today. Please bring your trainers.",
  vragen:[{v:'Waarom is de gymzaal dicht?',o:['er ligt water op de vloer','het is er te koud','er is een feest'],s:'detail',u:'Because there is water on the floor.'},
   {v:'Waar is de gymles vandaag?',o:['op het schoolplein','in de gymzaal','in het klaslokaal'],s:'detail',u:'PE is in the playground today. Playground is schoolplein.'}]},
 {titel:'In de kledingwinkel',beeld:'👕',situatie:'Een jongen koopt een T-shirt.',wie:{Boy:'gbM2',Assistant:'gbV2'},tekst:"Boy: Excuse me, how much is this T-shirt?\nAssistant: The blue one is twelve pounds. The black one is fifteen.\nBoy: I'll take the blue one, please. Do you have it in medium?\nAssistant: Yes, here you are.",
  vragen:[{v:'Welk T-shirt koopt de jongen?',o:['het blauwe','het zwarte','het witte'],s:'detail',u:'I\'ll take the blue one: het blauwe.'},
   {v:'Hoeveel pond kost dat T-shirt? Typ het getal.',a:['12','twelve','twaalf'],s:'getal',u:'The blue one is twelve pounds. Het zwarte kost 15 pond.'}]},
 {titel:'Wist je dat?',beeld:'🐨',situatie:'Je hoort een stukje uit een kinderradioprogramma uit Australië.',wie:{Presenter:'auV'},tekst:"Presenter: Did you know? Koalas live in Australia. They sleep for about twenty hours a day! They eat the leaves of eucalyptus trees. Koalas are not bears. They carry their babies in a pouch, just like kangaroos.",
  vragen:[{v:'Hoeveel uur per dag slapen koala\'s ongeveer?',o:['20','12','2'],s:'getal',u:'About twenty hours a day: ongeveer twintig uur.'},
   {v:'Wat is waar over koala\'s?',o:['ze dragen hun baby in een buidel','het zijn beren','ze eten vis'],s:'detail',u:'They carry their babies in a pouch: in een buidel, net als kangoeroes. Koalas are not bears: het zijn geen beren.'}]}
]},
// ---------- groep 8 (A1, eind basisschool) ----------
{id:'g8',naam:'Luistertoets groep 8',voor:'Groep 8 · eind basisschool',klassen:['groep 8'],niv:6,ref:'A1',taal:'nl',tempo:.92,fragmenten:[
 {titel:'Open dag',beeld:'🏫',situatie:'Sam is op de open dag van een school in Engeland. Grace leidt hem rond.',wie:{Grace:'gbV2',Sam:'gbM2'},tekst:"Grace: Welcome to Northfield School. I'm Grace, I'm in Year 9. Let me show you around.\nSam: Thanks! How many students are there?\nGrace: About eight hundred. And there are fifty teachers.\nSam: Wow. What's your favourite subject?\nGrace: Science. We have a new lab with twenty computers. But I'm not very good at maths.",
  vragen:[{v:'Hoeveel leerlingen heeft de school ongeveer?',o:['800','50','20'],s:'getal',u:'About eight hundred: ongeveer achthonderd. Vijftig is het aantal leraren.'},
   {v:'Wat is het lievelingsvak van Grace?',o:['science (natuurwetenschappen)','wiskunde','informatica'],s:'detail',u:'My favourite subject? Science. In wiskunde (maths) is ze juist niet zo goed.'}]},
 {titel:'Op het station',beeld:'🚆',situatie:'Je hoort een omroepbericht op een station.',wie:{Announcer:'gbM'},tekst:"Announcer: The train to Manchester, leaving at ten fifteen from platform three, will now leave from platform five. The train is delayed. It will now leave at ten thirty. We are sorry for the delay.",
  vragen:[{v:'Van welk perron vertrekt de trein nu? Typ het getal.',a:['5','five','vijf'],s:'getal',u:'Will now leave from platform five. Perron 3 was het oude perron.'},
   {v:'Hoe laat vertrekt de trein nu?',o:['10.30 uur','10.15 uur','10.50 uur'],s:'getal',u:'It will now leave at ten thirty: 10.30 uur.'}]},
 {titel:'In het restaurant',beeld:'🍕',situatie:'Een meisje bestelt eten in een restaurant in Amerika.',wie:{Waiter:'usM',Girl:'gbV'},tekst:"Waiter: Hi there! Are you ready to order?\nGirl: Yes. Can I have a cheese pizza, please?\nWaiter: Sure. Anything to drink?\nGirl: An orange juice, please.\nWaiter: Small or large pizza?\nGirl: Small, please. I'm not very hungry.",
  vragen:[{v:'Welke pizza bestelt ze?',o:['een kleine kaaspizza','een grote kaaspizza','een kleine pizza met ham'],s:'detail',u:'A cheese pizza, en daarna: Small, please.'},
   {v:'Waarom kiest ze een kleine pizza?',o:['ze heeft niet zo veel honger','die is goedkoper','ze moet snel weg'],s:'detail',u:'I\'m not very hungry: ik heb niet zo veel honger.'}]},
 {titel:'Een voicemail',beeld:'📱',situatie:'Jake spreekt een bericht in voor zijn vriend Oliver.',wie:{Jake:'gbM2'},tekst:"Jake: Hi Oliver, it's Jake. It's about our history project. I can't come to your house tomorrow, because I have to go to the dentist. Can we work on it on Thursday after school? Call me back, OK? Bye!",
  vragen:[{v:'Waarom belt Jake?',o:['om de afspraak te verzetten','om Oliver uit te nodigen voor een feest','om te vragen wat het huiswerk is'],s:'hoofd',u:'Jake kan morgen niet en vraagt of het donderdag kan: hij wil de afspraak verzetten.'},
   {v:'Waarom kan Jake morgen niet?',o:['hij moet naar de tandarts','hij moet trainen','hij is ziek'],s:'detail',u:'Because I have to go to the dentist: de tandarts.'}]},
 {titel:'Green Kids',beeld:'🌍',situatie:'Priya uit India presenteert een podcast voor kinderen.',wie:{Priya:'inV'},tekst:"Priya: Hello, I'm Priya and this is Green Kids. Did you know that a plastic bottle takes about four hundred and fifty years to break down? That's a long time! So here are two tips. First, take your own bottle to school. Second, put plastic in the right bin. Small things can make a big difference.",
  vragen:[{v:'Waar gaat deze podcast vooral over?',o:['minder plastic weggooien','genoeg water drinken op school','hoe je een fles maakt'],s:'hoofd',u:'Priya vertelt hoe lang plastic blijft liggen en geeft tips: neem je eigen fles mee en gooi plastic in de goede bak.'},
   {v:'Hoe lang duurt het voordat een plastic fles is vergaan?',o:['ongeveer 450 jaar','ongeveer 45 jaar','ongeveer 4 jaar'],s:'getal',u:'About four hundred and fifty years: ongeveer 450 jaar.'}]},
 {titel:'Jonge kampioen',beeld:'🏊',situatie:'Een interviewer praat met een jonge zwemkampioen uit Australië.',wie:{Interviewer:'gbV',Swimmer:'auM'},tekst:"Interviewer: You're only fourteen and you're a swimming champion. How often do you train?\nSwimmer: Six days a week. I get up at five o'clock every morning.\nInterviewer: Five o'clock! Isn't that hard?\nSwimmer: Sometimes, yes. Especially in winter. But I love swimming, so it's worth it.",
  vragen:[{v:'Hoe vaak traint de zwemmer?',o:['zes dagen per week','vijf dagen per week','elke dag'],s:'getal',u:'Six days a week. Om vijf uur staat hij op.'},
   {v:'Wat vindt hij van het vroege opstaan?',o:['soms moeilijk, maar het is het waard','helemaal niet moeilijk','zo vervelend dat hij wil stoppen'],s:'bedoeling',u:'Sometimes, yes (soms moeilijk), but I love swimming, so it\'s worth it: het is het waard.'}]}
]},
// ---------- klas 1 (A1+) ----------
{id:'k1',naam:'Luistertoets klas 1',voor:'Klas 1 (brugklas)',klassen:['klas 1'],niv:7,ref:'A1+',taal:'nl',tempo:.95,fragmenten:[
 {titel:'Schoolkamp',beeld:'🏕️',situatie:'De mentor vertelt over het schoolkamp.',wie:{Teacher:'gbM'},tekst:"Teacher: Right, listen carefully. Next week is our school camp. We leave on Monday at eight in the morning and we come back on Wednesday afternoon. You need to bring a sleeping bag, warm clothes and good walking shoes. Mobile phones are allowed, but only in the evening. Oh, and don't forget your raincoat.\nTeacher: The weather forecast isn't great.",
  vragen:[{v:'Wanneer komen ze terug van kamp?',o:['woensdagmiddag','maandagochtend','woensdagochtend'],s:'detail',u:'We come back on Wednesday afternoon. Maandagochtend vertrekken ze.'},
   {v:'Wanneer mogen ze hun telefoon gebruiken?',o:['alleen \'s avonds','de hele dag','helemaal niet'],s:'detail',u:'Mobile phones are allowed, but only in the evening.'},
   {v:'Waarom moeten ze een regenjas meenemen?',o:['de weersverwachting is niet goed','ze gaan zwemmen','het staat op de lijst van school'],s:'detail',u:'The weather forecast isn\'t great: de weersverwachting is niet goed.'}]},
 {titel:'Vast in een game',beeld:'🎮',situatie:'Finn en Tyler praten over een game.',wie:{Finn:'gbM2',Tyler:'usM'},tekst:"Finn: Did you finish the new level yet?\nTyler: No way. I've tried it like twenty times.\nFinn: You need to find the key first. It's behind the waterfall.\nTyler: Behind the waterfall? Seriously? I never looked there!\nFinn: Everyone misses it. Don't worry.",
  vragen:[{v:'Wat is het probleem van Tyler?',o:['hij komt niet verder in een level','zijn spel is kapot','hij heeft geen tijd om te gamen'],s:'hoofd',u:'Tyler heeft het level al twintig keer geprobeerd en is het nog niet uitgespeeld.'},
   {v:'Waar ligt de sleutel?',o:['achter de waterval','onder de brug','in een grot'],s:'detail',u:'It\'s behind the waterfall.'}]},
 {titel:'Bij de dokter',beeld:'🩺',situatie:'Emma is bij de dokter.',wie:{Doctor:'gbV2',Emma:'gbV'},tekst:"Doctor: So, what's the problem?\nEmma: I've got a sore throat and a headache. And I feel really tired.\nDoctor: How long have you had it?\nEmma: Since Sunday. So, three days.\nDoctor: Let me have a look. It's not serious, it's just a cold. Drink lots of water and stay at home for a day or two.",
  vragen:[{v:'Hoeveel dagen is Emma al ziek? Typ het getal.',a:['3','drie','three'],s:'getal',u:'Since Sunday. So, three days: drie dagen.'},
   {v:'Wat zegt de dokter?',o:['het is gewoon een verkoudheid','ze moet medicijnen halen','ze moet naar het ziekenhuis'],s:'hoofd',u:'It\'s not serious, it\'s just a cold: een verkoudheid.'},
   {v:'Wat moet Emma doen?',o:['veel water drinken en een dag of twee thuisblijven','morgen weer naar school gaan','een week in bed blijven'],s:'detail',u:'Drink lots of water and stay at home for a day or two.'}]},
 {titel:'Adventure World',beeld:'🎢',situatie:'Je hoort een reclame voor een pretpark in Australië.',wie:{Advert:'auV'},tekst:"Advert: Come to Adventure World this summer! We have more than thirty rides, a water park and a big new rollercoaster called The Dragon. Tickets cost twenty-five dollars for adults and fifteen dollars for children under twelve. On Fridays, children get in free! Adventure World.\nAdvert: Open every day from nine till six.",
  vragen:[{v:'Een kind van tien gaat op maandag naar het park. Hoeveel dollar kost zijn kaartje? Typ het getal.',a:['15','fifteen','vijftien'],s:'afleiden',u:'Kinderen onder de twaalf betalen fifteen dollars. Gratis is alleen op vrijdag, dus op maandag kost het 15 dollar.'},
   {v:'Op welke dag mogen kinderen gratis naar binnen?',o:['op vrijdag','op zondag','elke dag na zes uur'],s:'detail',u:'On Fridays, children get in free.'}]},
 {titel:'In de dierentuin van Londen',beeld:'🐧',situatie:'Een gids praat tegen een groep leerlingen.',wie:{Guide:'gbM2'},tekst:"Guide: OK everyone, welcome to London Zoo. We'll start with the penguins, because it's feeding time at eleven. After that you have free time until one o'clock. Please meet me at the main gate at one. The shop is next to the café, if you want to buy something.",
  vragen:[{v:'Waarom beginnen ze bij de pinguïns?',o:['de pinguïns krijgen om elf uur eten','die zijn het dichtstbij','het gaat straks regenen'],s:'detail',u:'Because it\'s feeding time at eleven: om elf uur krijgen ze eten.'},
   {v:'Waar moet de groep om één uur zijn?',o:['bij de hoofdingang','bij het café','bij de winkel'],s:'detail',u:'Please meet me at the main gate at one: de hoofdingang. De winkel is naast het café.'}]}
]},
// ---------- klas 2 (A2−) ----------
{id:'k2',naam:'Luistertoets klas 2',voor:'Klas 2',klassen:['klas 2'],niv:8,ref:'A2−',taal:'nl',tempo:.97,fragmenten:[
 {titel:'Lokaal nieuws',beeld:'📻',situatie:'Je hoort het lokale nieuws op de radio.',wie:{Newsreader:'gbV2'},tekst:"Newsreader: And now the local news. The new skate park in Riverside Park opens this Saturday. The mayor will open it at eleven a.m., and there will be free lessons for beginners all afternoon. The park was designed by local teenagers.\nNewsreader: Last year they asked the council for a safe place to skate, and the council said yes.",
  vragen:[{v:'Waar gaat dit nieuwsbericht over?',o:['de opening van een skatepark','een wedstrijd skateboarden','geldproblemen van de gemeente'],s:'hoofd',u:'Het hele bericht gaat over het nieuwe skatepark dat zaterdag opengaat.'},
   {v:'Wie heeft het skatepark ontworpen?',o:['jongeren uit de buurt','de burgemeester','de gemeente'],s:'detail',u:'The park was designed by local teenagers. De burgemeester opent het park.'},
   {v:'Wat is er zaterdagmiddag te doen?',o:['gratis lessen voor beginners','een wedstrijd','een concert'],s:'detail',u:'Free lessons for beginners all afternoon.'}]},
 {titel:'Het feest van Liam',beeld:'🎉',situatie:'Liam belt met zijn vriendin Zoe.',wie:{Liam:'gbM2',Zoe:'usV'},tekst:"Liam: Hey Zoe, are you still coming to my party on Friday?\nZoe: About that... I'm really sorry, but my parents are taking us to my aunt's in Scotland this weekend. We're leaving on Friday afternoon.\nLiam: Oh no! That's a shame.\nZoe: I know. But I could come over on Thursday and help you get ready? I'm good at decorating.\nLiam: That would be great, actually. Thanks!",
  vragen:[{v:'Waarom kan Zoe niet naar het feest?',o:['ze gaat met haar familie naar Schotland','ze moet oppassen','ze is ziek'],s:'detail',u:'My parents are taking us to my aunt\'s in Scotland this weekend.'},
   {v:'Wat stelt Zoe voor?',o:['op donderdag helpen met versieren','op zaterdag langskomen','een cadeautje opsturen'],s:'detail',u:'I could come over on Thursday and help you get ready. I\'m good at decorating.'},
   {v:'Hoe reageert Liam op haar voorstel?',o:['blij','teleurgesteld','boos'],s:'bedoeling',u:'That would be great, actually. Thanks! Eerst is hij teleurgesteld (That\'s a shame), maar op het voorstel reageert hij blij.'}]},
 {titel:'Een proef bij scheikunde',beeld:'🧪',situatie:'De docent geeft uitleg voor een proef.',wie:{Teacher:'gbM'},tekst:"Teacher: Before we start the experiment, a few safety rules. Always wear your safety glasses. Tie back long hair. Don't touch anything until I tell you. And if something breaks, don't pick it up yourself. Just tell me. Right. First, fill the beaker with fifty millilitres of water.",
  vragen:[{v:'Wat moet je doen als er iets kapotgaat?',o:['het tegen de docent zeggen','het zelf opruimen','het in de prullenbak gooien'],s:'detail',u:'Don\'t pick it up yourself. Just tell me: zeg het tegen de docent.'},
   {v:'Hoeveel milliliter water moet er in het bekerglas? Typ het getal.',a:['50','fifty','vijftig'],s:'getal',u:'Fifty millilitres: vijftig. Let op het verschil met fifteen (15).'}]},
 {titel:'Een eerlijke vinder',beeld:'👛',situatie:'Je hoort een vlog van een jongen uit Australië.',wie:{Vlogger:'auM'},tekst:"Vlogger: G'day everyone! Today I want to tell you about something that happened last week. I was on the bus to school and I saw a wallet on the seat. There was a hundred dollars in it! And an ID card. So after school I took it to the police station. Two days later the owner called me.\nVlogger: She was so happy that she gave me a reward: free tickets to the football final!",
  vragen:[{v:'Wat deed hij met de portemonnee?',o:['hij bracht hem naar de politie','hij hield het geld zelf','hij gaf hem aan de buschauffeur'],s:'detail',u:'After school I took it to the police station.'},
   {v:'Wat kreeg hij als beloning?',o:['kaartjes voor de voetbalfinale','honderd dollar','een nieuwe portemonnee'],s:'detail',u:'A reward: free tickets to the football final. De honderd dollar zat in de portemonnee.'}]},
 {titel:'Uitwisseling',beeld:'🚲',situatie:'Een interviewer praat met Arjun, een uitwisselingsleerling uit India.',wie:{Interviewer:'gbV',Arjun:'inM'},tekst:"Interviewer: Arjun, you've been in the Netherlands for three months now. What do you think of it?\nArjun: I like it a lot. Everybody cycles, even in the rain! That was strange at first.\nInterviewer: And what about school?\nArjun: School is more relaxed here. Students call their teachers by their first name. In India we never do that.\nInterviewer: What do you miss most?\nArjun: My grandmother's cooking, definitely.",
  vragen:[{v:'Wat vond Arjun eerst vreemd?',o:['dat iedereen fietst, ook als het regent','dat het eten zo anders is','dat de school zo groot is'],s:'detail',u:'Everybody cycles, even in the rain! That was strange at first.'},
   {v:'Wat is volgens Arjun anders op een Nederlandse school?',o:['leerlingen noemen docenten bij hun voornaam','er is geen huiswerk','de lessen duren langer'],s:'detail',u:'Students call their teachers by their first name. In India we never do that.'},
   {v:'Wat mist Arjun het meest?',o:['het eten van zijn oma','zijn vrienden','het warme weer'],s:'detail',u:'My grandmother\'s cooking: het eten dat zijn oma kookt.'}]}
]},
// ---------- klas 3 en examen vmbo basis (A2) ----------
{id:'a2',naam:'Luistertoets A2',voor:'Klas 3 · examen vmbo basis',klassen:['klas 3','klas 4 vmbo-bb'],niv:9,ref:'A2',taal:'nl',tempo:1,fragmenten:[
 {titel:'Fietsen huren',beeld:'🚲',situatie:'Een toerist wil fietsen huren.',wie:{Customer:'gbM2',Staff:'gbV2'},tekst:"Customer: Hi, I'd like to rent two bikes for the afternoon.\nStaff: Sure. It's eight pounds per bike for half a day, or twelve for a full day.\nCustomer: Half a day is fine. Do we need helmets?\nStaff: They're not required, but we recommend them. They're free.\nCustomer: Great, we'll take them. Can we bring the bikes back at six?\nStaff: I'm afraid we close at half past five.\nCustomer: OK, then we'll be back by five.",
  vragen:[{v:'Hoeveel pond betaalt de klant in totaal voor de fietsen? Typ het getal.',a:['16','sixteen','zestien'],s:'afleiden',u:'Twee fietsen voor een halve dag: 2 × 8 pond = 16 pond. De helmen zijn gratis.'},
   {v:'Wat zegt de medewerker over helmen?',o:['ze zijn niet verplicht, maar wel aan te raden','ze zijn verplicht','ze kosten extra'],s:'detail',u:'They\'re not required, but we recommend them. They\'re free.'},
   {v:'Hoe laat brengt de klant de fietsen terug?',o:['uiterlijk om vijf uur','om zes uur','om half zes'],s:'detail',u:'We close at half past five, dus de klant zegt: we\'ll be back by five.'}]},
 {titel:'Op het vliegveld',beeld:'✈️',situatie:'Je hoort een omroepbericht op een vliegveld.',wie:{Announcer:'gbV'},tekst:"Announcer: Attention please. This is an announcement for passengers on flight BA 432 to Amsterdam. Due to bad weather, this flight has been delayed by approximately forty-five minutes. Boarding will now begin at gate twelve at fourteen twenty. Passengers are kindly asked to remain in the waiting area.\nAnnouncer: We apologise for any inconvenience.",
  vragen:[{v:'Waarom heeft de vlucht vertraging?',o:['door slecht weer','door een staking','door een technisch probleem'],s:'detail',u:'Due to bad weather: door slecht weer.'},
   {v:'Hoeveel vertraging heeft de vlucht ongeveer?',o:['45 minuten','14 minuten','20 minuten'],s:'getal',u:'Delayed by approximately forty-five minutes.'},
   {v:'Bij welke gate begint het instappen? Typ het nummer.',a:['12','twelve','twaalf'],s:'getal',u:'Boarding will now begin at gate twelve.'}]},
 {titel:'Een zomerbaantje',beeld:'☕',situatie:'Noah heeft een sollicitatiegesprek voor een baantje in een café.',wie:{Manager:'usV',Noah:'gbM2'},tekst:"Manager: So, Noah, why do you want to work at our café this summer?\nNoah: Well, I'd like to earn some money for a school trip. And I enjoy working with people.\nManager: Have you got any experience?\nNoah: Not in a café, but I've worked at my uncle's market stall every Saturday for a year.\nManager: That's useful. Are you available in August?\nNoah: Yes, except for the first week. We're on holiday then.",
  vragen:[{v:'Waarom wil Noah deze baan?',o:['hij spaart voor een schoolreis','hij wil later kok worden','zijn oom werkt er ook'],s:'detail',u:'I\'d like to earn some money for a school trip.'},
   {v:'Welke werkervaring heeft Noah?',o:['hij helpt op de marktkraam van zijn oom','hij heeft al eens in een café gewerkt','hij heeft nog nooit gewerkt'],s:'detail',u:'Not in a café, but I\'ve worked at my uncle\'s market stall.'},
   {v:'Wanneer kan Noah niet werken?',o:['in de eerste week van augustus','op zaterdag','in juli'],s:'detail',u:'Available in August? Yes, except for the first week.'}]},
 {titel:'Oude telefoons',beeld:'📱',situatie:'Een radiomaker interviewt de oprichter van een goed doel uit Australië.',wie:{Interviewer:'gbM',Founder:'auV'},tekst:"Interviewer: Your organisation collects old phones. Why?\nFounder: Most people have one or two old phones in a drawer at home. They contain valuable metals, like gold. We recycle them and use the money to buy laptops for schools in poor areas.\nInterviewer: How many phones have you collected so far?\nFounder: Last year about twelve thousand. This year we hope to reach twenty thousand.",
  vragen:[{v:'Wat doet de organisatie met het geld van de oude telefoons?',o:['laptops kopen voor scholen in arme gebieden','nieuwe telefoons verkopen','goud kopen'],s:'hoofd',u:'We recycle them and use the money to buy laptops for schools in poor areas.'},
   {v:'Hoeveel telefoons verzamelden ze vorig jaar?',o:['ongeveer 12.000','ongeveer 20.000','ongeveer 2.000'],s:'getal',u:'Last year about twelve thousand. Twintigduizend is het doel voor dit jaar.'}]},
 {titel:'Telefoonverbod',beeld:'📵',situatie:'Amy en Jayden praten over een nieuwe schoolregel.',wie:{Amy:'gbV',Jayden:'usM'},tekst:"Amy: Did you hear? From next month, phones are banned at school. Even during breaks.\nJayden: Yeah, I think it's ridiculous. What if my mum needs to reach me?\nAmy: She can just call the school office. Honestly, I think it's a good idea. At break everyone's just staring at their screens. Nobody talks anymore.\nJayden: Maybe. But I still don't like it.",
  vragen:[{v:'Wat vindt Amy van het telefoonverbod?',o:['een goed idee','belachelijk','dat zegt ze niet'],s:'bedoeling',u:'Honestly, I think it\'s a good idea. Belachelijk (ridiculous) vindt Jayden het.'},
   {v:'Welk argument tegen het verbod noemt Jayden?',o:['zijn moeder moet hem kunnen bereiken','hij heeft zijn telefoon nodig voor huiswerk','telefoons zijn duur'],s:'detail',u:'What if my mum needs to reach me?'},
   {v:'Is Jayden aan het eind van mening veranderd?',o:['nee, hij vindt het nog steeds niet goed','ja, hij is het nu eens met Amy','dat kun je niet weten'],s:'bedoeling',u:'Maybe. But I still don\'t like it: hij vindt het nog steeds niet leuk.'}]}
]},
// ---------- B1: vmbo kader en mavo (Cambridge B1 Preliminary-stijl, vragen in het Engels) ----------
{id:'b1',naam:'Listening test B1',voor:'Examen vmbo kader en mavo · klas 3 havo/vwo',klassen:['klas 4 vmbo-kb','klas 3 mavo','klas 4 mavo','klas 3 havo','klas 3 vwo'],niv:10,ref:'B1',taal:'en',tempo:1,fragmenten:[
 {titel:'Audio tour',beeld:'🏛️',situatie:'Je hoort het begin van een audiotour in een museum.',wie:{Guide:'gbM2'},tekst:"Guide: Welcome to the Museum of Science. Your tour starts on the ground floor, where you'll find our space exhibition. Don't miss the real piece of moon rock in the centre of the room. On the first floor there's an interactive area about the human body.\nGuide: Please note that the first floor is closed until twelve today for cleaning, so we suggest you visit the second floor, the history of flight, first. Photos are allowed everywhere, but without flash.",
  vragen:[{v:'What can visitors see on the ground floor?',o:['a piece of moon rock','the history of flight','an area about the human body'],s:'detail',u:'On the ground floor: the space exhibition with a real piece of moon rock.'},
   {v:'Why should visitors go to the second floor first?',o:['The first floor is closed until twelve.','It is the most popular floor.','There is a special tour there at eleven.'],s:'detail',u:'The first floor is closed until twelve today for cleaning.'},
   {v:'What does the guide say about photos?',o:['They are allowed, but without flash.','They are not allowed on the first floor.','They are only allowed in the space exhibition.'],s:'detail',u:'Photos are allowed everywhere, but without flash.'}]},
 {titel:'Booking a campsite',beeld:'⛺',situatie:'Iemand belt een camping om een plek te reserveren.',wie:{Receptionist:'gbV2',Caller:'inM'},tekst:"Receptionist: Good morning, Hilltop Campsite. How can I help?\nCaller: Hi, I'd like to book a place for a tent from the fourteenth to the eighteenth of July.\nReceptionist: Let me check... I'm afraid we're fully booked on the night of the fourteenth. Could you come a day later?\nCaller: Hmm. Yes, that should be OK.\nReceptionist: Lovely. It's twenty pounds a night. Can I have your name?\nCaller: It's Kapoor. K-A-P-O-O-R.",
  vragen:[{v:'On which date will the caller arrive now?',o:['15 July','14 July','18 July'],s:'getal',u:'The campsite is full on the fourteenth, so the caller comes a day later: the fifteenth.'},
   {v:'Write the caller\'s surname.',a:['kapoor'],s:'detail',u:'The caller spells it: K-A-P-O-O-R.'},
   {v:'How much will the caller pay in total? Write the number of pounds.',a:['60','sixty'],s:'afleiden',u:'From the fifteenth to the eighteenth is three nights. 3 × £20 = £60.'}]},
 {titel:'Science news',beeld:'😴',situatie:'Je hoort een nieuwsbericht op een Amerikaanse radiozender.',wie:{Reporter:'usV'},tekst:"Reporter: In science news today: researchers in Los Angeles have found that teenage athletes who sleep less than eight hours a night are almost twice as likely to get injured during sports. The study followed more than a hundred high school athletes for nearly two years.\nReporter: Doctors say teenagers need eight to ten hours of sleep a night. Some experts now want schools to start later in the morning, so that students can sleep longer.",
  vragen:[{v:'What is the main finding of the study?',o:['Teenagers who sleep too little get injured more often.','Sport helps teenagers to sleep better.','Most athletes sleep more than eight hours.'],s:'hoofd',u:'Teenage athletes who sleep less than eight hours a night are almost twice as likely to get injured.'},
   {v:'What do some experts want?',o:['Schools should start later in the morning.','Students should do less sport.','Athletes should train in the evening.'],s:'detail',u:'Some experts now want schools to start later in the morning, so that students can sleep longer.'}]},
 {titel:'After this year',beeld:'🎨',situatie:'Chloe en Ethan praten over wat Ethan na dit schooljaar gaat doen.',wie:{Chloe:'auV',Ethan:'gbM2'},tekst:"Chloe: So, have you decided what to do after this year?\nEthan: Not really. My parents want me to do business studies, but I'm more interested in something creative, like design.\nChloe: Why don't you do both? There's a course in marketing and design at the college in town.\nEthan: Really? I didn't know that. But isn't it really hard to get in?\nChloe: You have to show a portfolio, but your drawings are amazing. I'm sure you'd get in.",
  vragen:[{v:'What is Ethan most interested in?',o:['design','business studies','marketing'],s:'detail',u:'I\'m more interested in something creative, like design. Business studies is what his parents want.'},
   {v:'What is Ethan worried about?',o:['that it is difficult to be accepted on the course','that the course is too expensive','that his parents will be angry'],s:'detail',u:'Isn\'t it really hard to get in?'},
   {v:'How does Chloe feel about Ethan\'s chances?',o:['She is sure he will be accepted.','She thinks he should practise more.','She doesn\'t know.'],s:'bedoeling',u:'Your drawings are amazing. I\'m sure you\'d get in.'}]},
 {titel:'The old camera',beeld:'📷',situatie:'Je hoort een kort verhaal.',wie:{Narrator:'gbV2'},tekst:"Narrator: When Maya's grandfather gave her his old camera, she wasn't impressed. It was heavy, it had no screen, and you had to wait a week to see your photos. But one grey afternoon, she took it to the beach, just for fun. When the photos came back, she couldn't stop looking at them.\nNarrator: They weren't perfect, but they felt real. Now Maya never leaves home without it.",
  vragen:[{v:'How did Maya feel about the camera at first?',o:['She was not impressed.','She was very excited.','She was afraid of breaking it.'],s:'bedoeling',u:'She wasn\'t impressed: ze vond er eerst niet veel aan.'},
   {v:'Why does Maya like the photos?',o:['They feel real.','They are perfect.','They are very colourful.'],s:'detail',u:'They weren\'t perfect, but they felt real.'}]}
]},
// ---------- B2: havo (Cambridge B2 First-stijl) ----------
{id:'b2',naam:'Listening test B2',voor:'Examen havo · klas 4 vwo',klassen:['klas 4 havo','klas 5 havo','klas 4 vwo'],niv:11,ref:'B2',taal:'en',tempo:1,fragmenten:[
 {titel:'Fast fashion',beeld:'👗',situatie:'Een podcastmaker interviewt een onderzoeker over kleding.',wie:{Host:'gbV',Expert:'usM'},tekst:"Host: Today I'm talking to Dr Mark Ellis, who studies the fashion industry. Mark, how big is the problem of fast fashion?\nExpert: Huge. The average person buys about sixty per cent more clothing than fifteen years ago, but keeps each item for half as long. And most of it ends up in landfill.\nHost: Isn't recycling the answer?\nExpert: That's what many people think. But less than one per cent of clothing is actually recycled into new clothes. The fibres are often mixed, which makes it very difficult. So recycling sounds good, but it isn't really solving the problem.\nHost: So what should consumers do?\nExpert: Buy less, and buy better. Repair things. Second-hand is great. The most sustainable piece of clothing is the one that's already in your wardrobe.",
  vragen:[{v:'According to Dr Ellis, what has changed in the last fifteen years?',o:['People buy more clothes and keep them for a shorter time.','Clothes have become much more expensive.','More clothing is being recycled.'],s:'detail',u:'People buy about sixty per cent more clothing, but keep each item for half as long.'},
   {v:'Why is it difficult to recycle clothes?',o:['The fibres are often mixed.','There are not enough recycling factories.','People do not want to wear recycled clothes.'],s:'detail',u:'The fibres are often mixed, which makes it very difficult.'},
   {v:'What is Dr Ellis\'s opinion of recycling clothes?',o:['It does not really solve the problem.','It is the best solution.','It is too expensive for most people.'],s:'bedoeling',u:'Recycling sounds good, but it isn\'t really solving the problem.'},
   {v:'What does Dr Ellis mean by "the most sustainable piece of clothing is the one that\'s already in your wardrobe"?',o:['It is best to keep wearing what you already own.','You should only buy clothes that last a long time.','Old clothes are more fashionable than new ones.'],s:'afleiden',u:'He means that not buying anything new is the most sustainable choice: wear what you have.'}]},
 {titel:'Why we put things off',beeld:'⏳',situatie:'Je hoort een fragment uit een lezing over uitstelgedrag.',wie:{Speaker:'gbM2'},tekst:"Speaker: Most people think procrastination is about being lazy, or about bad time management. But research suggests something different. We usually put things off because the task makes us feel bad: bored, anxious or insecure. Delaying it gives us short-term relief.\nSpeaker: The problem is that the bad feeling comes back later, and often it's stronger. So what helps? One effective trick is to make the first step ridiculously small. Don't plan to write your essay. Plan to write one sentence. Once you've started, continuing is much easier.",
  vragen:[{v:'According to the speaker, why do people procrastinate?',o:['to avoid an unpleasant feeling','because they are lazy','because they are bad at planning'],s:'hoofd',u:'We usually put things off because the task makes us feel bad. Laziness and time management are what most people think, but the speaker says research suggests something different.'},
   {v:'What is the problem with delaying a task?',o:['The bad feeling returns, often stronger.','You will get a lower grade.','You forget what you had to do.'],s:'detail',u:'The bad feeling comes back later, and often it\'s stronger.'},
   {v:'What advice does the speaker give?',o:['Start with a very small first step.','Make a detailed plan for the whole task.','Work for several hours without a break.'],s:'detail',u:'Make the first step ridiculously small: plan to write one sentence.'}]},
 {titel:'Votes at sixteen',beeld:'🗳️',situatie:'Je hoort een stukje uit een discussieprogramma.',wie:{Presenter:'gbM',Sarah:'gbV2',Ravi:'inM'},tekst:"Presenter: Should sixteen-year-olds be allowed to vote? Sarah, you're in favour.\nSarah: Absolutely. At sixteen you can work and pay taxes. And decisions about the climate and education affect young people the most, so they should have a say.\nPresenter: Ravi, you disagree.\nRavi: I do, but not because I think teenagers aren't smart enough. My worry is that many sixteen-year-olds get very little political education at school. I'd rather improve that first, and then lower the voting age.",
  vragen:[{v:'Which argument does Sarah use?',o:['Sixteen-year-olds can already work and pay taxes.','Teenagers are better informed than adults.','Many other countries already allow it.'],s:'detail',u:'At sixteen you can work and pay taxes.'},
   {v:'Why is Ravi against voting at sixteen at the moment?',o:['Many teenagers get too little political education.','He thinks teenagers are not smart enough.','He thinks young people are not interested in politics.'],s:'detail',u:'My worry is that many sixteen-year-olds get very little political education. He says explicitly that it is not because teenagers aren\'t smart enough.'},
   {v:'Which statement best describes Ravi\'s position?',o:['He could support it in the future.','He will never support it.','He completely agrees with Sarah.'],s:'afleiden',u:'I\'d rather improve that first, and then lower the voting age. So he could support it later.'}]},
 {titel:'Internet from space',beeld:'🛰️',situatie:'Je hoort een nieuwsbericht uit Australië.',wie:{Reporter:'auM'},tekst:"Reporter: A private space company has successfully launched a satellite that will provide internet to remote areas of the Australian outback. The satellite, about the size of a small car, was launched from New Zealand early this morning.\nReporter: Until now, farmers in these areas have depended on slow and expensive connections. The company says the service will be available from March, at a price similar to city broadband.\nReporter: Critics, however, point out that thousands of similar satellites are making the night sky harder to study for astronomers.",
  vragen:[{v:'What is the purpose of the satellite?',o:['to provide internet to remote areas','to study the night sky','to help farmers predict the weather'],s:'hoofd',u:'A satellite that will provide internet to remote areas of the Australian outback.'},
   {v:'What concern do the critics raise?',o:['Satellites make the night sky harder to study for astronomers.','The service will be too expensive for farmers.','The launch was dangerous.'],s:'detail',u:'Thousands of similar satellites are making the night sky harder to study for astronomers.'}]}
]},
// ---------- C1: vwo (Cambridge C1 Advanced-stijl) ----------
{id:'c1',naam:'Listening test C1',voor:'Examen vwo',klassen:['klas 5 vwo','klas 6 vwo'],niv:12,ref:'C1',taal:'en',tempo:1,fragmenten:[
 {titel:'Language and thought',beeld:'🧠',situatie:'Je hoort een fragment uit een college over taal en denken.',wie:{Lecturer:'gbV2'},tekst:"Lecturer: There is an old and rather appealing idea that the language you speak determines how you think. In its strong form, the idea is almost certainly wrong: speakers of languages without a word for a particular colour can still perceive that colour perfectly well.\nLecturer: Yet a weaker version has gained considerable support. Speakers of Kuuk Thaayorre, an Aboriginal language, describe locations using compass directions rather than left and right. Remarkably, they stay oriented even indoors, in unfamiliar buildings.\nLecturer: So language may not imprison thought, but it does seem to train our attention.",
  vragen:[{v:'What does the lecturer say about the strong form of the idea?',o:['It is almost certainly wrong.','It has gained considerable support.','It has never been tested.'],s:'detail',u:'In its strong form, the idea is almost certainly wrong. It is the weaker version that has gained support.'},
   {v:'What does the example of Kuuk Thaayorre illustrate?',o:['Language can shape what speakers pay attention to.','Some languages have no words for colours.','Aboriginal languages are difficult to learn.'],s:'afleiden',u:'Because their language uses compass directions, speakers keep track of directions all the time: language trains attention.'},
   {v:'Which sentence best summarises the lecturer\'s conclusion?',o:['Language influences thought, but does not determine it.','Language determines how we think.','Language has no effect on thought.'],s:'hoofd',u:'Language may not imprison thought, but it does seem to train our attention.'}]},
 {titel:'The four-day week',beeld:'🗓️',situatie:'Een Amerikaanse radiomaker interviewt een Britse econoom.',wie:{Host:'usV',Professor:'gbM'},tekst:"Host: Several companies have been experimenting with a four-day working week. Professor Hughes, are the results as positive as the headlines suggest?\nProfessor: Partly. Most companies in the trials reported that productivity stayed the same, and staff were noticeably less stressed. That's significant. But we should be careful. The companies that volunteered were, almost by definition, the ones that expected it to work.\nHost: So the results might be too optimistic?\nProfessor: Exactly. And it's far easier to compress the week in an office than in a hospital or a school, where someone simply has to be there.\nHost: Would you recommend it?\nProfessor: For some sectors, cautiously, yes. As a universal policy, not yet.",
  vragen:[{v:'Why does the professor warn against being too positive?',o:['The companies in the trials were likely to expect success.','Productivity went down in most companies.','Staff did not enjoy the shorter week.'],s:'afleiden',u:'The companies that volunteered were the ones that expected it to work: the group was not representative.'},
   {v:'What problem does he mention about hospitals and schools?',o:['Staff need to be present, so the week is harder to shorten.','They cannot afford a shorter week.','Their staff are already less stressed.'],s:'detail',u:'In a hospital or a school someone simply has to be there.'},
   {v:'What is his overall position?',o:['He supports it for some sectors, but not for everyone yet.','He is completely against it.','He thinks every company should introduce it now.'],s:'bedoeling',u:'For some sectors, cautiously, yes. As a universal policy, not yet.'}]},
 {titel:'The best music ever',beeld:'🎵',situatie:'Je hoort een column op een Australische radiozender.',wie:{Columnist:'auV'},tekst:"Columnist: Every generation, it seems, believes that the music of its youth was the last truly great music. My grandfather was convinced that nothing worthwhile had been recorded after 1965. My father dates the decline to roughly 1990.\nColumnist: And I, naturally, know with complete certainty that music peaked around the year I turned seventeen. Psychologists have a rather unflattering explanation. We are most emotionally receptive between about twelve and twenty-two, so the songs of those years become tied to our most intense memories.\nColumnist: In other words, it isn't the music that got worse. We just got older.",
  vragen:[{v:'What is the tone when the columnist says she knows "with complete certainty" when music peaked?',o:['ironic','angry','sad'],s:'bedoeling',u:'She does exactly what she has just described in her grandfather and father, and she knows it: she is being ironic.'},
   {v:'According to psychologists, why do people prefer the music of their youth?',o:['It is linked to intense memories from an emotional period.','Music really was better in the past.','Young people listen to more music than adults.'],s:'detail',u:'The songs of those years become tied to our most intense memories.'},
   {v:'What is the main point of the column?',o:['Our preference for older music says more about us than about the music.','Music has become worse since 1990.','Every generation should listen to more modern music.'],s:'hoofd',u:'It isn\'t the music that got worse. We just got older.'}]},
 {titel:'Who owns the past?',beeld:'🏺',situatie:'Je hoort een fragment uit een discussie over musea.',wie:{Moderator:'gbM2',Sharma:'inV'},tekst:"Moderator: Should museums return objects that were taken during colonial times? Dr Sharma?\nSharma: In many cases, yes. These objects were often taken by force, and for the communities they came from, they aren't just art. They're part of their history and identity.\nModerator: Critics say the objects are safer in large Western museums.\nSharma: That argument was perhaps understandable fifty years ago. Today, frankly, it's rather patronising. Many countries have excellent museums of their own. And the question isn't really about safety. It's about who has the right to decide.",
  vragen:[{v:'Why does Dr Sharma think many objects should be returned?',o:['They are part of the history and identity of the communities.','Western museums do not have enough space.','The objects are not safe in Western museums.'],s:'detail',u:'For the communities they came from, they are part of their history and identity.'},
   {v:'How does Dr Sharma view the argument about safety?',o:['She finds it outdated and patronising.','She finds it convincing.','She thinks it has never been reasonable.'],s:'bedoeling',u:'Perhaps understandable fifty years ago. Today it\'s rather patronising: outdated, but not "never reasonable".'},
   {v:'According to Dr Sharma, what is the real question?',o:['who has the right to decide','which museum is the safest','how much the objects are worth'],s:'detail',u:'It\'s about who has the right to decide.'}]}
]}
];
// regels van een fragment: [{naam, stem, t}] (de sprekersnaam staat vóór de dubbele punt)
function ltRegels(f){
  return String(f.tekst).split('\n').map(r=>{ const m=r.match(/^([A-Za-z][\w ]*?):\s*(.+)$/); const naam=m?m[1]:Object.keys(f.wie)[0]; return {naam,stem:f.wie[naam]||Object.values(f.wie)[0],t:(m?m[2]:r).replace(/\s+/g,' ').trim()} }).filter(r=>r.t);
}
// sleutel van een opgenomen regel: stem + tempo + tekst (zelfde hash als zinSleutel in src/steun.js)
function ltHash(z){
  z=String(z); let a=0xdeadbeef,b=0x41c6ce57;
  for(let i=0;i<z.length;i++){ const c=z.charCodeAt(i); a=Math.imul(a^c,2654435761); b=Math.imul(b^c,1597334677) }
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909); b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return (b>>>0).toString(16).padStart(8,'0')+(a>>>0).toString(16).padStart(8,'0');
}
const ltSleutel=(stem,tempo,t)=>ltHash(LT_STEMMEN[stem]+'|'+tempo+'|'+t);

// ===== Woordtrainer: woordenschat naar A2 met slim herhalen per woord (Sander 10-12-2026, stap 2 van "Engels volledig") =====
// De thema's in de leerdoelen (woordenEN) geven de basis. De woordtrainer voegt daar de woorden aan toe die je nodig hebt voor
// A1 (eind basisschool) en A2 (Cambridge A2 Key, eind onderbouw): veel werkwoorden, bijvoeglijke naamwoorden, kleine woorden
// (voorzetsels, bijwoorden, verbindingswoorden) en de onderwerpen van Cambridge A2 Key. Ongeveer 1.500 woorden tot en met A2.
// Regel: 'Engels woord|Nederlandse betekenis|voorbeeldzin met ~' (Brits Engels). niv = vanaf welk niveau het thema meedoet.
const WT_THEMAS = [
// ---------- A1: groep 5 t/m 8 ----------
{id:'ww1',niv:3,band:'A1',naam:'Werkwoorden 1',w:[
 'go|gaan|I ~ to school by bike.','come|komen|Can you ~ to my party?','make|maken|Let\'s ~ a cake.','do|doen|I ~ my homework after dinner.',
 'get|krijgen, halen|Can I ~ a glass of water?','see|zien|I can ~ the sea from my window.','look|kijken|~ at this photo!','give|geven|Please ~ me the ball.',
 'take|nemen, pakken|~ an apple from the bowl.','put|leggen, zetten|~ your bag on the floor.','say|zeggen|What did you ~?','tell|vertellen|~ me a story, please.',
 'ask|vragen|Can I ~ you a question?','answer|antwoorden|Please ~ the question.','know|weten, kennen|I ~ the answer!','think|denken|I ~ it is going to rain.',
 'want|willen|I ~ a new bike.','need|nodig hebben|I ~ a pen.','like|leuk vinden|I ~ chocolate.','love|houden van|I ~ my dog.',
 'help|helpen|Can you ~ me?','play|spelen|Let\'s ~ outside.','read|lezen|I ~ a book every night.','write|schrijven|~ your name here.',
 'listen|luisteren|~ to the teacher.','open|openen, openmaken|~ the door, please.','close|sluiten, dichtdoen|~ your eyes.','sit|zitten|~ down, please.',
 'stand|staan|~ up, please.','run|rennen|I ~ very fast.','walk|lopen|We ~ to the park.','jump|springen|Can you ~ over the rope?',
 'eat|eten|We ~ at six o\'clock.','drink|drinken|~ some water.','sleep|slapen|I ~ in a big bed.','wash|wassen|~ your hands.',
 'buy|kopen|I want to ~ a present.','sing|zingen|Let\'s ~ a song.','swim|zwemmen|I can ~ in the sea.','draw|tekenen|~ a house.']},
{id:'bn1',niv:4,band:'A1',naam:'Hoe is het? Bijvoeglijke naamwoorden',w:[
 'big|groot|An elephant is very ~.','small|klein|A mouse is ~.','long|lang|A snake is ~.','short|kort|My hair is ~.',
 'tall|lang (van mensen), hoog|My dad is very ~.','old|oud|My grandpa is ~.','new|nieuw|I have a ~ bike.','young|jong|My sister is too ~ for school.',
 'good|goed|This is a ~ book.','bad|slecht|The weather is ~ today.','hot|heet, warm|The soup is very ~.','cold|koud|It is ~ in winter.',
 'fast|snel|A cheetah is very ~.','slow|langzaam|A snail is ~.','easy|makkelijk|This test is ~.','difficult|moeilijk|Maths is ~ for me.',
 'beautiful|mooi|What a ~ flower!','clean|schoon|My room is ~.','dirty|vies|Your shoes are ~.','full|vol|The bus is ~.',
 'empty|leeg|My glass is ~.','heavy|zwaar|This bag is ~.','strong|sterk|My brother is very ~.','quiet|stil, rustig|Be ~ in the library.',
 'loud|hard (geluid), luid|The music is too ~.','dark|donker|It is ~ at night.','right|goed, juist|That\'s the ~ answer.','wrong|fout|Sorry, that\'s ~.',
 'nice|leuk, aardig|She is very ~.','funny|grappig|That\'s a ~ joke.','kind|aardig, lief|It was ~ of you to help.','hungry|hongerig|I\'m ~. Let\'s eat!',
 'thirsty|dorstig|I\'m ~. Can I have a drink?','rich|rijk|He is ~. He has a big house.','poor|arm|They are ~ and have no money.','cheap|goedkoop|This T-shirt is ~.']},
{id:'waar',niv:4,band:'A1',naam:'Kleine woorden: waar?',w:[
 'in|in|The cat is ~ the box.','on|op|The book is ~ the table.','under|onder|The dog is ~ the bed.','behind|achter|The ball is ~ the tree.',
 'in front of|voor (de plek)|The bus stops ~ the school.','next to|naast|I sit ~ my friend.','between|tussen|The shop is ~ the bank and the café.','near|dichtbij|I live ~ the park.',
 'above|boven|The clock is ~ the door.','inside|binnen|Let\'s play ~. It\'s raining.','outside|buiten|The children are ~.','opposite|tegenover|The bakery is ~ the station.',
 'here|hier|Come ~, please.','there|daar|Look over ~!','up|omhoog|Look ~ at the sky.','down|omlaag|Sit ~, please.',
 'into|in (naar binnen)|She jumped ~ the pool.','out of|uit|He took a pen ~ his bag.','through|door (doorheen)|We walked ~ the forest.','around|om, rond|We walked ~ the lake.']},
{id:'wanneer',niv:5,band:'A1',naam:'Kleine woorden: wanneer en hoe vaak?',w:[
 'always|altijd|I ~ brush my teeth.','usually|meestal|I ~ walk to school.','often|vaak|We ~ go to the beach.','sometimes|soms|I ~ eat pizza.',
 'never|nooit|I ~ drink coffee.','today|vandaag|~ is Monday.','tomorrow|morgen|See you ~!','yesterday|gisteren|~ I was ill.',
 'now|nu|Do it ~, please.','soon|binnenkort, gauw|We\'ll be home ~.','later|later|I\'ll call you ~.','early|vroeg|I get up ~.',
 'late|laat|Sorry I\'m ~!','before|voor (tijd), voordat|Wash your hands ~ dinner.','after|na|We play football ~ school.','again|opnieuw, weer|Can you say that ~?',
 'already|al|I have ~ finished.','still|nog steeds|It is ~ raining.','every day|elke dag|I read ~.','at the weekend|in het weekend|We go swimming ~.']},
{id:'vraag',niv:5,band:'A1',naam:'Vraagwoorden en verbindingswoorden',w:[
 'who|wie|~ is your teacher?','what|wat|~ is your name?','where|waar|~ do you live?','when|wanneer|~ is your birthday?',
 'why|waarom|~ are you sad?','how|hoe|~ are you?','which|welke|~ colour do you like?','whose|van wie|~ bag is this?',
 'how many|hoeveel (te tellen)|~ brothers have you got?','how much|hoeveel (niet te tellen), hoe duur|~ is this T-shirt?','how old|hoe oud|~ are you?','what time|hoe laat|~ is it?',
 'and|en|I like cats ~ dogs.','but|maar|I like tea, ~ I don\'t like coffee.','or|of|Tea ~ coffee?','because|omdat, want|I\'m happy ~ it\'s my birthday.',
 'so|dus, zodat|It was cold, ~ I wore a coat.','if|als, indien|~ it rains, we stay inside.','also|ook|I ~ have a sister.','very|heel, erg|It\'s ~ hot today.']},
{id:'mensen',niv:6,band:'A1',naam:'Mensen om je heen',w:[
 'man|man|The ~ is wearing a hat.','woman|vrouw|The ~ is reading a book.','boy|jongen|The ~ is playing football.','girl|meisje|The ~ has long hair.',
 'child|kind|Every ~ needs a hug.','children|kinderen|The ~ are in the playground.','baby|baby|The ~ is sleeping.','adult|volwassene|Tickets for an ~ cost ten pounds.',
 'teenager|tiener|My cousin is a ~.','people|mensen|Many ~ live in London.','person|persoon|She is a very kind ~.','aunt|tante|My ~ lives in Spain.',
 'uncle|oom|My ~ has a farm.','cousin|neef, nicht (kind van oom of tante)|My ~ is coming for dinner.','grandparents|opa en oma|I visit my ~ on Sunday.','twins|tweeling|Tom and Tim are ~.',
 'husband|echtgenoot, man|Her ~ is a doctor.','wife|echtgenote, vrouw|His ~ is a teacher.','parents|ouders|My ~ work in an office.','guest|gast|We have a ~ for dinner.']},
{id:'ww2',niv:6,band:'A1',naam:'Werkwoorden 2',w:[
 'begin|beginnen|The film will ~ at eight.','finish|afmaken, eindigen|~ your homework first.','try|proberen|~ again!','use|gebruiken|Can I ~ your pen?',
 'find|vinden|I can\'t ~ my keys.','lose|verliezen, kwijtraken|Don\'t ~ your ticket.','win|winnen|I want to ~ the race.','bring|meebrengen|~ a drink to the party.',
 'send|sturen|~ me a message.','show|laten zien|~ me your new phone.','learn|leren|I ~ English at school.','teach|lesgeven, leren (aan iemand)|My mum will ~ me to swim.',
 'understand|begrijpen|I don\'t ~ this word.','remember|onthouden, zich herinneren|Do you ~ my name?','forget|vergeten|Don\'t ~ your coat!','wait|wachten|~ for me!',
 'stay|blijven|~ at home today.','leave|vertrekken, weggaan|The train will ~ at ten.','live|wonen, leven|I ~ in Haarlem.','work|werken|My dad ~s in a hospital.',
 'call|bellen, roepen|I\'ll ~ you tonight.','talk|praten|Can we ~ later?','speak|spreken|Do you ~ English?','meet|ontmoeten, afspreken|Let\'s ~ at the station.',
 'visit|bezoeken|We ~ Grandma every Sunday.','carry|dragen|Can you ~ this box?','catch|vangen|~ the ball!','throw|gooien|~ the ball to me.',
 'cut|snijden, knippen|~ the paper in half.','build|bouwen|Let\'s ~ a sandcastle.','break|breken|Don\'t ~ the glass!','fall|vallen|Be careful, don\'t ~.',
 'feel|voelen|I ~ happy today.','hear|horen|Can you ~ the music?','hope|hopen|I ~ you feel better soon.','choose|kiezen|~ a card.',
 'pay|betalen|Can I ~ by card?','sell|verkopen|They ~ ice cream here.','cook|koken|My dad likes to ~.','change|veranderen, omkleden|~ your clothes after PE.']}
];

// ===== Woordtrainer A2 (klas 1 t/m 3, Cambridge A2 Key): onderwerpen en woordsoorten uit de A2-woordenlijst =====
// Regel: 'Engels woord|Nederlandse betekenis|voorbeeldzin met ~' (Brits Engels).
WT_THEMAS.push(
{id:'a2ww1',niv:7,band:'A2',naam:'Werkwoorden A2 (1)',w:[
 'agree|het eens zijn|I ~ with you.','allow|toestaan|My parents don\'t ~ phones at dinner.','arrange|regelen, afspreken|Let\'s ~ a meeting for Friday.','believe|geloven|I don\'t ~ you!',
 'check|controleren|~ your answers before you hand in the test.','collect|verzamelen, ophalen|I ~ stamps.','compare|vergelijken|~ the two pictures.','complain|klagen|He always ~s about the food.',
 'cost|kosten|How much does this ~?','decide|besluiten, beslissen|I can\'t ~ what to wear.','describe|beschrijven|Can you ~ the man you saw?','discover|ontdekken|Scientists ~ new animals every year.',
 'enjoy|genieten van, leuk vinden|I ~ reading in bed.','explain|uitleggen|Can you ~ this exercise?','fail|zakken, mislukken|I hope I don\'t ~ the test.','fix|repareren, maken|Can you ~ my bike?',
 'follow|volgen|~ me, please.','guess|raden|~ how old I am!','happen|gebeuren|What ~ed yesterday?','hate|haten, een hekel hebben aan|I ~ getting up early.',
 'hurry|zich haasten|~ up! The bus is coming.','imagine|zich voorstellen|~ a world without music.','improve|verbeteren|I want to ~ my English.','invite|uitnodigen|I\'d like to ~ you to my party.',
 'join|lid worden, meedoen|Do you want to ~ our team?','keep|houden, bewaren|You can ~ the book.','knock|kloppen|~ on the door before you go in.','mean|betekenen, bedoelen|What does this word ~?',
 'mind|het erg vinden|Do you ~ if I open the window?','miss|missen|I ~ my friends in the holidays.','move|verhuizen, bewegen|We\'re going to ~ to Utrecht.','notice|opmerken|Did you ~ her new haircut?',
 'offer|aanbieden|Can I ~ you a drink?','order|bestellen|Are you ready to ~?','pack|inpakken|~ your suitcase tonight.','plan|plannen|We ~ to go to France.',
 'prefer|liever hebben, de voorkeur geven aan|I ~ tea to coffee.','prepare|voorbereiden, klaarmaken|~ for the test.','promise|beloven|I ~ I\'ll be on time.','pull|trekken|~ the door to open it.']},
{id:'a2ww2',niv:8,band:'A2',naam:'Werkwoorden A2 (2)',w:[
 'push|duwen|~ the button.','reach|bereiken|We ~ed the top of the hill.','receive|ontvangen|Did you ~ my email?','recommend|aanraden|Can you ~ a good book?',
 'refuse|weigeren|He ~s to eat vegetables.','relax|ontspannen|I ~ in the bath.','rent|huren|We ~ a flat in the city.','repair|repareren|The man will ~ the car.',
 'repeat|herhalen|Can you ~ the question, please?','replace|vervangen|~ the old battery.','rescue|redden|The firefighters ~d the cat.','return|terugkomen, teruggeven|Please ~ the book on Monday.',
 'save|sparen, redden, opslaan|I ~ my money for a new phone.','search|zoeken|~ the internet for information.','seem|lijken|She ~s happy.','shout|schreeuwen|Don\'t ~ at me!',
 'smell|ruiken|This soup ~s good.','solve|oplossen|Can you ~ this puzzle?','spend|uitgeven, doorbrengen|I ~ a lot of money on games.','steal|stelen|Someone tried to ~ my bike.',
 'succeed|slagen, lukken|If you work hard, you will ~.','suggest|voorstellen|I ~ we go by train.','surprise|verrassen|Let\'s ~ Mum with breakfast.','taste|proeven, smaken|~ this cake!',
 'touch|aanraken|Don\'t ~ the paint. It\'s wet.','turn off|uitzetten|~ the light, please.','turn on|aanzetten|~ the TV.','wake up|wakker worden|I ~ at seven.',
 'worry|zich zorgen maken|Don\'t ~. Everything will be fine.','look for|zoeken naar|I\'m ~ing my keys.','look after|zorgen voor, passen op|I ~ my little brother.','find out|ontdekken, uitzoeken|Let\'s ~ what happened.',
 'give up|opgeven|Never ~!','get on|instappen|~ the bus here.','get off|uitstappen|~ at the next stop.','set off|vertrekken (op reis)|We ~ early in the morning.',
 'take off|uittrekken, opstijgen|~ your shoes, please.','put on|aantrekken|~ your coat. It\'s cold.','grow up|opgroeien|Where did you ~?','pick up|oppakken, ophalen|I\'ll ~ my sister from school.']},
{id:'a2bn1',niv:7,band:'A2',naam:'Bijvoeglijke naamwoorden A2 (1)',w:[
 'afraid|bang|I\'m ~ of spiders.','alone|alleen|She lives ~.','amazing|geweldig, verbazingwekkend|The view is ~!','awful|vreselijk|The food was ~.',
 'boring|saai|This film is ~.','bright|fel, helder, slim|The sun is very ~.','careful|voorzichtig|Be ~ with that knife.','comfortable|comfortabel, lekker zittend|This chair is very ~.',
 'crowded|druk, vol mensen|The beach was ~.','dangerous|gevaarlijk|Swimming here is ~.','delicious|heerlijk (eten)|This pizza is ~!','different|anders, verschillend|My brother and I are very ~.',
 'excellent|uitstekend|Your work is ~.','expensive|duur|This watch is very ~.','famous|beroemd|She is a ~ singer.','foreign|buitenlands|Do you speak a ~ language?',
 'free|gratis, vrij|The museum is ~ on Sundays.','friendly|vriendelijk|Our neighbours are very ~.','honest|eerlijk|Please give me an ~ answer.','ill|ziek|I can\'t come. I\'m ~.',
 'important|belangrijk|This is an ~ test.','interesting|interessant|What an ~ story!','lazy|lui|Don\'t be ~. Help me!','lonely|eenzaam|He felt ~ in the new town.',
 'lucky|gelukkig (bof), geluks-|You\'re ~! You won!','modern|modern|They live in a ~ house.','necessary|nodig, noodzakelijk|Is it ~ to bring a coat?','nervous|zenuwachtig|I\'m ~ about the exam.',
 'polite|beleefd|It\'s ~ to say thank you.','possible|mogelijk|Is it ~ to come later?','proud|trots|I\'m ~ of you!','ready|klaar|Are you ~? Let\'s go.',
 'safe|veilig|The children are ~ at home.','serious|serieus, ernstig|Is it a ~ problem?','similar|vergelijkbaar, soortgelijk|Our bags are very ~.','special|speciaal, bijzonder|Today is a ~ day.',
 'strange|vreemd|I heard a ~ noise.','sure|zeker|Are you ~?','useful|nuttig|This app is very ~.','surprised|verbaasd|I was ~ to see him.']},
{id:'a2bn2',niv:8,band:'A2',naam:'Bijvoeglijke naamwoorden A2 (2)',w:[
 'ancient|oeroud, uit de oudheid|We visited an ~ temple.','annoyed|geïrriteerd|I was ~ because he was late.','brave|dapper|The ~ girl saved the dog.','broken|kapot|My phone is ~.',
 'calm|kalm, rustig|Stay ~ and listen.','cheerful|vrolijk|She is always ~.','confident|zelfverzekerd|I feel ~ about the test.','curious|nieuwsgierig|Cats are very ~.',
 'disappointed|teleurgesteld|I was ~ with my mark.','embarrassed|beschaamd, gegeneerd|I was so ~ when I fell.','enormous|enorm|They have an ~ garden.','exhausted|uitgeput|After the match I was ~.',
 'fair|eerlijk, rechtvaardig|That\'s not ~!','fresh|vers, fris|I love ~ bread.','glad|blij|I\'m ~ you came.','horrible|afschuwelijk|What ~ weather!',
 'impatient|ongeduldig|Don\'t be so ~.','impossible|onmogelijk|It\'s ~ to finish this today.','jealous|jaloers|He is ~ of his brother.','local|plaatselijk, uit de buurt|We shop at the ~ market.',
 'main|belangrijkste, hoofd-|The ~ road is very busy.','narrow|smal|The street is very ~.','patient|geduldig|Our teacher is very ~.','peaceful|vredig, rustig|The village is very ~.',
 'pleasant|aangenaam|We had a ~ evening.','private|privé|This is a ~ beach.','public|openbaar|Take ~ transport.','rare|zeldzaam|This bird is very ~.',
 'rude|onbeleefd|It\'s ~ to interrupt.','shy|verlegen|He is too ~ to sing.','silly|dom, gek|Don\'t be ~!','terrible|verschrikkelijk|I had a ~ dream.',
 'tiny|piepklein|Look at that ~ mouse!','unusual|ongewoon|That\'s an ~ name.','upset|van streek, overstuur|She was ~ about the news.','wide|breed, wijd|The river is very ~.',
 'wonderful|prachtig, geweldig|We had a ~ holiday.','worried|bezorgd, ongerust|I\'m ~ about my cat.','asleep|in slaap|The baby is ~.','awake|wakker|Are you still ~?']},
{id:'a2klein',niv:8,band:'A2',naam:'Bijwoorden en verbindingswoorden A2',w:[
 'actually|eigenlijk, in werkelijkheid|I thought he was ten, but ~ he\'s twelve.','almost|bijna|It\'s ~ midnight.','although|hoewel|~ it was cold, we went swimming.','anyway|hoe dan ook, toch|It rained, but we went out ~.',
 'as well|ook|I want an ice cream ~.','at least|tenminste, minstens|It costs ~ fifty pounds.','at last|eindelijk|~! The bus is here.','especially|vooral|I like fruit, ~ apples.',
 'even|zelfs|~ my grandma has a smartphone.','finally|ten slotte, uiteindelijk|~, add the sugar.','however|echter|The film was long. ~, it was good.','instead|in plaats daarvan|There was no tea, so I had milk ~.',
 'just|net, gewoon, alleen maar|I\'ve ~ arrived.','maybe|misschien|~ we can meet tomorrow.','nearly|bijna|I ~ missed the bus.','only|alleen, maar|I have ~ two euros.',
 'perhaps|misschien|~ she is ill.','probably|waarschijnlijk|It will ~ rain later.','quite|vrij, nogal|The test was ~ easy.','rather|nogal, liever|It\'s ~ cold today.',
 'really|echt, heel|This is ~ good!','recently|onlangs, de laatste tijd|I\'ve ~ started a new hobby.','suddenly|plotseling|~ the lights went out.','together|samen|Let\'s do it ~.',
 'unfortunately|helaas|~, the shop was closed.','unless|tenzij|We\'ll go out, ~ it rains.','until|tot, totdat|Wait here ~ I come back.','while|terwijl|I listen to music ~ I do my homework.',
 'yet|al (in vragen), nog (niet)|Have you finished ~?','during|tijdens|Don\'t talk ~ the film.']},
{id:'a2huis',niv:7,band:'A2',naam:'In en om het huis',w:[
 'armchair|leunstoel|Grandpa sleeps in his ~.','blanket|deken|I need an extra ~.','carpet|vloerkleed, vaste vloerbedekking|The ~ is soft.','ceiling|plafond|There\'s a spider on the ~.',
 'cupboard|kast (met deurtjes)|The cups are in the ~.','curtains|gordijnen|Close the ~, please.','drawer|la|My socks are in the top ~.','fridge|koelkast|Put the milk in the ~.',
 'furniture|meubels|We bought new ~.','hall|hal, gang|Leave your shoes in the ~.','key|sleutel|I can\'t find my ~.','lamp|lamp|Turn on the ~.',
 'mirror|spiegel|Look in the ~.','oven|oven|The pizza is in the ~.','pillow|kussen (in bed)|I need a soft ~.','roof|dak|There\'s a cat on the ~.',
 'shelf|plank|Put the books on the ~.','sink|gootsteen|Put your plate in the ~.','sofa|bank (om op te zitten)|Let\'s sit on the ~.','stairs|trap|Go up the ~ to my room.',
 'towel|handdoek|Can I have a ~?','wall|muur|There\'s a picture on the ~.','washing machine|wasmachine|Put your clothes in the ~.','floor|vloer, verdieping|Don\'t sit on the ~.',
 'gate|hek, poort|Close the ~ behind you.','fence|schutting|The dog jumped over the ~.','do the washing-up|de afwas doen|It\'s your turn to ~.','make the bed|het bed opmaken|~ every morning.',
 'tidy|netjes|Keep your room ~.','messy|rommelig|Your room is so ~!']},
{id:'a2eten',niv:7,band:'A2',naam:'Eten en koken A2',w:[
 'bake|bakken (in de oven)|Let\'s ~ some cookies.','boil|koken (in water)|~ the eggs for five minutes.','bowl|kom|A ~ of soup, please.','cereal|ontbijtgranen|I have ~ for breakfast.',
 'crisps|chips (uit een zak)|A bag of ~, please.','cup|kopje|A ~ of tea, please.','fork|vork|You need a knife and ~.','frozen|bevroren, diepvries-|We have ~ peas.',
 'honey|honing|I like ~ on my toast.','jam|jam|Strawberry ~ is my favourite.','knife|mes|Be careful with that ~.','lemon|citroen|A ~ is sour.',
 'meal|maaltijd|Breakfast is my favourite ~.','mushroom|paddenstoel, champignon|I don\'t like ~s on my pizza.','onion|ui|~s make me cry.','pepper|peper, paprika|Add salt and ~.',
 'plate|bord|Put the food on the ~.','salt|zout|Pass the ~, please.','sauce|saus|Do you want tomato ~?','slice|plak, stuk|A ~ of bread, please.',
 'spoon|lepel|I need a ~ for my soup.','sugar|suiker|No ~ in my tea, thanks.','toast|geroosterd brood|I had ~ for breakfast.','vegetarian|vegetarisch, vegetariër|She doesn\'t eat meat. She\'s a ~.',
 'snack|tussendoortje|An apple is a healthy ~.','fry|bakken (in de pan)|~ the onions in oil.','recipe|recept|This is my grandma\'s ~.','sweet|zoet, snoepje|This cake is too ~.',
 'sour|zuur|Lemons are ~.','spicy|pittig|This curry is very ~.']},
{id:'a2winkel',niv:7,band:'A2',naam:'Winkelen',w:[
 'bargain|koopje|Only five pounds? What a ~!','bill|rekening|Can we have the ~, please?','cash|contant geld|Can I pay in ~?','change|wisselgeld|Here\'s your ~.',
 'checkout|kassa|Pay at the ~.','credit card|creditcard|Do you take ~s?','customer|klant|The ~ is always right.','discount|korting|There\'s a 20% ~ today.',
 'fitting room|paskamer|The ~ is over there.','queue|rij (wachtenden)|There\'s a long ~ at the till.','receipt|bonnetje|Keep the ~.','refund|geld terug|Can I have a ~?',
 'price|prijs|What\'s the ~ of this jacket?','try on|passen (kleding)|Can I ~ these jeans?','shopping centre|winkelcentrum|Let\'s go to the ~.','market|markt|We buy fruit at the ~.',
 'label|etiket, label|Read the ~ before you wash it.','pay by card|met de kaart betalen|Can I ~?','fit|passen (de goede maat)|These shoes don\'t ~.','sale|uitverkoop|Everything is half price in the ~.']},
{id:'a2gezond',niv:8,band:'A2',naam:'Gezondheid A2',w:[
 'ache|pijn (zeurend)|I have a stomach ~.','accident|ongeluk|There was an ~ on the road.','ambulance|ambulance|Call an ~!','appointment|afspraak|I have a doctor\'s ~ at three.',
 'bandage|verband|The nurse put a ~ on my arm.','blood|bloed|There\'s ~ on your knee.','bone|bot|He broke a ~ in his foot.','cough|hoesten, hoest|I have a bad ~.',
 'fever|koorts|She has a high ~.','flu|griep|I\'ve got the ~.','heart|hart|Your ~ beats faster when you run.','hurt|pijn doen, bezeren|My leg ~s.',
 'medicine|medicijn|Take this ~ twice a day.','pain|pijn|I have a ~ in my back.','pill|pil|Take one ~ after breakfast.','skin|huid|Protect your ~ from the sun.',
 'sore throat|keelpijn|I can\'t talk. I have a ~.','temperature|temperatuur, verhoging|Let me take your ~.','tooth|tand|I lost a ~ yesterday.','sneeze|niezen|Cover your mouth when you ~.',
 'a cold|een verkoudheid|I\'ve got ~.','chemist|apotheek, drogist|You can buy that at the ~.','healthy|gezond|Fruit is ~.','unhealthy|ongezond|Too many sweets are ~.',
 'fit|fit, in vorm|I go running to stay ~.','injured|gewond|He was ~ in the match.','rest|rust, rusten|You need some ~.','emergency|noodgeval|In an ~, call 112.']},
{id:'a2reis',niv:8,band:'A2',naam:'Reizen A2',w:[
 'abroad|in het buitenland|We go ~ every summer.','airport|vliegveld|We need to be at the ~ at six.','backpack|rugzak|Put your water in your ~.','boarding pass|instapkaart|Show your ~ at the gate.',
 'book|reserveren, boeken|I\'d like to ~ a room.','campsite|camping|The ~ is near the lake.','coach|touringcar|We went to Paris by ~.','delay|vertraging|There\'s a ~ of one hour.',
 'departure|vertrek|~ time is 10.15.','flight|vlucht|Our ~ leaves at noon.','guidebook|reisgids|Check the ~ for good restaurants.','journey|reis (de tocht)|The ~ takes three hours.',
 'luggage|bagage|Don\'t leave your ~ here.','map|kaart (landkaart)|Let\'s look at the ~.','passenger|passagier|The ~s are waiting.','passport|paspoort|Don\'t forget your ~.',
 'platform|perron|The train leaves from ~ 4.','reception|receptie|Ask at ~.','return ticket|retourtje|A ~ to London, please.','single ticket|enkele reis|A ~, please.',
 'sightseeing|bezienswaardigheden bekijken|We went ~ in Rome.','souvenir|souvenir|I bought a ~ for my mum.','timetable|dienstregeling, rooster|Check the train ~.','tourist|toerist|The city is full of ~s.',
 'traffic|verkeer|There\'s a lot of ~ today.','trip|uitstapje, reis|We\'re going on a school ~.','view|uitzicht|What a beautiful ~!','youth hostel|jeugdherberg|We stayed in a ~.',
 'suitcase|koffer|My ~ is too heavy.','arrival|aankomst|The ~ time is 14.30.']},
{id:'a2stad',niv:7,band:'A2',naam:'In de stad A2',w:[
 'bridge|brug|Walk over the ~.','building|gebouw|That ~ is very tall.','bus stop|bushalte|Wait at the ~.','car park|parkeerplaats, parkeergarage|The ~ is full.',
 'castle|kasteel|We visited an old ~.','corner|hoek|The shop is on the ~.','crossroads|kruispunt|Turn left at the ~.','factory|fabriek|My uncle works in a ~.',
 'fountain|fontein|Throw a coin in the ~.','harbour|haven|The boats are in the ~.','pavement|stoep|Walk on the ~.','petrol station|tankstation|We need to stop at a ~.',
 'police station|politiebureau|Take the wallet to the ~.','post office|postkantoor|I need stamps from the ~.','square|plein|Let\'s meet in the main ~.','statue|standbeeld|There\'s a ~ in the park.',
 'theatre|theater|We saw a play at the ~.','tower|toren|You can see the city from the ~.','traffic lights|stoplicht|Stop at the ~.','town hall|stadhuis|The ~ is in the centre.',
 'zebra crossing|zebrapad|Cross at the ~.','turn left|linksaf slaan|~ at the bank.','turn right|rechtsaf slaan|~ after the bridge.','go straight on|rechtdoor gaan|~ until you see the church.']},
{id:'a2natuur',niv:8,band:'A2',naam:'Natuur en milieu',w:[
 'cave|grot|Bats live in this ~.','cliff|klif, steile rots|Don\'t go near the ~.','coast|kust|We drove along the ~.','desert|woestijn|It\'s very dry in the ~.',
 'earth|aarde|The ~ goes around the sun.','field|veld, weiland|The cows are in the ~.','hill|heuvel|Let\'s climb the ~.','island|eiland|Texel is an ~.',
 'jungle|oerwoud, jungle|Tigers live in the ~.','lake|meer|We swam in the ~.','ocean|oceaan|The Pacific is the biggest ~.','planet|planeet|Mars is a red ~.',
 'pollution|vervuiling|Cars cause air ~.','recycle|recyclen|We ~ paper and glass.','rubbish|afval, rommel|Put the ~ in the bin.','soil|grond, aarde|Plants grow in ~.',
 'space|ruimte (heelal), plek|Astronauts travel into ~.','sunset|zonsondergang|The ~ was beautiful.','valley|dal|There\'s a village in the ~.','wave|golf (water)|The ~s are big today.',
 'wildlife|wilde dieren en planten|We saw a lot of ~ in Africa.','environment|milieu, omgeving|We must protect the ~.','energy|energie|Save ~: turn off the lights.','plastic|plastic|Don\'t use so much ~.',
 'climate|klimaat|The ~ is getting warmer.','sky|lucht, hemel|The ~ is blue.','sea|zee|We swam in the ~.','mountain|berg|The ~ is very high.']},
{id:'a2weer',niv:7,band:'A2',naam:'Het weer A2',w:[
 'cloudy|bewolkt|It\'s ~ today.','degree|graad|It\'s twenty ~s.','dry|droog|It will be ~ and sunny.','fog|mist|Drive slowly in the ~.',
 'foggy|mistig|It\'s very ~ this morning.','frost|vorst|There was ~ on the car.','ice|ijs|Be careful, there\'s ~ on the road.','lightning|bliksem|I saw ~ in the sky.',
 'mild|zacht (weer)|The winter was ~.','rainbow|regenboog|Look, a ~!','shower|bui, douche|There will be some ~s later.','storm|storm|There was a big ~ last night.',
 'sunny|zonnig|It\'s a ~ day.','thunder|donder|I\'m afraid of ~.','weather forecast|weerbericht|The ~ says it will rain.','wet|nat|My shoes are ~.',
 'windy|winderig|It\'s too ~ to cycle.','heatwave|hittegolf|There\'s a ~ in Spain.','freezing|ijskoud|It\'s ~ outside!','temperature|temperatuur|The ~ is 25 degrees.']},
{id:'a2werk',niv:8,band:'A2',naam:'Werk en bijbaan',w:[
 'apply|solliciteren, aanvragen|I want to ~ for this job.','boss|baas|My ~ is very nice.','career|carrière, loopbaan|She has a great ~.','colleague|collega|My ~s are friendly.',
 'company|bedrijf|He works for a big ~.','CV|cv|Send your ~ by email.','employee|werknemer|The shop has ten ~s.','experience|ervaring|Do you have any ~?',
 'full-time|voltijd|She works ~.','interview|sollicitatiegesprek, interview|I have a job ~ tomorrow.','manager|manager, leidinggevende|Can I speak to the ~?','office|kantoor|My mum works in an ~.',
 'part-time|deeltijd|I have a ~ job.','salary|salaris|The ~ is good.','shift|dienst (werktijd)|My ~ starts at nine.','staff|personeel|The ~ are very helpful.',
 'training|opleiding, training|You will get ~ on your first day.','volunteer|vrijwilliger|I\'m a ~ at the animal shelter.','wage|loon|What\'s the ~ per hour?','job|baan|I have a Saturday ~.']},
{id:'a2tech',niv:7,band:'A2',naam:'Technologie en communicatie',w:[
 'app|app|Download the ~.','battery|batterij|My ~ is low.','charger|oplader|Can I borrow your ~?','click|klikken|~ on the link.',
 'delete|verwijderen|~ the old photos.','download|downloaden|~ the file.','file|bestand|Save the ~.','headphones|koptelefoon|Use your ~ on the train.',
 'keyboard|toetsenbord|My ~ is broken.','laptop|laptop|I do my homework on my ~.','message|bericht|Send me a ~.','online|online|I bought it ~.',
 'password|wachtwoord|Never share your ~.','printer|printer|The ~ is out of paper.','search engine|zoekmachine|Use a ~ to find it.','social media|sociale media|I don\'t use ~ much.',
 'text|sms\'en, berichtje sturen|~ me when you arrive.','upload|uploaden|~ the video.','website|website|Visit our ~.','wifi|wifi|What\'s the ~ password?',
 'log in|inloggen|~ with your username.','link|link|Click the ~.','post|plaatsen, bericht|She ~s a photo every day.','video call|videogesprek|Let\'s have a ~ tonight.',
 'device|apparaat|Turn off all ~s.','screenshot|schermafbeelding|Take a ~.','account|account|Make an ~.','attachment|bijlage|Open the ~.']},
{id:'a2media',niv:7,band:'A2',naam:'Vrije tijd en media A2',w:[
 'actor|acteur|He\'s my favourite ~.','audience|publiek|The ~ clapped.','band|band (muziek)|My brother plays in a ~.','cartoon|tekenfilm, cartoon|I watch ~s on Saturday.',
 'channel|kanaal, zender|Change the ~.','comedy|komedie|I love a good ~.','concert|concert|We went to a ~.','documentary|documentaire|I watched a ~ about sharks.',
 'episode|aflevering|I watched the last ~.','exhibition|tentoonstelling|There\'s an ~ at the museum.','festival|festival|We went to a music ~.','hobby|hobby|My ~ is drawing.',
 'magazine|tijdschrift|I read a ~ about football.','novel|roman|She wrote a ~.','photograph|foto|Can I take a ~?','podcast|podcast|I listen to a ~ every morning.',
 'poem|gedicht|Write a ~ about winter.','programme|programma|What\'s your favourite TV ~?','series|serie|I love this ~.','singer|zanger, zangeres|She\'s a famous ~.',
 'stage|podium|The band is on ~.','comic|stripboek|I read a ~ in bed.','quiz|quiz|Let\'s do a ~.','instrument|instrument|Do you play an ~?']},
{id:'a2school',niv:7,band:'A2',naam:'School en leren A2',w:[
 'absent|afwezig|Tom is ~ today.','break|pauze|We play football at ~.','certificate|certificaat, diploma|I got a swimming ~.','classmate|klasgenoot|My ~ helped me.',
 'course|cursus, opleiding|I\'m doing a cooking ~.','dictionary|woordenboek|Look it up in the ~.','essay|opstel|Write an ~ about your holiday.','exam|examen|I have an ~ tomorrow.',
 'grade|cijfer, klas (VS)|I got a good ~.','lesson|les|The English ~ starts at nine.','mark|cijfer|What ~ did you get?','mistake|fout|I made a ~.',
 'notes|aantekeningen|Take ~ in class.','project|project, werkstuk|We\'re doing a ~ on Japan.','pupil|leerling|There are 25 ~s in my class.','report|rapport, verslag|I got a good ~.',
 'revise|leren voor een toets, herhalen|I need to ~ for my test.','subject|vak|Maths is my favourite ~.','term|periode (schooljaar)|The new ~ starts in January.','pass|halen (examen)|I hope I ~ the exam.']},
{id:'a2mening',niv:8,band:'A2',naam:'Je mening geven',w:[
 'I think|ik denk, ik vind|~ it\'s a good idea.','in my opinion|naar mijn mening|~, the book is better than the film.','I agree|ik ben het (ermee) eens|~ with you.','I disagree|ik ben het niet eens|Sorry, ~.',
 'I\'m not sure|ik weet het niet zeker|~ it\'s true.','I\'d rather|ik zou liever|~ stay at home.','it depends|dat ligt eraan|Will I come? ~.','to be honest|eerlijk gezegd|~, I didn\'t like it.',
 'on the one hand|aan de ene kant|~, it\'s cheap.','on the other hand|aan de andere kant|~, it\'s very slow.','for example|bijvoorbeeld|I like sports, ~ tennis.','that\'s why|daarom|I was ill. ~ I didn\'t come.',
 'by the way|trouwens|~, did you see Tom?','of course|natuurlijk|~ you can come!','I don\'t mind|ik vind het niet erg|~ waiting.','I can\'t stand|ik kan niet tegen, ik haat|~ cold weather.',
 'I\'m looking forward to|ik verheug me op|~ the holidays.','what do you think|wat vind jij|~ of my new shoes?','I\'m afraid|helaas, ik ben bang dat|~ I can\'t come.','it doesn\'t matter|het maakt niet uit|~. We can go tomorrow.']}
);

// ===== Woordtrainer A2, deel 2: meer onderwerpen en woordsoorten uit de A2-woordenlijst =====
// Regel: 'Engels woord|Nederlandse betekenis|voorbeeldzin met ~' (Brits Engels). Woorden die al in een leerdoel staan, slaat de trainer over.
WT_THEMAS.push(
{id:'a2kleding',niv:7,band:'A2',naam:'Kleding en accessoires',w:[
 'belt|riem|These trousers need a ~.','boots|laarzen|Wear your ~ in the snow.','bracelet|armband|She has a silver ~.','button|knoop|A ~ fell off my shirt.',
 'cap|pet|He always wears a baseball ~.','earrings|oorbellen|Those ~ are beautiful.','gloves|handschoenen|Put on your ~. It\'s cold.','handbag|handtas|My mum\'s ~ is red.',
 'jumper|trui|This ~ is very warm.','necklace|ketting|She wore a gold ~.','pocket|zak (in kleding)|Put your phone in your ~.','pyjamas|pyjama|I put on my ~.',
 'raincoat|regenjas|Take your ~ with you.','ring|ring|He gave her a ~.','sandals|sandalen|I wear ~ in summer.','scarf|sjaal|A warm ~ for winter.',
 'skirt|rok|She\'s wearing a blue ~.','suit|pak (kostuum)|Dad wears a ~ to work.','sweatshirt|sweater|I like your ~.','swimsuit|badpak|Don\'t forget your ~.',
 'tie|stropdas|Our school uniform has a ~.','tights|panty, maillot|She wears black ~.','wallet|portemonnee|I lost my ~.','zip|rits|The ~ on my coat is broken.',
 'fashion|mode|She loves ~.','wear|dragen (kleding)|I ~ glasses.','sleeve|mouw|The ~s are too long.','umbrella|paraplu|Take an ~ with you.',
 'glasses|bril|I can\'t read without my ~.','watch|horloge|My ~ is five minutes fast.']},
{id:'a2sport',niv:7,band:'A2',naam:'Sport A2',w:[
 'athlete|atleet|She is a famous ~.','bat|knuppel, slaghout|Hit the ball with the ~.','beat|verslaan|We ~ them 3-1.','competition|wedstrijd, competitie|I won a drawing ~.',
 'court|baan (tennis, basketbal)|The tennis ~ is wet.','cycling|wielrennen, fietsen|~ is popular in the Netherlands.','diving|duiken|~ in the sea is great.','goal|doel, doelpunt|What a great ~!',
 'goalkeeper|keeper|The ~ caught the ball.','gym|sportschool, gymzaal|I go to the ~ twice a week.','helmet|helm|Always wear a ~ on your bike.','match|wedstrijd|We have a ~ on Saturday.',
 'medal|medaille|She won a gold ~.','net|net|The ball hit the ~.','pitch|veld (voetbal, hockey)|The players are on the ~.','race|race, wedstrijd (snelheid)|Who won the ~?',
 'racket|racket|I need a new tennis ~.','referee|scheidsrechter|The ~ blew the whistle.','score|scoren, stand|What\'s the ~?','skate|schaatsen, skaten|Can you ~?',
 'surfing|surfen|We went ~ in Portugal.','team|team, ploeg|Our ~ won!','sailing|zeilen|~ is fun when it\'s windy.','climbing|klimmen|I go ~ every Friday.',
 'fan|fan, supporter|I\'m a big ~ of Ajax.','draw|gelijkspel|The match was a ~: 2-2.','player|speler|He\'s the best ~ in the team.','training|training|We have ~ on Tuesday.',
 'whistle|fluitje|The referee blew his ~.','stadium|stadion|The ~ was full.']},
{id:'a2tijd',niv:7,band:'A2',naam:'Tijd en data',w:[
 'century|eeuw|This castle is from the 12th ~.','date|datum, afspraakje|What\'s the ~ today?','decade|decennium (tien jaar)|Prices have doubled in a ~.','fortnight|twee weken|We\'re going away for a ~.',
 'half an hour|een half uur|The film starts in ~.','midday|twaalf uur \'s middags|We have lunch at ~.','midnight|middernacht|I went to bed at ~.','moment|moment|Wait a ~, please.',
 'quarter|kwart|It\'s a ~ past three.','second|seconde|It only takes a ~.','weekday|doordeweekse dag|The shop is open on ~s.','the day after tomorrow|overmorgen|We leave ~.',
 'the day before yesterday|eergisteren|I saw him ~.','ago|geleden|I moved here two years ~.','on time|op tijd (precies)|The train left ~.','in time|op tijd (niet te laat)|We arrived just ~ for the film.',
 'at the moment|op dit moment|I\'m busy ~.','nowadays|tegenwoordig|~ everyone has a phone.','once|één keer, eens|I go swimming ~ a week.','twice|twee keer|I\'ve been to London ~.',
 'future|toekomst|What do you want to be in the ~?','past|verleden|In the ~, people didn\'t have cars.','calendar|kalender|Write it on the ~.','birthday|verjaardag|When is your ~?',
 'clock|klok|The ~ on the wall is wrong.','alarm|wekker, alarm|My ~ goes off at seven.']},
{id:'a2dieren',niv:7,band:'A2',naam:'Dieren A2',w:[
 'bee|bij|A ~ makes honey.','butterfly|vlinder|Look at that beautiful ~!','camel|kameel|A ~ can walk in the desert for days.','crocodile|krokodil|A ~ has big teeth.',
 'deer|hert|We saw a ~ in the forest.','dolphin|dolfijn|~s are very clever.','donkey|ezel|The ~ is carrying a bag.','eagle|arend, adelaar|An ~ can see very far.',
 'fly|vlieg|There\'s a ~ in my soup!','fox|vos|A ~ has a long tail.','frog|kikker|The ~ jumped into the water.','goat|geit|The ~ eats grass.',
 'insect|insect|An ant is an ~.','lamb|lammetje|The ~ is with its mother.','owl|uil|An ~ hunts at night.','parrot|papegaai|Our ~ can talk.',
 'penguin|pinguïn|A ~ can\'t fly.','shark|haai|A ~ is a big fish.','spider|spin|There\'s a ~ in the bath.','squirrel|eekhoorn|The ~ is eating a nut.',
 'swan|zwaan|A white ~ on the lake.','tortoise|landschildpad|Our ~ is fifty years old.','whale|walvis|The blue ~ is the biggest animal.','wolf|wolf|The ~ lives in the forest.',
 'wing|vleugel|The bird hurt its ~.','tail|staart|My dog wags its ~.','feather|veer|A ~ from a bird.','fur|vacht|The cat has soft ~.']},
{id:'a2landen',niv:8,band:'A2',naam:'Landen en nationaliteiten',w:[
 'country|land|Which ~ are you from?','nationality|nationaliteit|What\'s your ~?','Britain|Groot-Brittannië|London is the capital of ~.','British|Brits|She is ~.',
 'Scotland|Schotland|Edinburgh is in ~.','Scottish|Schots|He has a ~ accent.','Ireland|Ierland|Dublin is the capital of ~.','Irish|Iers|I love ~ music.',
 'Wales|Wales|~ is next to England.','Welsh|Welsh (uit Wales)|~ is a language too.','the USA|de Verenigde Staten|New York is in ~.','American|Amerikaans|My aunt is ~.',
 'Germany|Duitsland|Berlin is in ~.','German|Duits|Do you speak ~?','France|Frankrijk|We went camping in ~.','French|Frans|I like ~ bread.',
 'Spain|Spanje|It\'s hot in ~.','Spanish|Spaans|~ is spoken in many countries.','Italy|Italië|Rome is in ~.','Italian|Italiaans|I love ~ food.',
 'the Netherlands|Nederland|I live in ~.','Dutch|Nederlands|I am ~.','Belgium|België|Brussels is the capital of ~.','Belgian|Belgisch|~ chocolate is famous.',
 'China|China|~ has a lot of people.','Chinese|Chinees|She is learning ~.','Japan|Japan|Tokyo is in ~.','Japanese|Japans|~ food is healthy.',
 'Turkey|Turkije|Istanbul is in ~.','Turkish|Turks|My neighbour speaks ~.','Poland|Polen|Warsaw is the capital of ~.','Polish|Pools|He is ~.',
 'Morocco|Marokko|We went on holiday to ~.','Moroccan|Marokkaans|~ food is delicious.','Europe|Europa|The Netherlands is in ~.','European|Europees|Spain is a ~ country.']},
{id:'a2beroep',niv:7,band:'A2',naam:'Beroepen A2',w:[
 'architect|architect|An ~ designs buildings.','artist|kunstenaar|She is a famous ~.','baker|bakker|The ~ makes bread.','builder|bouwvakker|The ~s are building a new house.',
 'butcher|slager|We buy meat at the ~\'s.','cleaner|schoonmaker|The ~ comes on Fridays.','engineer|ingenieur, technicus|My mum is an ~.','firefighter|brandweerman, brandweervrouw|The ~ put out the fire.',
 'hairdresser|kapper|I\'m going to the ~.','journalist|journalist|The ~ wrote an article.','lawyer|advocaat|You need a good ~.','mechanic|monteur|The ~ fixed our car.',
 'musician|muzikant|He\'s a talented ~.','photographer|fotograaf|The ~ took our picture.','pilot|piloot|The ~ flies the plane.','plumber|loodgieter|Call a ~. The pipe is broken.',
 'police officer|politieagent|Ask a ~ for help.','receptionist|receptionist|The ~ gave us the key.','sailor|zeeman|The ~ works on a ship.','secretary|secretaresse|Ask the school ~.',
 'soldier|soldaat|My grandfather was a ~.','tour guide|reisleider, gids|The ~ showed us the city.','waiter|ober|The ~ brought our food.','vet|dierenarts|We took the cat to the ~.',
 'designer|ontwerper|She\'s a fashion ~.','chef|kok (in een restaurant)|The ~ makes great pasta.','programmer|programmeur|A ~ writes computer code.','postman|postbode|The ~ brings letters.']},
{id:'a2zn',niv:8,band:'A2',naam:'Belangrijke zelfstandige naamwoorden',w:[
 'advice|advies|Can you give me some ~?','chance|kans|This is your last ~.','choice|keuze|You have a ~.','idea|idee|That\'s a great ~!',
 'problem|probleem|No ~!','reason|reden|What\'s the ~?','result|resultaat, uitslag|What was the ~ of the match?','rule|regel|Follow the ~s.',
 'situation|situatie|It\'s a difficult ~.','solution|oplossing|We need a ~.','success|succes|The party was a big ~.','information|informatie|I need more ~.',
 'knowledge|kennis|She has a lot of ~ about animals.','memory|herinnering, geheugen|I have a good ~.','question|vraag|Can I ask a ~?','truth|waarheid|Tell me the ~.',
 'voice|stem|She has a beautiful ~.','noise|lawaai, geluid|What\'s that ~?','sound|geluid|I love the ~ of the sea.','shape|vorm|What ~ is it? A circle.',
 'difference|verschil|What\'s the ~?','example|voorbeeld|Can you give an ~?','fact|feit|Is that a ~?','joke|grap|Tell me a ~.',
 'luck|geluk (toeval)|Good ~ with your exam!','peace|vrede, rust|I want some ~ and quiet.','power|macht, kracht, stroom|There\'s no ~ in the house.','skill|vaardigheid|Swimming is an important ~.',
 'habit|gewoonte|Reading is a good ~.','dream|droom|I had a strange ~.','secret|geheim|Can you keep a ~?','plan|plan|What\'s the ~ for today?',
 'thing|ding|What\'s that ~?','way|manier, weg|This is the best ~ to do it.','part|deel|This is the best ~ of the film.','place|plek, plaats|This is my favourite ~.']},
{id:'a2ww3',niv:9,band:'A2',naam:'Werkwoorden A2 (3)',w:[
 'add|toevoegen, optellen|~ some salt.','appear|verschijnen|A man ~ed at the door.','avoid|vermijden|~ the busy roads.','bite|bijten|Does your dog ~?',
 'blow|blazen, waaien|~ out the candles!','burn|branden, verbranden|Don\'t ~ the toast.','contain|bevatten|This drink ~s a lot of sugar.','continue|doorgaan|~ reading, please.',
 'cover|bedekken|~ the pan with a lid.','create|creëren, maken|Let\'s ~ a new game.','cross|oversteken|~ the road carefully.','cry|huilen|Don\'t ~.',
 'deliver|bezorgen|They ~ pizza to your house.','depend|afhankelijk zijn (van)|It ~s on the weather.','develop|ontwikkelen|Babies ~ very quickly.','disappear|verdwijnen|My keys have ~ed!',
 'drop|laten vallen|Don\'t ~ the eggs!','encourage|aanmoedigen|My parents ~ me to read.','enter|binnengaan|~ the room quietly.','expect|verwachten|I ~ he will come.',
 'fill|vullen|~ the glass with water.','hide|verstoppen|~ the present under the bed.','hit|slaan, raken|He ~ the ball very hard.','hold|vasthouden|~ my hand.',
 'introduce|voorstellen (aan iemand)|Let me ~ my friend.','kick|schoppen|~ the ball!','laugh|lachen|Everyone ~ed at the joke.','lift|optillen|Can you ~ this box?',
 'marry|trouwen met|She wants to ~ him.','measure|meten|~ the table.','mix|mengen|~ the flour and the eggs.','own|bezitten|Do you ~ a car?',
 'paint|verven, schilderen|Let\'s ~ the wall blue.','pour|gieten, schenken|~ the milk into the bowl.','pretend|doen alsof|He ~ed to be ill.','print|printen|Can you ~ this for me?',
 'realise|beseffen|I didn\'t ~ it was so late.','reduce|verminderen|~ your screen time.','remove|verwijderen, weghalen|~ your shoes, please.','ride|rijden (fiets, paard)|Can you ~ a horse?',
 'shake|schudden|~ the bottle.','shine|schijnen|The sun is ~ing.','smile|glimlachen|~ for the photo!','thank|bedanken|I want to ~ you.',
 'translate|vertalen|Can you ~ this sentence?','trust|vertrouwen|I ~ you.','vote|stemmen (verkiezing)|Who did you ~ for?','warn|waarschuwen|I ~ed you!',
 'waste|verspillen|Don\'t ~ water.','weigh|wegen|How much do you ~?','whisper|fluisteren|Don\'t ~ in class.','wish|wensen|I ~ I could fly.',
 'wonder|zich afvragen|I ~ where she is.','wrap|inpakken (cadeau)|Let\'s ~ the presents.','attack|aanvallen|The dog ~ed the cat.','celebrate|vieren|Let\'s ~ your birthday!']},
{id:'a2bn3',niv:9,band:'A2',naam:'Bijvoeglijke naamwoorden A2 (3)',w:[
 'able|in staat|Will you be ~ to come?','active|actief|My grandma is very ~.','available|beschikbaar|Is this seat ~?','basic|basis-, eenvoudig|I know some ~ Spanish.',
 'bored|verveeld|I\'m ~. Let\'s do something.','certain|zeker|Are you ~?','clear|duidelijk, helder|Is that ~?','correct|juist, correct|That\'s the ~ answer.',
 'cute|schattig|What a ~ puppy!','deep|diep|The lake is very ~.','double|dubbel|I\'d like a ~ room.','electric|elektrisch|We have an ~ car.',
 'extra|extra|Can I have an ~ blanket?','false|onwaar, vals|True or ~?','familiar|bekend|Your face looks ~.','fantastic|fantastisch|The concert was ~!',
 'final|laatste, finale|This is the ~ question.','flat|plat|The Netherlands is very ~.','frightened|bang|The little boy was ~.','gentle|zacht, voorzichtig|Be ~ with the baby.',
 'hard|hard, moeilijk|This bread is ~.','helpful|behulpzaam, nuttig|Thanks, that\'s very ~.','huge|enorm|Their house is ~.','international|internationaal|It\'s an ~ school.',
 'likely|waarschijnlijk|It\'s ~ to rain.','low|laag|The bridge is very ~.','national|nationaal|It\'s a ~ holiday.','natural|natuurlijk|Is that her ~ hair colour?',
 'noisy|lawaaierig|The classroom is ~.','ordinary|gewoon|It was an ~ day.','perfect|perfect|Your English is ~!','personal|persoonlijk|That\'s a ~ question.',
 'positive|positief|Try to stay ~.','negative|negatief|Don\'t be so ~.','pretty|mooi, knap|What a ~ dress!','real|echt|Is that a ~ diamond?',
 'responsible|verantwoordelijk|You are ~ for the dog.','round|rond|The table is ~.','sharp|scherp|Be careful, the knife is ~.','simple|eenvoudig|It\'s a ~ question.',
 'single|enkel, alleenstaand|A ~ room, please.','soft|zacht|This pillow is very ~.','straight|recht|Draw a ~ line.','thick|dik|This book is very ~.',
 'thin|dun|The ice is too ~.','tight|strak|These shoes are too ~.','true|waar|Is it ~?','typical|typisch|This is ~ Dutch weather.',
 'weak|zwak|I feel ~ after the flu.','wild|wild|They saw ~ animals.','wooden|houten|A ~ table.','plain|eenvoudig, effen|A ~ white T-shirt.']}
);
WT_THEMAS.push(
{id:'a2hoeveel',niv:8,band:'A2',naam:'Hoeveelheden en kleine woorden',w:[
 'a lot of|veel|There are ~ people here.','a few|een paar|I have ~ friends in Spain.','a little|een beetje|Can I have ~ milk?','enough|genoeg|Do we have ~ chairs?',
 'half|half, helft|Cut the apple in ~.','both|allebei|~ my brothers play football.','each|elk, ieder|~ student gets a book.','either|een van beide, ook niet|You can have ~ cake.',
 'neither|geen van beide|~ answer is correct.','plenty of|genoeg, volop|We have ~ time.','several|verscheidene, een aantal|I\'ve seen that film ~ times.','none|geen (enkele)|~ of my friends came.',
 'nobody|niemand|~ was at home.','someone|iemand|~ is at the door.','something|iets|I want to tell you ~.','everything|alles|~ is ready.',
 'nothing|niets|There\'s ~ in the fridge.','anywhere|ergens, overal|I can\'t find it ~.','somewhere|ergens|Let\'s go ~ warm.','everywhere|overal|I looked ~.',
 'everyone|iedereen|~ likes pizza.','anything|iets, wat dan ook|Do you need ~?','another|nog een, een ander|Can I have ~ biscuit?','other|ander|Where are the ~ children?',
 'most|de meeste|~ people have a phone.','less|minder|I want to spend ~ time online.','more|meer|Can I have ~ juice?','too much|te veel|I ate ~.',
 'too many|te veel (te tellen)|There are ~ cars in the city.','only one|maar één|There\'s ~ apple left.']},
{id:'a2sociaal',niv:7,band:'A2',naam:'Zinnetjes voor elke dag',w:[
 'Nice to meet you.|Leuk je te ontmoeten.|Hi, I\'m Sam. ~','How are you?|Hoe gaat het?|Hi Emma! ~','Excuse me.|Pardon, neem me niet kwalijk.|~ Where is the station?','I\'m sorry.|Het spijt me.|~ I\'m late.',
 'Never mind.|Laat maar, geeft niet.|~, it doesn\'t matter.','Here you are.|Alsjeblieft (bij het geven).|Can I have the salt? ~','You\'re welcome.|Graag gedaan.|Thank you! ~','Good luck!|Succes!|~ with your exam.',
 'Well done!|Goed gedaan!|You got a ten? ~','Have fun!|Veel plezier!|~ at the party.','Get well soon.|Beterschap.|You\'re ill? ~','Congratulations!|Gefeliciteerd!|~ on your new baby!',
 'See you later.|Tot straks.|Bye! ~','Take care.|Pas goed op jezelf.|Bye, ~!','What\'s wrong?|Wat is er aan de hand?|You look sad. ~','Can you help me?|Kun je me helpen?|~ I can\'t open this.',
 'Could you repeat that?|Kunt u dat herhalen?|Sorry, ~','How do you spell it?|Hoe spel je het?|My name is Smith. ~','What does it mean?|Wat betekent het?|I don\'t know this word. ~','Let\'s go!|Kom op, laten we gaan!|Are you ready? ~',
 'Cheers!|Proost! Bedankt! (informeel)|~ for your help.','Fine, thanks.|Goed, dank je.|How are you? ~','Bless you!|Gezondheid! (na niezen)|Atishoo! ~','Hurry up!|Schiet op!|~ We\'re late!']}
);

// ===== Meer vraagvormen (standaardroutine Op Niveau, 3-12-2026) =====
// Onderzoek naar toetsend leren: gemengde vormen werken het best, en wat een kind later zelf moet schrijven
// (grammaticavormen, meervoud, vaste combinaties) oefent het ook door het zelf te typen.
// 1) Zelf typen: grammaticavragen met een open plek (___). De mogelijke antwoorden staan erbij als hint, omdat
//    er buiten de opties soms nog een goed antwoord is (who/that). Spelling telt mee, zoals bij een toets Engels.
// 2) Zin verbeteren: bij "Welke zin is goed?" ziet de leerling een foute zin en typt hem goed over. Pas vanaf Niveau 7
//    (brugklas) en niet in de dyslexiemodus: jonge en dyslectische leerlingen onthouden een fout woordbeeld soms juist.
// 3) Koppelen: valse vrienden, idioom, Brits/Amerikaans en synoniemen/tegenstellingen.
// Gesprekssituaties (spreken), lezen en luisteren blijven meerkeuze: daar kies je de passende reactie of het antwoord uit een tekst.
(function(){
  const kaal=s=>enKaal(String(s==null?'':s)).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const kortWoord=g=>{ const t=kaal(g); return t.length>0&&t.length<=25&&t.split(' ').length<=3&&!/[.?!]$/.test(t) };
  const SAMEN=[["There is","There's"],["do not","don't"],["does not","doesn't"],["did not","didn't"],["must not","mustn't"],["is not","isn't"],["are not","aren't"],["was not","wasn't"],["were not","weren't"],["have not","haven't"],["has not","hasn't"],["will not","won't"],["cannot","can't"],["would not","wouldn't"]];
  const varianten=g=>{ const o=[]; SAMEN.forEach(([a,b])=>{ if(g.includes(a)) o.push(g.replace(a,b)); if(g.includes(b)) o.push(g.replace(b,a)) }); return o };
  const lev=(a,b)=>{ if(Math.abs(a.length-b.length)>6) return 99; const d=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){ let p=d[0]; d[0]=i; for(let j=1;j<=b.length;j++){ const t=d[j]; d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t } } return d[b.length] };
  const gatOk=(ld,q)=>/___/.test(q.vraag)&&kortWoord(q.goed)&&q.fout.length>=1&&q.fout.every(f=>kortWoord(f[0]))&&(ld.dom==='G'||ld.sub==='collocaties'||ld.sub==='valkuilen'||ld.sub==='nuance');
  const ZIN_VRAAG=/^Welke? (zin )?is (goed|correct)\??$/i;
  const bijnaZin=v=>{ const g=kaal(v.goed); let best=null, bd=5; v.fout.forEach(f=>{ const t=kaal(f[0]); const d=lev(t,g); if(d>0&&d<bd){ bd=d; best=t } }); return best };
  const term=q=>{ const s=String(q.vraag); const b=s.match(/<b>([^<]{2,60})<\/b>/)||s.match(/\[\[([^\]]{2,60})\]\]/); return b?b[1].trim():'' };
  const BETEKENIS=/\bWat (betekent|bedoelt|zegt een)\b|^@.*<b>/i;
  let open=0, verb=0, kp=0;
  for(const ld of LDS){
    const pool=ld.pool; if(!pool||!pool.length||['L','K','M'].includes(ld.dom)||ld.antw) continue;
    // 1) zelf typen bij een open plek
    const ok=pool.filter(q=>gatOk(ld,q));
    if(ld.niv>=3&&ok.length>=4&&ok.length>=pool.length/2){
      ld.typGat=true; ld.openOk=v=>gatOk(ld,v);
      ld.antw=v=>kaal(v.goed); ld.alt=v=>varianten(kaal(v.goed));
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']);
      open++; continue;
    }
    // 2) zin verbeteren
    const zin=pool.filter(q=>ZIN_VRAAG.test(kaal(q.vraag))&&kaal(q.goed).length<=90&&bijnaZin(q));
    if(ld.niv>=7&&zin.length>=4&&zin.length>=pool.length/2){
      ld.verbeter=true; ld.hoofd=true; ld.leesteken=true;
      ld.openOk=v=>ZIN_VRAAG.test(kaal(v.vraag))&&!!bijnaZin(v);
      ld.antw=v=>kaal(v.goed); ld.alt=v=>varianten(kaal(v.goed));
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'Deze zin is nog niet goed. Kijk naar de woordvolgorde en de spelling.',f[2]||ld.tag||'']);
      verb++; continue;
    }
    // 3) koppelen
    if(ld.koppel) continue;
    const paren=[], links=new Set(), rechts=new Set();
    pool.forEach(q=>{ const t=term(q), g=kaal(q.goed); if(!t||!g||g.length>50||/___/.test(q.vraag)||!BETEKENIS.test(String(q.vraag))) return;
      const lk=t.toLowerCase(), rk=g.toLowerCase(); if(links.has(lk)||rechts.has(rk)) return; links.add(lk); rechts.add(rk);
      paren.push([E(esc(t)),/^@/.test(q.goed)?E(esc(g)):esc(g)]) });
    if(paren.length>=5){ ld.koppel=(v,r)=>({vraag:'Koppel wat bij elkaar hoort.',paren:r.shuffle(paren).slice(0,4)}); kp++ }
  }
  // synoniemen en tegenstellingen: koppelen met de woordenlijst van het thema (verzameld uit de generator)
  for(const ld of LDS){ if(ld.sub!=='relaties'||ld.koppel||!/\.relaties$/.test(ld.id)) continue;
    const syn=new Map(), teg=new Map();
    for(let s=1;s<=400;s++){ let v; try{ v=ld.gen(RNG(s*31+7)) }catch(e){ break } if(!v||!v.e) break;
      if(v.e.syn&&!syn.has(v.e.w)) syn.set(v.e.w,v.e.syn); if(v.e.teg&&!teg.has(v.e.w)) teg.set(v.e.w,v.e.teg) }
    const uniek=m=>{ const r=new Set(), out=[]; m.forEach((b,w)=>{ const k=b.toLowerCase(); if(!r.has(k)&&!m.has(b)){ r.add(k); out.push([E(esc(w)),E(esc(b))]) } }); return out };
    const ps=uniek(syn), pt=uniek(teg);
    if(ps.length>=5) ld.koppel=(v,r)=>({vraag:'Koppel elk woord aan een woord dat (bijna) hetzelfde betekent.',paren:r.shuffle(ps).slice(0,4)});
    else if(pt.length>=5) ld.koppel=(v,r)=>({vraag:'Koppel elk woord aan het tegenovergestelde.',paren:r.shuffle(pt).slice(0,4)});
    if(ld.koppel) kp++ }
  // open vorm bij een vraag die er niet geschikt voor is → meerkeuze met hetzelfde zaadje; hint en foute zin in beeld
  const _maakItemVorm=maakItem;
  maakItem=function(id,opt={}){ let it=_maakItemVorm(id,opt); const ld=LD[id];
    if(ld&&ld.openOk&&(it.vorm==='open'||it.vorm==='faded2')&&(!ld.openOk(it.v)||(ld.verbeter&&typeof leesSteun==='function'&&leesSteun()))) it=_maakItemVorm(id,Object.assign({},opt,{seed:it.seed,vorm:'mc'}));
    if(ld&&ld.typGat&&it.vorm==='open'){ const keus=[kaal(it.v.goed)].concat(it.v.fout.map(f=>kaal(f[0]))).sort((a,b)=>a.localeCompare(b,'en'));
      it.vraag=`Typ het goede antwoord.<br>${String(it.vraag).replace(/^Kies [^<]*<br>/,'')}<br><i>Kies uit: ${keus.map(k=>E(esc(k))).join(' · ')}</i>` }
    // ook bij andere typvragen met een open plek zonder hint tussen haakjes (bv. 'I promise I ___ tell anyone.'):
    // zonder keuzes passen er vaak meer woorden (won't, will, can't…). De keuzes staan erbij, typen blijft de oefening.
    else if(ld&&!ld.dictee&&it.vorm==='open'&&it.v&&it.v.goed!=null&&Array.isArray(it.v.fout)&&it.v.fout.length&&/___/.test(String(it.vraag))&&!/___\s*\(/.test(String(it.vraag))&&!/Kies uit:/.test(String(it.vraag))){
      const keus=[...new Set([kaal(it.v.goed)].concat(it.v.fout.map(f=>kaal(f[0]))))].sort((a,b)=>a.localeCompare(b,'en'));
      it.vraag=`${String(it.vraag)}<br><i>Kies uit: ${keus.map(k=>E(esc(k))).join(' · ')}</i>` }
    if(ld&&ld.verbeter&&it.vorm==='open') it.vraag=`Deze zin bevat een fout. Typ de zin goed over.<span class="breedvak"></span><br><i>${E(esc(bijnaZin(it.v)))}</i>`;
    return it };
})();

// ===== Ook goed bij zelf typen: Amerikaanse spelling en gangbare andere woorden (besluit 2-12-2026) =====
// Brits Engels is de standaard, maar een Amerikaans woord of Amerikaanse spelling rekenen we niet fout.
// Niet bij de spellingsdictees: daar oefen je juist de Britse spelling van het woord dat je hoort.
(function(){
  const ANDERS={ maths:['math'], headteacher:['head teacher','head','principal'], sofa:['couch','settee'], bike:['bicycle'], football:['soccer'],
    shop:['store'], 'police officer':['policeman','policewoman'], 'shop assistant':['sales assistant','salesperson'], firefighter:['fireman','firewoman'],
    vet:['veterinarian'], 'watch TV':['watch television'], underground:['tube','subway'], plane:['aeroplane','airplane'], motorbike:['motorcycle'],
    lorry:['truck'], holiday:['vacation'], luggage:['baggage'], rubbish:['garbage','trash'], flat:['apartment'], autumn:['fall'], attic:['loft'],
    hoover:['vacuum'], 'tidy up':['tidy','clean up'], 'do the dishes':['wash up','do the washing-up'], jumper:['sweater','pullover'],
    trainers:['sneakers'], pavement:['sidewalk'], crossroads:['crossing','junction','intersection'], 'town hall':['city hall'], harbour:['port'],
    'pocket money':['allowance'], wallet:['purse'], queue:['line'], present:['gift'], biscuit:['cookie'], 'skipping rope':['jump rope'],
    sandpit:['sandbox'], 'teddy bear':['teddy'], 'go shopping':['shop'], cook:['chef'], 'stomach ache':['stomachache','tummy ache'],
    ill:['sick'], test:['exam'], mark:['grade'], pupil:['student'], canteen:['cafeteria'], 'bus stop':['bus station'] };
  // per woord, voorzichtig: alleen bekende Britse uitgangen (colour, organise, centre, catalogue, travelled, defence…)
  const GEEN_OUR=/^(four|your|hour|tour|pour|flour|sour|detour|devour|contour|our)$/;
  const GEEN_ISE=/(practise|advise|exercise|surprise|promise|rise|wise|noise|raise|praise|despise|compromise|advertise|televise|supervise|revise|improvise|enterprise|expertise|premise|disguise|devise|cruise|paradise|concise|precise|treatise|chemise|demise|reprise|incise|excise)$/;
  const LL=/^(travel|cancel|label|model|level|fuel|signal|quarrel|marvel|dial|total|counsel|channel|tunnel|shovel|jewel)l(ed|ing|er|ers)$/;
  const amWoord=w=>{ const o=[]; const k=w.toLowerCase();
    if(/our(s|ed|ing|ite|ites|able|ful)?$/.test(k)&&!GEEN_OUR.test(k.replace(/(s|ed|ing|ite|ites|able|ful)$/,''))&&k.length>4) o.push(w.replace(/our(s|ed|ing|ite|ites|able|ful)?$/,'or$1'));
    const st=k.replace(/(s|d)$/,''); if(/[a-z]{3,}is(e|es|ed|ing|ation|ations)$/.test(k)&&!GEEN_ISE.test(k.replace(/(s|d|ing)$/,'').replace(/ing$/,'e'))&&!GEEN_ISE.test(st)) o.push(w.replace(/is(e|es|ed|ing|ation|ations)$/,'iz$1'));
    if(/(cen|thea|lit|met|kilomet|centimet|millimet|fib)re(s)?$/.test(k)) o.push(w.replace(/re(s)?$/,'er$1'));
    if(/(catal|dial|monol|anal)ogue(s)?$/.test(k)) o.push(w.replace(/ogue(s)?$/,'og$1'));
    if(LL.test(k)) o.push(w.replace(/l(ed|ing|er|ers)$/,'$1'));
    if(/^(defence|offence|licence|pretence)$/.test(k)) o.push(w.replace(/ce$/,'se'));
    if(/^practise(s|d)?$/.test(k)) o.push(w.replace('practise','practice'));
    if(/^grey/.test(k)) o.push(w.replace(/^grey/i,'gray')); if(/^tyres?$/.test(k)) o.push(w.replace(/^tyre/,'tire'));
    if(/^programmes?$/.test(k)) o.push(w.replace('programme','program')); if(k==='mum') o.push('mom'); if(k==='aeroplane') o.push('airplane');
    return o };
  const amVormen=t=>{ const ws=t.split(' '); const out=new Set(); ws.forEach((w,i)=>amWoord(w).forEach(x=>{ const c=ws.slice(); c[i]=x; out.add(c.join(' ')) })); return [...out] };
  for(const ld of LDS){
    if(!ld.antw||ld.sub==='spelling'||!(ld.dom==='W'||ld.dom==='G')) continue;
    const oud=ld.alt;
    ld.alt=function(v){ const basis=[ld.antw(v)].concat(oud?oud(v):[]).map(x=>String(x));
      const extra=[]; basis.forEach(b=>{ if(ld.sub==='vertalen') (ANDERS[b]||[]).forEach(x=>extra.push(x));
        if(!/\s/.test(b)||b.split(' ').length<=3) extra.push(...amVormen(b)) });
      const fout=new Set((ld.fouten?ld.fouten(v):[]).map(f=>String(f[0]).toLowerCase()));
      return [...new Set(basis.slice(1).concat(extra))].filter(x=>x&&!fout.has(x.toLowerCase())) };
  }
})();

// ===== Slot van de vragenbank: van alle Engelse leesteksten leerdoelen maken (per niveau per leesvaardigheid) =====
leesLeerdoelenEN();
// uitleg van elk leerdoel: [[Engels]] wordt lang="en" (ook bij fabrieken die dat zelf niet doen, zoals volgorde en saboteur)
LDS.forEach(l=>{ if(typeof l.uitleg==='string'&&/\[\[|^@/.test(l.uitleg)) l.uitleg=enM(l.uitleg) });

// ===== Didactiek Engels: regel terug bij een fout, regelkaart als hulpmiddel, extra informatie voor de docent =====
// Bij rekenen zakt een leerling na een fout terug naar het model (strook, getallenlijn). Bij Engels is dat de regel of de
// strategie: na een fout op trede 3 staat bij de volgende opgave van dat leerdoel de regel er meteen bij
// (expliciete instructie + direct toepassen). Alleen bij oefenen, niet in toetsen.
function modelSteun(it){
  try{
    if(!SES||SES.soort!=='oefen'||it.trede!==3||it.bron==='spiegel') return '';
    const x=ldS(it.ld); if(!(x.frij>=1)) return '';
    return `<div class="uitlegblok modelsteun"><span class="eyebrow">Vorige keer ging het mis · denk aan de regel</span><p>${LD[it.ld].uitleg}</p></div>`;
  }catch(e){ return '' }
}
// Leerdoelen waarbij snelheid ertoe doet (automatiseren): woorden vlot lezen en veelvoorkomende werkwoordvormen.
const AUTOMATISEREN = [];
function didactiekLabels(){ LDS.forEach(ld=>{ if(AUTOMATISEREN.includes(ld.id)||ld.auto) ld.auto=true }) }
// ----- regelkaart (grammatica- en strategiekaart als hulpmiddel, ook voor leerlingen met dyslexie). Aan te zetten bij Account. -----
// Alleen bij oefenen; in toetsen niet. Gebruik wordt bij de opgave bewaard.
const REGELKAART = {
  werkwoorden:['Present simple (gewoonte, feit): I/you/we/they play, he/she/it plays. Ontkennen en vragen met do/does: She doesn\'t play. Does he play?','Present continuous (nu bezig): am/is/are + -ing: She is playing now.','Past simple (afgelopen tijdstip): -ed of onregelmatig (went, saw). Vragen en ontkennen met did + hele werkwoord: Did you go? I didn\'t go.','Present perfect (geen tijdstip, ervaring of tot nu): have/has + voltooid deelwoord: I have seen it. Met for (periode) en since (beginpunt).','Toekomst: will (besluit nu, voorspelling, belofte), going to (plan, je ziet het aankomen).','Na if geen will of would: If it rains, we will stay. If I had money, I would buy it.'],
  zinsbouw:['Woordvolgorde: onderwerp + werkwoord + rest: I play football on Saturday.','Vragen: hulpwerkwoord vooraan (Is she…? Can you…?), anders Do/Does/Did: Do you like it?','always/often/never vóór het gewone werkwoord (I always walk), maar áchter am/is/are (She is never late).','who (personen), which (dingen), that (allebei), where (plaatsen), whose (van wie).'],
  woordsoorten:['a voor een medeklinkerklank (a dog), an voor een klinkerklank (an apple, an hour).','Meervoud: -s, na s/sh/ch/x -es, medeklinker + y → -ies. Onregelmatig: children, men, women, feet, mice.','Onderwerp: I, you, he, she, it, we, they. Na een werkwoord of voorzetsel: me, you, him, her, it, us, them.','Bezit: my, your, his, her, its, our, their. Let op: its (van het) en it\'s (it is).','much (ontelbaar: money, time) en many (telbaar: friends, books); a lot of kan bij allebei.'],
  vergelijken:['Kort woord: -er / the -est (tall, taller, the tallest). Lang woord: more / the most (more expensive).','Onregelmatig: good – better – the best; bad – worse – the worst.','Bijwoord (hoe doe je het?): meestal + -ly: quickly, carefully. good → well, fast → fast.'],
  spelling:['Leer het woordbeeld: kijk, zeg, dek af, schrijf, controleer.','Stille letters: knee, write, listen, Wednesday. Dagen en maanden met een hoofdletter (Monday, May). I altijd met een hoofdletter.','-ing en -ed: e valt weg (making), korte klinker + medeklinker verdubbelt (swimming, stopped), medeklinker + y → -ied (tried).','Woorden die hetzelfde klinken: their/there/they\'re, your/you\'re, to/too/two, its/it\'s.'],
  schrijven:['Bedenk eerst: voor wie schrijf je (informeel of formeel) en wat wil je bereiken?','Informeel: Hi …, Love / Best wishes. Formeel: Dear Sir or Madam / Dear Mr …, Yours faithfully / Kind regards, geen afkortingen.','Een alinea = één punt: kernzin, uitleg, voorbeeld. Signaalwoorden: firstly, moreover, however, for example, therefore, in conclusion.'],
  betekenis:['Lijkt het op een Nederlands woord? Controleer of het in de zin past: er zijn valse vrienden (brave = dapper, also = ook).','Kijk naar de woorden eromheen: waar gaat de zin over?'],
  vertalen:['Zeg het woord hardop en schrijf het dan letter voor letter. Engels schrijf je vaak anders dan je het hoort.'],
  context:['Lees de hele zin. Welk soort woord past (een ding, een actie, een eigenschap)? De eerste letter helpt.'],
  collocaties:['make: a mistake, a decision, friends, noise. do: homework, the dishes, sport, your best.','take a photo, have breakfast, catch a bus, pay attention.','Phrasal verbs: give up (stoppen met), look after (zorgen voor), find out (ontdekken), put off (uitstellen).'],
  valkuilen:['Valse vrienden: brave = dapper, also = ook, become = worden, actually = eigenlijk, eventually = uiteindelijk, sensible = verstandig, chef = kok.','borrow = lenen van, lend = uitlenen aan.'],
  letterlijk:['Lees eerst de vraag. Zoek in de tekst naar namen, getallen of woorden uit de vraag. Lees dat stuk precies.'],
  afleiden:['Het staat er niet letterlijk. Zoek aanwijzingen in de tekst: wat zegt of doet iemand? Kies het antwoord dat je kunt bewijzen.'],
  hoofdzaak:['Kijk naar de titel, de eerste en laatste alinea en de eerste zin van elke alinea.','Hoofdgedachte = het belangrijkste wat de schrijver zegt over het onderwerp. Een detail past maar bij één alinea.'],
  verbanden:['Tegenstelling: but, however, although, yet, whereas. Reden: because, since, as. Gevolg: so, therefore, as a result.','Voorbeeld: for example, such as. Toevoeging: moreover, in addition, furthermore. Conclusie: in conclusion, to sum up.','Verwijswoorden (it, they, this, that, which) verwijzen terug: zoek waarnaar.'],
  kritisch:['Doel: informeren, overtuigen, amuseren of instrueren?','Let op woorden die een mening of toon tonen: surely, sadly, absurd, of course, I believe.','Functie van een alinea: inleiding, voorbeeld, argument, tegenargument, nuancering, conclusie.'],
  fictie:['Wie zijn de personages, wat willen ze en wat is het probleem?','Gevoelens staan er vaak niet letterlijk: kijk naar wat iemand doet of zegt.','Thema = waar het verhaal eigenlijk over gaat (vriendschap, eenzaamheid). Beeldspraak: vergelijking (like, as) of metafoor.'],
  reageren:['Past het antwoord bij de vraag? How are you? → I\'m fine. Do you…? → Yes, I do.','Beleefd: please, thank you, could you…?, would you like…?','Bij slecht nieuws: I\'m sorry to hear that. Bij goed nieuws: That\'s great!'],
  situaties:['Iets vragen: Can I have…, please? / Could you…? Excuse me, where is…?','Klagen: Excuse me, I\'m afraid there\'s a problem with… Beleefd blijven werkt het best.'],
};
function regelkaartKnop(it){
  if(!S.regelkaart||!SES||SES.soort!=='oefen'||!REGELKAART[it.sub]) return '';
  return `<button class="rmknop" onclick="toonRegelkaart()" title="Regelkaart">📋 Regelkaart</button>`;
}
function toonRegelkaart(){
  const el=$('#rekenmachine'); if(!el) return; if(!el.hidden&&el.dataset.soort==='rk'){ el.hidden=true; return }
  const it=Q&&Q.it; if(!it) return; it.rkGebruikt=true;
  el.dataset.soort='rk'; el.hidden=false;
  el.innerHTML=`<div class="kaart tafelkaart regelkaart"><div class="mkop"><b>Regelkaart · ${esc(subVan(it.dom,it.sub).naam)}</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div><ul>${REGELKAART[it.sub].map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`;
}
function zetRegelkaart(aan){ S.regelkaart=aan; bewaar(); melding(aan?'De regelkaart staat aan bij het oefenen.':'De regelkaart staat uit.'); if(scherm==='account') go('account') }
// ----- docent: vastgelopen, opdrachten, hulpmiddelen -----
function docentExtraHtml(){
  const op=Object.entries(S.opdr||{}); const opd=op.length?`<p class="klein"><b>Opdrachten:</b> ${op.map(([k,v])=>`${v.g} van ${v.n} goed (${datumKort(v.u)})`).join(' · ')}</p>`:'';
  const vast=S.vast&&Object.keys(S.vast).length?`<p class="klein"><b>Vastgelopen op:</b> ${Object.entries(S.vast).map(([n,t])=>`Niveau ${n} (${datumKort(t)})`).join(', ')}</p>`:'';
  const hulp=(S.regelkaart||S.rustig||S.leessteun)?`<p class="klein"><b>Hulpmiddelen aan:</b> ${[S.leessteun?'dyslexiemodus':'',S.regelkaart?'regelkaart':'',S.rustig?'rustige modus':'',extraTijd()?'50% extra tijd bij toetsen':''].filter(x=>x).join(', ')}</p>`:'';
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&ldS(l.id).b<50);
  const per={}; zwak.forEach(l=>{ per[l.dom]=(per[l.dom]||0)+1 });
  const tip=zwak.length?`<p class="klein"><b>Lastige leerdoelen op dit niveau:</b> ${Object.entries(per).map(([k,v])=>`${DOM[k].kort} ${v}`).join(' · ')}.${per.L>=2?' Tip: modelleer hardop hoe je een leesvraag aanpakt (vraag lezen, terugzoeken, aanwijzingen combineren).':''}${per.G>=2?' Tip: herhaal kort de regel met twee voorbeeldzinnen en laat vijf zinnen direct toepassen.':''}${per.K>=2?' Tip: laat een fragment twee keer horen: eerst voor de grote lijn, dan gericht op de vraag.':''}${per.M>=2?' Tip: oefen de vaste zinnetjes klassikaal hardop (koorlezen) en daarna in tweetallen.':''}</p>`:'';
  return tip+opd+vast+hulp;
}
didactiekLabels();

// ===== Dyslexiemodus en dyscalculiemodus =====
// Twee neutrale schakelaars per kind: S.leessteun (dyslexiemodus) en S.rekensteun (dyscalculiemodus).
// De ouder zet ze aan in het portaal op op-niveau.nl (dan komen ze mee bij koppelen en opslaan), of het kind zet ze
// aan bij Account. We bewaren alleen aan of uit: geen reden, geen verklaring. Ieder kind mag ze gebruiken.
// We gebruiken alleen hulpmiddelen uit de landelijke richtlijnen voor scholen (Rijksoverheid, Protocol ERWD):
// voorlezen, meer ruimte in de tekst, extra tijd zonder klok, spelling niet meetellen buiten spelling, minder typen;
// bij rekenen ook hulpkaarten (tafelkaart, honderdveld, plaatswaarde), stap voor stap en kortere rondes.
// Bewust NIET: een speciaal dyslexielettertype (onderzoek: helpt niet) en een leesliniaal (geen bewijs).
// Dit bestand is in Rekenen, Taal en Engels hetzelfde; alleen HULP_VAK verschilt per app.
const HULP_VAK = 'engels';
const leesSteun = () => !!(typeof S !== 'undefined' && S && S.leessteun);
const rekenSteun = () => !!(typeof S !== 'undefined' && S && S.rekensteun);
const extraTijd = () => !!(typeof S !== 'undefined' && S && (S.rustig || S.leessteun || S.rekensteun));
// Per vak alleen wat in dat vak echt gebeurt (zo staat het ook in het ouderportaal).
const HULP_LEES = {
  rekenen: ['De vraag en de antwoorden worden vanzelf voorgelezen.', 'Meer ruimte tussen letters, woorden en regels.', '50% extra tijd bij toetsen. De klok staat standaard uit.', 'Een rustig scherm zonder bewegende plaatjes.'],
  taal: ['De vraag en de antwoorden worden vanzelf voorgelezen.', 'Meer ruimte tussen letters, woorden en regels.', '50% extra tijd bij toetsen. De klok staat standaard uit.', 'Bij Lezen en Woordenschat telt een kleine spelfout niet mee. Bij Spelling wel.', 'Een rustig scherm zonder bewegende plaatjes.'],
  engels: ['De Engelse zin, de vraag en de antwoorden worden vanzelf voorgelezen.', 'Meer ruimte tussen letters, woorden en regels.', '50% extra tijd bij toetsen. De klok staat standaard uit.', 'Bij Luisteren, Woordenschat en Lezen telt een kleine spelfout niet mee. Bij Grammatica en spelling wel.', 'Een rustig scherm zonder bewegende plaatjes.'],
};
const HULP_TEKST = {
  leessteun: { naam: 'Dyslexiemodus', sub: 'extra leessteun', punten: HULP_LEES[HULP_VAK] || HULP_LEES.taal },
  rekensteun: { naam: 'Dyscalculiemodus', sub: 'extra rekensteun', alleen: 'rekenen', punten: [
    '50% extra tijd bij toetsen. De klok staat standaard uit.',
    'Hulpkaarten die je altijd kunt openen: tafelkaart, honderdveld en plaatswaarde.',
    'Getallen krijgen een kleur per plaats: eenheden, tientallen, honderdtallen, duizendtallen.',
    'Vaker eerst een voorbeeld, daarna de som in stapjes.',
    'Kortere rondes en vaker herhalen.'] },
};
function hulpstandToepassen() {
  if (typeof document === 'undefined' || !document.body) return;
  document.body.classList.toggle('leessteun', leesSteun());
  document.body.classList.toggle('rekensteun', rekenSteun());
  document.body.classList.toggle('rustig', !!(S && S.rustig) || leesSteun() || rekenSteun());
}
function zetSteun(veld, aan) {
  if (!S || !HULP_TEKST[veld]) return;
  S[veld] = !!aan; bewaar(); hulpstandToepassen();
  melding(HULP_TEKST[veld].naam + (aan ? ' staat aan.' : ' staat uit.'));
  if (typeof scherm !== 'undefined' && scherm === 'account') go('account');
}
// Stand uit het ouderportaal. Alleen overnemen als de ouder iets veranderde: zet het kind zelf iets om,
// dan blijft dat staan tot de ouder het in het portaal weer wijzigt.
function steunVanServer(st) {
  if (!S || !st || typeof st !== 'object') return;
  const was = S.steunSrv || {}; let anders = false;
  for (const [k, veld] of [['lezen', 'leessteun'], ['rekenen', 'rekensteun']]) {
    if (typeof st[k] === 'boolean' && st[k] !== was[k]) { if (!!S[veld] !== st[k]) anders = true; S[veld] = st[k]; }
  }
  S.steunSrv = { lezen: !!st.lezen, rekenen: !!st.rekenen };
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  if (anders) hulpstandToepassen();
}
function steunKaart() {
  const blok = veld => { const t = HULP_TEKST[veld], aan = !!S[veld];
    return `<div class="steunblok"><label class="steunvink"><input type="checkbox" ${aan ? 'checked' : ''} onchange="zetSteun('${veld}',this.checked)"> <b>${t.naam}</b> <span class="zacht">(${t.sub})</span></label>
     <ul class="klein">${t.punten.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`; };
  return `<div class="kaart steunkaart"><h2 style="margin-top:0">Extra steun</h2>
   ${Object.keys(HULP_TEKST).filter(v => !HULP_TEKST[v].alleen || HULP_TEKST[v].alleen === HULP_VAK).map(blok).join('')}
   <p class="klein zacht">Deze hulpmiddelen komen uit de landelijke richtlijnen voor scholen. Je hebt geen verklaring nodig. We bewaren alleen of het aan is.${S.gezin ? ' Je ouder kan het ook aanzetten op op-niveau.nl.' : ''}</p></div>`;
}

// ---------- dyslexiemodus: vanzelf voorlezen ----------
// Na het tonen van een opgave lezen we die vanzelf voor (de knop Lees voor blijft om opnieuw te luisteren of te stoppen).
function steunNaRender() {
  if (leesSteun() && typeof voorlezen === 'function') setTimeout(() => { try { if (!bezigMetVoorlezen() && document.querySelector('#qbody')) voorlezen(); } catch (e) {} }, 350);
  if (rekenSteun() && HULP_VAK === 'rekenen') try { plaatswaardeKleuren(document.querySelector('#qbody')); } catch (e) {}
}

// ---------- dyscalculiemodus: kleur per plaatswaarde ----------
// Hele getallen van 10 tot en met 9.999 krijgen per cijfer een vaste kleur (E, T, H, D). Kommagetallen en
// getallen in invulvakken, figuren en formules blijven zoals ze zijn. De tekst zelf verandert niet (voorlezen klopt).
const PW_RE = /(^|[^\d.,])(\d\.\d{3}|\d{2,4})(?![\d]|[.,]\d)/g;
function plaatswaardeKleuren(root) {
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n =>
    n.parentElement && !n.parentElement.closest('svg,input,textarea,select,button,.pw,.formule,.katex,code') && /\d{2}/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const lijst = []; while (w.nextNode()) lijst.push(w.currentNode);
  for (const n of lijst) {
    const t = n.nodeValue; if (!PW_RE.test(t)) continue; PW_RE.lastIndex = 0;
    const f = document.createDocumentFragment(); let i = 0, m;
    while ((m = PW_RE.exec(t))) {
      const start = m.index + m[1].length, getal = m[2], cijfers = getal.replace('.', '');
      if (+cijfers > 9999) continue;
      f.append(t.slice(i, start));
      const s = document.createElement('span'); s.className = 'pw';
      let pos = cijfers.length;
      for (const c of getal) { if (c === '.') { s.append('.'); continue; } pos--; const d = document.createElement('span'); d.className = 'pw' + pos; d.textContent = c; s.append(d); }
      f.append(s); i = start + getal.length;
    }
    if (!i) continue;
    f.append(t.slice(i)); n.replaceWith(f);
  }
}

// ---------- dyscalculiemodus: hulpkaarten ----------
function toonHulpkaart(soort) {
  const el = $('#rekenmachine'); if (!el) return;
  if (!el.hidden && el.dataset.kaart === soort) { el.hidden = true; return; }
  el.hidden = false; el.dataset.kaart = soort; el.dataset.soort = 'hk';
  if (typeof Q !== 'undefined' && Q && Q.it) Q.it.tkGebruikt = true;
  const tabs = rekenSteun() ? `<div class="hktabs">${[['tafel', 'Tafels'], ['honderd', 'Honderdveld'], ['plaats', 'Plaatswaarde']].map(([k, t]) => `<button class="knop klein ${k === soort ? '' : 'zacht'}" onclick="toonHulpkaart('${k}')">${t}</button>`).join('')}</div>` : '';
  let inhoud = '';
  if (soort === 'honderd') inhoud = `<div class="tabelwrap"><table class="honderdveld"><tbody>${[...Array(10)].map((_, r) => `<tr>${[...Array(10)].map((_, k) => { const g = r * 10 + k + 1; return `<td class="${g % 10 === 0 ? 'tien' : ''}">${g}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  else if (soort === 'plaats') inhoud = `<table class="plaatskaart"><thead><tr><th class="pw3">D</th><th class="pw2">H</th><th class="pw1">T</th><th class="pw0">E</th></tr></thead><tbody>
     <tr><td class="pw3">duizendtallen</td><td class="pw2">honderdtallen</td><td class="pw1">tientallen</td><td class="pw0">eenheden</td></tr>
     <tr><td class="pw3">1000</td><td class="pw2">100</td><td class="pw1">10</td><td class="pw0">1</td></tr>
     <tr><td class="pw3">3</td><td class="pw2">4</td><td class="pw1">0</td><td class="pw0">7</td></tr></tbody></table>
     <p class="klein">Voorbeeld: <span class="pw"><span class="pw3">3</span>.<span class="pw2">4</span><span class="pw1">0</span><span class="pw0">7</span></span> = 3 duizendtallen, 4 honderdtallen, 0 tientallen en 7 eenheden.</p>`;
  else inhoud = `<div class="tabelwrap"><table><thead><tr><th>×</th>${[...Array(10)].map((_, j) => `<th>${j + 1}</th>`).join('')}</tr></thead><tbody>${[...Array(10)].map((_, i) => `<tr><th>${i + 1}</th>${[...Array(10)].map((_, j) => `<td>${(i + 1) * (j + 1)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  el.innerHTML = `<div class="kaart tafelkaart"><div class="mkop"><b>${rekenSteun() ? 'Hulpkaart' : 'Tafelkaart'}</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div>${tabs}${inhoud}</div>`;
}

// ===== Opdracht van de docent: een leerdoel, domein of niveau klaarzetten voor de klas, met einddatum =====
// De opdracht komt via de klasinstelling van de server mee (S.klasinst.opdracht). De leerling ziet hem bovenaan
// het dashboard tot en met de einddatum; de voortgang staat in S.opdr (zichtbaar in het leerlingdetail van de docent).
function opdrachtNu(){
  const o=S&&S.klasinst&&S.klasinst.opdracht; if(!o||!o.niv) return null;
  if(o.tot&&vandaag()>o.tot) return null;
  if(o.ld&&!LD[o.ld]) return null;
  return o;
}
const opdrachtSleutel = o => String(o.gemaakt||o.titel);
function opdrachtVoortgang(o){ return (S.opdr||{})[opdrachtSleutel(o)]||{n:0,g:0} }
function opdrachtKaart(){
  const o=opdrachtNu(); if(!o) return '';
  const v=opdrachtVoortgang(o); const klaar=v.n>=o.n;
  return `<div class="kaart opdracht"><span class="eyebrow" style="color:var(--knop)">Opdracht van je docent${o.tot?' · tot en met '+new Date(o.tot+'T12:00').toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'}):''}</span>
    <h3 style="margin:6px 0">${esc(o.titel)}</h3><p class="zacht klein">${klaar?`Klaar: ${v.g} van de ${v.n} goed.`:`${Math.min(v.n,o.n)} van de ${o.n} opgaven gemaakt.`}</p>
    <button class="knop ${klaar?'zacht':''}" onclick="startOpdracht()">${klaar?'Nog een keer oefenen':v.n?'Verder met de opdracht':'Start de opdracht'}</button></div>`;
}
function startOpdracht(){
  const o=opdrachtNu(); if(!o) return go('home');
  const modus=o.ld?'ld':o.dom?'domein':'slim';
  startOefen({modus,niv:o.niv,dom:o.dom,ld:o.ld,opdracht:opdrachtSleutel(o),n:o.n});
}
// na elke oefensessie: telt de sessie mee voor de opdracht?
function opdrachtBijwerken(){
  if(!SES||!SES.ctx||!SES.ctx.opdracht) return;
  const k=SES.ctx.opdracht; const oud=(S.opdr||{})[k]||{n:0,g:0};
  S.opdr=Object.assign({},S.opdr||{},{[k]:{n:oud.n+SES.res.length,g:oud.g+SES.res.filter(x=>x).length,u:Date.now()}});
  bewaar();
}

// ===== Schermen voor de leerling =====
// Foto's: Unsplash (gratis te gebruiken onder de Unsplash-licentie)
const FOTO={start:'1481627834876-b7833e8f5570',K:'1522202176988-66273c2fd55f',L:'1512820790803-83ca734da794',W:'1457369804613-52c61a468e7d',G:'1434030216411-0b793f4b4173',M:'1455390582262-044cdead277a',
  toets:'1606326608606-aa0b62935f2b',instap:'1522202176988-66273c2fd55f',fouten:'1456513080510-7bf3a84b82f8',niveaus:'1497633762265-9d179a990aa6'};
// Paginakoppen zijn laag (210–260 px): dan vragen we ook een lage foto op, dat scheelt ongeveer de helft aan downloaden.
// foto niet breder laden dan het scherm (een Chromebook van 1366 px hoeft geen foto van 1800 px)
const fotoMaat=w=>{ try{ return Math.max(600,Math.min(w,Math.ceil((innerWidth||w)*(devicePixelRatio||1)/200)*200)) }catch(e){ return w } };
const foto=(k,w=1400,h=w===1400?560:0)=>FOTO[k]?`background-image:url('https://images.unsplash.com/photo-${FOTO[k]}?w=${fotoMaat(w)}${h?'&h='+Math.round(h*fotoMaat(w)/w):''}&q=60&auto=format&fit=crop')`:'';
const VOET=()=>`<footer class="voettekst"><div class="in"><img class="voetmerk" src="huisstijl/logo/woordmerk-algemeen-licht.svg" alt="Op Niveau" width="150" height="44"><span>© 2026 Op Niveau${typeof STEM!=='undefined'&&STEM.actief?' · Voorleesstem: ElevenLabs':''}</span><nav class="voetlinks" aria-label="Voettekst"><a href="https://op-niveau.nl/prijzen.html">Prijzen</a><a href="https://op-niveau.nl/contact.html">Contact</a><a href="https://op-niveau.nl/privacy.html">Privacy</a><a href="https://op-niveau.nl/voorwaarden.html">Voorwaarden</a></nav>${voetSociaal()}</div></footer>`;
// socialemediaknoppen (src/sociaal.js), niet in de schoolomgeving: daar alleen de app zelf
const voetSociaal=()=>((typeof SCHOOL!=='undefined'&&SCHOOL)||(typeof S!=='undefined'&&S&&S.pilot)||(typeof schoolthema==='function'&&schoolthema()))?'':sociaalKnoppen();

let scherm='welkom', param={};
function go(naam,p={}){
  if(typeof gezinBlok==='function') naam=gezinBlok(naam);   // ouderabonnement verlopen: alleen het pauzescherm
  if(naam!=='quiz') oefenActief=false;
  try{ if(typeof stopVoorlezen==='function') stopVoorlezen() }catch(e){}
  scherm=naam; param=p; document.body.dataset.scherm=naam;
  { const n=(naam==='quiz'&&typeof Q!=='undefined'&&Q&&Q.it)?Q.it.niv:(S&&S.niv)||0; document.body.dataset.fase=!n?'':n<=2?'jong':n<=4?'midden':n<=6?'po':'vo' }   // vormgeving past zich aan het niveau aan
  const f=SCHERMEN[naam]||SCHERMEN.home; $('#app').innerHTML=f(p); menu(); profiel(); window.scrollTo(0,0);
  if(naam==='quiz') naRender();
  try{ toegankelijk($('#app')) }catch(e){}
  try{ geschiedenis(naam,p) }catch(e){}   // terugknop van de browser (terug.js)
  if(typeof opnKnop==='function') opnKnop(naam, naam==='welkom');   // winkel-app (opnapp.js)
}
// Toegankelijkheid na elke render: figuren krijgen een tekstalternatief (de teksten en getallen uit de figuur),
// feedback wordt voorgelezen door schermlezers (aria-live), invoervakken en icoonknoppen krijgen een naam.
function figuurLabel(svg){
  if(svg.getAttribute('aria-label')||svg.getAttribute('aria-hidden')==='true') return;
  const t=[...svg.querySelectorAll('text')].map(x=>x.textContent.trim()).filter(Boolean);
  svg.setAttribute('role','img'); svg.setAttribute('aria-label',t.length?'Figuur met de teksten: '+t.slice(0,30).join(', '):'Figuur bij de opgave');
}
function toegankelijk(root){
  if(!root) return;
  $$('.figuur svg, .model svg',root).forEach(figuurLabel);
  const fb=$('#qfb',root); if(fb){ fb.setAttribute('aria-live','polite'); fb.setAttribute('role','status') }
  $$('input:not([aria-label]):not([id^="r"]), select:not([aria-label]), textarea:not([aria-label])',root).forEach(x=>{ if(!x.labels||!x.labels.length) x.setAttribute('aria-label',x.id==='antw'?'Jouw antwoord':x.id==='eenh'?'Eenheid':x.placeholder||'Invulvak') });
  $$('button',root).forEach(b=>{ if(!b.getAttribute('aria-label')&&b.title&&!/[A-Za-z]{3}/.test(b.textContent)) b.setAttribute('aria-label',b.title) });
}
// menu voor bezoekers die niet ingelogd zijn: hetzelfde als op op-niveau.nl
const OPEN_MENU=()=>`<a href="https://op-niveau.nl/#apps">De apps</a><a href="#zo-werkt-het" onclick="vpNaar('zo-werkt-het');return false">Zo werkt het</a><a href="https://op-niveau.nl/prijzen.html">Prijzen</a><a href="https://op-niveau.nl/#scholen">Voor scholen</a>`;
function menu(){
  const m=$('#menu'); if(!m) return;
  const om=$('#opmenu'); if(om) om.innerHTML=(!S||!S.naam)&&!(typeof SCHOOL!=='undefined'&&SCHOOL)?OPEN_MENU():'';
  if(!S||!S.naam){ m.innerHTML=''; return }
  if(!S.niv){ m.innerHTML=''; return }
  const items=[['home','Dashboard'],['niveaus','Niveaus'],['planning','Planning'],['woorden','Woorden'],['fouten','Foutenbank'],['oefentoets','Oefentoets'],['luistertoets','Luistertoets'],['ouders','Ouders'],['account','Account']];
  if(DEV) items.push(['dev','🛠 Ontwikkelaar']);
  m.innerHTML=items.map(([k,t])=>`<button class="${scherm===k||(k==='home'&&scherm==='domein')||(k==='luistertoets'&&/^lt[A-Z]/.test(scherm))||(k==='woorden'&&scherm==='wtKaart')?'aan':''}" onclick="go('${k}')">${t}</button>`).join('')+
    `<button onclick="go('docentLogin')" style="margin-left:auto">Docent</button>`;
}
function profiel(){
  const p=$('#profiel'); if(!p) return;
  if(!S||!S.naam){ p.innerHTML=(['docentLogin','gezinKoppel'].includes(scherm)?'':`<a class="vpnavlink" href="https://op-niveau.nl/account.html">Inloggen</a><a class="knop klein vpinlogknop" href="https://op-niveau.nl/account.html?aanmelden=1">Aanmelden</a>`); return }
  p.innerHTML=`<span id="syncStatus">${syncLabel()}</span><button class="profiel" onclick="go('account')"><span class="avatar">${esc(S.naam.trim()[0]||'?').toUpperCase()}</span><span>${esc(S.naam.split(' ')[0])}${S.niv?' · Niveau '+S.niv:''}</span></button>`;
}
function melding(t,ms=3500){ const d=document.createElement('div'); d.className='melding'; d.innerHTML=t; document.body.appendChild(d); setTimeout(()=>d.remove(),ms) }
const balk=(b,k)=>`<div class="balk"><i style="width:${Math.max(0,Math.min(100,b))}%;${k?`background:${k}`:''}"></i></div>`;

// ---------- account ----------
function klasSelect(id,gekozen=''){ const opt=k=>`<option ${k===gekozen?'selected':''}>${esc(k)}</option>`;
  return `<select id="${id}"><option value="" disabled ${gekozen?'':'selected'}>Kies…</option><optgroup label="Basisschool">${GROEPEN.map(opt).join('')}</optgroup>${SCHOOLTYPEN.map(t=>`<optgroup label="${t.naam}">${KLASSEN.filter(k=>k.endsWith(' '+t.id)).map(opt).join('')}</optgroup>`).join('')}</select>` }
async function nieuwAccount(){
  const naam=$('#wNaam').value.trim().replace(/\s+/g,' '), klas=$('#wKlas').value;
  if(!KLASSEN.includes(klas)){ melding('Kies je groep of klas.'); return }
  if(naam.length<3||!naam.includes(' ')){ melding('Vul je voor- én achternaam in.'); return }
  const inschrijfcode=($('#wCode')&&$('#wCode').value||'').trim();
  if(serverModus()&&inschrijfcode.length<6){ melding('Vul de inschrijfcode in. Die krijg je van je leerkracht of via Contact onderaan de pagina.'); return }
  const btn=$('#wMaak'); btn.disabled=true; btn.textContent='Bezig…';
  S=nieuweStaat(); S.naam=naam; S.klas=klas;
  if(serverModus()){
    try{ const j=await api('nieuw2',{naam,klas,inschrijfcode}); S.id=j.id; S.code=j.code; S.klasinst=j.klasinst; bewaar(false); go('code'); return }
    catch(e){ btn.disabled=false; btn.textContent='Account maken'; melding('Account maken lukte niet: '+esc(e.message)+'. Controleer je internet.'); S=null; return }
  }
  S.id='LOKAAL-'+Math.random().toString(36).slice(2,6).toUpperCase(); bewaar(false); go('instapIntro');
}
// demo: proberen zonder account, er gaat niets naar de server
function demoStart(){ S=nieuweStaat(); Object.assign(S,{id:'DEMO-'+Math.random().toString(36).slice(2,6).toUpperCase(),code:'DEMO',naam:'Demo',klas:'groep 7',demo:true,demoTot:Date.now()+36e5}); bewaar(false); melding('Demo: er gaat niets naar de server. Log als docent in met de code DEMO voor een voorbeeld van het docentendashboard.',7000); go('instapIntro');
}
async function herstelAccount(){
  const id=$('#hId').value.trim().toUpperCase(), code=$('#hCode').value.trim();
  if(!id||code.length!==6){ melding('Vul je leerling-ID en je herstelcode van 6 cijfers in.'); return }
  try{ const j=await api('herstel2',{id,code}); S=Object.assign(nieuweStaat(),migreer(j.staat)); S.id=id; S.code=code; S.klasinst=j.klasinst; bewaar(false); melding('Welkom terug, '+esc(S.naam.split(' ')[0])+'!'); go(S.niv?'home':'instapIntro') }
  catch(e){ melding(esc(e.message)) }
}
function kiesKlas(){ const k=$('#kKlas').value; if(!KLASSEN.includes(k)){ melding('Kies je groep of klas.'); return } S.klas=k; S.klasU=Date.now(); bewaar(); go(S.niv?'home':'instapIntro') }
function uitloggen(){ if(!confirm(S&&S.school?'Weet je zeker dat je wilt uitloggen? Met de inlogcode van je kaartje kom je later weer binnen.':S&&S.gezin?'Weet je zeker dat je dit apparaat wilt ontkoppelen? Je voortgang blijft bewaard; met een nieuwe koppelcode van je ouder ga je verder.':'Weet je zeker dat je wilt uitloggen? Schrijf eerst je leerling-ID en herstelcode op.')) return; sync().finally(()=>{ try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-reserve');localStorage.removeItem(OUTBOX);localStorage.removeItem(SYNC_KEY)}catch(e){} S=null; go('welkom') }) }

const SCHERMEN = {
// welkom (voorpagina) en inloggen staan in voorpagina.js
code(){
  return `<div class="wrap" style="max-width:560px"><div class="kaart mid"><div class="groot">🔐</div>
   <h2 style="margin-top:0">Bewaar deze gegevens goed</h2><p>Hiermee haal je je voortgang terug op een andere iPad of als de app gewist is. <b>Maak nu een screenshot.</b></p>
   <p class="zacht" style="margin-bottom:2px">Leerling-ID</p><div class="code">${esc(S.id)}</div>
   <p class="zacht" style="margin-bottom:2px">Herstelcode</p><div class="code">${esc(S.code)}</div>
   <p class="zacht" style="font-size:14px">Je vindt ze later ook onder Account. Je docent kan ze ook opzoeken.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="go(S.niv?'home':'instapIntro')">Ik heb een screenshot gemaakt</button></div></div></div>`;
},
instapIntro(){
  const opnieuw=!!S.plaatsing;
  return `<section class="foto paginakop" style="${foto('instap')};border-radius:0;min-height:260px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Instaptoets</span><h1>${opnieuw?'Instaptoets opnieuw maken':'Eerst kijken wat je al kunt'}</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Deze toets bepaalt op welk niveau je begint. Je krijgt ${INSTAP_N} opgaven uit de domeinen <b>Luisteren</b>, <b>Woordenschat</b>, <b>Lezen</b>, <b>Grammatica en schrijven</b> en <b>Spreken</b> (lezen en grammatica vanaf Niveau 3). Je begint op het niveau van je klas. Na elke fout krijg je een opgave van een niveau lager, na twee goede antwoorden achter elkaar een niveau hoger. Zo vinden we precies jouw niveau.</p>
   <ul class="lijst"><li>Het duurt ongeveer 20 minuten.</li><li>Je krijgt tijdens de toets nog geen uitleg. Dat komt daarna, bij het oefenen.</li><li>Kies bij elk antwoord <b>Zeker (!)</b> of <b>Gok (?)</b>. Wees eerlijk: een goed gegokt antwoord telt maar half, zo kom je niet te hoog uit.</li><li>Lees elke vraag en elke tekst rustig. Bij luisteropgaven hoor je het Engels met 🔊; zet je geluid aan of gebruik een koptelefoon.</li></ul>
   ${opnieuw?'<p class="zacht">Je huidige niveau wordt vervangen door de uitslag van deze toets. Je oefenvoortgang blijft bewaard.</p>':''}
   <div class="voet"><button class="knop groot" onclick="startInstap()">Start de instaptoets</button></div></div></div>`;
},
home(){
  if(!S.niv) return SCHERMEN.instapIntro();
  const n=S.niv, N=NIVEAUS[n-1]; const totaal=nivB(n);
  const due=fbDue().length, open=fbOpen().length, zf=fbOpen().filter(([k,f])=>f.zf).length;
  const omlaagNu = S.omlaagMelding; if(omlaagNu){ S.omlaagMelding=false; bewaar(false) }
  const domKaart=d=>{ const b=domB(n,d.id), st=domStatus(n,d.id), med=medaille(b), ap=aandachtspunten(n,d.id);
    return `<div class="domkaart" style="--k:${d.k}"><div class="dkkop"><h3>${esc(d.naam)} <span>${b}%</span></h3>${med?`<span class="med" title="${med.n}">${med.e}</span>`:''}</div>
      <div class="dkbody">${donutSvg(b,d.k)}<div><small class="ap">Aandachtspunten</small>${ap.length?`<ul class="aplijst">${ap.map(x=>`<li><button onclick="startOefen({modus:'sub',dom:'${d.id}',sub:'${x.s.id}'})">${esc(x.s.naam)}</button></li>`).join('')}</ul>`:`<p class="zacht klein">${st==='beheerst'?'Dit domein is beheerst.':'Geen: alles staat op zilver.'}</p>`}
      ${st==='check'?'<span class="status check">Klaar voor de check</span>':st==='herkansing'?'<span class="status herk">Terug naar oefenen</span>':''}</div></div>
      <div class="dkvoet"><button class="knop klein" style="background:color-mix(in srgb,${d.k} 70%,#000)" onclick="go('domein',{dom:'${d.id}'})">Bekijk je voortgang</button><button class="knop zacht klein" onclick="startOefen({modus:'domein',dom:'${d.id}'})">Oefen</button></div></div>` };
  const toets = S.diplomas[n] ? `<p>Je hebt de niveautoets van Niveau ${n} gehaald. 🎓</p>` :
    toetsOpen(n) ? `<p>Alle domeinen staan op 80% of hoger. Je mag de niveautoets van Niveau ${n} maken.</p><button class="knop vol" onclick="go('toetsIntro',{niv:${n}})">Start de niveautoets</button>` :
    `<p class="zacht klein">De niveautoets van Niveau ${n} gaat open als alle domeinen op 80% staan.</p>${domsVan(n).map(d=>`<div class="minirij"><span>${d.kort}</span>${balk(domB(n,d.id),d.k)}<b>${domB(n,d.id)}%</b></div>`).join('')}`;
  return `<section class="foto niveaukop" style="${foto('start',1800)}"><div class="in">
     <div><span class="eyebrow">Niveau ${n} · ${esc(N.ref)}</span><h1>Hallo ${esc(S.naam.trim().split(/\s+/)[0])}!</h1><p><b class="niveautitel">${esc(N.titel)}</b><br>${esc(N.sub)}</p>
     <div class="ladder">${NIVEAUS.map(x=>`<span class="${x.n<n||S.diplomas[x.n]?'af':x.n===n?'nu':''}" title="Niveau ${x.n}">${S.diplomas[x.n]?'✓':x.n}</span>`).join('')}</div></div>
     <button class="knop groot" onclick="startOefen({modus:'slim'})">Verder oefenen</button></div></section>
   <div class="wrap">
   ${omlaagNu?`<div class="kaart melden"><b>We zijn een niveau teruggegaan.</b> De laatste opgaven op Niveau ${n+1} gingen nog lastig. Op Niveau ${n} maak je de basis eerst sterker. Haal de niveautoets van Niveau ${n} en je gaat weer omhoog.</div>`:''}
   ${opdrachtKaart()}
   <div class="gotdash">
    <aside class="kaart totaal"><h3 class="kaartkop">Totaaloverzicht</h3>
      ${ringenSvg(domsVan(n).map(d=>({b:domB(n,d.id),k:d.k})),totaal+'%')}
      <div class="legenda">${domsVan(n).map(d=>`<span><i style="background:${d.k}"></i>${d.kort} ${domB(n,d.id)}%</span>`).join('')}</div>
      <div class="cijfers"><div><span class="getal">${S.aantal||0}</span><small>opgaven</small></div><div><span class="getal">${Object.keys(S.diplomas).length}</span><small>toetsen gehaald</small></div><div><span class="getal">${Math.round((S.tijd||0)/60)}</span><small>minuten</small></div></div>
    </aside>
    <div class="domgrid">${domsVan(n).map(domKaart).join('')}</div>
    <aside class="rechterkol">
      ${weekKaart()}
      <div class="kaart"><h3 class="kaartkop">Verder werken</h3>
        <button class="verder" onclick="startOefen({modus:'slim'})"><b>Slim oefenen</b><small>10 opgaven, precies op wat je nodig hebt</small><span>›</span></button>
        <button class="verder" onclick="startFit()"><b>Woordflits · 2 minuten</b><small>Engelse woorden en vormen, vlot en foutloos${S.fit?` · record ${S.fit.best}`:''}</small><span>›</span></button>
        ${n>=3?`<button class="verder" onclick="go('woorden')"><b>Woorden leren${typeof wtTeHerhalen==='function'&&wtTeHerhalen().length?` · ${wtTeHerhalen().length} te herhalen`:''}</b><small>Elke dag een korte ronde, met slim herhalen per woord</small><span>›</span></button>`:''}
        <button class="verder" onclick="go('luistertoets')"><b>Luistertoets</b><small>Gesprekken en berichten met verschillende accenten, twee keer luisteren</small><span>›</span></button>
        ${due?`<button class="verder rood" onclick="startOefen({modus:'fouten'})"><b>Herhaal je fouten (${due})</b><small>${zf?zf+' keer "Zeker én fout": die eerst':'Ze komen terug tot je ze 2× goed hebt'}</small><span>›</span></button>`:''}
      </div>
      ${erkKaart()}
      ${planningKaart()}
      <div class="kaart"><h3 class="kaartkop">Jouw niveautoets</h3>${toets}</div>
      <div class="kaart"><h3 class="kaartkop">Foutenbank</h3><p class="klein" style="margin:0 0 10px">${open?`${open} onderdelen staan nog open${zf?`, waarvan ${zf} "Zeker én fout"`:''}.`:'Je foutenbank is leeg. Netjes!'}</p><button class="knop zacht klein vol" onclick="go('fouten')">Bekijk foutenbank</button></div>
      <div class="kaart"><h3 class="kaartkop">Badges</h3><div class="badges">${BADGES.map(b=>`<span class="${S.badges.includes(b.id)?'':'nee'}" title="${esc(b.naam+': '+b.uit)}">${b.e}</span>`).join('')}</div></div>
    </aside></div></div>${VOET()}`;
},
domein(p){
  const d=DOM[p.dom]; const n=p.niv||S.niv; const subs=SUBDOMEINEN[p.dom]; const b=domB(n,p.dom);
  const todo=subs.map(s=>{ const lds=ldsVan(n,p.dom,s.id); if(!lds.length) return '';
    return `<div class="todo ${p.sub===s.id?'uit':''}"><h4>${esc(s.naam)} <span>${subB(n,p.dom,s.id)}%</span></h4>${lds.map(l=>{ const x=ldS(l.id); const fase=x.tr===0?'Nog niet gestart':x.b>=DREMPEL?'Beheerst':['','Fase 1 · voorbeeld','Fase 2 · invulsom','Fase 3 · zelf doen'][x.tr];
      return `<button class="todoitem" onclick="startOefen({modus:'ld',ld:'${l.id}',niv:${n}})"><span class="vink ${x.b>=DREMPEL?'ja':x.n?'half':''}">${x.b>=DREMPEL?'✓':''}</span><span><b>${esc(l.naam)}</b><small>${fase}${x.n?` · ${Math.round(x.b)}%`:''}${x.hd?` · 📅 herhalen ${wanneerTekst(x.hd)}`:''}</small></span>${S.fb[l.id]&&!S.fb[l.id].opgelost?'<em title="In je foutenbank">!</em>':''}</button>` }).join('')}</div>` }).join('');
  const nivKeuze=`<div class="nivkeuze">${NIVEAUS.map(x=>`<button class="${x.n===n?'aan':''}" ${x.n>S.niv?'disabled':''} onclick="go('domein',{dom:'${p.dom}',niv:${x.n}})">${x.n}</button>`).join('')}</div>`;
  return `<section class="foto paginakop" style="${foto(p.dom)};border-radius:0;min-height:230px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button><span class="eyebrow" style="color:${d.k};display:block;margin-top:10px">Niveau ${n} · ${b}%</span><h1>${esc(d.naam)}</h1></div></section>
   <div class="wrap"><div class="domlayout">
    <div class="kaart wielkaart"><div class="wielkop"><h3 class="kaartkop">Jouw voortgang per onderdeel</h3>${nivKeuze}</div>${wielSvg(p.dom,n)}
      <div class="wiellegenda"><span><i style="background:${d.k}"></i>beheerst (80%+)</span><span><i style="background:${d.k};opacity:.62"></i>op weg (50%+)</span><span><i style="background:${d.k};opacity:.32"></i>gestart</span><span><i style="background:var(--ring-leeg)"></i>nog niet gestart</span></div>
      <p class="zacht klein mid">Binnen is Niveau 1, buiten Niveau 12. Tik op een vakje om dat onderdeel en niveau te bekijken.</p>
      <div class="voet" style="justify-content:center"><button class="knop" style="background:color-mix(in srgb,${d.k} 70%,#000)" onclick="startOefen({modus:'domein',dom:'${p.dom}',niv:${n}})">Oefen ${esc(d.naam.toLowerCase())}${n!==S.niv?' (Niveau '+n+')':''}</button></div></div>
    <aside class="kaart todokaart"><h3 class="kaartkop">To do · Niveau ${n}</h3>${todo||'<p class="zacht">Geen onderdelen op dit niveau.</p>'}</aside>
   </div></div>${VOET()}`;
},
niveaus(){
  return `<section class="foto paginakop" style="${foto('niveaus')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Jouw route</span><h1>Niveau 1 tot en met 12</h1></div></section>
   <div class="wrap"><div class="levels">${NIVEAUS.map(x=>{ const dicht=x.n>S.niv; const b=dicht?0:nivB(x.n); const dip=S.diplomas[x.n];
    return `<div class="levelkaart ${dicht?'dicht':''}"><div class="boven"><span>Niveau ${x.n} · ${esc(x.ref)}</span><span>${dip?'🎓':x.n===S.niv?'📍':dicht?'🔒':''}</span></div><h3>${esc(x.titel)}</h3><p>${esc(x.sub)}</p>
     ${dicht?'':`${domsVan(x.n).map(d=>`<div class="minirij"><span>${d.kort}</span>${balk(domB(x.n,d.id),d.k)}<b>${domB(x.n,d.id)}%</b></div>`).join('')}`}
     <div class="onder">${dicht?'<span class="zacht">Haal eerst de toets van het niveau ervoor</span>':`<button class="knop zacht klein" onclick="startOefen({modus:'slim',niv:${x.n}})">Oefen dit niveau</button>`}${dip?`<span class="zacht">${dip.score}%</span>`:''}</div></div>` }).join('')}</div>
   <p class="zacht" style="margin-top:20px">Niveau 6 oefent op A1 (eind basisschool), Niveau 9 op A2 (eindniveau vmbo basis), Niveau 10 op B1 (eindniveau vmbo kader en mavo), Niveau 11 op B2 (eindniveau havo) en Niveau 12 op C1 (eindniveau vwo). Jouw doel: Niveau ${doelNiveau(S.klas)}.</p></div>${VOET()}`;
},
fouten(){
  const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(b[1].t-a[1].t));
  const opgelost=Object.entries(S.fb).filter(([k,f])=>f.opgelost&&LD[k]).length;
  return `<section class="foto paginakop" style="${foto('fouten')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Foutenbank</span><h1>Fouten zijn er om van te leren</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Elke fout komt hier terug, met een andere opgave van dezelfde soort. Na <b>2 keer achter elkaar goed</b> is hij opgelost. Bij <b>Zeker én fout</b> (je dacht dat je het wist) moet het 3 keer goed. ${opgelost?`Je hebt al ${opgelost} fouten opgelost.`:''}</p>
   ${open.length?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefen({modus:'fouten'})">Herhaal nu (${Math.min(10,open.length)})</button></div>`:''}
   ${open.map(([k,f])=>{ const l=LD[k]; return `<div class="rij"><span class="fbicoon ${f.zf?'zf':''}">${f.zf?'!':'?'}</span><div style="flex:1"><b>${esc(l.naam)}</b><br><small class="zacht">Niveau ${l.niv} · ${DOM[l.dom].naam} · jouw antwoord: ${esc(f.gegeven||'–')} · goed: ${esc(f.juist||'–')} · ${f.rij||0}/${f.nodig} keer goed · terug ${wanneerTekst(f.dueT||Date.now())}</small></div><button class="knop zacht klein" onclick="startOefen({modus:'ld',ld:'${k}',niv:${l.niv}})">Oefen</button></div>` }).join('')||'<p class="zacht">Er staan geen open fouten in je foutenbank.</p>'}
   </div></div>${VOET()}`;
},
klasKiezen(){
  return `<div class="wrap" style="max-width:560px"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Nieuw in Engels op Niveau</span><h2 style="margin-top:6px">In welke groep of klas zit je?</h2>
   <p>Engels op Niveau loopt van groep 3 tot het eindniveau van het vwo. Kies je groep of klas. Je voortgang blijft gewoon bewaard.</p>${klasSelect('kKlas',S.klas)}
   <div class="voet"><button class="knop vol" onclick="kiesKlas()">Opslaan</button></div></div></div>`;
},
account(){
  return `<div class="wrap smal"><h1>Account</h1>${schoolAccountHtml()}<div class="kaart">
   ${S.school?`<p><b>${esc(S.naam)}</b> · ${esc(S.school.klas)} · schoolaccount</p>`:S.gezin?`<p><b>${esc(S.naam)}</b> · ${esc(S.klas)} · thuis met ouderaccount</p>
   <p class="klein zacht">Naam en groep past je ouder aan op <a href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">op-niveau.nl</a>.${S.toegang&&S.toegang.tot?' Abonnement loopt tot '+datumKort(S.toegang.tot)+'.':''}</p>`:
   `<p><b>${esc(S.naam)}</b> · ${esc(S.klas)} · <a href="#" onclick="go('klasKiezen');return false">groep of klas wijzigen</a></p>
   <p class="zacht" style="margin-bottom:2px">Leerling-ID</p><div class="code">${esc(S.id||'–')}</div>
   <p class="zacht" style="margin-bottom:2px">Herstelcode</p><div class="code">${esc(S.code||'–')}</div>`}
   <p>${syncLabel()}</p>${syncStatus==='fout'&&syncFout?`<p class="klein zacht">Reden: ${esc(syncFout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="sync().then(()=>{ go('account'); if(syncStatus==='fout') melding('Opslaan lukte niet: '+esc(syncFout),9000) })">Nu opslaan</button><button class="knop zacht" onclick="zetRustig(!S.rustig)">${S.rustig?'Rustige modus uitzetten':'Rustige modus aanzetten'}</button><button class="knop zacht" onclick="zetRegelkaart(!S.regelkaart)">${S.regelkaart?'Regelkaart uitzetten':'Regelkaart als hulpmiddel'}</button><button class="knop zacht" onclick="go('instapIntro')">Instaptoets opnieuw</button><button class="knop zacht" onclick="document.body.classList.toggle('th-nacht');S.th=document.body.classList.contains('th-nacht')?'nacht':'';bewaar(false)">Donker thema</button><button class="knop rand" onclick="uitloggen()">Uitloggen</button></div></div>${steunKaart()}${installLink()}</div>`;
},
quiz(){ return quizHtml() },
uitslag(p){ return p.html },
};

// ===================================================================
// Oefensessies, instaptoets en niveautoets (één quizscherm)
// ===================================================================
let SES=null;
function startOefen(ctx){
  ctx=Object.assign({niv:ctx.niv||S.niv},ctx);
  const titel = ctx.opdracht?'Opdracht van je docent': ctx.modus==='fouten'?'Herhaal je fouten': ctx.modus==='herhaal'?'Herhaalmomenten': ctx.modus==='ld'?LD[ctx.ld].naam : ctx.modus==='sub'?subVan(ctx.dom,ctx.sub).naam : ctx.modus==='domein'?DOM[ctx.dom].naam : 'Slim oefenen';
  SES={soort:'oefen',ctx,titel,n:ctx.modus==='fouten'?Math.min(10,Math.max(1,fbOpen().length)):ctx.modus==='herhaal'?Math.min(10,Math.max(1,herhaalNu())):ctx.n||10,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(ctx.niv,d.id)),ld:{}}};
  volgendeItem();
}
function volgendeItem(){
  if(SES.i>=SES.n) return eindeSessie();
  let it;
  if(SES.soort==='oefen'){ it=volgende(Object.assign({},SES.ctx,{recent:SES.recent})); if(!it) return eindeSessie() }
  else if(SES.soort==='instap') it=SES.blok[SES.bi];
  else it=SES.items[SES.i];
  toonItem(it);
}
function toonItem(it){ Q={it,keuze:null,klaar:false,start:Date.now()}; oefenActief=true; go('quiz') }
function quizHtml(){
  const it=Q.it, ld=LD[it.ld], d=DOM[it.dom];
  const dots = `<div class="voortgang">${Array.from({length:SES.n},(_,i)=>`<i class="${i<SES.res.length?(SES.res[i]?'g':'f'):i===SES.i?'nu':''}"></i>`).join('')}</div>`;
  const label = it.bron==='spiegel'?'Spiegelvraag · zelfde regel, andere opgave':it.bron==='herhaal'?'Uit je foutenbank':it.bron==='onderhoud'?'Herhaalmoment · haal op wat je al kon':TREDE_LABEL[it.vorm];
  const fase = SES.soort==='oefen'&&it.bron!=='spiegel'&&it.bron!=='herhaal'&&it.bron!=='onderhoud'?(it.trede===1?'Fase 1':it.trede===2?'Fase 2':'Fase 3'):'';
  const tk = regelkaartKnop(it);
  const knoppen = (it.vorm==='faded1'||it.vorm==='v3') ? `<button class="knop" id="kCheck" onclick="indienen(null)">Controleer</button>`
     : `<button class="knop zekerknop" onclick="indienen(true)" title="Ik weet het zeker"><b>!</b> Zeker</button><button class="knop gokknop" onclick="indienen(false)" title="Ik gok"><b>?</b> Gok</button>`;
  return `<div class="wrap" id="qz"><div class="top"><button class="terug" onclick="stopSessie()">← Stoppen</button><h1>${esc(SES.titel)}</h1>${SES.soort==='instap'?`<span class="chip">Niveau ${it.niv}</span>`:''}${SES.soort==='toets'?`<span class="chip">Vraag ${SES.i+1} van ${SES.n}</span>`:''}</div>${dots}
   <div class="kaart" style="--k:${d.k}"><div class="qkop"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · ${esc(subVan(it.dom,it.sub).naam)}</span><span class="zacht klein">${esc(label)}${fase?' · '+fase:''}</span><button class="rmknop" onclick="voorlezen()" title="Lees de opgave voor">🔊 Lees voor</button>${tk}</div>
   <div id="qbody">${leeropdrachtHtml(it)}${modelSteun(it)}${itemHtml(it)}</div>
   <div id="modelpaneel" class="modelpaneel" hidden></div>
   <div id="qfb"></div>
   <div class="voet" id="qknoppen">${knoppen}</div></div></div><div id="rekenmachine" hidden></div>`;
}
function naRender(){
  if(Q&&!Q.t0) Q.t0=Date.now();
  try{ woordenMarkeren($('#qbody')) }catch(e){}
  if(Q.it.dictee&&!Q.dicteeGehad){ Q.dicteeGehad=true; setTimeout(spreekDictee,400) }
  const a=$('#antw'); if(a&&!('ontouchstart' in window)) a.focus();
  $$('#qbody input').forEach(x=>x.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); enterGedrukt() } }));
  if(Q.it.vorm==='v3') $('#kCheck').textContent='Verder';
  if(!rendertGoed()) return opgaveOverslaan(); _overslaan=0;
  steunNaRender();
}
// Vangnet: rendert een opgave niet goed (lege kolom, onzichtbare knoppen, NaN in de tekst),
// dan krijgt de leerling een vervangende opgave in plaats van vast te lopen.
let _overslaan=0;
function rendertGoed(){
  try{ const it=Q.it, b=$('#qbody'); if(!b) return false;
    const zicht=e=>!!e&&e.getClientRects().length>0&&e.offsetWidth>0&&e.offsetHeight>0;
    if(/undefined|NaN|\[object Object\]/.test(b.textContent)) return false;
    if(it.vorm==='tik'){ const k=$$('#qbody .tikwoord'); return k.length===it.tik.woorden.length&&k.every(zicht) }
    if(it.vorm==='koppel'){ const k=$$('#qbody .kp'); return k.length===2*it.paren.length&&k.every(zicht) }
    if(it.vorm==='mc'||it.vorm==='faded1'){ const o=$$('#qbody .optie'); return o.length>=2&&o.every(zicht) }
    if(it.vorm==='open'||it.vorm==='faded2'){ const i=$$('#qbody input'); return !i.length||i.some(zicht) }
    return true }catch(e){ return true }
}
function opgaveOverslaan(){
  const it=Q.it; _overslaan++;
  try{ if(typeof SJ!=='undefined'&&SJ.blok&&!SJ.blok.includes(it.ld+'|'+it.vorm)) SJ.blok.push(it.ld+'|'+it.vorm) }catch(e){}
  try{ event({t:'item',sj:it.ld+'|'+it.vorm,ld:it.ld,vorm:it.vorm,niv:it.niv,skip:true,render:false}) }catch(e){}
  if(_overslaan>5){ _overslaan=0; melding('Deze opgave kon niet worden getoond. Probeer het zo nog eens.'); return go('home') }
  if(SES.soort==='oefen') return setTimeout(volgendeItem,0);
  // instap of toets: vervang door een opgave van hetzelfde niveau (liefst hetzelfde domein), open of meerkeuze
  const zelfde=LDS.filter(l=>l.niv===it.niv&&l.id!==it.ld&&l.dom===it.dom), kand=zelfde.length?zelfde:LDS.filter(l=>l.niv===it.niv&&l.id!==it.ld);
  let nieuw=null; for(const l of shuffle(kand)){ try{ nieuw=maakItem(l.id,{trede:3,vorm:l.antw?'open':'mc',bron:it.bron}); break }catch(e){} }
  if(!nieuw){ melding('Deze opgave kon niet worden getoond.'); return go('home') }
  if(SES.soort==='instap') SES.blok[SES.bi]=nieuw; else if(SES.items) SES.items[SES.i]=nieuw;
  setTimeout(()=>toonItem(nieuw),0);
}
// Enter is geen keuze: de leerling kiest zelf Zeker of Gok (anders klopt "Zeker én fout" niet)
function enterGedrukt(){
  if(!Q||Q.klaar) return; if(Q.it.vorm==='faded1'||Q.it.vorm==='v3') return indienen(null);
  const k=$$('.zekerknop,.gokknop'); k.forEach(b=>{ b.classList.toggle('pols',false); void b.offsetWidth; b.classList.add('pols') }); if(k[0]) k[0].focus();
  melding('Kies <b>! Zeker</b> of <b>? Gok</b>.',2500);
}
function stopSessie(){
  if(SES&&SES.soort==='toets'&&!confirm('Wil je stoppen met de toets? Je antwoorden tellen dan niet.')) return;
  if(SES&&SES.soort==='instap'&&!confirm('Wil je stoppen met de instaptoets? Je kunt hem later opnieuw starten.')) return;
  try{ if(Q&&!Q.klaar&&Q.it&&Q.t0&&Date.now()-Q.t0>15000) itemEvent(Q.it,{},true) }catch(e){}   // gestopt midden in een opgave = overgeslagen
  bewaar(); go(S.niv?'home':'instapIntro');
}

function indienen(zeker){
  if(!Q||Q.klaar) return;
  const it=Q.it;
  if(it.vorm==='v3') return v3Stap();
  if(!heeftAntwoord()){ melding('Vul eerst je antwoord in.'); return }
  Q.klaar=true; const res=nakijk(); res.zeker=zeker; Q.res=res;
  if(Q.hint){ res.metHint=true; res.zeker1=Q.hint.zeker }
  // Hintladder (oefenen, open vraag): bij de eerste fout eerst een hint en nog één poging, pas daarna de uitwerking.
  if(!res.goed&&!Q.hint&&hintMogelijk(it)) return toonHint(it,res);
  $$('#qbody input,#qbody select,#qbody textarea').forEach(x=>x.disabled=true);
  if(it.vorm==='sab'&&res.goed) S.sabGoed=(S.sabGoed||0)+1;
  if(!Q.hint) try{ itemEvent(it,res) }catch(e){}
  if(SES.soort==='instap') return instapAntwoord(res);
  if(SES.soort==='toets'){ SES.res.push(res.goed); SES.antw.push({it,res}); SES.i++; return volgendeItem() }
  // oefenen: verwerken + feedback
  onthoudBegin(it); verwerk(it,res);
  if(it.bron!=='spiegel'){ SES.res.push(res.goed); SES.recent.push(it.ld) }
  toonFeedback(it,res);
}
// ---------- hintladder ----------
// Stap 1: een hint (de denkfout die bij het antwoord past, of de eerste stap van de uitwerking zonder uitkomst) en nog één
// poging. Stap 2 (weer fout): de gewone feedback met model en uitwerking. Goed na een hint telt als invulsom en de
// opgave komt terug in de foutenbank. De itemanalyse gebruikt alleen de eerste poging.
function hintMogelijk(it){ const ld=LD[it.ld]; return SES&&SES.soort==='oefen'&&it.vorm==='open'&&it.trede===3&&it.bron!=='spiegel'&&!!ld.stappen }
function hintTekst(it,res){
  const ld=LD[it.ld];
  if(res.fb&&res.mis&&res.mis!=='eenheid') return `<p><b>Je antwoord past bij een bekende denkfout.</b> ${res.fb}</p>`;
  if(res.fb) return `<p>${res.fb}</p>`;
  let st=[]; try{ st=ld.stappen(it.v) }catch(e){}
  const eerste=st.find(x=>x&&x[0]); if(!eerste) return '';
  return `<p><b>Hint · begin zo:</b> ${String(eerste[0]).replace(/\{\?\}/,'…')}</p>`;
}
function toonHint(it,res){
  try{ itemEvent(it,res) }catch(e){}
  Q.hint={zeker:res.zeker,gegeven:res.gegeven}; Q.klaar=false;
  const h=hintTekst(it,res)||'<p>Lees de vraag nog eens rustig. Welke regel hoort hierbij?</p>';
  $('#qfb').innerHTML=`<div class="fb hint" role="status"><b>Nog niet goed. Probeer het nog één keer.</b>${h}</div>`;
  const a=$('#antw'); if(a){ a.value=''; a.focus() }
  try{ woordenMarkeren($('#qfb')) }catch(e){}
}
function toonFeedback(it,res){
  const fb=$('#qfb'), kn=$('#qknoppen');
  if(res.goed){
    const extra = res.metHint?'Goed! Met de hint lukte het. Deze opgave komt later nog eens terug, dan zonder hint.': it.bron==='spiegel'?'Het kwartje is gevallen. 👍': it.vorm==='faded1'?'Precies. Nu ga je het zelf proberen.': res.zeker===false?'Goed! Je gokte, maar het klopte. Volgende keer durf je vast "Zeker".':it.niv<=4?['Goed zo! ⭐','Knap gedaan! 🌟','Top, helemaal goed! ⭐'][Math.floor(Math.random()*3)]:'Goed!';
    fb.innerHTML=`<div class="fb goed"><b>${extra}</b>${Q.spelHint?`<p>${Q.spelHint}</p>`:''}${res.fb&&it.vorm==='sab'?`<p>${res.fb}</p>`:''}${LD[it.ld].goedUitleg&&it.vorm!=='sab'?`<p class="klein">${LD[it.ld].goedUitleg(it.v)}</p>`:''}${herhaalInfo(it,res)}${uitwerkingHtml(it)?`<details><summary>Bekijk de uitwerking</summary>${uitwerkingHtml(it)}</details>`:''}</div>`;
    kn.innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
  } else {
    const zf=res.zeker===true?`<p class="zf">Je was zeker, maar het was fout. Juist deze vraag komt extra vaak terug.</p>`:'';
    fb.innerHTML=`<div class="fb fout"><b>Nog niet goed.</b>${res.fb?`<p>${res.fb}</p>`:''}${!['sab','faded1','koppel','volgorde'].includes(it.vorm)&&res.juist?`<p>${LD[it.ld].foutZoek?'Dit klopt niet: ':'Het goede antwoord is '}<b>${esc(res.juist)}</b>${/[.!?]$/.test(res.juist)?'':'.'}</p>`:''}${LD[it.ld].goedUitleg&&it.vorm!=='sab'?`<p>${LD[it.ld].goedUitleg(it.v)}</p>`:''}${zf}${herhaalInfo(it,res)}</div>
      <div class="anders"><span class="eyebrow" style="color:var(--knop)">Andere uitleg</span>${andersHtml(it)}${uitwerkingHtml(it)?`<details ${it.vorm==='faded1'?'':'open'}><summary>Uitwerking stap voor stap</summary>${uitwerkingHtml(it)}</details>`:''}</div>`;
    const spiegel = it.bron!=='spiegel' && it.vorm!=='faded1';
    kn.innerHTML = spiegel?`<button class="knop" onclick="naarSpiegel()">Probeer een spiegelvraag →</button>`:`<button class="knop" onclick="naVraag()">Volgende →</button>`;
    if(it.bron==='spiegel') fb.insertAdjacentHTML('beforeend','<p class="zacht klein">Geen zorgen: je oefent dit onderdeel straks nog eens met tussenstappen.</p>');
  }
  try{ meldKnop(it,res) }catch(e){}
  try{ woordenMarkeren(fb) }catch(e){}
  fb.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function naarSpiegel(){ const vorig=Q.it; const sp=spiegelVan(vorig); Q={it:sp,keuze:null,klaar:false,vorigeFout:vorig.key}; go('quiz') }
function naVraag(){
  SES.i=SES.res.length;
  if(checkVastgelopen()) melding('Dit gaat nog lastig. Bij een paar onderdelen krijg je weer eerst een uitgewerkt voorbeeld.',5000);
  if(checkNiveauOmlaag()){ S.omlaagMelding=true; bewaar(); melding('We gaan een niveau terug om de basis sterker te maken.',5000); return go('home') }
  volgendeItem();
}
function eindeSessie(){
  oefenActief=false; planSync(800,true); try{ opdrachtBijwerken() }catch(e){} const g=SES.res.filter(x=>x).length, n=SES.res.length; const niv=SES.ctx.niv;
  const nu=DOMEINEN.map(d=>domB(niv,d.id));
  const rijen=DOMEINEN.map((d,i)=>{ const v=SES.start.b[i], w=nu[i]; return w!==v?`<div class="minirij"><span>${d.kort}</span>${balk(w,d.k)}<b>${w}%</b><small class="${w>v?'plus':'min'}">${w>v?'+':''}${w-v}</small></div>`:'' }).join('');
  const open=toetsOpen(S.niv);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><div class="groot">${g/n>=.8?'🚀':g/n>=.5?'💪':'🧠'}</div><h2 style="margin-top:0">${g} van de ${n} goed</h2>
    <p class="zacht">${g/n>=.8?'Sterk gewerkt!':g/n>=.5?'Goed bezig. De fouten komen later terug in je foutenbank.':'Lastige ronde. Juist hiervan leer je het meest: je fouten komen terug met uitleg.'}</p>
    ${rijen?`<div style="text-align:left;margin:18px 0">${rijen}</div>`:''}
    ${ditKunJeNuHtml()}
    ${open?`<div class="kaart melden"><b>Alle domeinen staan op 80% of meer.</b> Je mag de niveautoets van Niveau ${S.niv} maken.</div>`:''}
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button>${open?`<button class="knop" onclick="go('toetsIntro',{niv:${S.niv}})">Naar de niveautoets</button>`:`<button class="knop" onclick="startOefen(SES.ctx)">Nog een ronde</button>`}</div></div></div>`});
}

// ---------- drie antwoorden vergelijken ----------
function v3Stap(){
  const it=Q.it; Q.v3fase=(Q.v3fase||0)+1;
  if(Q.v3fase===1){
    if(($('#eigen').value||'').trim().length<5){ Q.v3fase=0; melding('Schrijf eerst kort je eigen aanpak op.'); return }
    $('#eigen').disabled=true; const a=[it.v3.goed,it.v3.bijna,it.v3.fout];
    $('#v3deel2').hidden=false; $('#v3deel2').innerHTML=`<label class="label">Stap 2 · Beoordeel deze drie antwoorden</label>${it.v3volg.map((k,j)=>`<div class="v3ant"><p>${a[k]}</p><div class="segment" data-j="${j}">${['Goed','Bijna goed','Fout'].map((t,x)=>`<button onclick="kiesV3(${j},${x})" data-x="${x}">${t}</button>`).join('')}</div></div>`).join('')}`;
    $('#kCheck').textContent='Controleer'; return;
  }
  if(Q.v3fase===2){
    Q.v3k=Q.v3k||{}; if(Object.keys(Q.v3k).length<3){ Q.v3fase=1; melding('Beoordeel alle drie de antwoorden.'); return }
    const goed=it.v3volg.every((k,j)=>Q.v3k[j]===k);
    $$('.segment').forEach(s=>{ const j=+s.dataset.j; $$('button',s).forEach(b=>{ const x=+b.dataset.x; if(x===it.v3volg[j]) b.classList.add('goed'); else if(x===Q.v3k[j]) b.classList.add('fout'); b.disabled=true }) });
    Q.v3goed=goed;
    $('#qfb').innerHTML=`<div class="fb ${goed?'goed':'fout'}"><b>${goed?'Je hebt alle drie goed beoordeeld.':'Niet alle beoordelingen kloppen. Kijk naar de groene vakjes.'}</b><p><b>Kijkwijzer</b></p><ul>${it.v3.kijkwijzer.map(k=>`<li>${k}</li>`).join('')}</ul></div>
      <label class="label">Stap 3 · Vergelijk met jouw aanpak. Hoe was die?</label><div class="segment" id="zelf">${['Goed','Bijna goed','Nog niet goed'].map((t,x)=>`<button onclick="Q.zelf=${x};$$('#zelf button').forEach((b,i)=>b.classList.toggle('kies',i===${x}))">${t}</button>`).join('')}</div>`;
    $('#kCheck').textContent='Afronden'; return;
  }
  if(Q.zelf==null){ Q.v3fase=2; melding('Kies hoe jouw eigen aanpak was.'); return }
  Q.klaar=true; const res={goed:Q.v3goed,zeker:null,gegeven:'Eigen aanpak: '+['goed','bijna','nog niet'][Q.zelf]+' · '+($('#eigen').value||'').slice(0,120),juist:'',mis:''};
  try{ itemEvent(it,res) }catch(e){}
  if(SES.soort==='toets'){ SES.res.push(res.goed); SES.antw.push({it,res}); SES.i++; return volgendeItem() }
  onthoudBegin(it); verwerk(it,res); SES.res.push(res.goed); SES.recent.push(it.ld);
  $('#qknoppen').innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
}
function kiesV3(j,x){ Q.v3k=Q.v3k||{}; Q.v3k[j]=x; $$(`.segment[data-j="${j}"] button`).forEach(b=>b.classList.toggle('kies',+b.dataset.x===x)) }

// ---------- opstart ----------
function start(){
  laad();
  if(S&&S.th==='nacht') document.body.classList.add('th-nacht');
  hulpstandToepassen();
  // Proefversie bekijken (#proef), alleen buiten de echte sites (bijv. een githack-link): een proefleerling op dit
  // apparaat, er gaat niets naar de server. Op engelsopniveau.nl en op-niveau.nl doet #proef niets.
  if(location.hash==='#proef'&&!/(^|\.)(engelsopniveau\.nl|engels-op-niveau\.nl|op-niveau\.nl)$/.test(location.hostname)){ S=nieuweStaat(); Object.assign(S,{id:'PROEF-'+Math.random().toString(36).slice(2,6).toUpperCase(),code:'PROEF',naam:'Proef',demo:true,demoTot:Date.now()+30*864e5}); bewaar(false); try{ history.replaceState(null,'',location.pathname) }catch(e){} return go('klasKiezen') }
  if(location.hash==='#docent') return go('docentLogin');
  if(gezinOpstart()) return;
  if(location.hash==='#installeren') return go('installeren');
  if(location.hash==='#school') window.VP_SCHOOLINLOG=true;
  if(!S||!S.naam) return go(location.hash==='#inloggen'||location.hash==='#school'?'inloggen':'welkom');
  if(!KLASSEN.includes(S.klas)) return go('klasKiezen');
  if(!S.niv) return go('instapIntro');
  go('home'); planSync(1500); setTimeout(()=>{ try{ haalSjablonen() }catch(e){} },2500);
}

// Rustige modus (dyslexie, prikkelgevoelig): meer ruimte, rustiger beeld, geen bewegingen, 50% extra tijd bij oefentoetsen.
function zetRustig(aan){ S.rustig=aan; bewaar(false); hulpstandToepassen(); melding(aan?'Rustige modus staat aan.':'Rustige modus staat uit.'); if(scherm==='account') go('account') }

// ===== Thuis met ouderaccount (ouderabonnement) =====
// De ouder maakt op op-niveau.nl (account) een koppelcode. Op het apparaat van het kind vult het kind (of de ouder) die code in,
// of opent de link …/?koppel=ABCD-EFGH. Daarna slaat de app de voortgang op in de ouderomgeving (Supabase, EU) in plaats
// van in de Google Sheet. Het kind heeft geen e-mailadres of wachtwoord nodig.
// GEZIN.url = de ouderomgeving (Supabase-project Op Niveau, EU). Leeg maken = in de app niets meer van te zien.
const GEZIN = { url:(typeof window!=='undefined'&&window.GEZIN_URL)||'https://pgdnappzbdlukhtjpkhk.supabase.co', portaal:'https://op-niveau.nl/account.html' };
const GEZIN_APP = 'engels';   // product in het ouderplatform (Supabase)
// Codevelden (data-code="aantal groepen van 4"): hoofdletters vanzelf, het streepje komt vanzelf, plakken van een hele code werkt ook.
if (typeof document !== "undefined") document.addEventListener('input', e => {
  const el = e.target, n = el && el.dataset ? +el.dataset.code : 0; if (!n) return;
  const max = n * 4, schoon = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  let ruw = el.value;
  // geplakt met tekst eromheen (bijvoorbeeld "Accountcode: ABCD-EFGH-…")? Pak dan alleen de code.
  if (schoon(ruw).length > max) { const m = ruw.toUpperCase().match(new RegExp('[A-Z0-9]{4}(?:[-\\s]?[A-Z0-9]{4}){' + (n - 1) + '}')); if (m) ruw = m[0]; }
  const pos = el.selectionStart == null ? ruw.length : el.selectionStart, aanEind = pos >= el.value.length;
  const s = schoon(ruw).slice(0, max), voor = Math.min(schoon(el.value.slice(0, pos)).length, s.length);
  let v = (s.match(/.{1,4}/g) || []).join('-');
  if (s.length && s.length % 4 === 0 && s.length < max && !String(e.inputType || '').startsWith('delete')) v += '-';
  if (v === el.value) return;
  el.value = v;
  const p = aanEind ? v.length : voor + Math.floor(Math.max(voor - 1, 0) / 4);
  try { el.setSelectionRange(p, p); } catch (_) {}
});
const gezinUrl = ()=>GEZIN.url?GEZIN.url.replace(/\/$/,'')+'/functions/v1/app?app='+GEZIN_APP:'';
const GEZIN_SCHOON = c=>String(c||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,12);
// iPad/iPhone in Safari (niet vanaf het beginscherm)
const GEZIN_IOS_SAFARI = (()=>{ try{ const ua=navigator.userAgent||'', ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  return ios&&!OPN_APP&&!(navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)) }catch(e){ return false } })();
const GEZIN_KOPPEL = (()=>{ try{
  const uitLink=GEZIN_SCHOON(new URLSearchParams(location.search).get('koppel'));
  if(uitLink&&GEZIN_IOS_SAFARI){
    // Koppellink geopend in Safari op de iPad: zonder manifest neemt iOS bij "Zet op beginscherm" dit adres (met de code) als startadres.
    // Zo koppelt de app op het beginscherm zichzelf bij de eerste keer openen. Als reserve bewaren we de code ook 7 dagen in een cookie.
    document.querySelectorAll('link[rel="manifest"]').forEach(l=>l.remove());
    document.cookie='opn-koppel='+uitLink+';max-age=604800;path=/;SameSite=Lax;Secure';
  }
  if(uitLink) return uitLink;
  const m=GEZIN_IOS_SAFARI?null:document.cookie.match(/(?:^|;\s*)opn-koppel=([A-Z0-9-]{8,12})/);
  return m?GEZIN_SCHOON(m[1]):'';
}catch(e){ return '' } })();
function gezinKoekjeWeg(){ try{ document.cookie='opn-koppel=;max-age=0;path=/;SameSite=Lax;Secure' }catch(e){} }
// opstart met een koppelcode (uit de link of het cookie): al gekoppeld → negeren; anders koppelen (op de iPad in Safari eerst naar het beginscherm)
function gezinOpstart(){
  if(!GEZIN_KOPPEL||!GEZIN.url) return false;
  if(S&&S.gezin&&S.id&&!gezinIsOntkoppeld()){ gezinKoekjeWeg(); if(opnNaKoppelen()) return true; try{ if(location.search) history.replaceState(null,'',location.pathname) }catch(e){} return false }
  go('gezinKoppel');
  if(!gezinEerstBeginscherm()) setTimeout(()=>{ if(scherm==='gezinKoppel'&&$('#gzCode')) gezinStart() },60);
  return true;
}
// Mag dit kind nu oefenen? De server stuurt bij elke opslag mee tot wanneer het abonnement loopt (inclusief coulance).
function gezinToegang(){ if(!S||!S.gezin) return true; const t=S.toegang; if(!t) return true; return t.ok!==false&&(!t.tot||Date.now()<t.tot) }
function gezinBlok(naam){ return S&&S.gezin&&!gezinToegang()&&!['gezinGesloten','account','welkom','inloggen','gezinKoppel','docentLogin'].includes(naam)?'gezinGesloten':naam }
// na elke opslag: de server meldt de stand van het abonnement
// de server kent dit apparaat niet meer: ontkoppeld door de ouder, of het account is verwijderd
function gezinIsOntkoppeld(){ return !!(S&&S.gezin&&S.toegang&&S.toegang.status==='ontkoppeld') }
function gezinOntkoppeld(){ if(!S||!S.gezin) return; S.toegang={ok:false,tot:0,status:'ontkoppeld'}; try{ localStorage.setItem(KEY,JSON.stringify(S)); localStorage.removeItem(OUTBOX) }catch(e){} syncStatus='ok'; syncFout=''; if(scherm!=='quiz') go('gezinGesloten') }
function gezinStand(t){ if(!S||!S.gezin||!t) return; const was=gezinToegang(); S.toegang={ok:!!t.ok,tot:t.tot||0,status:t.status||''}; try{ localStorage.setItem(KEY,JSON.stringify(S)) }catch(e){}
  if(was&&!gezinToegang()&&scherm!=='quiz') go('gezinGesloten'); else if(!was&&gezinToegang()&&scherm==='gezinGesloten') go(S.niv?'home':'instapIntro') }
// iPad/iPhone in de browser: de app op het beginscherm heeft een eigen geheugen, los van Safari.
// Daarom eerst op het beginscherm zetten en dan in die app koppelen, anders moet het twee keer.
function gezinEerstBeginscherm(){ try{ const a=apparaat(); return (a==='ios'||a==='ios-ander')&&!alsApp() }catch(e){ return false } }
function gezinBeginschermUitleg(){
  return `<div class="kaart" id="gzIos" style="border:2px solid var(--knop)"><h3 style="margin-top:0">📲 Zet ${esc(INST_APP)} op je beginscherm</h3>
   <ol class="inststappen"><li>Tik op het deel-icoon ${INST_DEEL} en kies <b>Zet op beginscherm</b> ${INST_PLUS}, daarna <b>Voeg toe</b>.</li>
   <li>Open ${esc(INST_APP)} vanaf het beginscherm. De app koppelt dan vanzelf. Je hoeft niets te typen.</li></ol>
   ${GEZIN_KOPPEL?`<p class="klein zacht">Vraagt de app toch om een code? Typ dan <b style="letter-spacing:1px">${esc(GEZIN_KOPPEL)}</b>. De code werkt 7 dagen, één keer.</p>`:''}</div>`;
}
async function gezinStart(){
  const code=$('#gzCode').value.trim();
  if(code.replace(/[^A-Za-z0-9]/g,'').length!==8){ melding('Een koppelcode heeft 8 tekens, bijvoorbeeld ABCD-EFGH.'); return }
  if(S&&S.id&&!S.gezin&&!S.demo&&!confirm('Op dit apparaat staat al een account van '+S.naam+'. Dat wordt vervangen door het account van je ouder. Doorgaan?')) return;
  const btn=$('#gzStart'); btn.disabled=true; btn.textContent='Bezig…';
  try{ const url=gezinUrl(), j=await api('koppel',{code},url);
    S=j.staat?Object.assign(nieuweStaat(),migreer(j.staat)):nieuweStaat();
    Object.assign(S,{id:j.id,code:j.code,naam:j.naam,klas:j.klas,srv:url,gezin:true,toegang:j.toegang?{ok:!!j.toegang.ok,tot:j.toegang.tot||0}:null});
    try{ localStorage.removeItem(SYNC_KEY); localStorage.removeItem(OUTBOX) }catch(e){}
    if(j.steun) steunVanServer(j.steun);
    bewaar(false); hulpstandToepassen(); gezinKoekjeWeg(); try{ history.replaceState(null,'',location.pathname) }catch(e){}
    if(opnNaKoppelen()) return;
    melding((j.staat?'Welkom terug, ':'Welkom, ')+esc(j.naam)+'!'); go(S.niv?'home':'instapIntro'); planSync(1500,true);
  }catch(e){ btn.disabled=false; btn.textContent='Koppelen'; if(navigator.onLine!==false) gezinKoekjeWeg(); melding(esc(e.message),6000) }
}
Object.assign(SCHERMEN,{
gezinKoppel(){
  return `<div class="wrap" style="max-width:600px"><div class="kaart">
   <span class="eyebrow" style="color:var(--knop)">Thuis met ouderaccount</span><h2 style="margin-top:6px">Koppel dit apparaat</h2>
   ${gezinEerstBeginscherm()?gezinBeginschermUitleg():''}
   <p>${gezinEerstBeginscherm()?'Liever gewoon hier in de browser oefenen? Dat kan ook: koppel dan hieronder.':GEZIN_KOPPEL?'Even geduld, we koppelen dit apparaat…':'Je ouder of verzorger maakt op op-niveau.nl een koppelcode voor jou. Vul die hier in.'}</p>
   <label class="label">Koppelcode</label><input type="text" id="gzCode" data-code="2" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCD-EFGH" maxlength="30" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase" onkeydown="if(event.key==='Enter')gezinStart()" value="${esc(GEZIN_KOPPEL)}">
   <div class="voet"><button class="knop vol${gezinEerstBeginscherm()?' zacht':''}" id="gzStart" onclick="gezinStart()">${gezinEerstBeginscherm()?'Toch hier in de browser koppelen':'Koppelen'}</button></div>
   <p class="klein zacht">Nog geen code? Je ouder maakt die op ${OPN_APP?'op-niveau.nl':`<a href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">op-niveau.nl</a>`}. Een code werkt één keer en 7 dagen lang.</p></div>
   <p class="mid"><a href="#" onclick="go('inloggen');return false">Terug</a></p></div>${VOET()}`;
},
gezinGesloten(){
  const st=(S&&S.toegang&&S.toegang.status)||'';
  if(st==='ontkoppeld') return `<div class="wrap" style="max-width:600px"><div class="kaart mid"><div class="groot">🔌</div>
   <h2 style="margin-top:0">Dit apparaat is niet meer gekoppeld</h2>
   <p>Je ouder of verzorger heeft dit apparaat losgekoppeld of het account gestopt. Wil je weer oefenen? Vraag je ouder om een nieuwe koppellink van op-niveau.nl en open die op dit apparaat.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="go('gezinKoppel')">Ik heb een nieuwe code</button></div></div></div>${VOET()}`;
  return `<div class="wrap" style="max-width:600px"><div class="kaart mid"><div class="groot">⏸️</div>
   <h2 style="margin-top:0">Even pauze</h2>
   <p>${st==='opgezegd'||st==='beeindigd'?'Het abonnement is gestopt.':'Het abonnement loopt op dit moment niet.'} Je voortgang is veilig bewaard. Vraag je ouder of verzorger om in te loggen op op-niveau.nl.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="sync().then(()=>{ if(gezinToegang()) go(S.niv?'home':'instapIntro'); else melding('Het abonnement loopt nog niet weer.') })">Opnieuw proberen</button>
   <a class="knop zacht" href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">Inloggen op op-niveau.nl</a></div></div></div>${VOET()}`;
},
});

// ===== Op school: leerlingen loggen in met de inlogcode van hun kaartje, leerkrachten met hun e-mailadres en een code =====
// Alles loopt via het EU-platform van Op Niveau (Supabase, functie `school`), hetzelfde als de ouderomgeving.
// Op de server staat van een leerling alleen een nummer in de klas (en een naam als de school dat zelf invult).
// Een voornaam die de leerling hier intypt, blijft op dit apparaat.
// SCHOOL_AAN: pas aanzetten als de functie `school` op Supabase staat (zie platform/README.md in RekenenopNiveau).
const SCHOOL_AAN = (typeof window!=='undefined'&&'SCHOOL_AAN' in window)?!!window.SCHOOL_AAN:false;
const SB_ANON = 'sb_publishable_YJh51gvIeYXdC2mkO5r-sA_Py5yhB4I';   // openbare sleutel van het platform (mag in de browser staan)
const schoolUrl = ()=>SCHOOL_AAN&&GEZIN.url?GEZIN.url.replace(/\/$/,'')+'/functions/v1/school?app='+GEZIN_APP:'';
const viaSchool = data=>!!(data&&data.docentcode!==undefined&&typeof DOC!=='undefined'&&DOC.token);

// ---------- leerling ----------
async function schoolInloggen(){
  const code=$('#sCode').value.trim();
  if(code.replace(/[^A-Za-z0-9]/g,'').length!==10){ melding('Een inlogcode heeft 10 tekens, bijvoorbeeld ABCDE-FGHJK.'); return }
  if(S&&S.id&&!S.school&&!S.demo&&!confirm('Op dit apparaat staat al een account van '+S.naam+'. Dat wordt vervangen door je schoolaccount. Doorgaan?')) return;
  const btn=$('#sStart'); btn.disabled=true; btn.textContent='Bezig…';
  try{ const url=schoolUrl(), j=await api('aanmelden',{code},url);
    const eigenNaam=S&&S.school&&S.id===j.id&&S.eigenNaam?S.eigenNaam:'';
    S=j.staat?Object.assign(nieuweStaat(),migreer(j.staat)):nieuweStaat();
    Object.assign(S,{id:j.id,code:j.code,naam:eigenNaam||j.naam,eigenNaam,klas:j.klas,srv:url,klasinst:j.klasinst,school:{naam:String(j.school||''),klas:String(j.klasnaam||''),nr:String(j.naam||'')}});
    try{ localStorage.removeItem(SYNC_KEY); localStorage.removeItem(OUTBOX) }catch(e){}
    bewaar(false); melding('Welkom, '+esc(S.naam)+'!'); go(S.niv?'home':'instapIntro'); planSync(1500,true);
  }catch(e){ btn.disabled=false; btn.textContent='Inloggen'; melding(esc(e.message),6000) }
}
function schoolKaartHtml(){
  return `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Op school</span><h3 style="margin:6px 0 0">Ik heb een inlogcode</h3>
   <p class="zacht" style="margin:6px 0 0;font-size:15px">Je leerkracht geeft je een kaartje met een inlogcode. Daarmee kom je op elk apparaat terug bij je eigen voortgang.</p>
   <label class="label" for="sCode">Inlogcode</label><input type="text" id="sCode" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCDE-FGHJK" maxlength="13" onkeydown="if(event.key==='Enter')schoolInloggen()">
   <div class="voet"><button class="knop vol" id="sStart" onclick="schoolInloggen()">Inloggen</button></div></div>`;
}
// de leerling mag een voornaam kiezen; die blijft op dit apparaat en gaat nooit naar de server
function schoolEigenNaam(){
  const n=($('#sNaam')?$('#sNaam').value:'').trim().replace(/[<>"&'`\\]/g,'').replace(/\s+/g,' ').slice(0,20);
  S.eigenNaam=n; S.naam=n||S.school.nr; bewaar(false); melding(n?'Opgeslagen op dit apparaat.':'Je naam staat weer op je nummer.'); go('account');
}
function schoolAccountHtml(){
  if(!S||!S.school) return '';
  return `<div class="kaart" style="margin-bottom:16px"><span class="eyebrow" style="color:var(--knop)">Schoolaccount</span>
   <p style="margin:6px 0">${esc(S.school.naam)} · ${esc(S.school.klas)} · ${esc(S.school.nr)}</p>
   <label class="label" for="sNaam">Hoe wil je heten in de app? (blijft op dit apparaat)</label><input type="text" id="sNaam" maxlength="20" value="${esc(S.eigenNaam||'')}" placeholder="${esc(S.school.nr)}">
   <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="schoolEigenNaam()">Opslaan</button></div>
   <p class="klein zacht">Inloggen op een ander apparaat? Gebruik de inlogcode van je kaartje. Kwijt? Vraag je leerkracht om een nieuwe.</p></div>`;
}

// ---------- leerkracht: inloggen met e-mail en een code (Supabase Auth) ----------
const DOC_SESSIE='eon-docent-sessie';
function docentSessie(){ try{ return JSON.parse(sessionStorage.getItem(DOC_SESSIE)||'null') }catch(e){ return null } }
function zetDocentSessie(s){ try{ s?sessionStorage.setItem(DOC_SESSIE,JSON.stringify(s)):sessionStorage.removeItem(DOC_SESSIE) }catch(e){} }
async function authApi(pad,body){
  let r; try{ r=await fetch(GEZIN.url.replace(/\/$/,'')+'/auth/v1/'+pad,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_ANON},body:JSON.stringify(body)}) }
  catch(e){ throw new Error('Geen verbinding met de server') }
  const j=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(r.status===429?'Te veel pogingen. Wacht even en probeer het opnieuw.':/expired|invalid/i.test(j.msg||j.error_description||'')?'Deze code klopt niet of is verlopen.':'Inloggen lukte niet ('+r.status+').');
  return j;
}
async function docentMail(){
  const mail=($('#dMail').value||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)){ melding('Vul je e-mailadres in.'); return }
  try{ await authApi('otp',{email:mail,create_user:true}); DOC.mail=mail; go('docentLogin'); melding('We hebben een code naar '+esc(mail)+' gestuurd.',6000) }
  catch(e){ melding(esc(e.message)) }
}
async function docentOtp(){
  const token=($('#dOtp').value||'').replace(/\D/g,'');
  if(token.length<6){ melding('Vul de code uit de e-mail in.'); return }
  try{ const j=await authApi('verify',{type:'email',email:DOC.mail,token});
    zetDocentSessie({t:j.access_token,r:j.refresh_token,tot:Date.now()+(j.expires_in||3600)*1000}); DOC.token=j.access_token; DOC.code='school';
    await docentSchoolStart() }
  catch(e){ melding(esc(e.message)) }
}
async function docentVernieuwToken(){
  const s=docentSessie(); if(!s||!s.r) return false;
  try{ const j=await authApi('token?grant_type=refresh_token',{refresh_token:s.r}); zetDocentSessie({t:j.access_token,r:j.refresh_token,tot:Date.now()+(j.expires_in||3600)*1000}); DOC.token=j.access_token; return true }
  catch(e){ zetDocentSessie(null); DOC.token=''; return false }
}
async function docentSchoolStart(){
  try{ const j=await api('overzicht',{docentcode:'school'}); DOC.data=j; DOC.mail=''; go('docent') }
  catch(e){ melding(esc(e.message),7000); go('docentLogin') }
}
function docentUitloggen(){ zetDocentSessie(null); DOC.token=''; DOC.data=null; DOC.code=''; go('docentLogin') }
function docentSchoolLoginHtml(){
  if(!SCHOOL_AAN) return '';
  return `<div class="kaart" style="margin-bottom:16px"><span class="eyebrow" style="color:var(--knop)">Leerkracht</span><h2 style="margin:6px 0 10px">Inloggen voor scholen</h2>
   ${DOC.mail?`<p class="zacht">We hebben een code gestuurd naar <b>${esc(DOC.mail)}</b>. Kijk ook in je map met ongewenste mail.</p>
    <label class="label" for="dOtp">Code uit de e-mail</label><input type="text" id="dOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="10" onkeydown="if(event.key==='Enter')docentOtp()">
    <div class="voet"><button class="knop vol" onclick="docentOtp()">Inloggen</button></div><p class="klein"><a href="#" onclick="DOC.mail='';go('docentLogin');return false">Ander e-mailadres</a></p>`:
   `<p class="zacht">Log in met het e-mailadres waarop je school je heeft uitgenodigd. Je krijgt een code per e-mail; een wachtwoord is niet nodig.</p>
    <label class="label" for="dMail">E-mailadres</label><input type="email" id="dMail" autocomplete="email" onkeydown="if(event.key==='Enter')docentMail()">
    <div class="voet"><button class="knop vol" onclick="docentMail()">Stuur mij een code</button></div>`}</div>`;
}

// © 2026 Op Niveau · De app installeren: op de iPad (Safari: Zet op beginscherm), Chromebook, Android en computer.
// Zelfde bestand in Rekenen op Niveau en Engels op Niveau. Geen tracking: alleen een vlag op het apparaat.
const INST={prompt:null,klaar:false};
const INST_APP=(document.querySelector('meta[name="apple-mobile-web-app-title"]')||{}).content||document.title;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); INST.prompt=e; if(typeof scherm!=='undefined'&&scherm==='installeren') go('installeren') });
window.addEventListener('appinstalled',()=>{ INST.prompt=null; INST.klaar=true; if(typeof scherm!=='undefined'&&scherm==='installeren') go('installeren') });
// Geopend vanuit de Google Play-app (Trusted Web Activity start met ?bron=play): onthouden op dit apparaat,
// zodat de app daar geen betaalscherm toont (Google Play staat betalen buiten Play om niet toe).
(function(){ try{ const b=new URLSearchParams(location.search).get('bron'); if(b==='play') localStorage.setItem('opniveau-bron','play'); if(b==='web') localStorage.removeItem('opniveau-bron') }catch(e){} })();
function inStoreApp(){ try{ return OPN_APP||localStorage.getItem('opniveau-bron')==='play'||/^android-app:\/\//.test(document.referrer) }catch(e){ return false } }
function alsApp(){ return OPN_APP||INST.klaar||inStoreApp()||navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches) }
function apparaat(){
  const ua=navigator.userAgent||'';
  const ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);   // iPadOS doet zich voor als Mac
  if(ios) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)?'ios-ander':'ios';
  if(/CrOS/.test(ua)) return 'chromebook';
  if(/Android/.test(ua)) return 'android';
  return 'computer';
}
async function installeerNu(){
  if(!INST.prompt) return go('installeren');
  INST.prompt.prompt(); const k=await INST.prompt.userChoice.catch(()=>({})); INST.prompt=null;
  if(k&&k.outcome==='accepted'){ INST.klaar=true; melding(INST_APP+' staat nu bij je apps.') }
  go('installeren');
}
// korte link voor het welkomstscherm, het pilotscherm en Account (niet tonen als de app al geïnstalleerd is)
function installLink(){
  if(alsApp()) return '';
  const a=apparaat(), w=a==='ios'||a==='ios-ander'?'op je iPad of iPhone':a==='chromebook'?'op je Chromebook':a==='android'?'op je tablet of telefoon':'op je apparaat';
  return `<p class="zacht mid klein" style="margin-top:22px">📲 <a href="#" onclick="go('installeren');return false">Zet ${esc(INST_APP)} als app ${w}</a></p>`;
}
const INST_DEEL=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="deel-icoon" style="vertical-align:-5px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v9h12v-9h-2" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linejoin="round"/></svg>`;
const INST_PLUS=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="plus-icoon" style="vertical-align:-5px"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const INST_STAPPEN={
  ios:['iPad of iPhone (Safari)',[
    `Open deze pagina in <b>Safari</b>.`,
    `Tik op het deel-icoon ${INST_DEEL} (op de iPad rechtsboven, op de iPhone onderin). Zie je het niet? Tik dan eerst op de drie puntjes ⋯ naast het adres.`,
    `Scrol omlaag en kies <b>Zet op beginscherm</b> ${INST_PLUS}.`,
    `Laat de naam staan en tik op <b>Voeg toe</b>. Het icoon van ${'{APP}'} staat nu tussen je apps en opent zonder adresbalk.`,
    `Open de app via het nieuwe icoon en koppel of log <b>daar</b> in, niet in Safari.`]],
  'ios-ander':['iPad of iPhone (Chrome, Edge of Firefox)',[
    `Tik op het deel-icoon ${INST_DEEL} in de adresbalk of in het menu.`,
    `Kies <b>Zet op beginscherm</b> ${INST_PLUS}. Staat het er niet tussen? Open de pagina dan in <b>Safari</b> en volg de stappen voor Safari.`,
    `Tik op <b>Voeg toe</b>. Open de app via het nieuwe icoon en koppel of log daar in.`]],
  chromebook:['Chromebook',[
    `Klik rechts in de adresbalk op het installeer-icoon (een scherm met een pijltje), of open het menu ⋮ en kies <b>Casten, opslaan en delen › Pagina installeren</b> (soms heet het <b>App installeren</b>).`,
    `Klik op <b>Installeren</b>. ${'{APP}'} staat nu in je lijst met apps en kun je vastzetten op de plank.`,
    `Lukt het niet? Op een Chromebook van school kan de beheerder installeren hebben uitgezet. Je kunt de app gewoon in Chrome gebruiken.`]],
  android:['Android-tablet of telefoon',[
    `Open deze pagina in <b>Chrome</b>.`,
    `Tik op het menu ⋮ rechtsboven en kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>.`,
    `Tik op <b>Installeren</b>. ${'{APP}'} staat nu tussen je apps.`]],
  computer:['Computer (Chrome of Edge)',[
    `Klik rechts in de adresbalk op het installeer-icoon, of open het menu en kies <b>App installeren</b> (Edge: <b>Apps › Deze site als app installeren</b>).`,
    `Klik op <b>Installeren</b>. Op een Mac met Safari: kies <b>Archief › Voeg toe aan Dock</b>.`]],
};
// uitlegfilmpje (zonder geluid) voor ouders: staat op rekenenopniveau.nl en wordt ook vanuit Taal gebruikt
const INST_FILM='https://rekenenopniveau.nl/demo/installeren-v4.mp4', INST_POSTER='https://rekenenopniveau.nl/demo/installeren-poster.jpg';
function INST_FILMBLOK(){ return `<details class="kaart instfilm"><summary><b>Bekijk het filmpje: zo zet u de app op uw apparaat</b> <span class="zacht">(2 min., zonder geluid)</span></summary><video controls playsinline preload="none" poster="${INST_POSTER}" style="width:100%;border-radius:10px;margin-top:12px;background:#0C1D48"><source src="${INST_FILM}" type="video/mp4">Uw browser kan dit filmpje niet afspelen.</video></details>` }
function instKaart(k,open){
  const [titel,stappen]=INST_STAPPEN[k];
  const lijst=`<ol class="inststappen">${stappen.map(s=>`<li>${s.split('{APP}').join(esc(INST_APP))}</li>`).join('')}</ol>`;
  return open?`<div class="kaart"><h2 style="margin-top:0">${titel}</h2>${lijst}</div>`:`<details class="kaart"><summary><b>${titel}</b></summary>${lijst}</details>`;
}
SCHERMEN.installeren=function(){
  const a=apparaat();
  const kop=alsApp()?`<div class="kaart"><h2 style="margin-top:0">✓ ${esc(INST_APP)} staat als app op dit apparaat</h2><p style="margin:0">Je kunt hem openen via het icoon tussen je apps. Je voortgang blijft gewoon bewaard.</p></div>`
    :INST.prompt?`<div class="kaart mid"><h2 style="margin-top:0">Installeren met één klik</h2><p>Dit apparaat kan ${esc(INST_APP)} direct installeren.</p><div class="voet" style="justify-content:center"><button class="knop" onclick="installeerNu()">Installeer ${esc(INST_APP)}</button></div></div>`
    :instKaart(a,true);
  const rest=Object.keys(INST_STAPPEN).filter(k=>k!==a||alsApp()||INST.prompt);
  return `<div class="wrap smal"><div class="top"><h1>Als app gebruiken</h1></div>
   <p class="zacht">Je hebt geen App Store of Play Store nodig. Zet ${esc(INST_APP)} op je beginscherm: dan opent hij met één tik, zonder adresbalk, en werkt hij ook als het internet even weg is.</p>
   ${alsApp()?'':INST_FILMBLOK()}${kop}<h3 style="margin:22px 0 8px">Ander apparaat?</h3>${rest.map(k=>instKaart(k,false)).join('')}
   <p class="zacht klein" style="margin-top:18px"><b>Let op bij de iPad en iPhone: eerst op het beginscherm zetten, dan pas koppelen.</b> De app op je beginscherm heeft een eigen geheugen, los van Safari. Koppel of log daarom in <b>in de app op je beginscherm</b>: met de QR-code of koppellink van je ouder (op-niveau.nl), je inlogcode van school, of je leerling-ID en herstelcode. Al in Safari gekoppeld? Maak dan op op-niveau.nl een nieuwe koppelcode en typ die in de app op het beginscherm. Je voortgang staat op de server en komt dan gewoon terug.</p></div>${VOET()}`;
};

// ===== Groep 3 t/m 6 (niveau 1–4): eerst tikken, dan zelf schrijven; voorlezen op niveau 1–2 =====
// Opbouw per leerdoel:  'tik'   – de eerste opgaven zijn meerkeuze (grote tegels om op te tikken), als het leerdoel dat heeft
//                       'typen' – daarna zelf schrijven (open vraag)
// Op niveau 1–2 wordt de opdracht vanzelf voorgelezen (uit te zetten). Bij leesopgaven (domein Lezen) niet: daar is het lezen
// zelf de oefening. Bij een dictee hoort de leerling het woord, en ziet hij het niet.
function invoerStap(ld){
  if(!ld||ld.niv>4||typeof S==='undefined'||!S||!S.ld) return 'typen';
  const x=S.ld[ld.id]||{n:0,b:0};
  if(x.n<3) return 'tik';
  return 'typen';
}
const autoLezen = () => !!(S&&S.autoLees!==false);
function zetAutoLezen(aan){ S.autoLees=aan; bewaar(false); const b=$('#autoLeesKnop'); if(b){ b.textContent=aan?'🔊 Voorlezen: aan':'🔈 Voorlezen: uit'; b.classList.toggle('aan',aan) } if(!aan) try{ stopVoorlezen() }catch(e){} }

const _naRenderJong=naRender;
naRender=function(){
  _naRenderJong();
  try{
    const it=Q&&Q.it; if(!it||it.niv>4) return;
    { const k=$('.qkop'); if(k&&!$('#tempoKnop')) k.insertAdjacentHTML('beforeend',`<button class="rmknop ${leesLangzaam()?'aan':''}" id="tempoKnop" onclick="zetLeesLangzaam(!leesLangzaam())" title="Voorlezen nog langzamer of gewoon">${leesLangzaam()?'🐢 Langzaam':'🐇 Gewoon tempo'}</button>`); }
    const kop=$('.qkop'); if(kop&&!$('#autoLeesKnop')&&it.niv<=2) kop.insertAdjacentHTML('beforeend',`<button class="rmknop ${autoLezen()?'aan':''}" id="autoLeesKnop" onclick="zetAutoLezen(!autoLezen())">${autoLezen()?'🔊 Voorlezen: aan':'🔈 Voorlezen: uit'}</button>`);
    // niveau 1–2: de opdracht wordt vanzelf voorgelezen, behalve bij lezen (dan leest het kind zelf) en bij een dictee
    if(it.niv<=2&&autoLezen()&&it.dom!=='L'&&!it.dictee){ stopVoorlezen(); setTimeout(()=>{ try{ if(!bezigMetVoorlezen()) voorlezen() }catch(e){} },350) }
  }catch(e){ console.warn(e) }
};

// ===== Automatische kwaliteitscontrole van opgaven (itemanalyse per opgavesjabloon) =====
// Een opgavesjabloon = leerdoel + vraagvorm (bv. "V4.terugrekenen|mc"). Na elke opgave stuurt de app
// een klein event naar de Sheet: goed/fout, Zeker/Gok, tijd, overgeslagen, en of de leerling sterk is.
// Code.gs telt alles op en zet sjablonen die slecht werken op "Geblokkeerd" (bv. bijna iedereen fout,
// vaak overgeslagen, of sterke leerlingen maken hem vaker fout dan zwakke). De app haalt die lijst op
// en biedt geblokkeerde sjablonen niet meer aan; sjablonen die goed werken krijgen vaker een beurt.
const SJ_KEY='engniveau-sjablonen';
let SJ=(()=>{ try{ const x=JSON.parse(localStorage.getItem(SJ_KEY)||'null'); if(x&&x.blok) return x }catch(e){} return {blok:[],sterk:[],t:0} })();
const sjKey = (ld,vorm) => ld+'|'+vorm;
const sjGeblokkeerd = k => (SJ.blok.includes(k)&&!VRIJGEGEVEN.includes(k))||UITGEZET.includes(k);
// welke vormen mag maakItem kiezen? geblokkeerde eruit (behalve als er dan niets overblijft), sterke dubbel
function sjabloonFilter(ld,vs){
  const ok=vs.filter(v=>!sjGeblokkeerd(sjKey(ld.id,v))); const l=ok.length?ok:vs;
  return l.concat(l.filter(v=>SJ.sterk.includes(sjKey(ld.id,v))));
}
async function haalSjablonen(){
  if(!serverModus()||demoModus) return;
  if(Date.now()-(SJ.t||0)<6*36e5) return;          // hooguit eens per 6 uur
  try{ const j=await api('sjablonen',S&&S.gezin?{id:S.id,code:S.code}:{}); SJ={blok:j.blok||[],sterk:j.sterk||[],t:Date.now()}; localStorage.setItem(SJ_KEY,JSON.stringify(SJ)) }catch(e){ /* offline: laatste lijst blijft gelden */ }
}
// is de leerling sterk op dit onderdeel? (voor de discriminatie: maken sterke leerlingen hem vaker goed?)
const leerlingSterk = it => !!S&&(it.niv<(S.niv||1)||domB(it.niv,it.dom)>=DREMPEL);
function itemEvent(it,res,skip=false){
  if(!it||!S||['spiegel','herhaal'].includes(it.bron)) return;   // die zijn gekozen op zwakte: geen eerlijke meting
  const sec=Math.round((Date.now()-(Q&&Q.t0||Date.now()))/1000);
  event({t:'item',sj:sjKey(it.ld,it.vorm),ld:it.ld,vorm:it.vorm,niv:it.niv,soort:SES?SES.soort:'',goed:skip?null:!!res.goed,zeker:skip?null:res.zeker,skip:!!skip,sec:Math.min(sec,1800),sterk:leerlingSterk(it)});
}

// ===== Twijfelvragen: melden, uitzetten en vervangen (zie KWALITEIT.md, punt 5) =====
// 1. Onder de feedback staat "Klopt deze vraag niet?". Een melding gaat als event mee met de gewone opslag.
// 2. De server zet een vraag automatisch uit als twee of meer kinderen hem melden, en een opgavesjabloon als de
//    cijfers slecht zijn (bijna iedereen fout, vaak overgeslagen, sterke leerlingen fout). De app haalt die lijst op.
// 3. Elke maand komt er een rapport (kwaliteit/rapporten/ in de repo rekentrainer). Claude kijkt elke twijfelvraag na,
//    vervangt hem door een betere en zet hem tot die tijd hieronder vast uit.
// Sleutels: 'leerdoel|vorm' (een hele opgavesjabloon) of 'vq:…' (één vraag, zie vraagCode).
const UITGEZET = [
];
// door de maandcontrole nagekeken en in orde bevonden: niet meer automatisch uitzetten
const VRIJGEGEVEN = [
];
// vaste code per vraag: vraagtekst + goed antwoord (de vraagtekst alleen is vaak gelijk, bv. "Welke zin is goed?")
function vraagCode(it){
  const goed=it&&it.opties?((it.opties.find(o=>o.goed)||{}).t||''):(it&&it.antw!=null?it.antw:'');
  const t=String((it&&it.vraag||'')+'|'+goed).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
  let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619) }
  return 'vq:'+(h>>>0).toString(36);
}
const GEMELD_KEY=SJ_KEY+'-gemeld';
let GEMELD=(()=>{ try{ return JSON.parse(localStorage.getItem(GEMELD_KEY)||'[]') }catch(e){ return [] } })();
function vraagUit(it){ const c=vraagCode(it); return !VRIJGEGEVEN.includes(c)&&(UITGEZET.includes(c)||SJ.blok.includes(c)||GEMELD.includes(c)) }
// maakItem: een uitgezette vraag niet tonen, maar een andere uit hetzelfde leerdoel
if(typeof maakItem==='function'){
  const maakItemOrigineel=maakItem;
  maakItem=function(ldId,opt={}){
    let it=maakItemOrigineel(ldId,opt);
    for(let i=1;i<=12&&vraagUit(it);i++) it=maakItemOrigineel(ldId,Object.assign({},opt,{seed:(opt.seed||it.seed||1)+i*7919}));
    return it;
  };
}
let MELD=null;
const MELD_REDENEN=[['antwoord','Het goede antwoord klopt niet'],['meer','Er zijn meer goede antwoorden'],['onduidelijk','De vraag is onduidelijk'],['taal','Er staat een taalfout in']];
function meldKnop(it,res){
  MELD=null; const fb=$('#qfb');
  if(!fb||!it||!S||!S.id||S.demo||demoModus||!serverModus()) return;
  MELD={it,res};
  fb.insertAdjacentHTML('beforeend',`<div id="meldVak" style="margin-top:10px"><button type="button" class="knop zacht klein" onclick="meldOpen()">Klopt deze vraag niet?</button></div>`);
}
function meldOpen(){
  const vak=$('#meldVak'); if(!vak||!MELD) return;
  vak.innerHTML=`<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>
    ${MELD_REDENEN.map(([k,t],i)=>`<label style="display:block;margin-top:8px"><input type="radio" name="meldReden" value="${k}"${i?'':' checked'}> ${t}</label>`).join('')}
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="knop klein" onclick="meldStuur()">Versturen</button><button type="button" class="knop zacht klein" onclick="meldDicht()">Annuleren</button></div></div>`;
}
function meldDicht(){ const vak=$('#meldVak'); if(vak) vak.innerHTML=`<button type="button" class="knop zacht klein" onclick="meldOpen()">Klopt deze vraag niet?</button>` }
const meldTekst=(s,n)=>String(s==null?'':s).replace(/<svg[\s\S]*?<\/svg>/g,'[figuur]').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
function meldStuur(){
  if(!MELD) return; const {it,res}=MELD; const r=document.querySelector('input[name="meldReden"]:checked');
  const vc=vraagCode(it);
  event({t:'melding',vc,sj:sjKey(it.ld,it.vorm),ld:it.ld,vorm:it.vorm,niv:it.niv,reden:r?r.value:'antwoord',
    vraag:meldTekst(it.vraag,400),opties:it.opties?it.opties.map(o=>meldTekst(o.t,80)).join(' | ').slice(0,400):'',
    juist:meldTekst(res&&res.juist,120),gegeven:meldTekst(res&&res.gegeven,120),goed:!!(res&&res.goed)});
  if(!GEMELD.includes(vc)){ GEMELD.push(vc); try{ localStorage.setItem(GEMELD_KEY,JSON.stringify(GEMELD.slice(-200))) }catch(e){} }
  MELD=null; const vak=$('#meldVak'); if(vak) vak.innerHTML=`<p class="zacht klein">Dank je! We kijken deze vraag na. Jij krijgt hem niet meer.</p>`;
}

// ===== Gespreide herhaling, zichtbaar voor de leerling =====
// Een beheerst leerdoel komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden (uitbreidende intervallen).
// Goed bij een herhaalmoment: de volgende herhaling schuift verder op. Fout: terug naar 2 dagen (en de foutenbank in).
// De leerling ziet in een planning wat er vandaag, morgen en later terugkomt, en waarom.
const HERHAAL_DAGEN = [2,7,14,30,60];
const DAG = 864e5;
function onderhoudBij(it,res,x){
  if(it.trede!==3||it.bron==='spiegel'||it.bron==='instap') return;
  const nu=Date.now();
  if(it.bron==='onderhoud'){ x.h=res.goed?Math.min((x.h||0)+1,HERHAAL_DAGEN.length-1):0; x.hd=nu+HERHAAL_DAGEN[x.h]*DAG; x.hk=(x.hk||0)+1; return }
  if(x.b>=DREMPEL&&!x.hd){ x.h=0; x.hd=nu+HERHAAL_DAGEN[0]*DAG }
}
const onderhoudDue = () => Object.entries(S.ld).filter(([k,x])=>LD[k]&&x.hd&&x.hd<=Date.now()&&!(S.fb[k]&&!S.fb[k].opgelost)).sort((a,b)=>a[1].hd-b[1].hd);
const herhaalNu = () => fbDue().length+onderhoudDue().length;
// alle geplande herhalingen: foutenbank + onderhoud
function herhaalPlanning(){
  const nu=Date.now(), p=[];
  fbOpen().forEach(([k,f])=>p.push({k,soort:'fout',t:f.dueT||nu,f}));
  Object.entries(S.ld).forEach(([k,x])=>{ if(LD[k]&&x.hd&&!(S.fb[k]&&!S.fb[k].opgelost)) p.push({k,soort:'onderhoud',t:x.hd,x}) });
  return p.sort((a,b)=>a.t-b.t);
}
const dagStart = t => { const d=new Date(t); d.setHours(0,0,0,0); return d.getTime() };
const dagenTot = t => Math.round((dagStart(t)-dagStart(Date.now()))/DAG);
function wanneerTekst(t){
  const d=dagenTot(t);
  if(d<=0) return 'vandaag'; if(d===1) return 'morgen';
  if(d<7) return 'op '+new Date(t).toLocaleDateString('nl-NL',{weekday:'long'});
  return 'over '+d+' dagen ('+new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'})+')';
}
function intervalLadder(h){ return `<span class="hladder" title="Herhaalstap ${h+1} van ${HERHAAL_DAGEN.length}">${HERHAAL_DAGEN.map((d,i)=>`<i class="${i<h?'af':i===h?'nu':''}">${d<7?d+'d':d<30?(d/7)+'w':(d/30)+'m'}</i>`).join('')}</span>` }
// regel onder de feedback: wanneer komt dit terug?
function herhaalInfo(it,res){
  if(SES&&SES.soort!=='oefen') return '';
  if(it.bron==='onderhoud'){ const x=ldS(it.ld);
    return `<p class="hinfo">📅 ${res.goed?`Goed onthouden! Volgende herhaling ${wanneerTekst(x.hd)}.`:`Weggezakt. Dat is normaal. Hij staat in je foutenbank en komt ${wanneerTekst(x.hd)} weer als herhaalmoment.`} ${intervalLadder(x.h||0)}</p>` }
  const f=S.fb[it.ld]; if(!f) return '';
  if(it.bron==='herhaal'&&f.opgelost) return `<p class="hinfo">🎉 Opgelost uit je foutenbank. ${ldS(it.ld).hd?`Hij komt ${wanneerTekst(ldS(it.ld).hd)} nog terug als herhaalmoment.`:''}</p>`;
  if(!f.opgelost&&!res.goed) return `<p class="hinfo">📅 Deze komt terug in je foutenbank: nog in deze of de volgende ronde, daarna na 1 en 3 dagen.</p>`;
  if(it.bron==='herhaal'&&res.goed) return `<p class="hinfo">📅 ${f.rij}/${f.nodig} keer goed. Volgende keer: ${wanneerTekst(f.dueT)}.</p>`;
  return '';
}
function planningKaart(){
  const p=herhaalPlanning(); const v=p.filter(x=>dagenTot(x.t)<=0).length, m=p.filter(x=>dagenTot(x.t)===1).length, w=p.filter(x=>dagenTot(x.t)>1&&dagenTot(x.t)<7).length;
  return `<div class="kaart"><h3 class="kaartkop">Herhaalplanning</h3>
    <div class="hteller"><div><b>${v}</b><small>vandaag</small></div><div><b>${m}</b><small>morgen</small></div><div><b>${w}</b><small>deze week</small></div></div>
    ${p.length?'':'<p class="klein zacht">Nog niets gepland. Beheers je een onderdeel (80%), dan komt het na 2 dagen terug.</p>'}
    <div class="voet" style="margin-top:8px">${v?`<button class="knop klein" onclick="startOefen({modus:'herhaal'})">Herhaal nu (${Math.min(10,v)})</button>`:''}<button class="knop zacht klein" onclick="go('planning')">Bekijk planning</button></div></div>`;
}
SCHERMEN.planning=()=>{
  const p=herhaalPlanning(); const v=p.filter(x=>dagenTot(x.t)<=0).length;
  const dagen=Array.from({length:14},(_,i)=>{ const t=dagStart(Date.now())+i*DAG; const n=p.filter(x=>Math.max(0,dagenTot(x.t))===i).length;
    return `<div class="hdag ${i===0?'nu':''}"><small>${i===0?'vandaag':new Date(t).toLocaleDateString('nl-NL',{weekday:'short'})}</small><b>${new Date(t).getDate()}</b><span style="height:${n?Math.min(48,10+n*7):0}px" title="${n} herhalingen">${n||''}</span></div>` }).join('');
  const groep=(titel,f)=>{ const l=p.filter(x=>f(dagenTot(x.t))); if(!l.length) return '';
    return `<h3 class="kaartkop" style="margin-top:18px">${titel} <span class="zacht">(${l.length})</span></h3>${l.map(x=>{ const ld=LD[x.k];
      const info=x.soort==='fout'?`<span class="hsoort fout">Foutenbank</span> nog ${x.f.nodig-(x.f.rij||0)}× goed nodig`:`<span class="hsoort">Onderhoud</span> ${intervalLadder(x.x.h||0)}`;
      return `<div class="rij"><span class="hbol" style="background:${DOM[ld.dom].k}"></span><div style="flex:1"><b>${esc(ld.naam)}</b><br><small class="zacht">Niveau ${ld.niv} · ${esc(DOM[ld.dom].naam)} · ${wanneerTekst(x.t)}</small><div class="klein">${info}</div></div></div>` }).join('')}` };
  return `<section class="foto paginakop" style="${foto('fouten')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Herhaalplanning</span><h1>Op tijd herhalen = langer onthouden</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Wat je net geleerd hebt, zakt na een paar dagen weer weg. Daarom komt elk onderdeel dat je beheerst <b>op vaste momenten terug</b>. Heb je het goed, dan duurt het steeds langer tot de volgende keer:</p>
   <p class="mid">${intervalLadder(-1).replace('hladder','hladder groot')}</p>
   <p class="klein zacht">2 dagen → 1 week → 2 weken → 1 maand → 2 maanden. Is het weggezakt, dan begin je weer bij 2 dagen. Fouten uit je foutenbank komen sneller terug: dezelfde of volgende ronde, dan na 1 en 3 dagen.</p>
   <div class="hstrip">${dagen}</div>
   ${v?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefen({modus:'herhaal'})">Herhaal nu (${Math.min(10,v)})</button></div>`:''}
   ${groep('Vandaag',d=>d<=0)}${groep('Morgen',d=>d===1)}${groep('Deze week',d=>d>1&&d<7)}${groep('Later',d=>d>=7)}
   ${p.length?'':'<p class="zacht">Er staat nog niets gepland. Oefen een onderdeel tot je het beheerst: dan verschijnt het hier.</p>'}
   </div></div>${VOET()}`;
};

// ===== Motivatie: progressiemeter "niveau omhoog", dagenteller en "dit kun je nu" na een ronde =====
// Geen weekdoel meer (keuze Sander): niets om te missen en niets dat terugvalt naar nul. Wel laten zien dat oefenen werkt.
// Rustig en volwassen: geen vlammetjes of puntenregen.
const OEFENDAG_SEC = 300;                  // een dag telt als oefendag vanaf 5 minuten oefenen
const dagSleutel = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const oefendag = d => ((S.dag||{})[dagSleutel(d)]||0)>=OEFENDAG_SEC;
// Dagenteller: alle dagen waarop je 5 minuten of meer oefende. Telt alleen op en gaat nooit terug naar nul.
const oefendagen = () => Object.values(S.dag||{}).filter(s=>s>=OEFENDAG_SEC).length;
// Progressiemeter: hoe ver je op weg bent in je niveau (gemiddelde van de domeinen, zelfde getal als op het startscherm).
function opWeg(n=S.niv){ if(!n) return 0; const l=DOMEINEN.map(d=>domB(n,d.id)); return Math.round(l.reduce((a,b)=>a+b,0)/l.length) }
const klaarVoorToets = (n=S.niv) => !!n && DOMEINEN.every(d=>domB(n,d.id)>=DREMPEL);
// Groei deze week: de stand bij het eerste bezoek van de week onthouden. Alleen vooruitgang wordt getoond, nooit een min.
function groeiWeek(){
  const w=weekId(), p=opWeg();
  if(!S.groei||S.groei.w!==w||S.groei.n!==S.niv) S.groei={w,n:S.niv,p};
  return Math.max(0,p-S.groei.p);
}
function groeiTekst(n,p,g){
  if(S.diplomas&&S.diplomas[n]&&n>=12) return 'Je hebt het hoogste niveau gehaald. Knap gedaan!';
  if(klaarVoorToets(n)) return `<b>Klaar voor de toets van Niveau ${n}.</b> Haal je hem, dan ga je naar Niveau ${n+1}.`;
  if(g>0) return `Deze week ben je <b>${g}% verder</b> gekomen.`;
  return 'Elke ronde brengt je een stukje verder.';
}
function weekKaart(){
  const n=S.niv, p=opWeg(n), g=groeiWeek(), od=oefendagen(), top=n>=12;
  const ma=new Date(); ma.setDate(ma.getDate()-((ma.getDay()+6)%7));
  const dagen=['ma','di','wo','do','vr','za','zo'].map((t,i)=>{ const d=new Date(ma); d.setDate(ma.getDate()+i); const vandaagIs=dagSleutel(d)===dagSleutel(new Date());
    return `<span class="wdag ${oefendag(d)?'ja':''} ${vandaagIs?'nu':''}" title="${oefendag(d)?'Geoefend':'Nog niet (of minder dan 5 minuten)'}">${t}</span>` }).join('');
  return `<div class="kaart weekkaart groeikaart"><h3 class="kaartkop">Jouw groei</h3>
    <p class="klein" style="margin:0 0 6px">${top?`Niveau ${n}`:`Op weg naar <b>Niveau ${n+1}</b>`}</p>
    <div class="groeimeter">${balk(p,klaarVoorToets(n)?'var(--goed)':'')}<b>${p}%</b></div>
    <p class="klein" style="margin:8px 0 0">${groeiTekst(n,p,g)}</p>
    <div class="wdagen">${dagen}</div>
    <p class="klein" style="margin:10px 0 0">${od?`Je hebt al <b>${od} oefendag${od===1?'':'en'}</b>.`:'Oefen 5 minuten en je eerste oefendag staat erop.'} Elke dag dat je 5 minuten oefent, telt erbij.</p></div>`;
}
// Na een ronde: welke leerdoelen kun je nu (net boven de 80%), en welke gingen flink vooruit.
function onthoudBegin(it){ if(SES&&SES.start&&SES.start.ld&&it&&it.ld&&!(it.ld in SES.start.ld)) SES.start.ld[it.ld]=Math.round(ldS(it.ld).b||0) }
function ditKunJeNuHtml(){
  if(!SES||!SES.start||!SES.start.ld) return '';
  const l=Object.entries(SES.start.ld).map(([k,v])=>({k,v,w:Math.round(ldS(k).b||0)})).filter(x=>LD[x.k]);
  const nu=l.filter(x=>x.v<DREMPEL&&x.w>=DREMPEL), beter=l.filter(x=>x.w<DREMPEL&&x.w-x.v>=10);
  const n=S.niv, p=opWeg(n), g=groeiWeek(), od=oefendagen();
  const regels=[];
  if(nu.length) regels.push(`<div class="ditkan"><span class="eyebrow">Dit kun je nu</span><ul>${nu.map(x=>`<li><b>${esc(LD[x.k].naam)}</b> <span class="zacht">${x.w}%</span></li>`).join('')}</ul></div>`);
  if(beter.length) regels.push(`<div class="ditkan"><span class="eyebrow">Flink vooruit</span><ul>${beter.slice(0,3).map(x=>`<li>${esc(LD[x.k].naam)} <span class="zacht">${x.v}% → ${x.w}%</span></li>`).join('')}</ul></div>`);
  regels.push(`<p class="klein zacht" style="margin:12px 0 0">${n<12?`Op weg naar Niveau ${n+1}: ${p}%`:`Niveau ${n}: ${p}%`}${g>0?` (deze week +${g}%)`:''} · ${od} oefendag${od===1?'':'en'}.</p>`);
  return `<div style="text-align:left;margin:16px 0">${regels.join('')}</div>`;
}

// ===== Instaptoets (plaatsing) en formatieve niveautoets per niveau =====
const VAST = it => { const l=LD[it.ld]; if(!l.antw) return 'mc'; return !l.opties||Math.random()<.65?'open':'mc' };

// Nooit drie meerkeuzevragen achter elkaar (afspraak voor alle vakken): de derde wordt typen, tikken, ordenen of koppelen.
const TOETS_VORMEN = ['open','mc','tik','volgorde','koppel','sab'];
function nietMcVormen(ld){ const v=[]; if(ld.tik) v.push('tik'); if(ld.volg) v.push('volgorde'); if(ld.koppel) v.push('koppel'); if(ld.antw&&!(typeof geenTypen==='function'&&geenTypen(ld))) v.push('open'); return v }
function maakNietMc(ld,bron){ for(const vorm of shuffle(nietMcVormen(ld))){ try{ const it=maakItem(ld.id,{trede:3,vorm,bron}); if(it.vorm!=='mc') return it }catch(e){} } return null }
function geenDrieMc(items,bron){
  for(let i=2;i<items.length;i++){ if(!(items[i].vorm==='mc'&&items[i-1].vorm==='mc'&&items[i-2].vorm==='mc')) continue;
    let n=maakNietMc(LD[items[i].ld],bron);
    if(!n){ for(const ld of shuffle(toetsLds(items[i].niv,items[i].dom))){ n=maakNietMc(ld,bron); if(n) break } }
    if(!n&&!items.some((x,k)=>k>i&&x.vorm!=='mc')){ for(const ld of shuffle(domsVan(items[i].niv).flatMap(d=>toetsLds(items[i].niv,d.id)))){ n=maakNietMc(ld,bron); if(n) break } }
    if(n) items[i]=n; else { const j=items.findIndex((x,k)=>k>i&&x.vorm!=='mc'); if(j>0){ const t=items[i]; items[i]=items[j]; items[j]=t } } }
  return items;
}

const nivMax=()=>Math.max(...LDS.map(l=>l.niv));
const nivMin=()=>Math.min(...LDS.map(l=>l.niv));
// ---------- instaptoets: blokken van 4 (één per domein), trapsgewijs omhoog of omlaag ----------
function instapBlok(k){
  return domsVan(k).map(d=>{ const l=toetsLds(k,d.id); const ld=l[Math.floor(Math.random()*l.length)]; const it=maakItem(ld.id,{trede:3,bron:'instap'}); if(!['open','mc'].includes(it.vorm)) return maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'instap'}); return it });
}
// Per vraag adaptief (trap): start op het niveau van de klas. Fout → volgende vraag één niveau lager.
// Twee keer achter elkaar goed op hetzelfde niveau → één niveau hoger. Zo komt de leerling uit op het
// niveau waar hij ongeveer 70% goed heeft. Domeinen wisselen elke vraag (alleen de domeinen die op dat niveau bestaan), 20 vragen.
// Plaatsing is voorzichtig: een niveau telt pas met minstens 3 vragen op dat niveau en 60% goed; een goed
// antwoord met "Gok" telt half (de gokkans bij meerkeuze is 25%). Bij twijfel het lagere niveau: omhoog gaat vanzelf.
const INSTAP_N = 20;
// open vraag waar het kan (geen gokkans); jonge leerlingen (tikken) en leerdoelen zonder open vorm: meerkeuze
function instapVorm(ld){ if(!ld.antw) return 'mc'; if(ld.opties&&typeof invoerStap==='function'&&invoerStap(ld)==='tik') return 'mc'; return 'open' }
function instapVraag(){
  const ds=domsVan(SES.k); const d=ds[SES.log.length%ds.length].id; let l=toetsLds(SES.k,d).filter(x=>!SES.gebruikt.includes(x.id)); if(!l.length) l=toetsLds(SES.k,d);
  const ld=l[Math.floor(Math.random()*l.length)]; SES.gebruikt.push(ld.id);
  const vorm=instapVorm(ld); let it=maakItem(ld.id,{trede:3,bron:'instap',vorm:vorm||undefined}); if(!['open','mc'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'instap'});
  // twee meerkeuzevragen gehad? dan nu typen, tikken, ordenen of koppelen
  const vormen=SES.vormen=SES.vormen||[];
  if(it.vorm==='mc'&&vormen.slice(-2).length===2&&vormen.slice(-2).every(v=>v==='mc')){
    let n=maakNietMc(ld,'instap'); if(!n) for(const x of shuffle(l)){ n=maakNietMc(x,'instap'); if(n){ SES.gebruikt.push(x.id); break } }
    if(!n){ const alle=shuffle(ds.flatMap(dd=>toetsLds(SES.k,dd.id))); for(const x of alle.filter(x=>!SES.gebruikt.includes(x.id)).concat(alle)){ n=maakNietMc(x,'instap'); if(n){ SES.gebruikt.push(x.id); break } } }
    if(n) it=n }
  // nooit twee keer dezelfde vraag in één instaptoets
  const sleutel=x=>[vraagTekstVan(x),x.tekst,x.antw,(x.opties||[]).filter(o=>o.goed).map(o=>o.t).join(),JSON.stringify([x.paren||null,x.stappen||null,x.tik?x.tik.woorden||null:null])].map(y=>String(y==null?'':y).replace(/<[^>]+>/g,'').trim()).join('|'), gehad=SES.vragen=SES.vragen||[];
  for(let poging=0;gehad.includes(sleutel(it))&&poging<25;poging++){ const x=poging<15?LD[it.ld]:l[Math.floor(Math.random()*l.length)]; try{ const n=maakItem(x.id,{trede:3,vorm:it.vorm,bron:'instap'}); if(n.vorm===it.vorm) it=n }catch(e){} }
  gehad.push(sleutel(it)); vormen.push(it.vorm);
  SES.blok=[it]; SES.bi=0;
}
function startInstap(){
  const k=Math.max(nivMin(),Math.min(STARTNIVEAU_KLAS[S.klas]||5,nivMax()));
  SES={soort:'instap',titel:'Instaptoets',k,startK:k,reeks:0,gebruikt:[],log:[],res:[],i:0,n:INSTAP_N,start:Date.now()};
  instapVraag(); volgendeItem();
}
const instapPunt = x => x.goed ? (x.zeker===false?.5:1) : 0;
function instapNiveau(log){
  const st={}; log.forEach(x=>{ st[x.niv]=st[x.niv]||[0,0]; st[x.niv][1]++; st[x.niv][0]+=instapPunt(x) });
  const ok=Object.keys(st).map(Number).filter(n=>st[n][1]>=3&&st[n][0]/st[n][1]>=.6);
  if(ok.length) return Math.max(...ok);
  // geen niveau met genoeg bewijs: het laagste niveau van de laatste 6 vragen (daar kwam de trap op uit)
  return Math.max(nivMin(),Math.min(...log.slice(-6).map(x=>x.niv)));
}
// Profiel per domein: op welk niveau zit de leerling in dit domein ongeveer? Hoogste niveau waarop dit domein
// een (zeker) goed antwoord had, maar nooit hoger dan het plaatsingsniveau; een fout op of onder het plaatsingsniveau
// zonder goed antwoord daarboven = één niveau lager. Met 5 vragen per domein is dit een indicatie, geen oordeel.
function instapProfiel(log,niv){
  const p={}; DOMEINEN.forEach(d=>{ const l=log.filter(x=>x.dom===d.id); if(!l.length){ p[d.id]=niv; return }
    const goedOp=l.filter(x=>x.goed&&x.zeker!==false).map(x=>x.niv); const foutOnder=l.filter(x=>!x.goed&&x.niv<=niv).map(x=>x.niv);
    let e=goedOp.length?Math.min(niv,Math.max(...goedOp)):niv-1;
    if(foutOnder.length&&!goedOp.some(g=>g>=Math.min(...foutOnder))) e=Math.min(e,Math.min(...foutOnder)-1);
    p[d.id]=Math.max(nivMin(),Math.min(niv,e)) });
  return p;
}
function instapAntwoord(res){
  const it=Q.it; SES.log.push({niv:it.niv,dom:it.dom,ld:it.ld,goed:res.goed,zeker:res.zeker,it,res}); SES.res.push(res.goed); SES.i++;
  if(res.goed){ SES.reeks++; if(SES.reeks>=2&&SES.k<nivMax()){ SES.k++; SES.reeks=0 } }
  else { SES.reeks=0; if(SES.k>nivMin()) SES.k--; }
  if(SES.log.length>=INSTAP_N) return instapKlaar(instapNiveau(SES.log));
  instapVraag(); volgendeItem();
}
// Leer van je fouten: na de instaptoets kun je elke foute vraag openklikken (zo werkt het in alle vakken van Op Niveau).
function vraagTekstVan(it){ return it.vorm==='sab'?it.sab.intro:it.vorm==='koppel'?it.kvraag:it.vorm==='tik'?it.tik.vraag:it.vorm==='volgorde'?it.vvraag:it.vraag }
function foutenLijstHtml(fout){
  if(!fout.length) return '';
  return `<div class="foutenlijst"><h3>Leer van je fouten</h3><p class="zacht klein">Tik op een vraag. Je ziet dan het goede antwoord en waarom het zo is.</p>${fout.map((a,n)=>{ const it=a.it, d=DOM[it.dom]; return `<details class="kaart fout-open" style="--k:${d.k}"><summary><span class="foutnr">${n+1}</span>${esc(d.naam)} · ${esc(LD[it.ld].naam)}</summary>
   ${it.tekst?`<details><summary>Bekijk de tekst</summary><div class="leestekst">${it.tekst}</div></details>`:''}<div class="vraag">${vraagTekstVan(it)}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
   <div class="fb fout"><p>Jouw antwoord: <b>${esc(a.res.gegeven||'')}</b></p>${a.res.juist?`<p>Goed antwoord: <b>${esc(a.res.juist)}</b></p>`:''}${a.res.fb?`<p>${a.res.fb}</p>`:''}</div>
   <div class="anders"><span class="eyebrow" style="color:var(--knop)">Zo zit het</span>${uitwerkingHtml(it)||andersHtml(it)}</div></details>` }).join('')}</div>`;
}
function instapKlaar(niv){
  oefenActief=false;
  // goed beantwoorde leerdoelen hoeven niet met het uitgewerkte voorbeeld te beginnen
  SES.log.forEach(x=>{ const s=ldS(x.ld); if(x.goed&&s.tr===0) S.ld[x.ld]=Object.assign({},s,{b:Math.max(s.b,x.zeker===false?20:35),n:1,tr:x.zeker===false?2:3,l:Date.now(),u:Date.now()}) });
  const vorige=S.niv;
  S.niv=niv; S.max=Math.max(S.max||0,niv); S.rec=[]; S.recNiv=niv;
  S.plaatsing={niv,tijd:Date.now(),vragen:SES.log.length,goed:SES.log.filter(x=>x.goed).length,profiel:instapProfiel(SES.log,niv)};
  domsVan(niv).forEach(d=>werkDomBij(niv,d.id));
  const perNiv={}; SES.log.forEach(x=>{ perNiv[x.niv]=perNiv[x.niv]||[0,0]; perNiv[x.niv][1]++; if(x.goed) perNiv[x.niv][0]++ });
  const perDom={}; DOMEINEN.forEach(d=>{ const l=SES.log.filter(x=>x.dom===d.id); perDom[d.id]=l.length?Math.round(100*l.filter(x=>x.goed).length/l.length):'' });
  event({t:'toets',soort:'Instaptoets',niveau:niv,profiel:S.plaatsing.profiel,poging:1,totaal:Math.round(100*S.plaatsing.goed/S.plaatsing.vragen),perDomein:perDom,geslaagd:true,duurMin:Math.round((Date.now()-SES.start)/60000)});
  badgesBijwerken(); bewaar();
  const N=NIVEAUS[niv-1];
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Uitslag instaptoets</span><div class="nivbadge">${niv}</div>
   <h2 style="margin:6px 0">Je start op Niveau ${niv}</h2><p class="zacht">${esc(N.titel)} · ${esc(N.ref)}</p>
   <p>Je maakte ${S.plaatsing.vragen} opgaven en had er ${S.plaatsing.goed} goed. ${vorige&&vorige!==niv?`Je stond eerst op Niveau ${vorige}.`:''}</p>
   <div style="text-align:left;margin:16px auto;max-width:380px">${Object.keys(perNiv).sort().map(n=>`<div class="minirij"><span>Niveau ${n}</span>${balk(100*perNiv[n][0]/perNiv[n][1])}<b>${perNiv[n][0]}/${perNiv[n][1]}</b></div>`).join('')}</div>
   ${domsVan(niv).some(d=>S.plaatsing.profiel[d.id]<niv)?`<div class="kaart melden" style="text-align:left"><b>Extra aandacht:</b> in ${domsVan(niv).filter(d=>S.plaatsing.profiel[d.id]<niv).map(d=>`${d.naam} (rond Niveau ${S.plaatsing.profiel[d.id]})`).join(', ')} ging het nog wat lastiger. Daar krijg je in het begin vaker opgaven van een lager niveau om de basis stevig te maken.</div>`:''}
   ${foutenLijstHtml(SES.log.filter(x=>!x.goed&&x.it))}
   <p>Vanaf nu oefen je op jouw niveau. Elk onderdeel begint met een uitgelegd voorbeeld, daarna doe je het steeds meer zelf. Staan alle domeinen op 80%, dan maak je de niveautoets en ga je naar het volgende niveau.</p>
   <div class="voet" style="justify-content:center"><button class="knop groot" onclick="go('home')">Naar mijn dashboard</button></div></div></div>`});
}

// ---------- niveautoets ----------
function toetsHerkDoms(n){ // domeinen die na een niet-gehaalde toets nog moeten
  const laatste=[...S.toetsen].reverse().find(t=>t.niveau===n&&t.soort==='Niveautoets'); if(!laatste||laatste.geslaagd) return null;
  return laatste.terug&&laatste.terug.length?laatste.terug:null;
}
SCHERMEN.toetsIntro=function(p){
  const n=p.niv, herk=toetsHerkDoms(n); const doms=herk||domsVan(n).map(d=>d.id); const per=herk?8:6;
  return `<section class="foto paginakop" style="${foto('toets')};border-radius:0;min-height:240px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button><span class="eyebrow" style="color:var(--acc);display:block;margin-top:10px">Formatieve niveautoets</span><h1>${herk?'Herkansing ':''}Niveau ${n}</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>${herk?`Je maakt alleen opgaven uit de domeinen die de vorige keer onder 80% bleven: <b>${doms.map(d=>DOM[d].naam).join(', ')}</b>.`:`Een gemengde toets over alle domeinen van dit niveau (${domsVan(n).map(d=>d.naam.toLowerCase()).join(', ')}), met open en gesloten vragen${n>=3?' en minstens één Saboteur':''}.`}</p>
   <ul class="lijst"><li>${doms.length*per} opgaven. Je krijgt pas na de toets te zien wat goed en fout was.</li><li>Gehaald als je per domein minstens 80% goed hebt. Zit je in een domein net onder die grens, dan krijg je daar 4 extra vragen. Met 70% van alle vragen in dat domein goed haal je het dan alsnog.${n<nivMax()?` Dan ga je door naar Niveau ${n+1}.`:''}</li><li>Lees rustig. Bij leesvragen mag je de tekst zo vaak teruglezen als je wilt.</li></ul>
   <div class="voet"><button class="knop groot" onclick="startToets(${n})">Start de toets</button></div></div></div>`;
};
function startToets(n){
  const herk=toetsHerkDoms(n); const doms=herk||domsVan(n).map(d=>d.id); const per=herk?8:6; const items=[];
  doms.forEach(d=>{ const lds=shuffle(toetsLds(n,d)); for(let i=0;i<per;i++){ const ld=lds[i%lds.length]; let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(it.vorm==='volgorde'||it.vorm==='v3') it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); items.push(it) } });
  // minstens 3 toetsopgaven met een tekst of fragment (examenstijl), als het niveau ze heeft
  const ctxLds=shuffle(LDS.filter(l=>l.niv===n&&l.ctx&&doms.includes(l.dom)));
  for(const ld of ctxLds){ if(items.filter(x=>LD[x.ld].ctx).length>=3) break; if(items.some(x=>x.ld===ld.id)) continue; const j=items.findIndex(x=>x.dom===ld.dom&&!LD[x.ld].ctx); if(j>=0){ let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(!['open','mc'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); items[j]=it } }
  if(!items.some(x=>x.vorm==='sab')){ const kan=items.map((x,i)=>i).filter(i=>LD[items[i].ld].sab); if(kan.length){ const i=kan[Math.floor(Math.random()*kan.length)]; items[i]=maakItem(items[i].ld,{trede:3,vorm:'sab',bron:'toets'}) } }
  SES={soort:'toets',titel:'Niveautoets Niveau '+n,niv:n,herk,items:geenDrieMc(shuffle(items),'toets'),antw:[],res:[],i:0,n:items.length,start:Date.now()};
  volgendeItem();
}
// Slaagregel met doortoetsen. Met 6 vragen per domein en 80% in álle domeinen zakte een leerling die 85% echt
// beheerst in ongeveer 2 van de 3 keer, puur door toeval. Nu: per domein 80% of meer = gehaald; tussen 60% en 80%
// (bij 6 vragen: 4 goed) = twijfel, dan 4 extra vragen in dat domein en gehaald bij 70% over alle vragen van dat domein.
// Kans om te slagen (4 domeinen): echte beheersing 70% ≈ 16%, 85% ≈ 76%, 90% ≈ 92% (was 36% en 62%).
const TOETS_EXTRA = 4, TOETS_TWIJFEL = .6, TOETS_NA_EXTRA = .7;
function toetsDomeinUitslag(d){
  const l=SES.antw.filter(a=>a.it.dom===d); const g=l.filter(a=>a.res.goed).length; const p=g/Math.max(1,l.length);
  const verlengd=(SES.verlengd||[]).includes(d);
  return {n:l.length,g,p,verlengd,gehaald: verlengd ? p>=TOETS_NA_EXTRA-1e-9 : p>=DREMPEL/100-1e-9, twijfel:!verlengd&&p<DREMPEL/100-1e-9&&p>=TOETS_TWIJFEL-1e-9};
}
function toetsVerlengen(){
  const doms=SES.herk||domsVan(SES.niv).map(d=>d.id); if(SES.verlengd) return false;
  const twijfel=doms.filter(d=>toetsDomeinUitslag(d).twijfel); SES.verlengd=twijfel; if(!twijfel.length) return false;
  const extra=[]; twijfel.forEach(d=>{ const gehad=SES.antw.filter(a=>a.it.dom===d).map(a=>a.it.ld); const lds=shuffle(toetsLds(SES.niv,d)).sort((a,b)=>gehad.filter(x=>x===a.id).length-gehad.filter(x=>x===b.id).length);
    for(let i=0;i<TOETS_EXTRA;i++){ const ld=lds[i%lds.length]; let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(!['open','mc','sab','tabel'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); extra.push(it) } });
  SES.items=SES.items.slice(0,SES.i).concat(geenDrieMc(SES.items.slice(SES.i).concat(shuffle(extra)),'toets')); SES.n=SES.items.length;
  melding(`Bijna! In ${twijfel.map(d=>DOM[d].naam).join(' en ')} zit je net onder de grens. Je krijgt nog ${extra.length} vragen om het zeker te weten.`,6000);
  return true;
}
function eindeToets(){
  if(toetsVerlengen()) return _volgendeItem();
  oefenActief=false; const n=SES.niv; const per={}; const doms=SES.herk||domsVan(n).map(d=>d.id);
  const uit={}; doms.forEach(d=>{ uit[d]=toetsDomeinUitslag(d); per[d]=Math.round(100*uit[d].p) });
  const totaal=Math.round(100*SES.antw.filter(a=>a.res.goed).length/SES.antw.length);
  const terug=doms.filter(d=>!uit[d].gehaald); const geslaagd=!terug.length;
  const poging=S.toetsen.filter(t=>t.niveau===n&&t.soort==='Niveautoets').length+1;
  const t={eid:eid(),tijd:Date.now(),soort:'Niveautoets',niveau:n,poging,totaal,perDomein:per,verlengd:SES.verlengd||[],geslaagd,terug:geslaagd?[]:(terug.length?terug:doms),duurMin:Math.round((Date.now()-SES.start)/60000)};
  S.toetsen=S.toetsen.concat([t]);
  // foute toetsvragen gaan de foutenbank in; ook de leerdoelen worden bijgewerkt
  SES.antw.forEach(a=>verwerkStil(a.it,a.res));
  if(geslaagd){
    S.diplomas[n]={tijd:Date.now(),score:totaal,poging};
    doms.forEach(d=>{ const k=domKey(n,d); S.dom[k]=Object.assign({},S.dom[k]||{},{herk:false,st:'beheerst',u:Date.now()}) });
    if(S.niv===n&&n<nivMax()){ S.niv=n+1; S.max=Math.max(S.max||0,n+1); S.rec=[]; S.recNiv=n+1 }
  } else {
    t.terug.forEach(d=>{ ldsVan(n,d).forEach(l=>{ const x=ldS(l.id); if(x.b>75) S.ld[l.id]=Object.assign({},x,{b:75,u:Date.now()}) }); const k=domKey(n,d); S.dom[k]=Object.assign({},S.dom[k]||{},{herk:true,u:Date.now()}); werkDomBij(n,d) });
  }
  event(Object.assign({t:'toets'},t));
  badgesBijwerken(); bewaar();
  SES.uitslag=t; toonToetsUitslag();
}
function verwerkStil(it,res){ // toetsvraag: beheersing en foutenbank bijwerken zonder feedbackscherm
  const x=Object.assign({},ldS(it.ld)); x.b=rondaf(x.b+(res.goed?.15:.25)*((res.goed?100:0)-x.b),1); x.n++; x.u=Date.now(); if(x.tr===0) x.tr=res.goed?3:1; S.ld[it.ld]=x;
  if(!res.goed){ foutenbank(it,res); event({t:'fout',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:'Toets: '+(TREDE_LABEL[it.vorm]||it.vorm),trede:3,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,misc:misTag(res.fb,res.mis)}) }
  S.aantal=(S.aantal||0)+1; if(res.goed) S.goed=(S.goed||0)+1;
}
function toonToetsUitslag(){
  const t=SES.uitslag, n=t.niveau; const fout=SES.antw.filter(a=>!a.res.goed).length;
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Niveautoets Niveau ${n}</span>
   <div class="cijfer ${t.geslaagd?'vold':''}">${t.totaal}%</div>
   <h2>${t.geslaagd?(n<nivMax()?`Gehaald! Je gaat door naar Niveau ${n+1}.`:'Gehaald! Je hebt het hoogste niveau van de app gehaald (ERK C1, eindniveau vwo).'):'Nog niet gehaald'}</h2>
   <div style="text-align:left;margin:16px auto;max-width:420px">${Object.keys(t.perDomein).map(d=>`<div class="minirij"><span>${DOM[d].kort}</span>${balk(t.perDomein[d],DOM[d].k)}<b>${t.perDomein[d]}%</b></div>`).join('')}</div>
   ${(t.verlengd||[]).length?`<p class="zacht klein">Extra vragen gehad in ${t.verlengd.map(d=>DOM[d].naam).join(', ')}. Daar telde 70% over alle vragen van dat domein.</p>`:''}
   ${t.geslaagd?'':`<p>Je gaat terug naar <b>${t.terug.map(d=>DOM[d].naam).join(', ')}</b>. Staat dat weer op 80%, dan maak je een herkansing met alleen die domeinen.</p>`}
   ${fout?`<p>Je had ${fout} vragen fout. Bekijk ze nu: per vraag zie je de uitwerking en kies je zelf wat er misging.</p>`:''}
   <div class="voet" style="justify-content:center">${fout?`<button class="knop" onclick="SES.ri=0;toonReview()">Bekijk je fouten</button>`:`<button class="knop" onclick="go('home')">Naar dashboard</button>`}</div></div></div>`});
}
// na de toets: per foute vraag de uitwerking, zelf het fouttype kiezen, daarna 2 spiegelopgaven uit het zwakste onderdeel
function toonReview(){
  const fout=SES.antw.filter(a=>!a.res.goed); const a=fout[SES.ri]; if(!a) return naReview();
  const it=a.it; const d=DOM[it.dom];
  go('uitslag',{html:`<div class="wrap" id="qz"><div class="top"><h1>Fout ${SES.ri+1} van ${fout.length}</h1></div><div class="kaart" style="--k:${d.k}">
   <span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · ${esc(LD[it.ld].naam)}</span>
   ${it.tekst?`<details><summary>Bekijk de tekst</summary><div class="leestekst">${it.tekst}</div></details>`:''}<div class="vraag">${it.vorm==='sab'?it.sab.intro:it.vorm==='koppel'?it.kvraag:it.vorm==='tik'?it.tik.vraag:it.vorm==='volgorde'?it.vvraag:it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
   <div class="fb fout"><p>Jouw antwoord: <b>${esc(a.res.gegeven)}</b>${a.res.zeker===true?' (zeker)':a.res.zeker===false?' (gok)':''}</p>${a.res.juist?`<p>Goed antwoord: <b>${esc(a.res.juist)}</b></p>`:''}${a.res.fb?`<p>${a.res.fb}</p>`:''}</div>
   <div class="anders"><span class="eyebrow" style="color:var(--knop)">Uitwerking (kijkwijzer)</span>${uitwerkingHtml(it)||andersHtml(it)}</div>
   <label class="label">Wat ging er mis? Kies zelf.</label><div class="segment breed">${['Regel niet gekend','Woord niet gekend','Niet goed gelezen','Te snel gewerkt'].map(f=>`<button onclick="kiesFouttype('${f}')">${f}</button>`).join('')}</div></div></div>`});
}
function kiesFouttype(f){
  const fout=SES.antw.filter(a=>!a.res.goed); const a=fout[SES.ri]; a.fouttype=f;
  event({t:'fout',eid:a.it.key+'-ft',niveau:a.it.niv,domein:a.it.dom,leerdoel:a.it.ld,opgave:a.it.key,type:'Fouttypering na toets',trede:3,gegeven:a.res.gegeven,juist:a.res.juist,zeker:a.res.zeker,fouttype:f});
  SES.ri++; toonReview();
}
function naReview(){
  // zwakste onderdeel: domein met laagste toetsscore, daarbinnen leerdoel met laagste beheersing
  const t=SES.uitslag; const d=Object.keys(t.perDomein).sort((a,b)=>t.perDomein[a]-t.perDomein[b])[0];
  const ld=ldsVan(t.niveau,d).sort((a,b)=>ldS(a.id).b-ldS(b.id).b)[0];
  const ctx={modus:'ld',ld:ld.id,niv:t.niveau};
  SES={soort:'oefen',ctx,titel:'Gericht oefenen: '+ld.naam,n:2,i:0,res:[],recent:[],start:{b:DOMEINEN.map(x=>domB(t.niveau,x.id))}};
  melding('Nu 2 gerichte opgaven uit je zwakste onderdeel.');
  toonItem(maakItem(ld.id,{trede:3,vorm:LD[ld.id].antw?'open':'mc',bron:'oefen'}));
}
// toets: na de laatste vraag naar de uitslag
const _volgendeItem=volgendeItem;
volgendeItem=function(){ if(SES&&SES.soort==='toets'&&SES.i>=SES.n) return eindeToets(); return _volgendeItem() };

// ===== Woordflits: automatiseringsronde van 2 minuten (woorden, werkwoordsvormen, spelling: snel en foutloos) =====
// Snel en foutloos herkennen van woordbeelden en werkwoordvormen maakt het werkgeheugen vrij voor lezen en schrijven.
// De flits gebruikt korte leerdoelen (vlag flits:true) van het eigen niveau en de twee niveaus eronder.
const FIT_TIJD = 120;
let FIT=null;
function flitsLeerdoelen(niv){ const l=LDS.filter(x=>x.flits&&x.opties&&x.niv<=niv&&x.niv>=niv-2); return l.length?l:LDS.filter(x=>x.flits&&x.opties&&x.niv<=Math.max(niv,3)) }
function startFit(){
  const niv=Math.max(1,S.niv||1);
  FIT={lds:flitsLeerdoelen(niv),start:Date.now(),goed:0,fout:[],n:0,it:null}; oefenActief=true;
  go('fit'); fitVolgende(); FIT.tik=setInterval(fitTik,250);
}
function fitVolgende(){
  const ld=FIT.lds[Math.floor(Math.random()*FIT.lds.length)]; let it; try{ it=maakItem(ld.id,{trede:3,vorm:'mc',bron:'flits'}) }catch(e){ return fitVolgende() }
  FIT.it=it; $('#fitSom').innerHTML=it.vraag;
  $('#fitOpties').innerHTML=it.opties.map((o,i)=>`<button class="optie" onclick="fitAntw(${i})"><span class="l">${'ABCD'[i]}</span><span>${o.t}</span></button>`).join('');
}
function fitTik(){ const over=Math.max(0,FIT_TIJD-(Date.now()-FIT.start)/1000); const b=$('#fitBalk'); if(!b){ clearInterval(FIT.tik); return } b.style.width=(100*over/FIT_TIJD)+'%'; $('#fitTijd').textContent=Math.ceil(over)+' s'; if(over<=0) fitKlaar() }
function fitAntw(i){
  const it=FIT.it; if(!it) return; FIT.n++; laatsteTik=Date.now(); const o=it.opties[i]; const ok=o.goed; const juist=it.opties.find(x=>x.goed).t;
  if(ok) FIT.goed++; else FIT.fout.push({vraag:zonderHtml(it.vraag),juist:zonderHtml(juist),type:LD[it.ld].naam});
  const f=$('#fitFb'); f.className='fitfb '+(ok?'g':'f'); f.innerHTML=ok?'Goed!':`Net niet: <b>${juist}</b>`;
  $('#fitScore').textContent=FIT.goed; fitVolgende();
}
function fitKlaar(){
  clearInterval(FIT.tik); oefenActief=false;
  const f=S.fit||{best:0,keer:0,hist:[]}; const nieuwRecord=FIT.goed>f.best;
  S.fit={best:Math.max(f.best,FIT.goed),keer:(f.keer||0)+1,hist:(f.hist||[]).concat([{t:Date.now(),g:FIT.goed,n:FIT.n}]).slice(-30),u:Date.now()};
  bewaar();
  const pct=FIT.n?Math.round(100*FIT.goed/FIT.n):0; const types={}; FIT.fout.forEach(x=>types[x.type]=(types[x.type]||0)+1);
  $('#app').innerHTML=`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Woordflits</span>
    <div class="nivbadge">${FIT.goed}</div><h2 style="margin:6px 0">${nieuwRecord?'Nieuw record!':'goed in 2 minuten'}</h2>
    <p class="zacht">${FIT.n} geprobeerd · ${pct}% goed · jouw record: ${S.fit.best}</p>
    ${FIT.fout.length?`<div style="text-align:left;max-width:460px;margin:14px auto"><b>Kijk hier nog even naar:</b><ul class="lijst">${FIT.fout.slice(0,8).map(x=>`<li>${esc(x.vraag)} <b>${esc(x.juist)}</b></li>`).join('')}</ul>${Object.keys(types).length?`<p class="klein zacht">Meeste fouten bij: ${esc(Object.entries(types).sort((a,b)=>b[1]-a[1])[0][0])}</p>`:''}</div>`:'<p>Geen enkele fout. Knap!</p>'}
    <p class="klein">Tip: doe de Woordflits aan het begin van de les. Woorden die je in één keer goed ziet, kosten je hoofd geen moeite meer.</p>
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button><button class="knop" onclick="startFit()">Nog een ronde</button></div></div></div>`;
}
SCHERMEN.fit=()=>`<div class="wrap smal" id="fitScherm"><div class="top"><button class="terug" onclick="clearInterval(FIT&&FIT.tik);go('home')">← Stoppen</button><h1>Woordflits</h1><span class="chip">Goed: <b id="fitScore">0</b></span><span class="chip" id="fitTijd">120 s</span></div>
  <div class="fitbalk"><i id="fitBalk"></i></div>
  <div class="kaart mid fitkaart"><div class="fitsom fitvraag" id="fitSom"></div>
  <div class="opties" id="fitOpties"></div>
  <div id="fitFb" class="fitfb"></div></div>
  <p class="klein zacht mid">Kies zo snel mogelijk het goede antwoord. Een fout kost geen punten, maar je ziet hem wel terug aan het eind.</p></div>`;

// ===== Denkfouten: elke fout krijgt een categorie (over leerdoelen heen) =====
// Een leerdoel kan de categorie zelf meegeven (derde element van een fout of optie: 'woord', 'luisteren', 'spelling', ...).
// Anders wordt de feedbacktekst herkend. De docent ziet per klas welke denkfouten het vaakst voorkomen, met een tip
// voor een korte instructie aan de instructietafel.
const MISCONCEPTIES = [
  {id:'tijd',naam:'Werkwoordstijden (present, past, perfect, future)',re:/present simple|present continuous|past simple|past continuous|present perfect|verleden tijd|toekomst|will|going to|-ing|gewoonte|nu bezig|tijdstip|since|for\b|onregelmatig|voltooid deelwoord|yesterday|last /,
   tip:'Zet een tijdlijn op het bord en plaats de zinnen erop. Laat bij elke zin het signaalwoord aanwijzen (every day, now, yesterday, ever, since) en de bijbehorende vorm kiezen.'},
  {id:'s3',naam:'Present simple: -s bij he/she/it, do/does',re:/-s erachter|-es|-ies|bij he|bij she|bij it|he\/she|does|doesn|komt er geen -s|één persoon/,
   tip:'Laat leerlingen bij elk onderwerp eerst bepalen: is het he, she of it? Dan -s (of does). Oefen met een rijtje zinnen hardop: I play, she plays, they play.'},
  {id:'vorm',naam:'to be, have got, can en do in vragen en ontkenningen',re:/to be|am\b|\bis\b|\bare\b|have got|has got|\bcan\b|can\'t|don\'t|vraag|hulpwerkwoord|begin je met/,
   tip:'Maak een kaart: is/are/can staan zelf vooraan in een vraag; andere werkwoorden krijgen do/does/did. Laat leerlingen zinnen ombouwen van bewering naar vraag en ontkenning.'},
  {id:'zinsbouw',naam:'Woordvolgorde en zinsbouw',re:/volgorde|staat vóór|staat áchter|woordvolgorde|onderwerp|inversie|if|tenzij|unless|who|which|whose|where/,
   tip:'Engels houdt vast aan onderwerp + werkwoord + rest. Laat zinnen met kaartjes leggen en hardop lezen; vergelijk met het Nederlands (Morgen ga ik → Tomorrow I go).'},
  {id:'woordsoort',naam:'Lidwoorden, meervoud, voornaamwoorden en hoeveelheden',re:/\ban\b|klinkerklank|meervoud|uitzondering|telbaar|ontelbaar|much|many|my|his|her|their|him|them|its|voornaamwoord/,
   tip:'Werk met korte contrastparen (a dog / an egg, much money / many friends, he / him) en laat leerlingen de regel in eigen woorden uitleggen.'},
  {id:'vergelijken',naam:'Vergelijken en bijwoorden',re:/vergrotende|overtreffende|than|-er\b|the most|more\b|bijwoord|-ly|good wordt well/,
   tip:'Laat steeds de vraag stellen: zegt het woord iets over een persoon/ding (adjective) of over hoe iemand iets doet (adverb, -ly)?'},
  {id:'spelling',naam:'Spelling van Engelse woorden',re:/schrijf|spelling|hoofdletter|verdubbel|stille|je hoort de|woordbeeld|letter/,
   tip:'Kijk-zeg-dek af-schrijf-controleer. Laat lastige woorden in een eigen woordenlijstje verzamelen en wekelijks herhalen in de flits.'},
  {id:'valsevriend',naam:'Valse vrienden en verwarrende woorden',re:/valse vriend|lijkt op|betekent .* niet|borrow|lend|affect|effect/,
   tip:'Maak met de klas een lijst valse vrienden (brave, also, become, actually, eventually) met een voorbeeldzin. Laat leerlingen er zelf zinnen mee maken.'},
  {id:'woord',naam:'Woordbetekenis niet gekend of uit de context gemist',re:/betekent|betekenis|woord|synoniem|tegenovergesteld|uitdrukking|context|combinatie/,
   tip:'Bied woorden aan in een zin en een context, niet als los lijstje. Herhaal ze gespreid (de app doet dat ook) en laat ze actief gebruiken in een eigen zin.'},
  {id:'luisteren',naam:'Luisteren: informatie niet (goed) verstaan',re:/luister|hoorde|je hoort|nog een keer/,
   tip:'Laat eerst de vraag lezen, dan luisteren. Bij moeite: luister een keer voor de grote lijn en een keer gericht op het antwoord. Bespreek welke woorden de sleutel waren.'},
  {id:'reageren',naam:'Gesprek: reactie past niet bij de vraag of de situatie',re:/past niet|onbeleefd|beleefd|te informeel|te formeel|zeg je als|dat zeg je|reactie|geen antwoord|situatie/,
   tip:'Oefen vaste gesprekspatronen in tweetallen (vraag → passend antwoord). Bespreek register: hoe zeg je het tegen een vriend en hoe tegen een docent of winkelmedewerker?'},
  {id:'uitspraak',naam:'Uitspraak: het gesprokene week te veel af',re:/ik hoorde|uitspraak|elk woord/,
   tip:'Laat leerlingen eerst luisteren en dan in kleine stukjes nazeggen (back-chaining: van achter naar voren). Let op th, w en de klinkers.'},
  {id:'letterlijk',naam:'Leesvraag: antwoord niet in de tekst teruggezocht',re:/staat niet in de tekst|zoek terug|letterlijk/,
   tip:'Modelleer hardop: lees de vraag, onderstreep het kernwoord, zoek dat woord (of een synoniem) in de tekst en lees twee zinnen ervoor en erna.'},
  {id:'afleiden',naam:'Leesvraag: niet goed afgeleid of te ver doorgedacht',re:/afleid|aanwijzing|tussen de regels|niet zeker|kun je niet weten/,
   tip:'Laat bij elk antwoord een bewijs uit de tekst aanwijzen ("How do you know?"). Wat je niet kunt aanwijzen, is gegokt.'},
  {id:'hoofdzaak',naam:'Hoofdzaak en bijzaak, functie van alinea\'s',re:/bijzaak|detail|hoofdgedachte|onderwerp van|één alinea|functie/,
   tip:'Laat per alinea in een paar woorden (in het Nederlands mag) opschrijven wat de functie is: inleiding, voorbeeld, argument, tegenargument, conclusie.'},
  {id:'verband',naam:'Signaalwoorden en verwijswoorden',re:/signaalwoord|tegenstelling|oorzaak|gevolg|reden|conclusie|opsomming|verwijst|however|although|therefore/,
   tip:'Maak een kaart met Engelse signaalwoorden per soort verband (however, therefore, moreover, for example). Laat bij elk signaalwoord de twee delen aanwijzen die het verbindt.'},
  {id:'mening',naam:'Doel, mening, toon en argumentatie',re:/mening|standpunt|argument|overtuig|tekstdoel|toon|ironisch|sarcastisch/,
   tip:'Laat leerlingen woorden onderstrepen die een mening of toon verraden (surely, sadly, absurd). Bespreek: wil de schrijver informeren, overtuigen of amuseren?'},
  {id:'stijl',naam:'Schrijven: inhoud, opbouw of register',re:/stijl|register|formeel|informeel|hele zinnen|groet|afsluit|kernzin/,
   tip:'Bespreek de drie antwoorden uit de app klassikaal: waarom is het beste antwoord het best? Laat leerlingen daarna zelf een eigen versie schrijven met dezelfde kijkwijzer.'},
];
function misTag(fb,tag){
  if(tag){ const m=MISCONCEPTIES.find(x=>x.id===tag); if(m) return m.naam }
  const t=String(fb||'').replace(/<[^>]+>/g,' ').toLowerCase(); if(!t.trim()) return '';
  const m=MISCONCEPTIES.find(x=>x.re.test(t)); return m?m.naam:'Overige denkfout';
}
const misTip = naam => (MISCONCEPTIES.find(m=>m.naam===naam||ontsmet(m.naam)===naam)||{}).tip||'';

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
// voorlezen met de stemmen van het apparaat: Nederlands (nl-NL) voor de uitleg, Brits Engels (en-GB) voor alles met lang="en".
// De serverstem (ElevenLabs) van de andere apps is Nederlands; die staat hier uit. Engels leest het apparaat voor met een Britse stem.
let STEM={uit:true,audio:null,bezig:false,actief:false};
// stukken tekst met hun taal, in leesvolgorde
function voorleesStukken(el,dom){
  el=el||document.querySelector('#qbody'); if(!el) return [];
  if(dom===undefined) dom=Q&&Q.it?Q.it.dom:'';
  const kloon=el.cloneNode(true); kloon.querySelectorAll('svg,input,select,.dicteeknop,.zegknop,#padTerug,.l,.nietvoorlezen').forEach(x=>x.remove());
  if(dom==='L') kloon.querySelectorAll('.leestekst').forEach(x=>x.remove());   // zelf lezen is hier de oefening
  kloon.querySelectorAll('br').forEach(b=>b.replaceWith(' '));
  kloon.querySelectorAll('.tikwoord').forEach(o=>o.append(' '));   // losse woorden van één zin: met spaties
  kloon.querySelectorAll('.optie,.sabstap,li,.kp,.vstap').forEach(o=>{ const en=!!(o.querySelector('[lang="en"]')||o.closest('[lang="en"]')); const t=o.textContent.trim(); o.textContent=''; const sp=o.ownerDocument.createElement('span'); sp.textContent=' '+t.replace(/[.?!]?$/,'. '); if(en) sp.setAttribute('lang','en'); o.append(sp) });
  kloon.querySelectorAll('p,div,h2,h3,h4').forEach(e=>e.append(' '));
  const stukken=[]; const w=document.createTreeWalker(kloon,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){ const n=w.currentNode; const taal=(n.parentElement&&n.parentElement.closest('[lang]')&&n.parentElement.closest('[lang]').getAttribute('lang')==='en')?'en':'nl';
    const t=n.nodeValue.replace(/\p{Extended_Pictographic}\uFE0F?/gu,' ').replace(/…+|_{2,}/g,taal==='en'?' blank ':' puntje puntje puntje '); if(!t.trim()) { if(stukken.length) stukken[stukken.length-1].t+=' '; continue }
    const l=stukken[stukken.length-1]; if(l&&l.taal===taal) l.t+=t; else stukken.push({taal,t}) }
  return stukken.map(x=>({taal:x.taal,t:x.t.replace(/\s+/g,' ').trim()})).filter(x=>x.t&&/[A-Za-z0-9À-ÿ]/.test(x.t));
}
function voorleesTekst(){ return voorleesStukken().map(x=>x.t).join(' ') }
function stopVoorlezen(){ try{ if(typeof LBALK!=='undefined'&&LBALK.aan) luisterStop(false) }catch(e){} OPNAME.beurt++; try{ if(STEM.audio){ STEM.audio.pause(); STEM.audio=null } }catch(e){} try{ if(OPNAME.klaar) OPNAME.klaar(false) }catch(e){} try{ speechSynthesis.cancel() }catch(e){} STEM.bezig=false }
const bezigMetVoorlezen=()=>STEM.bezig||!!(window.speechSynthesis&&speechSynthesis.speaking);
// dictee en luisterfragmenten: altijd Engels, rustig tempo
function spreek(t,taal='en'){ stopVoorlezen(); ontgrendelAudio(); speelStukken([{taal,t}],Math.min(t.length>120?.9:.85,leesTempo()),true) }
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
  const st=voorleesStukken(); if(!st.length) return;
  ontgrendelAudio(); speelStukken(st,undefined,true);
}
// ----- opgenomen stem: Google Chirp 3 HD, stem Aoede (Brits Engels en Nederlands) -----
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
      a.onended=()=>k(true); a.onerror=()=>k(false);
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
// Alleen de zin en de taal gaan mee, niets over het kind. Lukt het niet (geen internet, dagrem vol), dan de stem van het apparaat.
const AOEDE_SRV={url:'https://pgdnappzbdlukhtjpkhk.supabase.co/functions/v1/stem',vol:false,urls:new Map()};
function aoedeServer(z,taal){
  const t=String(z).replace(/\s+/g,' ').trim(), k=taal+'|'+t;
  if(AOEDE_SRV.urls.has(k)) return AOEDE_SRV.urls.get(k);
  if(AOEDE_SRV.vol||!t||t.length>300||!/[A-Za-zÀ-ÿ0-9]/.test(t)||typeof fetch!=='function'||!/^https?:/.test(location.protocol)) return Promise.resolve(null);
  const p=new Promise(ok=>{
    const stop=typeof AbortController==='function'?new AbortController():null;
    const tijd=setTimeout(()=>{ try{ stop&&stop.abort() }catch(e){} AOEDE_SRV.urls.delete(k); ok(null) },12000);
    fetch(AOEDE_SRV.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({t,taal}),signal:stop?stop.signal:undefined})
      .then(r=>r.json()).then(j=>{ clearTimeout(tijd); if(j&&j.ok&&j.url) return ok(j.url); if(j&&j.fout==='vol') AOEDE_SRV.vol=true; AOEDE_SRV.urls.delete(k); ok(null) })
      .catch(()=>{ clearTimeout(tijd); AOEDE_SRV.urls.delete(k); ok(null) });
  });
  AOEDE_SRV.urls.set(k,p); return p;
}
// alles achter elkaar: zinnen met opname via de opname, de rest via de server (Aoede), als laatste redmiddel de stem van het apparaat
function speelStukken(stukken,tempo,balk){
  const beurt=++OPNAME.beurt; STEM.bezig=true;
  opnamesLaden().then(async()=>{
    if(beurt!==OPNAME.beurt) return;
    const r=tempo||leesTempo(); await stemmenKlaar(); try{ speechSynthesis.cancel() }catch(e){}
    if(beurt!==OPNAME.beurt) return;
    if(balk) luisterStart(stukken.reduce((n,x)=>n+zinnen(x.t).reduce((m,z)=>m+z.length,0),0));
    for(const x of stukken) for(const z of zinnen(x.t)){
      if(beurt!==OPNAME.beurt) return;
      if(balk) luisterZin(z.length,{});
      if(heeftOpname(z,x.taal)&&await speelOpname(z,x.taal)){ if(balk) luisterZinKlaar(); continue }
      if(beurt!==OPNAME.beurt) return;
      const url=await aoedeServer(z,x.taal);
      if(beurt!==OPNAME.beurt) return;
      if(balk) luisterZin(z.length,{});
      if(url&&await speelOpname(z,x.taal,url)){ if(balk) luisterZinKlaar(); continue }
      if(beurt!==OPNAME.beurt) return;
      if(balk) luisterZin(z.length,{});
      await zegApparaat(z,x.taal,r);
      if(balk) luisterZinKlaar();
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
    const a=new Audio(URL.createObjectURL(blob)); STEM.audio=a; try{ a.preservesPitch=true; a.playbackRate=roosTempo() }catch(e){} a.onended=()=>{ STEM.bezig=false; STEM.audio=null };
    await a.play(); if(!STEM.actief){ STEM.actief=true; try{ localStorage.setItem('eon-stem-actief','1') }catch(e){} } return true;
  }catch(e){ return false }
}
// ----- docent: voorleesstem aan/uit en verbruik -----
async function docStem(aan){
  if(DOC.data&&DOC.data.lokaal){ melding('Dit werkt alleen met de server.'); return }
  try{ DOC.stem=await api('steminstelling',Object.assign({docentcode:DOC.code},aan===undefined?{}:{aan})); if(aan!==undefined){ STEM.uit=!aan } go('docentStem') }
  catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentStem=function(){
  const s=DOC.stem||{}; const pct=s.max?Math.round(100*s.gebruikt/s.max):0;
  return `<div class="wrap smal"><div class="top"><h1>Voorleesstem</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button></div><div class="kaart">
   <p style="margin-top:0">Status: <b>${!s.ingesteld?'nog niet ingesteld':s.aan?'aan (stem van ElevenLabs)':'uit (stem van het apparaat)'}</b></p>
   ${s.ingesteld?`<p>Verbruik deze maand: <b>${s.gebruikt} van ${s.max}</b> tekens (${pct}%).</p>${balk(pct,'var(--knop)')}<p class="zacht klein">Is het maximum bereikt, dan leest de app voor met de stem van het apparaat. Een zin die al eens is voorgelezen, kost op hetzelfde apparaat geen tekens meer.</p>`:
   `<p class="zacht">Vul in Apps Script bij Projectinstellingen › Scripteigenschappen <b>ELEVENLABS_KEY</b> en <b>ELEVENLABS_VOICE</b> in en implementeer opnieuw.</p>`}
   ${s.fout?`<p class="zacht klein">Laatste melding van ElevenLabs: ${esc(s.fout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start">${s.ingesteld?(s.aan?`<button class="knop zacht" onclick="docStem(false)">Stem uitzetten</button>`:`<button class="knop" onclick="docStem(true)">Stem aanzetten</button>`):''}<button class="knop zacht" onclick="docStem()">Vernieuwen</button></div></div></div>`;
};

// ===== Docentendashboard: klassenoverzicht, leerlingdetail, hardnekkige fouten, klasinstellingen en export =====
let DOC={code:'',data:null,klas:''};
// leerkracht van een school, nog ingelogd in dit tabblad (school.js, sessionStorage): meteen verder
if(SCHOOL_AAN){ const s=docentSessie(); if(s&&s.t){ DOC.token=s.t; DOC.code='school' } }
function metStaat(st,f){ const oud=S; S=Object.assign(nieuweStaat(),st); try{ return f() } finally { S=oud } }

SCHERMEN.docentLogin=function(){
  if(DOC.token&&!DOC.data&&!DOC.bezig){ DOC.bezig=true; setTimeout(()=>docentSchoolStart().finally(()=>{DOC.bezig=false}),0) }
  if(gsMaster()&&serverModus()&&!DOC.data&&!DOC.masterBezig){ DOC.masterBezig=true; setTimeout(()=>masterIn(gsMasterCode(),true),0) }
  return `<div class="wrap" style="max-width:520px">${docentSchoolLoginHtml()}<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Docent</span><h2 style="margin:6px 0 10px">Docentendashboard</h2>
   ${serverModus()?`<label class="label">Docentcode</label><input type="password" id="dCode" autocomplete="off" autocapitalize="off" onkeydown="if(event.key==='Enter')docentIn()"><div class="voet"><button class="knop vol" onclick="docentIn()">Inloggen</button></div>`:
   `<p class="zacht">Testmodus: er is nog geen server ingesteld. Je ziet alleen de leerling op dit apparaat.</p><div class="voet"><button class="knop vol" onclick="docentLokaal()">Bekijk leerling op dit apparaat</button></div>
   <label class="label">Ontwikkelaarscode</label><input type="password" id="dCode" autocomplete="off" autocapitalize="off" onkeydown="if(event.key==='Enter')docentIn()"><div class="voet"><button class="knop zacht" onclick="docentIn()">Ontgrendel</button></div>`}
   <div class="voet" style="justify-content:flex-start"><button class="terug" onclick="go(S&&S.naam?'home':'inloggen')">← Terug</button></div></div></div>`;
};
async function docentIn(){
  const code=$('#dCode')?$('#dCode').value.trim():''; if(!code) return;
  if(/^demo$/i.test(code)) return docentDemo();
  if(await gsMasterIn(code)) return masterIn(gsMasterCode(),false);
  try{ const j=await api('overzicht',{docentcode:code}); DOC.code=code; DOC.data=j; go('docent') }catch(e){ melding(esc(e.message)) }
}
// master-ontwikkelaarscode (master.js): ontwikkelaarsmodus aan en, als de server de code kent, het docentendashboard
// auto = vanzelf ingelogd met de opgeslagen code: dan de ontwikkelaarsmodus niet opnieuw aanzetten
async function masterIn(code,auto){
  if(!DEV&&!auto){ if(!devZetAan()){ melding('Opslaan lukt niet op dit apparaat.'); return } location.hash=serverModus()?'#docent':''; location.reload(); return }
  if(!serverModus()) return go(DEV?'dev':'docentLogin');
  try{ const j=await api('overzicht',{docentcode:code}); DOC.code=code; DOC.data=j; go('docent') }
  catch(e){ go(DEV?'dev':'docentLogin'); melding((DEV?'Ontwikkelaarsmodus staat aan. ':'')+'Docentendashboard: '+esc(e.message)+' (zet MASTER_CODE in de scripteigenschappen van de server).') }
}
// demo voor een presentatie: verzonnen leerlingen (alleen nummers), niets naar een server
function docentDemo(){
  let z=17; const rnd=()=>(z=(z*9301+49297)%233280)/233280; const kl=['groep 7','klas 2 havo']; const L=[];
  kl.forEach(k=>{ const g=startNiveau(k), kort=k.startsWith('groep')?'G'+k.split(' ')[1]:'H2'; for(let i=1;i<=26;i++){ const nr=String(i).padStart(2,'0'), niv=Math.max(1,Math.min(12,g+Math.round((rnd()-.45)*3))), pc=()=>Math.round(25+rnd()*72);
    const r={'Leerling-ID':`${kort}-${nr}`,'Naam':`${Cap(k)} nr ${nr}`,'Klas':k,'Herstelcode':'demo','Laatst gezien':Date.now()-Math.floor(rnd()*6)*864e5,'Huidig niveau':niv,'Hoogst ontgrendeld':niv,
      'Oefentijd totaal (min)':Math.round(60+rnd()*400),'Oefentijd deze week (min)':Math.round(rnd()*75),'Opgaven gemaakt':Math.round(40+rnd()*600),'Open fouten':Math.round(rnd()*12),'Zeker én fout (open)':Math.round(rnd()*4),'Toetsen geslaagd':Math.round(rnd()*2),Signalen:[]};
    KOLOM.forEach(c=>r[c]=pc()); L.push(r) } });
  DOC.code='DEMO'; DOC.klas=''; DOC.data={klassen:kl,leerlingen:L,topfouten:[],klasinst:{},lokaal:true,demo:true}; go('docent');
}
// kleine samenvatting van één leerling (klassenoverzicht); de school krijgt die bij elke opslag mee
function samenvattingRij(){
  return {'Huidig niveau':S.niv,'Hoogst ontgrendeld':S.max,'Oefentijd totaal (min)':Math.round((S.tijd||0)/60),'Oefentijd deze week (min)':Math.round(((S.week||{})[weekId()]||0)/60),'Opgaven gemaakt':S.aantal||0,
    ...Object.fromEntries(DOMEINEN.map(d=>[d.naam+' %',S.niv>=(d.vanaf||1)?domB(S.niv,d.id):''])),'Open fouten':fbOpen().length,'Zeker én fout (open)':fbOpen().filter(([k,f])=>f.zf).length,'Toetsen geslaagd':Object.keys(S.diplomas||{}).length};
}
function docentLokaal(){
  if(!S||!S.naam){ melding('Er staat geen leerling op dit apparaat.'); return }
  const r={'Leerling-ID':S.id,'Naam':S.naam,'Klas':S.klas,'Herstelcode':S.code,'Laatst gezien':S.upd,'Huidig niveau':S.niv,'Hoogst ontgrendeld':S.max,'Oefentijd totaal (min)':Math.round(S.tijd/60),'Oefentijd deze week (min)':Math.round((S.week[weekId()]||0)/60),'Opgaven gemaakt':S.aantal,
    ...Object.fromEntries(DOMEINEN.map(d=>[d.naam+' %',S.niv>=(d.vanaf||1)?domB(S.niv,d.id):''])),'Open fouten':fbOpen().length,'Zeker én fout (open)':fbOpen().filter(([k,f])=>f.zf).length,'Toetsen geslaagd':Object.keys(S.diplomas).length};
  DOC.data={klassen:KLASSEN,leerlingen:[r],topfouten:[],klasinst:{},lokaal:true}; go('docent');
}
async function docentVernieuw(){ if(DOC.data&&DOC.data.lokaal) return docentLokaal(); try{ DOC.data=await api('overzicht',{docentcode:DOC.code}); go('docent') }catch(e){ melding(esc(e.message)) } }

const KOLOM=DOMEINEN.map(d=>d.naam+' %');   // zelfde kolommen als de server (Code.gs, KOP.Leerlingen)
SCHERMEN.docent=function(){
  if(!DOC.data) return SCHERMEN.docentLogin();
  const d=DOC.data; const ll=d.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas).sort((a,b)=>String(a.Klas).localeCompare(String(b.Klas))||String(a.Naam).localeCompare(String(b.Naam)));
  const pc=v=>v===''||v==null?'<td class="zacht">–</td>':`<td><span class="pctcel ${v>=80?'hoog':v<50?'laag':''}">${v}%</span></td>`;
  const perNiv={}; ll.forEach(l=>{ const n=l['Huidig niveau']||0; perNiv[n]=(perNiv[n]||0)+1 });
  const inst=DOC.klas&&d.klasinst?d.klasinst[DOC.klas]:null;
  return `<div class="wrap"><div class="top"><h1>Docentendashboard${d.school?' · '+esc(d.school.naam):''}</h1><button class="knop zacht klein" onclick="docentVernieuw()">↻ Vernieuwen</button><button class="knop zacht klein" onclick="docAnalyse()">Analyse van de vragen</button><button class="knop zacht klein" onclick="docEffect()">Effectmeting</button>${DOC.token?'':'<button class="knop zacht klein" onclick="docStem()">Voorleesstem</button>'}<button class="knop zacht klein" onclick="exportCsv()">CSV</button><button class="knop zacht klein" onclick="exportJson()">JSON</button>${DOC.token?'<button class="knop zacht klein" onclick="docentUitloggen()">Uitloggen</button>':''}${d.lokaal||DOC.token?'':(DEV?'<button class="knop zacht klein" onclick="go(\'dev\')">🛠 Ontwikkelaar</button>':'<button class="knop zacht klein" onclick="devAan()">🛠 Ontwikkelaarsmodus</button>')}</div>
   <div class="nivkeuze klassen"><button class="${!DOC.klas?'aan':''}" onclick="DOC.klas='';go('docent')">Alle klassen</button>${d.klassen.map(k=>`<button class="${DOC.klas===k?'aan':''}" onclick="DOC.klas='${esc(k)}';go('docent')">${esc(k)}</button>`).join('')}</div>
   <div class="statstrook" style="margin:16px 0 22px"><div><small>Leerlingen</small><span class="getal">${ll.length}</span></div><div><small>Gemiddeld niveau</small><span class="getal">${ll.length?nl(ll.reduce((s,l)=>s+(+l['Huidig niveau']||0),0)/ll.length,1):'–'}</span></div><div><small>Opgaven deze selectie</small><span class="getal">${ll.reduce((s,l)=>s+(+l['Opgaven gemaakt']||0),0)}</span></div><div><small>Verdeling niveaus</small><span class="klein">${Object.keys(perNiv).sort().map(n=>`N${n}: ${perNiv[n]}`).join(' · ')||'–'}</span></div></div>
   ${inst?`<div class="kaart" style="margin-bottom:18px"><b>Instellingen ${esc(DOC.klas)}</b> <label style="margin-left:16px"><input type="checkbox" ${inst.toetsVrij?'checked':''} onchange="klasInst('${esc(DOC.klas)}',this.checked)"> Niveautoets mag automatisch open</label><label style="margin-left:16px" title="Bij spreekopdrachten gaat de audio naar de spraakherkenning van de browser (in Chrome: Google). Zonder microfoon krijgen leerlingen dezelfde opgaven als meerkeuze."><input type="checkbox" ${inst.microfoon?'checked':''} onchange="klasMic('${esc(DOC.klas)}',this.checked)"> Spreken met de microfoon</label>${opdrachtDocentHtml(DOC.klas,inst)}</div>`:''}
   ${serverMeldingHtml()}
   ${terugblikHtml(d)}
   ${signaalSamenvatting(ll)}
   <div class="kaart tabelwrap"><table><thead><tr><th>Naam</th><th>Klas</th><th>Niveau</th>${KOLOM.map(k=>`<th>${k.replace(' %','').replace('Grammatica en schrijven','Zinnen')}</th>`).join('')}<th>Open fouten</th><th>Zeker&nbsp;én&nbsp;fout</th><th>Toetsen</th><th>Min. week</th><th>Laatst</th><th>Signalen</th><th>ID / code</th></tr></thead><tbody>
   ${ll.map(l=>`<tr class="klik" onclick="docentLeerling('${esc(l['Leerling-ID'])}')"><td><b>${esc(l.Naam)}</b></td><td>${esc(l.Klas)}</td><td><b>${l['Huidig niveau']||'–'}</b></td>${KOLOM.map(k=>pc(l[k])).join('')}<td>${l['Open fouten']||0}</td><td>${l['Zeker én fout (open)']?`<b style="color:var(--fout)">${l['Zeker én fout (open)']}</b>`:0}</td><td>${l['Toetsen geslaagd']||0}</td><td>${l['Oefentijd deze week (min)']||0}</td><td>${datumKort(l['Laatst gezien'])}</td><td class="klein">${signalenHtml(l)}</td><td class="zacht klein">${esc(l['Leerling-ID'])}<br>${esc(l.Herstelcode||'')}</td></tr>`).join('')||'<tr><td colspan="13" class="zacht">Nog geen leerlingen.</td></tr>'}
   </tbody></table></div>
   ${d.topmisc&&d.topmisc.length?`<h2 class="sectie">Denkfouten${DOC.klas?' in '+esc(DOC.klas):''}</h2><p class="zacht klein">Fouten gegroepeerd per misconceptie, over alle leerdoelen heen. Begin bij de bovenste: die komt bij de meeste leerlingen voor.</p><div class="kaart tabelwrap"><table><thead><tr><th>Denkfout</th><th>Leerlingen</th><th>Keer</th><th>Waarvan zeker</th><th>Komt voor bij</th><th>Tip voor een mini-instructie</th></tr></thead><tbody>${d.topmisc.map(t=>`<tr><td><b>${esc(t.naam)}</b></td><td>${t.leerlingen}</td><td>${t.keer}</td><td>${t.zeker}</td><td class="klein">${t.leerdoelen.map(x=>esc(LD[x]?LD[x].naam:x)).join('<br>')}</td><td class="klein">${esc(misTip(t.naam))}</td></tr>`).join('')}</tbody></table></div>`:''}
   ${instructieGroepjesHtml(d)}
   ${d.topfouten&&d.topfouten.length?`<h2 class="sectie">Hardnekkigste fouten${DOC.klas?' in '+esc(DOC.klas):''}</h2><div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Niveau</th><th>Domein</th><th>Keer fout</th><th>Waarvan zeker</th><th>Leerlingen</th></tr></thead><tbody>${d.topfouten.map(t=>`<tr><td>${esc(LD[t.leerdoel]?LD[t.leerdoel].naam:t.leerdoel)}</td><td>${t.niveau}</td><td>${esc(t.domein)}</td><td>${t.keer}</td><td>${t.zeker}</td><td>${t.leerlingen}</td></tr>`).join('')}</tbody></table></div>`:''}
   </div>`;
};
// ---------- signalen: wie oefent niet, wie zit vast, wie klikt zonder te lezen ----------
function signalenVan(l){ const s=[]; const laatst=+l['Laatst gezien']||0;
  if(laatst&&Date.now()-laatst>7*DAG) s.push({k:'stil',t:`${Math.floor((Date.now()-laatst)/DAG)} dagen niet geoefend`});
  (l.Signalen||[]).forEach(x=>{ const t=String(x.tekst||''); s.push({k:/^vastgelopen/.test(t)?'vast':/^snel/.test(t)?'snel':'overig',t:(/^vastgelopen/.test(t)?'Vastgelopen':/^snel/.test(t)?'Klikt snel zonder te lezen':t.split(' · ')[0])+' ('+datumKort(x.tijd)+')'}) });
  return s }
function signalenHtml(l){ const s=signalenVan(l); return s.length?s.map(x=>`<span class="chip ${x.k==='stil'?'zacht':'rood'}" title="${esc(x.t)}">${esc(x.t)}</span>`).join(' '):'' }
function signaalSamenvatting(ll){ const tel=k=>ll.filter(l=>signalenVan(l).some(x=>x.k===k)).length; const a=tel('stil'),b=tel('vast'),c=tel('snel'); if(!a&&!b&&!c) return '';
  return `<div class="kaart melden" style="margin-bottom:18px"><b>Signalen:</b> ${[b?`${b} leerling(en) vastgelopen (minder dan 40% goed in de laatste 10 opgaven)`:'',c?`${c} leerling(en) klikken snel zonder te lezen`:'',a?`${a} leerling(en) al een week niet geoefend`:''].filter(x=>x).join(' · ')}. Zie de kolom Signalen.</div>` }

// ---------- opdracht klaarzetten voor een klas ----------
function opdrachtDocentHtml(klas,inst){ const o=inst.opdracht; const nivs=NIVEAUS.map(x=>`<option value="${x.n}">Niveau ${x.n} · ${esc(x.ref)}</option>`).join('');
  return `<div style="margin-top:12px"><b>Opdracht voor de klas</b> ${o?`<span class="chip">${esc(o.titel)}${o.tot?' · tot '+esc(o.tot):''}</span> <button class="knop zacht klein" onclick="opdrachtOpslaan('${esc(klas)}',null)">Opdracht weghalen</button>`:'<span class="zacht klein">geen</span>'}
   <div class="opdrachtform" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><select id="oNiv" onchange="opdrachtLeerdoelen()" aria-label="Niveau">${nivs}</select><select id="oDom" onchange="opdrachtLeerdoelen()" aria-label="Domein"><option value="">Alle domeinen</option>${DOMEINEN.map(d=>`<option value="${d.id}">${d.naam}</option>`).join('')}</select><select id="oLd" aria-label="Leerdoel"><option value="">Alle leerdoelen</option></select><input type="number" id="oN" value="10" min="5" max="40" style="width:80px" aria-label="Aantal opgaven"><input type="date" id="oTot" aria-label="Tot en met"><button class="knop klein" onclick="opdrachtOpslaan('${esc(klas)}')">Klaarzetten</button></div>
   <p class="zacht klein">Leerlingen zien de opdracht bovenaan hun dashboard tot en met de datum. Tip: zet een opdracht klaar bij het blok dat de klas nu in de methode heeft.</p></div>` }
function opdrachtLeerdoelen(){ const n=+$('#oNiv').value, d=$('#oDom').value; $('#oLd').innerHTML='<option value="">Alle leerdoelen</option>'+LDS.filter(l=>l.niv===n&&(!d||l.dom===d)).map(l=>`<option value="${l.id}">${esc(l.naam)}</option>`).join('') }
async function opdrachtOpslaan(klas,leeg){
  let opdracht=null;
  if(leeg!==null){ const niv=+$('#oNiv').value, dom=$('#oDom').value, ld=$('#oLd').value; const titel=ld?LD[ld].naam:dom?`${DOM[dom].naam} · Niveau ${niv}`:`Niveau ${niv} gemengd`;
    opdracht={titel,niv,dom:ld?LD[ld].dom:dom||undefined,ld:ld||undefined,n:+$('#oN').value||10,tot:$('#oTot').value||undefined} }
  try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,opdracht}); DOC.data.klasinst[klas]=j.klasinst; melding(opdracht?'Opdracht klaargezet.':'Opdracht weggehaald.'); go('docent') }catch(e){ melding(esc(e.message)) }
}
async function klasMic(klas,aan){ try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,microfoon:aan}); DOC.data.klasinst[klas]=j.klasinst; melding(aan?'Spreken met de microfoon staat aan voor deze klas.':'Spreken met de microfoon staat uit voor deze klas.') }catch(e){ melding(esc(e.message)) } }
async function klasInst(klas,vrij){ try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,toetsVrij:vrij}); DOC.data.klasinst[klas]=j.klasinst; melding('Opgeslagen') }catch(e){ melding(esc(e.message)) } }
async function docentLeerling(id){
  let j;
  if(DOC.data.demo&&(!S||!S.naam)){ melding('In de demo zijn de leerlingen verzonnen.',7000); return }
  if(DOC.data.lokaal) j={leerling:{id:S.id,naam:S.naam,klas:S.klas,code:S.code},staat:S,fouten:[],toetsen:S.toetsen.map(t=>({'Datum/tijd':t.tijd,'Niveau':t.niveau,'Poging':t.poging,'Totaal %':t.totaal,'Geslaagd':t.geslaagd?'ja':'nee','Terug naar domeinen':(t.terug||[]).map(d=>DOM[d].naam).join(', ')}))};
  else try{ j=await api('leerling',{docentcode:DOC.code,id}) }catch(e){ melding(esc(e.message)); return }
  DOC.detail=j; go('docentLeerling');
}
SCHERMEN.docentLeerling=function(){
  const j=DOC.detail; const st=j.staat||{};
  return metStaat(st,()=>{
    const n=S.niv||1; const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(b[1].keer-a[1].keer));
    return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Klassenoverzicht</button><h1>${esc(j.leerling.naam)}</h1><span class="chip">${esc(j.leerling.klas)}</span><span class="chip">Niveau ${S.niv||'–'}</span><button class="knop zacht klein" onclick="exportLeerling()">JSON</button></div>
    <p class="zacht">ID ${esc(j.leerling.id)} · herstelcode ${esc(j.leerling.code)} · ${S.aantal||0} opgaven · ${Math.round((S.tijd||0)/60)} minuten · instaptoets: ${S.plaatsing?`Niveau ${S.plaatsing.niv} (${datumKort(S.plaatsing.tijd)})${S.plaatsing.profiel?' · per domein: '+DOMEINEN.map(d=>d.kort+' '+S.plaatsing.profiel[d.id]).join(', '):''}`:'nog niet gemaakt'}</p>
    ${docentExtraHtml()}
    <div class="gotdash docent"><aside class="kaart totaal"><h3 class="kaartkop">Niveau ${n}</h3>${ringenSvg(domsVan(n).map(d=>({b:domB(n,d.id),k:d.k})),nivB(n)+'%')}
      <div class="legenda">${domsVan(n).map(d=>`<span><i style="background:${d.k}"></i>${d.kort} ${domB(n,d.id)}%</span>`).join('')}</div></aside>
     <div class="kaart"><h3 class="kaartkop">Voortgang per niveau</h3><div class="tabelwrap"><table><thead><tr><th>Niveau</th>${DOMEINEN.map(d=>`<th>${d.kort}</th>`).join('')}<th>Toets</th></tr></thead><tbody>${NIVEAUS.filter(x=>x.n<=Math.max(n,S.max||0)).map(x=>`<tr><td><b>${x.n}</b> <small class="zacht">${x.ref}</small></td>${DOMEINEN.map(d=>`<td>${x.n>=d.vanaf?domB(x.n,d.id)+'%':'–'}</td>`).join('')}<td>${S.diplomas[x.n]?'🎓 '+S.diplomas[x.n].score+'%':''}</td></tr>`).join('')}</tbody></table></div>
      <h3 class="kaartkop" style="margin-top:18px">Onderdelen op Niveau ${n}</h3>${domsVan(n).map(d=>`<p class="klein" style="margin:4px 0"><b style="color:${d.k}">${d.kort}:</b> ${SUBDOMEINEN[d.id].map(s=>{const b=subB(n,d.id,s.id);return b===null?'':`${esc(s.naam)} ${b}%`}).filter(x=>x).join(' · ')}</p>`).join('')}</div></div>
    <h2 class="sectie">Foutenbank (open)</h2><div class="kaart tabelwrap"><table><thead><tr><th></th><th>Leerdoel</th><th>Niveau</th><th>Domein</th><th>Keer fout</th><th>Laatste antwoord</th><th>Goed</th><th>Herhaald goed</th></tr></thead><tbody>${open.map(([k,f])=>`<tr><td>${f.zf?'<b style="color:var(--fout)" title="Zeker én fout">!</b>':''}</td><td>${esc(LD[k].naam)}</td><td>${LD[k].niv}</td><td>${DOM[LD[k].dom].kort}</td><td>${f.keer||1}</td><td>${esc(f.gegeven||'')}</td><td>${esc(f.juist||'')}</td><td>${f.rij||0}/${f.nodig}</td></tr>`).join('')||'<tr><td colspan="8" class="zacht">Geen open fouten.</td></tr>'}</tbody></table></div>
    <h2 class="sectie">Toetsen</h2><div class="kaart tabelwrap"><table><thead><tr><th>Datum</th><th>Soort</th><th>Niveau</th><th>Poging</th><th>Totaal</th><th>Geslaagd</th><th>Terug naar</th></tr></thead><tbody>${(j.toetsen||[]).slice().reverse().map(t=>`<tr><td>${datumKort(t['Datum/tijd'])}</td><td>${esc(t.Soort||'Niveautoets')}</td><td>${t.Niveau}</td><td>${t.Poging||''}</td><td>${t['Totaal %']}%</td><td>${t.Geslaagd}</td><td>${esc(t['Terug naar domeinen']||'')}</td></tr>`).join('')||'<tr><td colspan="7" class="zacht">Nog geen toetsen.</td></tr>'}</tbody></table></div>
    ${(j.fouten||[]).length?`<h2 class="sectie">Laatste fouten</h2><div class="kaart tabelwrap"><table><thead><tr><th>Datum</th><th>Niveau</th><th>Leerdoel</th><th>Vraagtype</th><th>Antwoord</th><th>Goed</th><th>Zeker/gok</th><th>Fouttype</th></tr></thead><tbody>${j.fouten.slice(-40).reverse().map(f=>`<tr><td>${datumKort(f['Datum/tijd'])}</td><td>${f.Niveau}</td><td>${esc(LD[f.Leerdoel]?LD[f.Leerdoel].naam:f.Leerdoel)}</td><td>${esc(f.Vraagtype)}</td><td>${esc(f['Gegeven antwoord'])}</td><td>${esc(f['Juiste antwoord'])}</td><td>${esc(f['Zeker/gok'])}</td><td>${esc(f.Fouttype)}</td></tr>`).join('')}</tbody></table></div>`:''}
    </div>`;
  });
};
function download(naam,tekst,type){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([tekst],{type})); a.download=naam; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),100) }
function exportCsv(){
  const ll=DOC.data.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas); if(!ll.length) return;
  const kop=Object.keys(ll[0]); const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  download('engniveau-'+(DOC.klas||'alle')+'-'+vandaag()+'.csv','﻿'+[kop.map(q).join(';')].concat(ll.map(l=>kop.map(k=>q(l[k])).join(';'))).join('\n'),'text/csv');
}
function exportJson(){ download('engniveau-'+vandaag()+'.json',JSON.stringify(DOC.data,null,1),'application/json') }
function exportLeerling(){ download('engniveau-'+DOC.detail.leerling.id+'.json',JSON.stringify(DOC.detail,null,1),'application/json') }

// ---------- itemanalyse: welke leerdoelen zijn te makkelijk of te moeilijk? ----------
async function docAnalyse(){
  let items;
  if(DOC.data.lokaal){ items=Object.keys(S.ld).filter(k=>S.ld[k].p3).map(k=>({ld:k,pogingen:S.ld[k].p3,goed:S.ld[k].g3||0,zekerFout:S.ld[k].zf3||0,leerlingen:1})) }
  else try{ items=(await api('analyse',{docentcode:DOC.code,klas:DOC.klas})).items }catch(e){ melding(esc(e.message)); return }
  DOC.sj=null; if(!DOC.data.lokaal) try{ const j=await api('itemanalyse',{docentcode:DOC.code}); DOC.sj=j.sjablonen||[]; DOC.sjMin=j.min||30 }catch(e){ DOC.sj=null }
  DOC.analyse=items.filter(x=>LD[x.ld]).map(x=>Object.assign(x,{p:Math.round(100*x.goed/x.pogingen),zf:Math.round(100*x.zekerFout/x.pogingen)})); go('docentAnalyse');
}
const signaal = x => x.pogingen<10?['te weinig data','zacht']:x.p>=90?['erg makkelijk: eerder overslaan of naar een lager niveau','groen']:x.p<40?['erg moeilijk: extra instructie of later aanbieden','rood']:x.zf>=25?['veel zeker-fout: hardnekkige misconceptie','rood']:['passend','groen'];
SCHERMEN.docentAnalyse=function(){
  const a=(DOC.analyse||[]).slice().sort((x,y)=>LD[x.ld].niv-LD[y.ld].niv||x.p-y.p);
  return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Dashboard</button><h1>Analyse van de vragen${DOC.klas?' · '+esc(DOC.klas):''}</h1><button class="knop zacht klein" onclick="analyseCsv()">CSV</button></div>
   <p class="zacht">Per leerdoel: het percentage goed bij de <b>eerste zelfstandige poging</b> (p-waarde). Tussen 40% en 90% is een opgave goed op niveau. Gebruik dit om instructie te plannen en om de indeling van leerdoelen over niveaus bij te stellen.</p>
   ${a.length?`<div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Niveau</th><th>Pogingen</th><th>Leerlingen</th><th>% goed</th><th>% zeker-fout</th><th>Signaal</th></tr></thead><tbody>${a.map(x=>{ const [t,k]=signaal(x); return `<tr><td>${esc(LD[x.ld].naam)}</td><td>${LD[x.ld].niv}</td><td>${x.pogingen}</td><td>${x.leerlingen}</td><td>${balk(x.p)} ${x.p}%</td><td>${x.zf}%</td><td><span class="chip ${k}">${t}</span></td></tr>` }).join('')}</tbody></table></div>`:'<div class="kaart"><p>Nog geen gegevens. Zodra leerlingen oefenen, verschijnt hier per leerdoel hoe moeilijk het is.</p></div>'}${sjabloonHtml()}</div>${VOET()}`;
};
function analyseCsv(){ download('itemanalyse-'+vandaag()+'.csv',['leerdoel;niveau;domein;pogingen;leerlingen;% goed;% zeker-fout'].concat((DOC.analyse||[]).map(x=>[x.ld,LD[x.ld].niv,LD[x.ld].dom,x.pogingen,x.leerlingen,x.p,x.zf].join(';'))).join('\n'),'text/csv') }

// ---------- automatische kwaliteitscontrole per opgavesjabloon (leerdoel + vraagvorm) ----------
const VORMNAAM={open:'Zelf schrijven',mc:'Meerkeuze',sab:'Saboteur',tik:'Woorden aantikken',volgorde:'Volgorde',koppel:'Koppel',v3:'Drie antwoorden',faded1:'Voorbeeld (fase 1)',faded2:'Invuloefening (fase 2)'};
function sjabloonHtml(){
  if(DOC.data&&DOC.data.lokaal) return '<div class="kaart"><p class="zacht">De automatische kwaliteitscontrole werkt met de gegevens van alle leerlingen in de Sheet. In de lokale test is die niet beschikbaar.</p></div>';
  if(!DOC.sj) return '<div class="kaart"><p class="zacht">De kwaliteitscontrole kon niet worden geladen. Staat de nieuwste Code.gs in Apps Script (Implementeren › Nieuwe versie)?</p></div>';
  const rang={Verdacht:0,Geblokkeerd:1,'Werkt goed':3,Actief:2,'Te weinig gegevens':4};
  const l=DOC.sj.filter(x=>x.Sjabloon).sort((a,b)=>(rang[a.Status]??4)-(rang[b.Status]??4)||(b.Pogingen||0)-(a.Pogingen||0));
  const tel=st=>l.filter(x=>x.Status===st).length;
  const knop=x=>{ const sj=esc(x.Sjabloon); return x.Docent?`<button class="knop zacht klein" onclick="zetSjabloon('${sj}','')">Automatisch</button>`:x.Status==='Geblokkeerd'?`<button class="knop klein" onclick="zetSjabloon('${sj}','vrijgegeven')">Herstel</button>`:`<button class="knop zacht klein" onclick="zetSjabloon('${sj}','geblokkeerd')">Blokkeer</button>` };
  const chip={Verdacht:'rood',Geblokkeerd:'rood','Werkt goed':'groen',Actief:'groen','Te weinig gegevens':'zacht'};
  return `<h2 style="margin-top:28px">Automatische kwaliteitscontrole</h2>
   <p class="zacht">Per opgavesjabloon (leerdoel + vraagvorm) houdt het systeem bij hoe vaak hij goed gaat, hoe lang het duurt, hoe vaak leerlingen afhaken, en of <b>sterke leerlingen</b> hem vaker goed hebben dan zwakke (discriminatie). Vanaf ${DOC.sjMin} pogingen krijgt een sjabloon dat slecht lijkt te werken de status <b>verdacht</b>. Hij wordt dan nog wel aangeboden: bekijk hem zelf (of laat een vakgenoot kijken) en kies <b>Blokkeer</b> als hij echt niet deugt. Automatisch blokkeren staat uit, omdat de aantallen in een pilot klein zijn. Sjablonen die goed onderscheiden krijgen vaker een beurt. Met <b>Herstel</b> zet je een sjabloon terug.</p>
   <div class="hteller" style="max-width:520px"><div><b>${tel('Verdacht')}</b><small>verdacht</small></div><div><b>${tel('Geblokkeerd')}</b><small>geblokkeerd</small></div><div><b>${tel('Werkt goed')}</b><small>werkt goed</small></div><div><b>${tel('Te weinig gegevens')}</b><small>te weinig gegevens</small></div></div>
   ${l.length?`<div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Vorm</th><th>Pogingen</th><th>% goed</th><th>Discr.</th><th>Afgehaakt</th><th>Tijd</th><th>Status</th><th></th></tr></thead><tbody>${l.map(x=>{ const ld=LD[x.Leerdoel]; const n=+x.Pogingen||0, sk=+x.Overgeslagen||0;
     return `<tr><td>${esc(ld?ld.naam:x.Leerdoel)}<br><small class="zacht">Niveau ${ld?ld.niv:x.Niveau} · ${esc(x.Leerdoel)}</small></td><td>${esc(VORMNAAM[x.Vorm]||x.Vorm)}</td><td>${n}</td><td>${n?Math.round(100*(+x.Goed||0)/n)+'%':'–'}</td><td>${x.Discriminatie===''||x.Discriminatie==null?'–':nl(+x.Discriminatie,2)}</td><td>${n+sk?Math.round(100*sk/(n+sk))+'%':'–'}</td><td>${x['Gem. tijd (s)']?x['Gem. tijd (s)']+' s':'–'}</td><td><span class="chip ${chip[x.Status]||'zacht'}">${esc(x.Status||'')}</span>${x.Reden?`<br><small class="zacht">${esc(x.Reden)}</small>`:''}</td><td>${knop(x)}</td></tr>` }).join('')}</tbody></table></div>`:'<div class="kaart"><p class="zacht">Nog geen gegevens. Na elke gemaakte opgave komt er een regel bij in het tabblad Sjablonen van de Sheet.</p></div>'}`;
}
async function zetSjabloon(sj,status){
  try{ await api('sjabloonstatus',{docentcode:DOC.code,sj,status}); const j=await api('itemanalyse',{docentcode:DOC.code}); DOC.sj=j.sjablonen||[]; SJ.t=0; melding(status==='vrijgegeven'?'Sjabloon hersteld: hij wordt weer aangeboden.':status==='geblokkeerd'?'Sjabloon geblokkeerd.':'Sjabloon staat weer op automatisch.'); go('docentAnalyse') }catch(e){ melding(esc(e.message)) }
}

// Instructiegroepjes: leerlingen met dezelfde denkfout samen, plus per leerling de eigen denkfouten.
function instructieGroepjesHtml(d){
  const m=(d.topmisc||[]).filter(t=>t.wie&&t.wie.length);
  if(!m.length) return d.topmisc&&d.topmisc.length?'<p class="zacht klein">Instructiegroepjes verschijnen zodra Code.gs is bijgewerkt (nieuwe versie implementeren).</p>':'';
  const groepen=m.filter(t=>t.wie.length>=2).slice(0,6);
  const perLl={}; m.forEach(t=>t.wie.forEach(w=>{ (perLl[w.id]=perLl[w.id]||{naam:w.naam,mis:[]}).mis.push({naam:t.naam,keer:w.keer}) }));
  const ll=Object.values(perLl).sort((a,b)=>String(a.naam).localeCompare(String(b.naam)));
  return `<h2 class="sectie">Voorstel instructiegroepjes${DOC.klas?' in '+esc(DOC.klas):''}</h2><p class="zacht klein">Leerlingen met dezelfde denkfout bij elkaar. Een groepje van 3 tot 6 leerlingen, tien minuten aan de instructietafel, werkt het best. Leerlingen kunnen in meer groepjes staan: begin bij de bovenste.</p>
   <div class="groepjes">${groepen.length?groepen.map((t,i)=>`<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Groepje ${i+1} · ${t.wie.length} leerlingen</span><h3 style="margin:6px 0">${esc(t.naam)}</h3><p class="klein">${t.wie.slice(0,8).map(w=>esc(w.naam)+` <span class="zacht">(${w.keer}×)</span>`).join(', ')}${t.wie.length>8?` en nog ${t.wie.length-8}`:''}</p><p class="zacht klein">${esc(misTip(t.naam))}</p></div>`).join(''):'<p class="zacht">Nog geen denkfout die bij twee of meer leerlingen voorkomt.</p>'}</div>
   <details style="margin-top:10px"><summary><b>Denkfouten per leerling</b></summary><div class="kaart tabelwrap"><table><thead><tr><th>Leerling</th><th>Denkfouten (meest voorkomend eerst)</th></tr></thead><tbody>${ll.map(l=>`<tr><td>${esc(l.naam)}</td><td class="klein">${l.mis.sort((a,b)=>b.keer-a.keer).slice(0,4).map(x=>esc(x.naam)+` (${x.keer}×)`).join(' · ')}</td></tr>`).join('')}</tbody></table></div></details>`;
}

// ---------- terugblik van vandaag: de drie meest gemaakte denkfouten, met een uitlegopgave voor op het bord ----------
function serverMeldingHtml(){
  if(!serverModus()||!serverVersie||serverVersie>=SERVER_MIN) return '';
  return `<div class="kaart servermelding"><b>De server is ouder dan de app.</b> Plak de nieuwe <code>server/Code.gs</code> in Apps Script en kies Implementeren › Implementaties beheren › bewerken › Nieuwe versie. Zet daarna bij Projectinstellingen › Scripteigenschappen je docentcode als <code>DOCENT_CODE</code>, dan blijft die bij volgende updates staan. <span class="zacht">(server ${serverVersie}, app vraagt ${SERVER_MIN})</span></div>`;
}
function terugblikHtml(d){
  if(!d.topmiscVandaag) return '';   // oude server
  const t=d.topmiscVandaag.slice(0,3); const waar=DOC.klas?' in '+esc(DOC.klas):'';
  if(!t.length) return `<div class="kaart" style="margin-bottom:18px"><h3 class="kaartkop">Terugblik van vandaag</h3><p class="klein zacht" style="margin:0">Vandaag nog geen denkfouten${waar}. Vernieuw aan het eind van de les.</p></div>`;
  DOC.terug=t;
  return `<div class="kaart" style="margin-bottom:18px"><h3 class="kaartkop">Terugblik van vandaag${waar}</h3>
    <p class="klein zacht" style="margin:0 0 8px">De denkfouten die vandaag het vaakst voorkwamen. Bespreek de bovenste klassikaal: zet een uitlegopgave op het bord, laat leerlingen eerst zelf antwoorden en toon dan de uitleg met de denkfout ernaast.</p>
    ${t.map((x,i)=>{ const ld=(x.leerdoelen||[]).find(k=>LD[k]);
      return `<div class="rij" style="align-items:flex-start;gap:12px"><div style="flex:1"><b>${i+1}. ${esc(x.naam)}</b> <span class="zacht klein">· ${x.leerlingen} leerling${x.leerlingen===1?'':'en'}, ${x.keer} keer${x.zeker?`, ${x.zeker} keer zeker`:''}${ld?` · vooral bij ${esc(LD[ld].naam)}`:''}</span><div class="klein">${esc(misTip(x.naam))}</div></div>${ld?`<button class="knop klein" onclick="bordOpgave('${ld}',${i})">Op het bord</button>`:''}</div>` }).join('')}</div>`;
}
function bordOpgave(ldId,i){
  const ld=LD[ldId]; if(!ld) return;
  const it=maakItem(ldId,{trede:3,vorm:ld.opties?'mc':'open',bron:'bord'});
  const juist=it.vorm==='mc'?((it.opties||[]).find(o=>o.goed)||{}).t:(ld.antw?antwTekst(ld,it.v):'');
  const naam=DOC.terug&&DOC.terug[i]?DOC.terug[i].naam:'';
  const oud=$('#bord'); if(oud) oud.remove();
  const el=document.createElement('div'); el.id='bord'; el.className='bord';
  el.innerHTML=`<div class="wrap"><span class="eyebrow">${esc(naam||'Uitlegopgave')} · Niveau ${ld.niv} · ${esc(ld.naam)}</span>
    ${it.tekst?`<div class="leestekst">${it.tekst}</div>`:''}<div class="vraag" style="margin-top:12px">${it.vraag}${it.dictee?` <span class="zacht">(dictee: ${esc(it.dictee)})</span>`:''}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
    ${it.vorm==='mc'?`<ol type="A" class="vraag" style="font-size:clamp(18px,2vw,26px)">${it.opties.map(o=>`<li>${o.t}</li>`).join('')}</ol>`:''}
    <div id="bordUit" hidden style="margin-top:18px"><div class="fb goed"><b>Antwoord: ${juist||'zie de uitwerking'}</b></div>${uitwerkingHtml(it)||`<p>${ld.uitleg}</p>`}${contrastHtml(it)}</div>
    <div class="bordvoet"><button class="knop" onclick="const u=$('#bordUit');u.hidden=!u.hidden;this.textContent=u.hidden?'Toon de uitwerking':'Verberg de uitwerking'">Toon de uitwerking</button><button class="knop zacht" onclick="bordOpgave('${ldId}',${i})">Andere opgave</button><button class="knop zacht" onclick="$('#bord').remove()">Sluiten</button></div></div>`;
  document.body.appendChild(el); try{ toegankelijk(el) }catch(e){}
}

// ===== Ouderoverzicht: wekelijks rapportje (sterk, moeite, tip voor thuis), te printen of te delen =====
// Gebruikt alleen wat al op het apparaat staat; er worden geen nieuwe persoonsgegevens verzameld.
// Tips: veel Engels horen en gebruiken (series, liedjes, boeken, gesprekjes) is thuis het krachtigst.
const THUISTIP = {
  woorden:['Zet thuis af en toe een Engels liedje of tekenfilm op en vraag welke woorden je kind herkent.','Benoem samen dingen in huis in het Engels: wie weet de meeste?'],
  opdrachten:['Geef thuis eens een opdrachtje in het Engels: "Can you close the door, please?"','Speel "Simon says" in het Engels: Simon says touch your nose!'],
  verhaal:['Kijk samen een serie of film in het Engels, met Engelse ondertiteling als dat lukt.','Luister samen naar een Engelstalig luisterboek of podcast voor kinderen en praat erover.'],
  informatie:['Laat je kind op vakantie (of online) Engelse borden, menukaarten en omroepberichten "vertalen".','Kijk samen het Engelstalige jeugdnieuws (bijvoorbeeld BBC Newsround) en laat vertellen wat er gebeurde.'],
  bedoeling:['Vraag na een filmscène: hoe voelt deze persoon zich? Waaraan hoor je dat?','Let samen op beleefde zinnen in series: please, could you, I\'m afraid…'],
  woordlezen:['Lees samen een eenvoudig Engels prentenboek. Laat je kind de woorden aanwijzen die het kent.','Lees Engelse woorden op verpakkingen en in de supermarkt.'],
  letterlijk:['Lees samen een kort Engels bericht of recept en zoek het antwoord op een paar vragen terug.','Laat je kind een Engelse handleiding of spelregel uitleggen.'],
  afleiden:['Vraag bij een Engels verhaal: hoe weet je dat? Het staat er niet letterlijk.','Laat voorspellen: wat gebeurt er hierna?'],
  hoofdzaak:['Laat na het lezen in één Nederlandse zin vertellen waar de Engelse tekst over ging.','Kijk samen naar de titel en de eerste zinnen van een Engels artikel: waar zal het over gaan?'],
  verbanden:['Let samen op woorden als but, because, so en however: wat zeggen die over de zin?',''],
  kritisch:['Bespreek Engelstalige reclames of filmpjes: wat wil de maker dat je denkt of doet?','Laat je kind uitleggen of een Engels bericht een feit of een mening geeft.'],
  fictie:['Laat je kind een Engels boek kiezen dat het zelf leuk vindt; makkelijke boeken (graded readers) zijn prima.','Praat over het verhaal zoals je over een film zou praten.'],
  betekenis:['Laat je kind nieuwe woorden in een eigen zin gebruiken, niet alleen vertalen.','Speel woordraden: omschrijf een Engels woord in het Engels.'],
  vertalen:['Overhoor woordjes kort en vaak (5 minuten per dag) in plaats van één keer lang.','Laat de woorden hardop zeggen en daarna opschrijven.'],
  context:['Vraag bij een onbekend woord eerst: wat zou het betekenen, als je naar de rest van de zin kijkt?',''],
  relaties:['Zoek samen andere woorden voor good of nice: great, lovely, brilliant…',''],
  collocaties:['Let samen op vaste combinaties in series: make a mistake, take a photo, have breakfast.',''],
  valkuilen:['Maak samen een lijstje "valse vrienden" (brave = dapper, also = ook) en hang het op de koelkast.',''],
  werkwoorden:['Vraag: gebeurt het nu, gebeurt het vaak, of is het al gebeurd? Dat bepaalt de vorm.','Laat je kind vertellen wat het gisteren deed, in het Engels (past simple).'],
  zinsbouw:['Laat je kind een vraag stellen in het Engels aan tafel: Do you like…? Can you…?',''],
  woordsoorten:['Speel "I spy" met a en an: I spy an apple, a cup…',''],
  vergelijken:['Vergelijk samen dingen in het Engels: bigger, smaller, the best.',''],
  spelling:['Laat lastige woorden kijken-zeggen-afdekken-schrijven-controleren.',''],
  schrijven:['Laat je kind een kort berichtje in het Engels schrijven aan een (denkbeeldige) vriend: wie, wat, waar?','Lees de tekst samen na op hoofdletters en punten.'],
  nazeggen:['Zing samen Engelse liedjes mee; dat is goed voor de uitspraak.','Laat je kind een zinnetje uit een filmpje nadoen, met dezelfde toon.'],
  reageren:['Voer thuis eens een mini-gesprekje in het Engels: How was school today?',''],
  situaties:['Laat je kind op vakantie of in een rollenspel thuis iets bestellen in het Engels.',''],
  presenteren:['Laat je kind een minuut in het Engels vertellen over een hobby, met een paar steekwoorden.',''],
  cultuur:['Kijk samen een documentaire of vlog over een Engelstalig land en praat over wat anders is dan bij ons.',''],
};
// Wat ouders beter niet doen: één zin per onderdeel.
const NIET_DOEN = {
  woorden:'Verbeter de uitspraak niet bij elk woord; plezier en durven praten gaan voor.',
  opdrachten:'Vertaal niet meteen naar het Nederlands; laat eerst raden met gebaren en context.',
  verhaal:'Zet niet steeds stop om te vertalen; begrijpen van de grote lijn is genoeg.',
  informatie:'Geef niet meteen het antwoord; laat nog een keer luisteren.',
  bedoeling:'Leg grappen niet meteen uit; vraag eerst wat je kind denkt.',
  woordlezen:'Laat niet elk woord vertalen; raden uit de context is een belangrijke vaardigheid.',
  letterlijk:'Overhoor niet alleen met moeilijke vragen; begin met wat er letterlijk staat.',
  afleiden:'Geef niet meteen het antwoord. Vraag: waar in de tekst zie je dat?',
  hoofdzaak:'Laat niet de hele tekst vertalen; vraag naar het belangrijkste.',
  verbanden:'Sla de kleine woorden (but, so, however) niet over; daar zit de betekenis.',
  kritisch:'Zeg niet wat de goede mening is; vraag naar argumenten.',
  fictie:'Kies geen boek dat te moeilijk is; liever een makkelijk boek uit dan een moeilijk boek half.',
  betekenis:'Laat geen lijstjes stampen zonder voorbeeldzinnen.',
  vertalen:'Overhoor niet één keer heel lang; kort en vaak werkt beter.',
  context:'Pak niet meteen de vertaalapp; eerst raden, dan controleren.',
  relaties:'Verbeter niet elk woord; prijs het als je kind een nieuw woord probeert.',
  collocaties:'Vertaal niet woord voor woord; vaste combinaties leer je als geheel.',
  valkuilen:'Ga er niet van uit dat een woord dat op het Nederlands lijkt, ook hetzelfde betekent.',
  werkwoorden:'Leer geen tijden als los rijtje; oefen ze in zinnen over je eigen leven.',
  zinsbouw:'Verbeter niet elke fout in een gesprek; herhaal de goede zin gewoon zelf.',
  woordsoorten:'Leer geen regels zonder voorbeelden.',
  vergelijken:'Laat geen regels opzeggen; laat vergelijken met echte dingen.',
  spelling:'Zeg niet "schrijf het zoals je het hoort": in het Engels werkt dat vaak niet.',
  schrijven:'Begin niet met spelfouten verbeteren; eerst de inhoud en de opbouw.',
  nazeggen:'Lach niet om een rare uitspraak; durven praten is het belangrijkst.',
  reageren:'Neem het gesprek niet over; geef je kind tijd om een antwoord te bedenken.',
  situaties:'Spring niet meteen bij; laat je kind het eerst zelf proberen.',
  presenteren:'Laat geen tekst uit het hoofd leren; steekwoorden zijn genoeg.',
  cultuur:'Maak er geen overhoring van; laat je kind vertellen wat het verrassend vond.',
};
// In woorden in plaats van percentages: ouders zien inzet en groei, geen cijfer dat zorgen geeft.
const stand = b => b>=80?'stevig':b>=50?'op weg':b>0?'in opbouw':'nog niet geoefend';
function weekBegin(d=new Date()){ const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()); const dn=t.getDay()||7; t.setDate(t.getDate()-dn+1); return t.getTime() }
function ouderData(){
  const wb=weekBegin(); const n=S.niv;
  const geoefend=Object.entries(S.ld).filter(([id,x])=>LD[id]&&(x.u||x.l||0)>=wb).map(([id,x])=>({ld:LD[id],x}));
  const subs={}; geoefend.forEach(({ld,x})=>{ const k=ld.dom+'|'+ld.sub; (subs[k]=subs[k]||{dom:ld.dom,sub:ld.sub,b:[],n:0}).b.push(x.b); subs[k].n+=x.n||0 });
  const lijst=Object.values(subs).map(s=>Object.assign(s,{gem:Math.round(s.b.reduce((a,b)=>a+b,0)/s.b.length)}));
  const sterk=lijst.filter(s=>s.gem>=70).sort((a,b)=>b.gem-a.gem).slice(0,3);
  let moeite=lijst.filter(s=>s.gem<55).sort((a,b)=>a.gem-b.gem).slice(0,3);
  const fbNieuw=fbOpen().filter(([k,f])=>(f.t||0)>=wb);
  if(!moeite.length){ const m={}; fbOpen().forEach(([k])=>{ const l=LD[k]; const key=l.dom+'|'+l.sub; m[key]=m[key]||{dom:l.dom,sub:l.sub,gem:ldS(k).b,b:[],n:0} }); moeite=Object.values(m).slice(0,2) }
  const min=Math.round((S.week&&S.week[weekId()]||0)/60);
  return {n,min,geoefend:geoefend.length,sterk,moeite,fbNieuw:fbNieuw.length,dom:domsVan(n).map(d=>({d,b:domB(n,d.id)}))};
}
function ouderTekst(o){
  const naam=S.naam.split(' ')[0];
  const r=[`Engels op Niveau · weekoverzicht van ${naam} (${S.klas}), week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}`,'',
    `Niveau ${o.n}${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' ('+NIVEAUS[o.n-1].ref+')':''}. Deze week ${o.min} minuten geoefend aan ${o.geoefend} onderwerpen.`,
    'Per domein: '+o.dom.map(x=>`${x.d.naam}: ${stand(x.b)}`).join(', ')+'.',''];
  r.push('Gaat goed: '+(o.sterk.length?o.sterk.map(s=>subVan(s.dom,s.sub).naam).join(', '):'nog niets duidelijk sterk deze week; meer oefenen helpt.'));
  r.push('Kost nog moeite: '+(o.moeite.length?o.moeite.map(s=>subVan(s.dom,s.sub).naam).join(', '):'niets opvallends.'));
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null; if(tip) r.push('','Tip voor thuis: '+(tip[S.niv<=6?0:1]||tip[0]));
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null; if(niet) r.push('Doe liever niet: '+niet);
  return r.join('\n');
}
SCHERMEN.ouders=function(){
  const o=ouderData(), naam=esc(S.naam.split(' ')[0]);
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null;
  const chip=s=>`<li><b style="color:${DOM[s.dom].k}">${esc(subVan(s.dom,s.sub).naam)}</b> <span class="zacht">${esc(DOM[s.dom].naam)}</span></li>`;
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null;
  return `<div class="wrap smal ouders"><div class="top"><h1>Voor ouders</h1><span class="chip">Week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}</span></div>
   <div class="kaart"><p style="margin-top:0">Dit is het weekoverzicht van <b>${naam}</b> (${esc(S.klas)}), nu op <b>niveau ${o.n}</b>${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' · '+esc(NIVEAUS[o.n-1].ref):''}.</p>
    <div class="statstrook"><div><b>${o.min}</b><span>minuten deze week</span></div><div><b>${o.geoefend}</b><span>onderwerpen geoefend</span></div><div><b>${o.fbNieuw}</b><span>nieuwe fouten om te herhalen</span></div></div>
    <div style="margin-top:14px">${o.dom.map(x=>`<div class="minirij"><span>${esc(x.d.kort||x.d.naam)}</span>${balk(x.b,x.d.k)}<b>${stand(x.b)}</b></div>`).join('')}</div></div>
   ${ogKaart(naam)}
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--goed)">Gaat goed</span>${o.sterk.length?`<ul class="ouderlijst">${o.sterk.map(chip).join('')}</ul>`:`<p class="zacht">Deze week nog niets duidelijk sterk. Een paar korte oefenmomenten helpen al.</p>`}
    <span class="eyebrow" style="color:var(--fout);display:block;margin-top:14px">Kost nog moeite</span>${o.moeite.length?`<ul class="ouderlijst">${o.moeite.map(chip).join('')}</ul>`:`<p class="zacht">Niets opvallends.</p>`}</div>
   ${tip?`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Tip voor thuis</span><p>${esc((tip[S.niv<=6?0:1]||tip[0]))}</p>${niet?`<p><b>Doe liever niet:</b> ${esc(niet)}</p>`:''}<p class="zacht klein">Kort en vaak werkt beter dan lang: tien minuten per dag is genoeg. Samen lezen en erover praten helpt het meest. Vraag vooral: "Hoe weet je dat?" Leert uw kind een regel anders dan u gewend bent? Laat het uitleggen; de school gebruikt vaste stappen.</p></div>`:''}
   <p class="zacht klein" style="margin-top:14px">Wat de woorden betekenen: <b>stevig</b> = gaat meestal goed, <b>op weg</b> = gaat steeds beter, <b>in opbouw</b> = net begonnen of nog lastig. Het niveau in de app is een indicatie, geen schooloordeel. Wie ziet wat: de docent ziet de voortgang en fouten van de klas; ouders zien alleen dit overzicht op het apparaat van hun kind.</p>
   <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button><button class="knop zacht" onclick="ouderKopieer()">Tekst kopiëren</button><button class="knop zacht" onclick="go('home')">Terug</button></div></div>`;
};
function ouderKopieer(){ const t=ouderTekst(ouderData()); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>melding('Gekopieerd. Plak het in een mail of app.')).catch(()=>{ prompt('Kopieer deze tekst:',t) }) }

// ===== Voor ouders: oefentijd per dag (deze week of deze maand) en de groeilijn van het niveau =====
// Alles komt uit wat al op het apparaat staat (S.dag, S.plaatsing, S.diplomas, S.gr); er wordt niets nieuws verzameld.
let OG_MODUS = 'week';
const ogGroeiNu = () => typeof groeiNu === 'function' ? groeiNu() : (S && S.niv ? Math.round((S.niv - 1 + nivB(S.niv) / 100) * 100) / 100 : 0);
const ogSleutel = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function ogDagen(n) {
  const nu = new Date(), l = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() - i); l.push({ d, m: Math.round(((S.dag || {})[ogSleutel(d)] || 0) / 60) }); }
  return l;
}
function ogStaafjes(modus) {
  const n = modus === 'maand' ? 30 : 7, l = ogDagen(n), max = Math.max(15, ...l.map(x => x.m));
  const B = n > 7 ? 10 : 34, G = n > 7 ? 3 : 12, H = 90, W = n * (B + G) - G;
  const label = (x, i) => n === 7 ? x.d.toLocaleDateString('nl-NL', { weekday: 'short' }).replace('.', '') : (x.d.getDay() === 1 || i === n - 1 ? String(x.d.getDate()) : '');
  const o = l.map((x, i) => { const h = x.m ? Math.max(3, Math.round(H * x.m / max)) : 0, X = i * (B + G);
    return `<g><title>${x.d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}: ${x.m} min</title>`
      + `<rect x="${X}" y="${H - h + 14}" width="${B}" height="${Math.max(h, 1)}" rx="${n > 7 ? 2 : 4}" fill="${x.m ? (i === n - 1 ? 'var(--knop)' : 'var(--acc)') : 'var(--lijn)'}"></rect>`
      + (x.m && n === 7 ? `<text x="${X + B / 2}" y="${H - h + 10}" text-anchor="middle" class="og-as">${x.m}</text>` : '')
      + `<text x="${X + B / 2}" y="${H + 30}" text-anchor="middle" class="og-as">${label(x, i)}</text></g>`; }).join('');
  const tot = l.reduce((t, x) => t + x.m, 0), dagen = l.filter(x => x.m).length;
  return `<svg class="og-staaf" viewBox="0 0 ${W} ${H + 36}" role="img" aria-label="Minuten geoefend per dag">${o}</svg>
   <p class="klein" style="margin:4px 0 0"><b>${tot} minuten</b> geoefend, op ${dagen} van de ${n} dagen.${n === 30 ? ' Onder de staafjes staan de maandagen.' : ''}</p>`;
}
function ogGroeiPunten() {
  if (typeof groeiPunten === 'function') return groeiPunten();
  const p = [];
  if (S.plaatsing && S.plaatsing.tijd) p.push({ t: S.plaatsing.tijd, y: S.plaatsing.niv - 1, s: 'Instaptoets: start op Niveau ' + S.plaatsing.niv });
  Object.entries(S.diplomas || {}).forEach(([n, d]) => { if (d && d.tijd) p.push({ t: d.tijd, y: +n, s: 'Toets Niveau ' + n + ' gehaald' }); });
  Object.entries(S.gr || {}).forEach(([w, g]) => { if (g && g.u && typeof g.y === 'number') p.push({ t: g.u, y: g.y, s: 'Week ' + (w.split('-W')[1] || w) }); });
  if (S.niv) p.push({ t: Math.max(Date.now(), ...p.map(x => x.t)), y: ogGroeiNu(), s: 'Nu: Niveau ' + S.niv + ', ' + nivB(S.niv) + '% af' });
  return p.sort((a, b) => a.t - b.t);
}
function ogGroei(naam) {
  const p = ogGroeiPunten(), DAG_MS = 864e5;
  if (p.length < 2 || p[p.length - 1].t - p[0].t < 3 * DAG_MS) return `<p class="zacht">Na een paar dagen oefenen ziet u hier hoe ${esc(naam)} groeit.</p>`;
  const W = 360, H = 190, L = 58, R = 8, T = 8, Bm = 26;
  const t0 = p[0].t, t1 = Math.max(Date.now(), p[p.length - 1].t);
  const y0 = Math.max(0, Math.floor(Math.min(...p.map(q => q.y)))), y1 = Math.max(y0 + 1, Math.ceil(Math.max(...p.map(q => q.y)) + .001));
  const X = t => L + (W - L - R) * (t - t0) / (t1 - t0), Y = y => T + (H - T - Bm) * (1 - (y - y0) / (y1 - y0));
  let o = '';
  for (let k = y0; k < y1; k++) o += `<rect x="${L}" y="${Y(k + 1).toFixed(1)}" width="${W - L - R}" height="${(Y(k) - Y(k + 1)).toFixed(1)}" fill="${k % 2 ? 'var(--lijn)' : 'transparent'}" opacity=".45"></rect><text x="${L - 8}" y="${((Y(k) + Y(k + 1)) / 2 + 4).toFixed(1)}" text-anchor="end" class="og-as">Niveau ${k + 1}</text>`;
  const fmt = t => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  o += `<text x="${L}" y="${H - 8}" class="og-as">${fmt(t0)}</text><text x="${W - R}" y="${H - 8}" text-anchor="end" class="og-as">vandaag</text>`;
  o += `<polyline points="${p.map(q => X(q.t).toFixed(1) + ',' + Y(q.y).toFixed(1)).join(' ')}" fill="none" stroke="var(--knop)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>`;
  o += p.map(q => `<circle cx="${X(q.t).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="4" fill="var(--knop)"><title>${esc(fmt(q.t))}: ${esc(q.s)}</title></circle>`).join('');
  return `<svg class="og-groei" viewBox="0 0 ${W} ${H}" role="img" aria-label="Groeilijn: het niveau van ${esc(naam)} over de tijd">${o}</svg>
   <p class="klein zacht" style="margin:4px 0 0">Een stap omhoog is een niveau verder. Binnen een niveau stijgt de lijn naarmate ${esc(naam)} meer onderwerpen beheerst.</p>`;
}
function ogModus(m) {
  OG_MODUS = m; const el = document.getElementById('ogStaaf'); if (el) el.innerHTML = ogStaafjes(m);
  document.querySelectorAll('.og-knop').forEach(b => b.classList.toggle('aan', b.dataset.m === m));
}
function ogKaart(naam) {
  return `<div class="kaart" style="margin-top:14px"><div class="og-kop"><span class="eyebrow" style="color:var(--knop)">Zo oefende ${esc(naam)}</span>
    <span class="og-wissel"><button class="og-knop${OG_MODUS === 'week' ? ' aan' : ''}" data-m="week" onclick="ogModus('week')">Week</button><button class="og-knop${OG_MODUS === 'maand' ? ' aan' : ''}" data-m="maand" onclick="ogModus('maand')">Maand</button></span></div>
    <div id="ogStaaf">${ogStaafjes(OG_MODUS)}</div></div>
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Zo groeit ${esc(naam)}</span>${ogGroei(naam)}</div>`;
}

// ===== Oefentoetsen onder toetsomstandigheden: eind basisschool (A1), vmbo (A2), mavo (B1) en het centraal examen havo/vwo =====
// Vaste tijd met klok, geen uitleg of hulp tijdens de toets. De verdeling over de domeinen volgt de examenprogramma's
// (examenblad.nl, 2026-2027): vmbo CE = lezen, luisteren en kijken, schrijven en leervaardigheden; havo/vwo CE = leesvaardigheid.
// Een oefentoets verandert het niveau niet en levert geen diploma op; fouten gaan wel naar de foutenbank.
const EXAMENS=[
  {id:'po',naam:'Eind basisschool · Engels A1',ref:'A1',niveaus:[5,6],n:30,min:40,voor:'Voor groep 7 en 8',info:'Luisteren, woorden, korte teksten en zinnen op A1-niveau: het niveau dat de kerndoelen vragen aan het eind van de basisschool.',
    verdeling:{K:.3,W:.25,L:.25,G:.1,M:.1}},
  {id:'vmbo',naam:'Examentraining vmbo basis en kader',ref:'A2',niveaus:[8,9],n:30,min:60,voor:'Voor vmbo-bb en vmbo-kb',info:'Opgebouwd als het centraal examen vmbo: leesteksten en luisterfragmenten met vragen, plus woordenschat en schrijven (formele en informele berichten) op A2-niveau.',verdeling:{L:.4,K:.3,W:.15,G:.15}},
  {id:'mavo',naam:'Examentraining mavo (gl/tl)',ref:'B1',niveaus:[9,10],n:30,min:70,voor:'Voor vmbo gl/tl',info:'Leesteksten, luisteren en kijken, woordenschat en schrijven op B1-niveau, zoals in het centraal examen mavo.',verdeling:{L:.45,K:.25,W:.15,G:.15}},
  {id:'havo',naam:'Centraal examen havo · leesvaardigheid',ref:'B2',niveaus:[10,11],n:30,min:90,voor:'Voor havo 4 en 5',info:'Zoals het centraal examen havo: teksten uit Engelstalige kranten, tijdschriften en websites met vragen naar hoofdgedachte, verbanden, bedoeling en toon. Ook woordenschat in context.',verdeling:{L:.85,W:.15}},
  {id:'vwo',naam:'Centraal examen vwo · leesvaardigheid',ref:'C1',niveaus:[11,12],n:30,min:100,voor:'Voor vwo 5 en 6',info:'Zoals het centraal examen vwo: lange en abstracte teksten, betogen en essays. Vragen naar argumentatie, impliciete betekenis, toon en de functie van tekstdelen.',verdeling:{L:.85,W:.15}},
];
SCHERMEN.oefentoets=function(){
  const laatste=id=>(S.toetsen||[]).filter(t=>t.soort==='Oefentoets'&&t.examen===id).slice(-1)[0];
  return `<div class="wrap smal"><div class="top"><h1>Oefentoets</h1></div><p class="zacht">Oefen onder toetsomstandigheden: met een vaste tijd en zonder uitleg tussendoor. De klok is verborgen tot je hem zelf aanzet; in de laatste 5 minuten zie je hem altijd. Na afloop zie je je score per domein en bekijk je je fouten.</p>
   ${EXAMENS.map(e=>{ const l=laatste(e.id); return `<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">${esc(e.voor)} · ${e.ref}</span><h2 style="margin:6px 0">${esc(e.naam)}</h2><p>${esc(e.info)}</p><p class="zacht klein">${e.n} opgaven · ${Math.round(e.min*(extraTijd()?1.5:1))} minuten${extraTijd()?' (met extra tijd)':''}${l?` · vorige keer ${l.totaal}% (${datumKort(l.tijd)})`:''}</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefentoets('${e.id}')">Start oefentoets</button></div></div>` }).join('')}</div>`;
};
// toets volgens de verdeling over de domeinen, met de niveaus door elkaar; liefst toetsopgaven (ld.ctx) en elk leerdoel hooguit één keer
function maakToetsVolgensWijzer(e,bron){
  const per={}; let rest=e.n; DOMEINEN.forEach(d=>{ per[d.id]=Math.round(e.n*(e.verdeling[d.id]||0)); rest-=per[d.id] }); const grootste=Object.keys(e.verdeling).sort((a,b)=>e.verdeling[b]-e.verdeling[a])[0]; per[grootste]+=rest;
  const slots=[]; DOMEINEN.forEach(d=>{ for(let i=0;i<per[d.id];i++) { const ns=e.niveaus.filter(n=>n>=d.vanaf); if(ns.length) slots.push({dom:d.id,niv:ns[i%ns.length]}) } });
  const items=[];
  const maak=id=>{ let it=maakItem(id,{trede:3,bron}); if(!['open','mc','tik','sab'].includes(it.vorm)) it=maakItem(id,{trede:3,vorm:VAST(it),bron}); return it };
  slots.forEach(x=>{ const lds=shuffle(LDS.filter(l=>l.niv===x.niv&&l.dom===x.dom&&!l.oefen)).sort((a,b)=>(b.ctx?1:0)-(a.ctx?1:0)); let gekozen=null;
    const vrij=lds.filter(l=>!items.some(y=>y.ld===l.id)); for(const ld of (vrij.length?vrij:lds)){ try{ gekozen=maak(ld.id); break }catch(err){} }
    if(gekozen) items.push(gekozen) });
  return geenDrieMc(shuffle(items),bron);
}
const maakToetsItems=(niveaus,n,bron)=>maakToetsVolgensWijzer({n,niveaus,verdeling:{K:.25,W:.2,L:.25,G:.15,M:.15}},bron);
function startOefentoets(id){
  const e=EXAMENS.find(x=>x.id===id); const items=maakToetsVolgensWijzer(e,'toets');
  SES={soort:'toets',oefentoets:e,titel:'Oefentoets '+e.naam,niv:Math.max(...e.niveaus),herk:null,items,antw:[],res:[],i:0,n:items.length,start:Date.now(),eind:Date.now()+e.min*60000*(extraTijd()?1.5:1)};
  toetsKlokStart(); volgendeItem();
}
const REF_GRENS=70;   // eigen indicatiegrens per referentieniveau (geen officiële cesuur)
let toetsKlokTimer=null;
function toetsKlokStart(){ clearInterval(toetsKlokTimer); toetsKlokTimer=setInterval(toetsKlokTik,1000) }
function toetsKlokTik(){
  if(!SES||!SES.eind){ clearInterval(toetsKlokTimer); return }
  const rest=Math.max(0,SES.eind-Date.now()); const el=$('#toetsKlok');
  // De klok staat standaard verborgen (tijdsdruk kan toetsangst versterken); de leerling kan hem zelf tonen.
  // In de laatste 5 minuten is hij altijd zichtbaar.
  if(el){ const m=Math.floor(rest/60000), s=Math.floor(rest/1000)%60; const zien=S.klokZien||rest<5*60000; el.textContent=zien?`⏱ ${m}:${String(s).padStart(2,'0')}`:'⏱ Toon tijd'; el.title=zien?'Tik om de klok te verbergen':'Tik om de resterende tijd te zien'; el.classList.toggle('bijna',rest<5*60000) }
  if(rest<=0&&SES.soort==='toets'){ clearInterval(toetsKlokTimer); melding('De tijd is om.');
    // niet-gemaakte opgaven tellen als fout
    for(let i=SES.antw.length;i<SES.items.length;i++){ SES.antw.push({it:SES.items[i],res:{goed:false,gegeven:'(niet gemaakt)',juist:'',zeker:null}}); SES.res.push(false) }
    SES.i=SES.n; eindeToets() }
}
const _naRenderToets=naRender;
naRender=function(){ _naRenderToets(); try{ if(SES&&SES.eind&&SES.soort==='toets'){ const top=$('#qz .top'); if(top&&!$('#toetsKlok')) top.insertAdjacentHTML('beforeend','<button type="button" class="chip toetsklok" id="toetsKlok" onclick="S.klokZien=!S.klokZien;bewaar(false);toetsKlokTik()"></button>'); toetsKlokTik() } }catch(e){} };
const _eindeToetsGewoon=eindeToets;
eindeToets=function(){
  if(!SES||!SES.oefentoets&&!SES.meting) return _eindeToetsGewoon();
  clearInterval(toetsKlokTimer); oefenActief=false;
  const e=SES.oefentoets||SES.meting, per={};
  DOMEINEN.forEach(d=>{ const l=SES.antw.filter(a=>a.it.dom===d.id); if(l.length) per[d.id]=Math.round(100*l.filter(a=>a.res.goed).length/l.length) });
  const totaal=Math.round(100*SES.antw.filter(a=>a.res.goed).length/Math.max(1,SES.antw.length));
  const perRef={}; if(e.refNiv) Object.entries(e.refNiv).forEach(([n,ref])=>{ const l=SES.antw.filter(a=>a.it.niv===+n); if(l.length) perRef[ref]=Math.round(100*l.filter(a=>a.res.goed).length/l.length) });
  const soort=SES.meting?SES.meting.soort:'Oefentoets';
  const t={eid:eid(),tijd:Date.now(),soort,examen:e.id,niveau:SES.niv,totaal,perDomein:per,geslaagd:totaal>=DREMPEL,duurMin:Math.round((Date.now()-SES.start)/60000),terug:[]}; if(Object.keys(perRef).length) t.perRef=perRef;
  S.toetsen=S.toetsen.concat([t]); SES.antw.forEach(a=>{ if(a.it&&a.res.gegeven!=='(niet gemaakt)') verwerkStil(a.it,a.res) });
  event(Object.assign({t:'toets'},t)); bewaar();
  SES.uitslag=Object.assign({},t,{perDomein:per});
  const fout=SES.antw.filter(a=>!a.res.goed).length;
  if(SES.meting) return metingKlaar(t);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Oefentoets ${esc(e.naam)}</span>
   <div class="cijfer ${totaal>=DREMPEL?'vold':''}">${totaal}%</div>
   <h2>${totaal>=80?'Sterk! Op dit niveau ben je klaar voor de echte toets.':totaal>=60?'Bijna. Oefen nog gericht op je zwakste domein.':'Hier valt nog veel te winnen. Begin bij je zwakste domein.'}</h2>
   <div style="text-align:left;margin:16px auto;max-width:420px">${Object.keys(per).map(d=>`<div class="minirij"><span>${DOM[d].kort}</span>${balk(per[d],DOM[d].k)}<b>${per[d]}%</b></div>`).join('')}</div>
   ${Object.keys(perRef).length?`<div style="text-align:left;margin:16px auto;max-width:420px"><span class="eyebrow">Per ERK-niveau</span>${Object.entries(perRef).map(([r,x])=>`<div class="minirij"><span>${r}</span>${balk(x,'var(--knop)')}<b>${x}%</b></div>`).join('')}<p class="zacht klein">${perRef['2F']>=REF_GRENS?'Je beheerst 1F en zit op 2F-niveau.':perRef['1F']>=REF_GRENS?'Je beheerst 1F. Voor 2F valt nog wat te winnen.':'Oefen eerst verder op 1F-niveau.'} Dit is een indicatie: de echte doorstroomtoets maakt geen grens bekend, wij rekenen met ${REF_GRENS}% goed.</p></div>`:''}
   <p class="zacht">${SES.antw.length} opgaven in ${t.duurMin} minuten.</p>
   <div class="voet" style="justify-content:center">${fout?`<button class="knop" onclick="SES.ri=0;toonReview()">Bekijk je fouten</button>`:''}<button class="knop zacht" onclick="go('oefentoets')">Naar oefentoetsen</button></div></div></div>`});
};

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
const ltLaatste=id=>((typeof S!=='undefined'&&S&&S.toetsen)||[]).filter(t=>t.soort==='Luistertoets'&&t.examen===id).slice(-1)[0];
function ltKaart(t,eigen){
  const l=ltLaatste(t.id);
  return `<div class="kaart ltkaart${eigen?' eigen':''}"><span class="eyebrow" style="color:var(--knop)">${esc(t.voor)} · ${esc(t.ref)}</span><h2 style="margin:6px 0">${esc(t.naam)}</h2>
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
   <h2 class="sectie">Basisschool</h2>${rest.filter(t=>t.niv<=6).map(t=>ltKaart(t)).join('')}
   <h2 class="sectie">Voortgezet onderwijs</h2>${rest.filter(t=>t.niv>6).map(t=>ltKaart(t)).join('')}
   <p class="zacht klein">De toetsen zijn in de stijl van Cito en Cambridge gemaakt door Op Niveau. Het zijn geen officiële Cito- of Cambridge-toetsen. Wij rekenen met 70% goed als indicatie voor het niveau.</p></div>`;
};
function ltStart(id,modus){
  const t=LUISTERTOETSEN.find(x=>x.id===id); if(!t) return;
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
  if(q.o){ h+=`<div class="opties">${LT.volg[k].map((i,pos)=>{ const cls=na?(i===0?' goed':(a===i?' fout':'')):(a===i?' kies':''); return `<button type="button" class="optie${cls}" ${na?'disabled':''} onclick="ltKies('${k}',${i})"><span class="l">${'ABCD'[pos]}</span><span${en}>${esc(q.o[i])}</span></button>` }).join('')}</div>` }
  else h+=`<input type="text" id="lti-${k}" class="ltopen${na?(goed?' goed':' fout'):''}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Jouw antwoord" value="${esc(a||'')}" ${na?'disabled':''} oninput="LT.antw['${k}']=this.value">`;
  if(na) h+=`<div class="fb ${goed?'goed':'fout'}">${goed?'✓ Goed. ':`✗ ${q.o?'':`Goed antwoord: <b>${esc(q.a[0])}</b>. `}`}${esc(q.u)}</div>`;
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
   <div class="kaart ltfragment"><div class="ltkop"><span class="ltbeeld" aria-hidden="true">${f.beeld}</span><div><span class="eyebrow" style="color:var(--knop)">${esc(f.titel)}</span><p class="ltsituatie">${esc(f.situatie)}</p><div class="ltsprekers">${sprekers}</div></div></div>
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
  const opties=q.o?LT.volg[k].map(i=>q.o[i].replace(/\p{Extended_Pictographic}\uFE0F?/gu,'').trim()):[];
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
  const tekst={lezen:`📖 Lees eerst ${n===1?'de vraag':`de ${n} vragen`}.${oefen?'':` Het fragment start over <b id="ltTel">${LT.tel||''}</b> seconden.`}`,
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
async function ltSpeelFragment(f){
  const beurt=++OPNAME.beurt; STEM.bezig=true;
  const regels=ltRegels(f), tempo=LT.t.tempo, traag=LT.modus==='oefen'&&LT.langzaam?.85:1;
  luisterStart(regels.reduce((n,r)=>n+r.t.length,0));
  if(window.LT_TEST_SNEL){ await ltWacht(30); luisterStop(true); STEM.bezig=false; return beurt===OPNAME.beurt }
  await ltOpnamesLaden(); if(beurt!==OPNAME.beurt) return false;
  for(let i=0;i<regels.length;i++){
    const r=regels[i]; if(i) await ltWacht(regels[i-1].naam!==r.naam?450:200);
    if(beurt!==OPNAME.beurt) return false;
    luisterZin(r.t.length,{});
    const k=ltSleutel(r.stem,tempo,r.t); let ok=false;
    if(LTO.lijst&&LTO.lijst.has(k)) ok=await ltSpeelUrl(OPNAME_MAP+'lt/'+k+'.mp3',traag);
    if(beurt!==OPNAME.beurt) return false;
    if(!ok){ const url=await aoedeServer(r.t,'en'); if(beurt!==OPNAME.beurt) return false; if(url){ luisterZin(r.t.length,{}); ok=await ltSpeelUrl(url,tempo*traag) } }
    if(beurt!==OPNAME.beurt) return false;
    if(!ok){ luisterZin(r.t.length,{}); await ltApparaat(r,tempo*traag*.95) }
    if(beurt!==OPNAME.beurt) return false;
    luisterZinKlaar();
  }
  STEM.bezig=false; STEM.audio=null; luisterStop(true); return true;
}
// ----- uitslag -----
function ltKlaar(){
  const t=LT.t, per={}; let goed=0, n=0;
  t.fragmenten.forEach((f,fi)=>f.vragen.forEach((q,qi)=>{ const g=ltGoed(q,LT.antw[ltSleutelQ(fi,qi)]); n++; if(g) goed++; per[q.s]=per[q.s]||[0,0]; per[q.s][1]++; if(g) per[q.s][0]++ }));
  const totaal=Math.round(100*goed/Math.max(1,n)); const perV={}; Object.keys(per).forEach(s=>perV[s]=Math.round(100*per[s][0]/per[s][1]));
  LT.uitslag={totaal,goed,n,perV};
  try{ if(typeof S!=='undefined'&&S&&S.naam){ const r={eid:eid(),tijd:Date.now(),soort:'Luistertoets',examen:t.id,niveau:t.niv,totaal,perDomein:{K:totaal},perVaardigheid:perV,modus:LT.modus,geslaagd:totaal>=70,duurMin:Math.round((Date.now()-LT.start)/60000),terug:[]};
    S.toetsen=(S.toetsen||[]).concat([r]); event(Object.assign({t:'toets'},r)); bewaar() } }catch(e){}
  go('ltUitslag');
}
SCHERMEN.ltUitslag=function(){
  if(!LT||!LT.uitslag) return SCHERMEN.luistertoets();
  const t=LT.t, u=LT.uitslag, i=LUISTERTOETSEN.indexOf(t), hoger=LUISTERTOETSEN[i+1], lager=LUISTERTOETSEN[i-1];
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
   ${t.fragmenten.map((f,fi)=>`<div class="kaart ltfragment" style="margin-top:14px"><div class="ltkop"><span class="ltbeeld" aria-hidden="true">${f.beeld}</span><div><span class="eyebrow" style="color:var(--knop)">${fi+1}. ${esc(f.titel)}</span><p class="ltsituatie">${esc(f.situatie)}</p></div></div>
     <ol class="ltvragen">${f.vragen.map((q,qi)=>ltVraagHtml(fi,qi,q,t,true)).join('')}</ol>
     <details class="ltdetails"><summary>Lees wat je hoorde</summary>${ltTranscript(f)}</details>
     <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="ltLuisterTerug(${fi})">▶ Luister nog eens</button></div></div>`).join('')}
   <div class="voet" style="justify-content:center"><button class="knop" onclick="LT=null;go('luistertoets')">Naar de luistertoetsen</button></div></div>`;
};
function ltLuisterTerug(fi){ if(!LT) return; stopVoorlezen(); try{ ontgrendelAudio() }catch(e){} const oud=LT.modus; LT.modus='oefen'; ltSpeelFragment(LT.t.fragmenten[fi]).then(()=>{ if(LT) LT.modus=oud }) }
// na het tekenen van het fragmentscherm: lezen, aftellen en afspelen starten
const _ltGo=go;
go=function(naam,p){ _ltGo(naam,p); if(naam==='ltFragment') ltFragmentGeladen() };

// ===== Woordtrainer: Engelse woorden leren met slim herhalen per woord (stap 2 van "Engels volledig", 10-12-2026) =====
// Alle woorden uit de leerdoelen (WT_BESTAAND) plus de extra A1- en A2-woorden (WT_THEMAS, src/inhoud/f2 en f3).
// Elk woord zit in een vakje (0-6). Goed = een vakje verder en later pas terug (1, 3, 7, 14, 30, 60 dagen); fout = terug naar vakje 1
// en vandaag nog een keer. Zo herhaal je precies op tijd (gespreid herhalen en jezelf overhoren: de twee sterkste leerstrategieën).
// Vragen per vakje: eerst herkennen (wat betekent het?), dan zelf het Engelse woord kiezen, daarna zelf typen.
// Opslag: S.wt = {woord:[vakje, dag waarop het terugkomt]}. Geen namen, alleen woorden en getallen.
const WT_DAGEN=[0,1,3,7,14,30,60];
const WT_NIEUW=8, WT_MAX=20;    // per ronde hooguit 8 nieuwe woorden en 20 kaartjes
const wtDag=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
const wtBand=n=>n<=6?'A1':n<=9?'A2':n===10?'B1':n===11?'B2':'C1';
let _wtAlle=null;
function wtAlle(){
  if(_wtAlle) return _wtAlle;
  const m=new Map(), voeg=(e,niv,thema)=>{ if(!e||!e.w) return; const k=e.w.toLowerCase(); if(m.has(k)) return; m.set(k,{w:e.w,bet:e.bet,zin:e.zin||'',pic:e.pic||'',niv,band:wtBand(niv),thema}) };
  (typeof WT_BESTAAND!=='undefined'?WT_BESTAAND:[]).slice().sort((a,b)=>a.niv-b.niv).forEach(t=>t.lijst.forEach(e=>voeg(e,Math.max(3,t.niv),t.naam)));
  (typeof WT_THEMAS!=='undefined'?WT_THEMAS:[]).slice().sort((a,b)=>a.niv-b.niv).forEach(t=>t.w.forEach(r=>{ const [w,bet,zin]=r.split('|').map(x=>(x||'').trim()); voeg({w,bet,zin},t.niv,t.naam) }));
  return _wtAlle=[...m.values()];
}
const wtStaat=()=>{ if(!S.wt||typeof S.wt!=='object') S.wt={}; return S.wt };
const wtGekend=w=>{ const x=(S&&S.wt||{})[w.toLowerCase()]; return x&&x[0]>=3 };
// woorden die nu aan de beurt zijn: eerst herhalen, dan nieuw (laagste niveau eerst, op volgorde van de thema's)
function wtTeHerhalen(){ const st=wtStaat(), d=wtDag(); return wtAlle().filter(e=>{ const x=st[e.w.toLowerCase()]; return x&&x[0]<6&&x[1]<=d }) }
function wtNieuweWoorden(){ const st=wtStaat(), max=Math.max(3,S.niv||3); return wtAlle().filter(e=>!st[e.w.toLowerCase()]&&e.niv<=max) }
function wtTelling(){
  const st=wtStaat(), banden={};
  wtAlle().forEach(e=>{ const b=banden[e.band]=banden[e.band]||{n:0,gekend:0,bezig:0}; b.n++; const x=st[e.w.toLowerCase()]; if(x&&x[0]>=3) b.gekend++; else if(x) b.bezig++ });
  return banden;
}
SCHERMEN.woorden=function(){
  if(!S||!S.niv||S.niv<3) return `<div class="wrap smal"><div class="top"><h1>Woorden leren</h1></div><div class="kaart"><p>De woordtrainer begint vanaf groep 5. In groep 3 en 4 leer je woorden door te luisteren en na te zeggen, bij Woordenschat op je dashboard.</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="go('home')">Naar het dashboard</button></div></div></div>`;
  const her=wtTeHerhalen().length, nieuw=wtNieuweWoorden().length, banden=wtTelling(), doel=S.niv<=6?'A1':S.niv<=9?'A2':'B1';
  const rij=b=>{ const x=banden[b]; if(!x) return ''; const p=Math.round(100*x.gekend/x.n); return `<div class="minirij"><span>${b}${b===doel?' · jouw doel':''}</span>${balk(p,'#c8651a')}<b>${x.gekend} / ${x.n}</b></div>` };
  return `<div class="wrap smal"><div class="top"><h1>Woorden leren</h1></div>
   <p>Leer de Engelse woorden die je nodig hebt, met slim herhalen: een woord dat je goed weet, komt pas na een paar dagen terug. Een woord dat je fout had, komt vandaag nog een keer.</p>
   <div class="kaart wtstart"><div class="cijfers"><div><span class="getal">${her}</span><small>te herhalen</small></div><div><span class="getal">${Math.min(nieuw,WT_NIEUW)}</span><small>nieuwe woorden</small></div><div><span class="getal">${Object.values(banden).reduce((n,b)=>n+b.gekend,0)}</span><small>woorden gekend</small></div></div>
    <div class="voet" style="justify-content:flex-start">${her||nieuw?`<button class="knop groot" onclick="wtStart()">Start een ronde</button>`:`<p class="zacht">Alles gedaan voor vandaag. Morgen komen er weer woorden terug.</p>`}</div></div>
   <div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Hoeveel woorden ken je?</h3>${['A1','A2','B1','B2','C1'].map(rij).join('')}
    <p class="zacht klein">Een woord telt als gekend als je het drie keer na elkaar goed had, met dagen ertussen. A1 is het niveau van het eind van de basisschool, A2 van Cambridge A2 Key en het eind van de onderbouw.</p></div>
   <div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Zo leer je woorden het best</h3><ul class="klein"><li>Zeg het woord hardop na. Dan onthoud je het beter.</li><li>Bedenk bij elk woord een eigen zinnetje.</li><li>Elke dag een korte ronde werkt beter dan één keer per week heel lang.</li><li>Lijkt het op een Nederlands woord? Kijk goed: soms betekent het iets anders (een valse vriend).</li></ul></div></div>`;
};
let WT=null;
function wtStart(){
  try{ ontgrendelAudio() }catch(e){}
  const her=shuffle(wtTeHerhalen()).sort((a,b)=>wtStaat()[a.w.toLowerCase()][0]-wtStaat()[b.w.toLowerCase()][0]).slice(0,WT_MAX);
  const nieuw=wtNieuweWoorden().slice(0,Math.max(0,Math.min(WT_NIEUW,WT_MAX-her.length)));
  WT={rij:her.map(e=>({e,nieuw:false})).concat(nieuw.map(e=>({e,nieuw:true,intro:true}))),i:0,goed:0,fout:0,klaar:[],start:Date.now()};
  // nieuwe woorden door de herhalingen heen, zodat je niet alleen maar nieuw krijgt
  if(her.length&&nieuw.length){ const r=WT.rij; WT.rij=[]; const h=r.filter(x=>!x.nieuw), n=r.filter(x=>x.nieuw); while(h.length||n.length){ if(h.length) WT.rij.push(h.shift()); if(h.length) WT.rij.push(h.shift()); if(n.length) WT.rij.push(n.shift()) } }
  if(!WT.rij.length){ melding('Er zijn nu geen woorden te oefenen.'); return }
  go('wtKaart');
}
// soort vraag: nieuw of vakje 0-1 = wat betekent het; vakje 2 = kies het Engelse woord; vakje 3+ = typ het (vanaf groep 7; jonger: kiezen)
function wtSoort(k){ const x=wtStaat()[k.e.w.toLowerCase()], v=x?x[0]:0; if(v<=1) return (S.niv>=3&&k.e.w.length<=20&&v===1&&Math.random()<.4)?'hoor':'betekenis'; if(v===2||S.niv<5) return 'kies'; return 'typ' }
function wtAfleiders(e,veld){
  const deel=x=>x.bet.toLowerCase().split(/,\s*|\s*\/\s*|\s*;\s*/).map(y=>y.replace(/\(.*?\)/g,'').trim()).filter(Boolean);
  const mijn=deel(e), syn=typeof synVan==='function'?synVan(e.w):new Set();
  const pool=wtAlle().filter(x=>x!==e&&x.w.toLowerCase()!==e.w.toLowerCase()&&!deel(x).some(y=>mijn.includes(y))&&!syn.has(x.w)&&Math.abs(x.niv-e.niv)<=3);
  const zelfde=pool.filter(x=>x.thema===e.thema), rest=pool.filter(x=>x.thema!==e.thema);
  const gekozen=shuffle(zelfde).slice(0,2).concat(shuffle(rest)).filter((x,i,a)=>a.findIndex(y=>y[veld]===x[veld])===i&&x[veld]!==e[veld]).slice(0,3);
  return gekozen.map(x=>x[veld]);
}
const wtZin=(e,gat)=>e.zin?esc(e.zin).replace('~',gat?'<span class="gat">…</span>':`<b>${esc(e.w)}</b>`):'';
SCHERMEN.wtKaart=function(){
  if(!WT) return SCHERMEN.woorden();
  const k=WT.rij[WT.i], e=k.e, n=WT.rij.length;
  const kop=`<div class="wrap smal" id="wtScherm"><div class="top"><button class="terug" onclick="wtStoppen()">← Stoppen</button><h1>Woorden leren</h1><span class="chip">${WT.i+1} van ${n}</span></div>${balk(100*WT.i/n,'#c8651a')}<div class="kaart wtkaart">`;
  if(k.intro) return kop+`<span class="eyebrow" style="color:#c8651a">Nieuw woord · ${esc(e.band)}</span>
    <p class="wtwoord" lang="en">${esc(e.w)} <button type="button" class="knop zacht klein" onclick="wtSpreek()" aria-label="Luister">🔊</button></p>
    <p class="wtbet">${e.pic?`<span aria-hidden="true">${e.pic}</span> `:''}${esc(e.bet)}</p>${e.zin?`<p class="wtzin" lang="en">${wtZin(e)}</p>`:''}
    <p class="zacht klein">Zeg het woord hardop na. Bedenk er een eigen zinnetje bij.</p>
    <div class="voet"><button class="knop" id="wtVerder" onclick="wtIntroKlaar()">Ik heb het bekeken</button></div></div></div>`;
  if(!k.soort){ k.soort=wtSoort(k); k.f=k.soort==='kies'?wtAfleiders(e,'w'):wtAfleiders(e,'bet'); k.volg=shuffle([0,1,2,3].slice(0,k.f.length+1)) }
  const opties=(goed,f,en)=>`<div class="opties">${k.volg.map((i,pos)=>{ const t=i===0?goed:f[i-1]; return `<button type="button" class="optie" onclick="wtAntwoord(${i})"><span class="l">${'ABCD'[pos]}</span><span${en?' lang="en"':''}>${esc(t)}</span></button>` }).join('')}</div>`;
  let body='';
  if(k.soort==='betekenis') body=`<p class="wtvraag">Wat betekent dit woord?</p><p class="wtwoord" lang="en">${esc(e.w)} <button type="button" class="knop zacht klein" onclick="wtSpreek()" aria-label="Luister">🔊</button></p>${e.zin?`<p class="wtzin" lang="en">${wtZin(e)}</p>`:''}${opties(e.bet,k.f)}`;
  else if(k.soort==='hoor') body=`<p class="wtvraag">🎧 Luister. Wat betekent het woord dat je hoort?</p><p><button type="button" class="knop" onclick="wtSpreek()">🔊 Luister</button></p>${opties(e.bet,k.f)}`;
  else if(k.soort==='kies') body=`<p class="wtvraag">Welk Engels woord betekent <b>${esc(e.bet)}</b>?</p>${e.zin?`<p class="wtzin" lang="en">${wtZin(e,true)}</p>`:''}${opties(e.w,k.f,true)}`;
  else body=`<p class="wtvraag">Typ het Engelse woord voor <b>${esc(e.bet)}</b>.</p>${e.zin?`<p class="wtzin" lang="en">${wtZin(e,true)}</p>`:''}
    <div class="reken"><input type="text" id="wtIn" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Het Engelse woord" placeholder="${esc(e.w[0])}…" onkeydown="if(event.key==='Enter'){event.preventDefault();wtTyp()}"></div>
    <div class="voet"><button class="knop zacht" onclick="wtTyp(true)">Weet ik niet</button><button class="knop" onclick="wtTyp()">Controleer</button></div>`;
  return kop+body+`<div id="wtFb"></div></div></div>`;
};
function wtSpreek(){ if(!WT) return; try{ spreek(WT.rij[WT.i].e.w) }catch(e){} }
function wtIntroKlaar(){ const k=WT.rij[WT.i]; k.intro=false; go('wtKaart') }
const wtNorm=x=>String(x||'').toLowerCase().replace(/[’`]/g,"'").replace(/\s+/g,' ').replace(/^to /,'').replace(/[.!?]$/,'').trim();
function wtTyp(weetNiet){
  const k=WT.rij[WT.i], el=document.getElementById('wtIn'); if(!el||k.af) return;
  const a=wtNorm(el.value); if(!a&&!weetNiet){ el.focus(); return }
  const goed=!weetNiet&&a===wtNorm(k.e.w);
  // dyslexiemodus of één letter verschil bij een lang woord: bijna goed, telt als goed maar laat de spelling zien
  const bijna=!goed&&!weetNiet&&a.length>=5&&typeof levenshtein==='function'&&levenshtein(a,wtNorm(k.e.w))===1;
  wtVerwerk(goed||bijna, bijna?`Bijna! Let op de spelling: <b lang="en">${esc(k.e.w)}</b>.`:'');
  el.disabled=true; el.classList.add(goed||bijna?'goed':'fout');
}
function wtAntwoord(i){
  const k=WT.rij[WT.i]; if(k.af) return;
  const knoppen=document.querySelectorAll('#wtScherm .optie');
  knoppen.forEach((b,pos)=>{ b.disabled=true; if(k.volg[pos]===0) b.classList.add('goed'); else if(k.volg[pos]===i) b.classList.add('fout') });
  wtVerwerk(i===0,'');
}
function wtVerwerk(goed,extra){
  const k=WT.rij[WT.i], e=k.e, st=wtStaat(), sl=e.w.toLowerCase(), oud=st[sl]?st[sl][0]:0; k.af=true;
  if(goed){ const v=Math.min(6,oud+(k.foutGehad?0:1)); st[sl]=[Math.max(1,v),wtDag()+WT_DAGEN[Math.max(1,v)]]; WT.goed++ }
  else { st[sl]=[1,wtDag()]; WT.fout++; if(!k.foutGehad){ k.foutGehad=true; WT.rij.push({e,nieuw:false,foutGehad:true}) } }
  try{ bewaar(false) }catch(x){}
  const fb=document.getElementById('wtFb');
  if(fb) fb.innerHTML=`<div class="fb ${goed?'goed':'fout'}">${goed?(extra||'✓ Goed!'):'✗ Nog niet.'} <span lang="en"><b>${esc(e.w)}</b></span> = ${esc(e.bet)}${e.zin?`<br><span class="klein" lang="en">${wtZin(e)}</span>`:''}${goed?'':'<br><span class="klein zacht">Dit woord komt zo nog een keer terug.</span>'}</div>
    <div class="voet"><button class="knop" id="wtVerder" onclick="wtVolgende()">${WT.i<WT.rij.length-1?'Volgende':'Klaar'}</button></div>`;
  try{ const v=document.getElementById('wtVerder'); if(v) v.focus() }catch(x){}
  if(!goed) try{ spreek(e.w) }catch(x){}
}
function wtVolgende(){ if(!WT) return; if(WT.i<WT.rij.length-1){ WT.i++; go('wtKaart') } else wtKlaar() }
function wtStoppen(){ WT=null; try{ bewaar() }catch(e){} go('woorden') }
function wtKlaar(){
  const g=WT.goed, f=WT.fout, nieuw=WT.rij.filter(x=>x.nieuw).length, min=Math.max(1,Math.round((Date.now()-WT.start)/60000));
  try{ S.tijd=(S.tijd||0)+min*60; bewaar(); event({t:'woorden',goed:g,fout:f,nieuw,min}) }catch(e){}
  WT=null;
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:#c8651a">Woorden leren</span><div class="cijfer vold">${g}</div><h2>${f?`${g} keer goed, ${f} keer nog niet.`:'Alles goed. Top!'}</h2>
   <p class="zacht">${nieuw?`${nieuw} nieuwe woorden geleerd. `:''}De woorden komen terug op het moment dat je ze bijna zou vergeten.</p>
   <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('woorden')">Naar de woordtrainer</button>${wtTeHerhalen().length||wtNieuweWoorden().length?`<button class="knop" onclick="wtStart()">Nog een ronde</button>`:''}</div></div></div>`});
}

// ===== Effectmeting: voormeting en nameting (zelfde opgavesoorten, andere opgaven) met rapportage =====
// De voormeting legt vast welke leerdoelen en welk niveau gemeten zijn; de nameting gebruikt precies dezelfde leerdoelen,
// met nieuwe opgaven. Zo zijn de twee metingen vergelijkbaar. Geen feedback tijdens de meting, wel een tijdslimiet.
const METING = {n:20, min:30, minDagen:28};
const metingStaat = () => S.meting||{};
function startMeting(soort){
  const m=metingStaat(); let niv, lds;
  if(soort==='Voormeting'){ niv=S.niv; lds=[]; domsVan(niv).forEach((d,_,ds)=>{ const l=shuffle(LDS.filter(x=>x.niv===niv&&x.dom===d.id&&!x.oefen&&(x.antw||x.opties))); for(let i=0;i<METING.n/ds.length&&l.length;i++) lds.push(l[i%l.length].id) }) }
  else { if(!m.voor){ melding('Maak eerst de voormeting.'); return } niv=m.voor.niv; lds=m.voor.lds }
  const items=lds.map(id=>{ let it=maakItem(id,{trede:3,bron:'toets'}); if(!['open','mc'].includes(it.vorm)) it=maakItem(id,{trede:3,vorm:VAST(it),bron:'toets'}); return it });
  SES={soort:'toets',meting:{id:soort.toLowerCase(),naam:soort,soort,lds},titel:soort+' · niveau '+niv,niv,herk:null,items:geenDrieMc(shuffle(items),'toets'),antw:[],res:[],i:0,n:items.length,start:Date.now(),eind:Date.now()+METING.min*60000*(extraTijd()?1.5:1)};
  toetsKlokStart(); volgendeItem();
}
function metingKlaar(t){
  const m=Object.assign({},metingStaat()); const reg={tijd:t.tijd,niv:t.niveau,totaal:t.totaal,per:t.perDomein,lds:SES.meting.lds};
  if(t.soort==='Voormeting') m.voor=reg; else m.na=reg; S.meting=m; bewaar();
  go('meting');
}
SCHERMEN.meting=function(){
  const m=metingStaat(), dagen=m.voor?Math.floor((Date.now()-m.voor.tijd)/864e5):0;
  const rij=(x,l)=>x?`<div class="minirij"><span>${l}</span>${balk(x.totaal,'var(--knop)')}<b>${x.totaal}%</b></div>`:'';
  return `<div class="wrap smal"><div class="top"><h1>Voor- en nameting</h1></div>
   <div class="kaart"><p style="margin-top:0">Met een voormeting en later een nameting zie je hoeveel je vooruit bent gegaan. Beide metingen hebben ${METING.n} opgaven van dezelfde soort (met andere opgaven) en duren maximaal ${Math.round(METING.min*(extraTijd()?1.5:1))} minuten. Tijdens de meting krijg je geen uitleg.</p>
    ${rij(m.voor,'Voormeting')}${rij(m.na,'Nameting')}
    ${m.voor&&m.na?`<p><b>${m.na.totaal-m.voor.totaal>=0?'+':''}${m.na.totaal-m.voor.totaal} procentpunt</b> ${m.na.totaal>m.voor.totaal?'vooruit. Goed gedaan!':m.na.totaal===m.voor.totaal?'gelijk gebleven.':'achteruit. Bespreek dit met je docent.'}</p>`:''}
    <div class="voet" style="justify-content:flex-start">
     ${!m.voor?`<button class="knop" onclick="startMeting('Voormeting')">Start voormeting (niveau ${S.niv})</button>`:
       `<button class="knop ${dagen<METING.minDagen?'zacht':''}" onclick="${dagen<METING.minDagen?`if(confirm('De voormeting is pas ${dagen} dagen geleden. Een nameting zegt meer na minstens ${METING.minDagen} dagen. Toch starten?'))`:''}startMeting('Nameting')">Start nameting (niveau ${m.voor.niv})</button>`}
     <button class="knop zacht" onclick="go('oefentoets')">Terug</button></div>
    ${m.voor?`<p class="zacht klein">Voormeting gemaakt op ${datumKort(m.voor.tijd)} (${dagen} dagen geleden).</p>`:''}</div></div>`;
};
// link vanaf het oefentoetsscherm
const _oefentoetsScherm=SCHERMEN.oefentoets;
SCHERMEN.oefentoets=function(){ return _oefentoetsScherm().replace(/<\/div>$/,`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Effectmeting</span><h2 style="margin:6px 0">Voor- en nameting</h2><p>Meet waar je nu staat, en kijk na een paar weken oefenen hoeveel je vooruit bent gegaan.</p><div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="go('meting')">Naar de voor- en nameting</button></div></div></div>`) };

// ----- docent: rapportage -----
async function docEffect(){
  if(DOC.data&&DOC.data.lokaal){ melding('De rapportage werkt alleen met de server.'); return }
  try{ DOC.effect=await api('effect',{docentcode:DOC.code,klas:DOC.klas}); go('docentEffect') }catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentEffect=function(){
  const e=DOC.effect||{leerlingen:[]}, s=e.stat; const f=x=>x==null?"–":nl(Math.round(x*10)/10);
  const oordeel=d=>d==null?'':d>=.8?'groot effect':d>=.5?'middelgroot effect':d>=.2?'klein effect':'geen aantoonbaar effect';
  return `<div class="wrap"><div class="top"><h1>Effectmeting${DOC.klas?' · '+esc(DOC.klas):''}</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button><button class="knop zacht klein" onclick="exportEffect()">CSV</button></div>
   <div class="kaart">${s?`<div class="statstrook"><div><span>Leerlingen met voor- én nameting</span><b>${s.n}</b></div><div><span>Gemiddeld bij voormeting</span><b>${f(s.voor)}%</b></div><div><span>Gemiddelde winst</span><b>${s.winst>=0?'+':''}${f(s.winst)} pp</b></div><div><span>Effectgrootte (d)</span><b>${s.d==null?'–':nl(Math.round(s.d*100)/100)}</b></div></div>
    <p>${s.beter} van de ${s.n} leerlingen gingen vooruit. ${s.d!=null?`Effectgrootte d = ${nl(Math.round(s.d*100)/100)}: <b>${oordeel(s.d)}</b> (gemiddelde winst gedeeld door de spreiding van de voormeting; vanaf 0,2 klein, 0,5 middelgroot, 0,8 groot). Ter vergelijking: een jaar gewoon taalonderwijs levert vaak al een effect van rond de 0,4 op, dus een groei is pas bijzonder als hij daar duidelijk boven ligt.`:''}</p>
    <p class="zacht klein">Let op: zonder vergelijkingsgroep laat dit de groei zien, niet alleen het effect van de app. Ook het opnieuw maken van dezelfde soort opgaven geeft al wat winst. Voor een pilot: laat een andere klas dezelfde metingen maken zonder de app, of vergelijk met de groei van vorig jaar.</p>`:'<p class="zacht">Nog geen leerlingen met zowel een voor- als een nameting.</p>'}</div>
   <div class="kaart tabelwrap" style="margin-top:14px"><table><thead><tr><th>Naam</th><th>Klas</th><th>Niveau</th><th>Voormeting</th><th>Nameting</th><th>Verschil</th></tr></thead><tbody>${e.leerlingen.map(l=>`<tr><td>${esc(l.naam)}</td><td>${esc(l.klas)}</td><td>${l.voor?l.voor.niveau:'–'}</td><td>${l.voor?l.voor.totaal+'% <span class="zacht klein">'+datumKort(l.voor.tijd)+'</span>':'–'}</td><td>${l.na?l.na.totaal+'% <span class="zacht klein">'+datumKort(l.na.tijd)+'</span>':'–'}</td><td>${l.voor&&l.na?`<b>${l.na.totaal-l.voor.totaal>=0?'+':''}${l.na.totaal-l.voor.totaal}</b>`:'–'}</td></tr>`).join('')||'<tr><td colspan="6" class="zacht">Nog geen metingen.</td></tr>'}</tbody></table></div></div>`;
};
function exportEffect(){
  const e=DOC.effect||{leerlingen:[]}; const r=[['Naam','Klas','Niveau','Voormeting %','Datum voor','Nameting %','Datum na','Verschil']].concat(e.leerlingen.map(l=>[l.naam,l.klas,l.voor?l.voor.niveau:'',l.voor?l.voor.totaal:'',l.voor?new Date(l.voor.tijd).toLocaleDateString('nl-NL'):'',l.na?l.na.totaal:'',l.na?new Date(l.na.tijd).toLocaleDateString('nl-NL'):'',l.voor&&l.na?l.na.totaal-l.voor.totaal:'']));
  const csv=r.map(x=>x.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'})); a.download='effectmeting.csv'; a.click();
}

// ===== Ontwikkelaarsmodus: alle niveaus open, elke opgave en elk vraagtype direct bekijken =====
// Ontgrendelen: Docent › inloggen met de docentcode (de server controleert die) › Ontwikkelaarsmodus,
// of met de master-ontwikkelaarscode (master.js): dan staat deze modus op dit apparaat meteen aan.
// Het ontwikkelaarsprofiel staat apart opgeslagen; het gewone leerlingaccount op dit apparaat blijft onaangeroerd.
// In deze modus gaat er niets naar de server: geen synchronisatie, geen foutenlog, niet in de vraagcontrole.
function devStaat(niv){ return Object.assign(nieuweStaat(),{naam:'Ontwikkelaar',klas:'klas 6 vwo',niv:niv||12,max:NIVEAUS.length,plaatsing:{niv:niv||12},ver:VER,dev:true}) }
function devAan(){
  if(!gsMaster()&&(!DOC.data||DOC.data.lokaal||!DOC.code)){ melding('Log eerst in met de docentcode.'); return }
  if(!devZetAan()){ melding('Opslaan lukt niet op dit apparaat.'); return }
  location.hash=''; location.reload();
}
function devZetAan(){ try{ localStorage.setItem(DEV_VLAG,'1'); if(!localStorage.getItem(DEV_VLAG+'-staat')) localStorage.setItem(DEV_VLAG+'-staat',JSON.stringify(devStaat(12))); return true }catch(e){ return false } }
// '0' = bewust uit; met de master-inlog gaat de modus dan niet vanzelf weer aan
function devUit(){ try{ localStorage.setItem(DEV_VLAG,'0') }catch(e){} location.hash=''; location.reload() }
function devVergrendel(){ if(!confirm('Master-inlog op dit apparaat uitzetten? Dat geldt voor al je apps op dit apparaat.')) return; gsMasterUit(); try{ localStorage.removeItem(DEV_VLAG) }catch(e){} location.hash=''; location.reload() }
// via de master-inlog aan, maar nog geen ontwikkelaarsprofiel: maak het aan
if(DEV){ try{ if(!localStorage.getItem(DEV_VLAG+'-staat')) devZetAan() }catch(e){} }
function devReset(){ if(!confirm('Voortgang van het ontwikkelaarsprofiel wissen?')) return; S=devStaat(S.niv||12); bewaar(false); melding('Voortgang gewist.'); go('dev') }
function devNiveau(n){ S.niv=n; S.max=NIVEAUS.length; bewaar(false); go('dev') }
function devKlas(k){ S.klas=k; bewaar(false); go('dev') }
const devVormen=ld=>[...new Set(vormen(ld).concat(ld.stappen?['faded1','faded2']:[]))];
function devItem(id,vorm){
  const ld=LD[id];
  SES={soort:'oefen',ctx:{modus:'ld',ld:id,niv:ld.niv},titel:'Ontwikkelaar · '+ld.naam,n:1,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(ld.niv,d.id))}};
  try{ toonItem(maakItem(id,{vorm,trede:vorm==='faded1'?1:vorm==='faded2'?2:3,bron:'oefen'})) }catch(e){ melding('Fout bij maken van '+id+'|'+vorm+': '+esc(e.message)) }
}
function devToets(){ startToets(S.niv) }
function devInstap(){ go('instapIntro'); startInstap() }
SCHERMEN.dev=function(){
  if(!DEV) return SCHERMEN.home();
  const n=S.niv, N=NIVEAUS[n-1];
  const lds=d=>LDS.filter(l=>l.niv===n&&l.dom===d.id);
  return `<div class="wrap"><div class="top"><h1>🛠 Ontwikkelaar</h1><span class="chip">Niets gaat naar de server</span></div>
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Niveau kiezen</span>
    <div class="devniv">${NIVEAUS.map((x,i)=>`<button class="${i+1===n?'aan':''}" onclick="devNiveau(${i+1})">${i+1}</button>`).join('')}</div>
    <p class="zacht" style="margin:8px 0 0">Niveau ${n}${N&&N.ref?' · '+esc(N.ref):''}${N&&N.titel?' · '+esc(N.titel):''}</p>
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap">
     <button class="knop" onclick="go('home')">Dashboard van niveau ${n}</button>
     <button class="knop zacht" onclick="devToets()">Niveautoets niveau ${n} starten</button>
     <button class="knop zacht" onclick="devInstap()">Instaptoets starten</button>
     <button class="knop zacht" onclick="startFit()">Woordflits</button>
    </div>
    <label class="label">Groep of klas (bepaalt waar de instaptoets begint)</label>${klasSelect('devKlasSel',S.klas)}
    <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="devKlas($('#devKlasSel').value)">Klas opslaan</button><button class="knop zacht klein" onclick="devReset()">Voortgang wissen</button><button class="knop zacht klein" onclick="devUit()">Ontwikkelaarsmodus verlaten</button>${gsMaster()?'<button class="knop zacht klein" onclick="devVergrendel()">Master-inlog uitzetten op dit apparaat</button>':''}</div></div>
   ${DOMEINEN.map(d=>`<div class="kaart" style="--k:${d.k};margin-top:14px"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · niveau ${n} · ${lds(d).length} leerdoelen</span>
    <table class="devtab">${lds(d).map(l=>`<tr><td><b>${esc(l.naam)}</b><br><small class="zacht">${esc(l.id)} · ${esc(subVan(l.dom,l.sub).naam)}</small></td><td>${devVormen(l).map(v=>`<button class="knop zacht klein" onclick="devItem('${l.id}','${v}')">${esc(TREDE_LABEL[v]||v)}</button>`).join(' ')}</td></tr>`).join('')}</table></div>`).join('')}
  </div>`;
};
// zichtbaar label en waarschuwing bij het vangnet
if(DEV){
  document.body.classList.add('devmodus');
  const _profiel=profiel; profiel=function(){ _profiel(); const p=$('#profiel'); if(p&&!p.querySelector('.devlabel')) p.insertAdjacentHTML('afterbegin','<button class="devlabel" onclick="go(\'dev\')">🛠 Ontwikkelaar</button>') };
  const _over=opgaveOverslaan; opgaveOverslaan=function(){ try{ melding('Vangnet: '+Q.it.ld+'|'+Q.it.vorm+' rendert niet goed en is overgeslagen.') }catch(e){} return _over() };
}

// Engels op Niveau © 2026 Op Niveau. Contactformulier en demofilmpje.
// Contact: het bericht gaat naar de eigen server (Code.gs, actie 'contact', tabblad Contact). Geen server of een oude
// server: dan opent het mailprogramma met het bericht al ingevuld (CONTACT_MAIL).
// Demofilm: een kort filmpje (demo/demo.mp4) in een venster boven de pagina, met ondertiteling (demo/ondertitels.vtt).
const CONTACT_APP = 'engels';
const CONTACT_MAIL = 'info@op-niveau.nl';
const DEMOFILM = null;   // nog geen demofilmpje voor Engels op Niveau: zet hier {src,poster,vtt,duur} zoals in Rekenen op Niveau
let contactStart = 0;

SCHERMEN.contact = function(){
  contactStart = Date.now();
  const rol = (S&&S.naam)?'leerling':'';
  const opt = (w,t)=>`<option value="${w}" ${w===rol?'selected':''}>${t}</option>`;
  return `<section class="foto held klein"><div class="in"><div><span class="eyebrow">Contact</span><h1>Stel je vraag</h1>
     <p>Een vraag over de app, een idee, of wilt u met uw school meedoen? Laat een bericht achter. U krijgt binnen een paar werkdagen antwoord per e-mail.</p></div></div></section>
   <div class="wrap" style="max-width:680px"><div class="kaart" id="contactKaart">
    <form id="contactForm" onsubmit="contactVerstuur(event)" novalidate>
     <label class="label" for="cRol">Ik ben</label>
     <select id="cRol">${opt('','Kies…')}${opt('ouder','Ouder of verzorger')}${opt('leerkracht','Leerkracht of docent')}${opt('schoolleiding','Schoolleiding of bestuur')}${opt('leerling','Leerling')}${opt('anders','Iets anders')}</select>
     <label class="label" for="cNaam">Naam</label><input type="text" id="cNaam" autocomplete="name" maxlength="60" value="${S&&S.naam?esc(S.naam):''}">
     <label class="label" for="cMail">E-mailadres <span class="zacht">(om u te antwoorden)</span></label><input type="email" id="cMail" autocomplete="email" maxlength="120" inputmode="email">
     <label class="label" for="cOnderwerp">Onderwerp</label><input type="text" id="cOnderwerp" maxlength="120">
     <label class="label" for="cBericht">Bericht</label><textarea id="cBericht" rows="6" maxlength="3000"></textarea>
     <div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Laat dit leeg <input type="text" id="cWebsite" tabindex="-1" autocomplete="off"></label></div>
     <p class="zacht klein" style="margin:12px 0 0">We gebruiken uw naam en e-mailadres alleen om dit bericht te beantwoorden. Na afhandeling worden ze binnen twaalf maanden gewist. Leerlingen: vraag het eerst aan je ouder of leerkracht.</p>
     <div class="voet"><button class="knop vol" id="cKnop" type="submit">Verstuur bericht</button></div>
    </form></div>
    <p class="mid zacht klein" style="margin-top:16px">Liever mailen? <a href="mailto:${CONTACT_MAIL}">${CONTACT_MAIL}</a></p>
    <p class="mid"><a href="#" onclick="go(S&&S.niv?'home':'welkom');return false">← Terug</a></p></div>${VOET()}`;
};

function contactMailto(v){
  const tekst = `${v.bericht}\n\n${v.naam}${v.rol?' ('+v.rol+')':''}`;
  return `mailto:${CONTACT_MAIL}?subject=${encodeURIComponent(v.onderwerp||'Vraag over '+'Engels op Niveau')}&body=${encodeURIComponent(tekst)}`;
}
async function contactVerstuur(e){
  if(e) e.preventDefault();
  const v = { rol:$('#cRol').value, naam:$('#cNaam').value.trim(), email:$('#cMail').value.trim(), onderwerp:$('#cOnderwerp').value.trim(), bericht:$('#cBericht').value.trim() };
  if(!v.rol){ melding('Kies wie u bent.'); return }
  if(v.naam.length<2){ melding('Vul uw naam in.'); return }
  if(!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v.email)){ melding('Vul een geldig e-mailadres in, dan kunnen we u antwoorden.'); return }
  if(v.bericht.length<5){ melding('Vul uw bericht in.'); return }
  const knop=$('#cKnop'); knop.disabled=true; knop.textContent='Bezig met versturen…';
  try{
    if(!DATA_ENDPOINT_URL) throw new Error('geen server');
    await api('contact', Object.assign({app:CONTACT_APP, website:$('#cWebsite').value, ms:Date.now()-contactStart}, v), DATA_ENDPOINT_URL);
    $('#contactKaart').innerHTML=`<div class="mid"><div class="groot">✉️</div><h2 style="margin-top:0">Bedankt voor uw bericht</h2>
      <p>We hebben het goed ontvangen en antwoorden zo snel mogelijk op <b>${esc(v.email)}</b>.</p>
      <div class="voet" style="justify-content:center"><button class="knop" onclick="go(S&&S.niv?'home':'welkom')">Terug naar de app</button></div></div>`;
  }catch(err){
    knop.disabled=false; knop.textContent='Verstuur bericht';
    if(/te veel/i.test(err.message||'')){ melding(esc(err.message),6000); return }
    if(/naam|e-mail|bericht/i.test(err.message||'')&&!/server|verbinding/i.test(err.message)){ melding(esc(err.message)); return }
    // geen verbinding of de server kent het contactformulier nog niet: via het mailprogramma
    $('#contactKaart').insertAdjacentHTML('beforeend',`<div class="fb hint" style="margin-top:16px"><b>Versturen lukte nu niet.</b><p>Stuur uw bericht dan per e-mail. Uw tekst staat er al in: <a href="${esc(contactMailto(v))}">open uw mailprogramma</a>, of mail naar ${CONTACT_MAIL}.</p></div>`);
  }
}

// ---------- demofilmpje ----------
function demoFilm(){
  if(!DEMOFILM||document.getElementById('filmVenster')) return;
  const d=document.createElement('div'); d.id='filmVenster'; d.className='filmvenster'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Demofilmpje: zo werkt het');
  d.innerHTML=`<div class="filmkader"><button class="filmsluit" onclick="demoFilmSluit()" aria-label="Sluiten">✕</button>
    <video id="demoVideo" controls playsinline preload="metadata" poster="${DEMOFILM.poster}"><source src="${DEMOFILM.src}" type="video/mp4"><track kind="captions" srclang="nl" label="Nederlands" src="${DEMOFILM.vtt}" default></video>
    <p class="filmonder">Noor uit groep 6 laat zien hoe ze oefent. Ondertiteling staat aan; zet hem uit met de knop in de speler.</p></div>`;
  d.addEventListener('click',e=>{ if(e.target===d) demoFilmSluit() });
  document.body.appendChild(d); document.addEventListener('keydown',demoFilmToets);
  const v=$('#demoVideo'); try{ v.play().catch(()=>{}) }catch(e){} v.focus();
}
function demoFilmToets(e){ if(e.key==='Escape') demoFilmSluit() }
function demoFilmSluit(){ const d=document.getElementById('filmVenster'); if(!d) return; try{ $('#demoVideo').pause() }catch(e){} d.remove(); document.removeEventListener('keydown',demoFilmToets) }
const demoFilmKnop=(licht)=>!DEMOFILM?'':`<button class="knop groot ${licht?'':'filmknop'}" onclick="demoFilm()" type="button">▶ Bekijk hoe het werkt <span style="opacity:.75;font-weight:600">(${DEMOFILM.duur})</span></button>`;

// ===== Voorpagina en inlogpagina =====
// engelsopniveau.nl opent met een gewone voorpagina: wat is het, voor wie, hoe ziet het eruit.
// Rechtsboven staat de knop Inloggen. Die opent de inlogpagina (#inloggen) met alle manieren om in te loggen.
// Leerlingen die al ingelogd zijn gaan meteen naar hun dashboard; een schoollink (/dekerkuil) opent meteen het inlogscherm van de school.
// Vaste opbouw van elke vakpagina (zelfde in Rekenen, Taal en Topo; keuze Sander 2-12, "format A"):
// kop zoals op-niveau.nl · hero · filmpje · wat oefent uw kind · zo werkt het (4 vaste kaarten) · zo ziet het eruit (6)
// · voor wie en welke niveaus · aan de slag (alles via op-niveau.nl) · ook Op Niveau (de andere vakken) · voettekst.
// Alleen het VP-blok hieronder verschilt per vak. Aanmelden, prijzen, inloggen, scholen, contact en privacy staan op op-niveau.nl.
const VP = {
  app: 'Engels op Niveau', vak: 'engels',
  basis: 'https://op-niveau.nl/',
  doelgroep: 'groep 3 tot en met 6 vwo',
  kop: 'Engels oefenen op precies het goede niveau',
  intro: 'Engels op Niveau groeit met uw kind mee, van de eerste Engelse woordjes in groep 3 tot het eindexamen vwo. Een korte instaptoets laat zien waar uw kind staat. Daarna oefent het luisteren, woordenschat, lezen, grammatica en spreken op het eigen niveau: uitdagend, maar niet te moeilijk. De uitleg let speciaal op waar Nederlandse kinderen over struikelen, zoals valse vrienden en de Nederlandse woordvolgorde.',
  usp: ['Groeit mee', 'Leren van fouten', 'Blijvend onthouden', 'Alles wordt voorgelezen'],
  onderdelen: [
    ['Luisteren en spreken', 'Alle Engelse zinnen worden voorgelezen met een Britse stem. Thuis kan uw kind ook hardop nazeggen met de microfoon.'],
    ['Woordenschat', 'Veelgebruikte woorden in een zin, met uitspraak. Tot en met groep 6 herkent uw kind de woorden; zelf Engels typen komt vanaf groep 7.'],
    ['Lezen', 'Engelse teksten op het eigen niveau, van een kaartje tot een examentekst, met vragen erbij. Vanaf groep 5.'],
    ['Grammatica en schrijven', 'Zinsbouw en werkwoordstijden met de regel in het Nederlands erbij, en korte teksten schrijven. Vanaf groep 5 door te kiezen en te slepen, vanaf groep 7 ook zelf schrijven.']
  ],
  werkt: [
    'Een korte instaptoets bepaalt waar uw kind begint. Gaat het goed, dan worden de opgaven moeilijker; gaat het mis, dan makkelijker. Een niveau is pas gehaald na een niveautoets.',
    'Na een fout ziet uw kind waarom het fout was, met de regel in het Nederlands en een voorbeeld. Meteen daarna volgt een vergelijkbare opgave.',
    'Wat uw kind beheerst, komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Fouten gaan naar de foutenbank en komen later opnieuw.',
    'Per onderdeel ziet uw kind hoe ver het is. De ERK-meter laat zien welk niveau het examen vraagt, en er zijn oefentoetsen in examenstijl.'
  ],
  schermen: [
    ['lezen', 'Engelse teksten lezen', 'Teksten op het eigen niveau, van een kaartje tot een examentekst, met vragen zoals op het examen.'],
    ['dashboard', 'Het eigen dashboard', 'Per onderdeel ziet uw kind hoe ver het is. De ERK-meter laat zien wat het eindexamen vraagt.'],
    ['uitleg', 'Uitleg bij een fout', 'Uw kind ziet waarom het fout was en welke regel erbij hoort. De fout komt later terug in de foutenbank.'],
    ['oefentoets', 'Oefentoetsen', 'Oefenen voor het eind van de basisschool en voor het examen vmbo, havo en vwo.'],
    ['ouders', 'Meekijken als ouder', 'Hoeveel er is geoefend, wat goed gaat en wat nog moeite kost, met een tip voor thuis.'],
    ['niveaus', 'Twaalf niveaus', 'Van de eerste woordjes in groep 3 tot het eindniveau van het vwo. Elk kind gaat in zijn eigen tempo omhoog.']
  ],
  niveaus: 'Twaalf niveaus, van de eerste Engelse woordjes in groep 3 tot het eindexamen vwo (ERK pre-A1 tot C1). In groep 3 en 4 luistert en spreekt uw kind alleen. In groep 5 en 6 komt lezen erbij, en zelf Engels typen komt vanaf groep 7. Met de dyslexiemodus wordt alles vanzelf voorgelezen en telt een kleine spelfout bij woordenschat niet mee. Uw kind begint op het niveau dat past, niet op het niveau van de klas.'
};
// De vier vakken, in dezelfde volgorde en met dezelfde tekst als op op-niveau.nl
const VP_VAKKEN = [
  ['rekenen', 'Rekenen op Niveau', 'Groep 3 tot en met 6 vwo', 'Getallen, verhoudingen, meten en meetkunde, verbanden.', 'https://rekenenopniveau.nl/'],
  ['taal', 'Taal op Niveau', 'Groep 3 tot en met 6 vwo', 'Lezen, woordenschat, spelling en grammatica, met voorleesknop.', 'https://taal-op-niveau.nl/'],
  ['topo', 'Topo op Niveau', 'Groep 4 tot en met de brugklas', 'Nederland, Europa en de wereld op een echte kaart.', 'https://topoopniveau.nl/'],
  ['typen', 'Typen op Niveau', 'Groep 5 tot volwassen', 'Blind typen met tien vingers, tot het typdiploma.', 'https://typenopniveau.nl/']
];
// Vier vaste kaarten "Zo werkt het" (koppen en iconen zijn in elk vak gelijk)
const VP_WERKT = [
  ['Groeit met uw kind mee', '<path d="M4 18h4v-4h4v-4h4V6h4"/><path d="M16 6h4v4"/>'],
  ['Leren van fouten', '<path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/><path d="M9.5 19h5M10.5 21.5h3"/>'],
  ['Blijvend onthouden', '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/>'],
  ['Zelf zien dat je groeit', '<path d="M4 20h16"/><path d="M7 16v-3M12 16V9M17 16V5"/>']
];
const vpIcoon = d => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const vpSchool = () => typeof SCHOOL !== 'undefined' && !!SCHOOL;
// de terugknop van de browser regelt terug.js
const vpNaarInloggen = () => go('inloggen');
const vpNaarVoorpagina = () => go('welkom');
// menu bovenaan (zoals op op-niveau.nl): springt naar een blok op de voorpagina
function vpNaar(id) {
  if (scherm !== 'welkom') go('welkom');
  const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Slimme Start: een kwartier oefenen dat de app zelf kiest, op het startscherm van Op Niveau (op-niveau.nl/app en de app)
function vpSlim() {
  const vak = VP.app.replace(' op Niveau', ''), typen = VP.vak === 'typen';
  return `<div class="kaart vpslim"><div class="vpslimkop"><span class="vpslimic" aria-hidden="true"><svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M20 22V14M20 22l6 4M15 4h10" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></span>
     <div><span class="eyebrow vpslimey">Nieuw</span><h3>Slimme Start: de app kiest wat uw kind oefent</h3></div></div>
     <p>Met Slimme Start kiest de app zelf wat uw kind het beste kan oefenen. Uw kind oefent ${typen ? 'met de toetsen die nog lastig zijn' : 'met vragen die het bijna kan, en met vragen die het eerder fout had'}. Een klokje laat zien hoeveel minuten er nog over zijn.</p>
     <ul><li><b>Slimme Start bij ${esc(vak)}:</b> 15 minuten oefenen in dit vak.</li>
      <li><b>Slimme Start voor alle vakken:</b> 20 minuten. Eerst 10 minuten herhalen in het vak waar het meeste klaarstaat om te herhalen, daarna 10 minuten nieuwe stof in een ander vak.</li>
      <li><b>Niveau en voortgang:</b> op het startscherm ziet uw kind per vak het niveau (van 1 tot 12), hoeveel procent het al op weg is naar het volgende niveau, en per onderdeel een cirkel die zich vult.</li></ul>
     <p class="klein zacht">U vindt Slimme Start op het startscherm van Op Niveau: <a href="https://op-niveau.nl/app/">op-niveau.nl/app</a>.</p></div>`;
}

SCHERMEN.welkom = function () {
  if (vpSchool() && !(S && S.naam)) return SCHERMEN.pilotWelkom();
  const ladder = NIVEAUS.map(x => `<li><b>${x.n}</b><span>${esc(x.ref)}</span></li>`).join('');
  const B = VP.basis;
  return `<section class="foto held vpheld" style="${foto('start', 1800)}"><div class="in"><div>
    <span class="eyebrow">${esc(VP.app)} · ${esc(VP.doelgroep)}</span>
    <h1>${esc(VP.kop)}</h1>
    <p>${esc(VP.intro)}</p>
    <div class="heldknoppen"><a class="knop groot vpactie" href="${B}account.html?aanmelden=1">Probeer 7 dagen gratis</a><a class="knop groot demoknop" href="https://op-niveau.nl/demo/?vak=${VP.vak}">Probeer een paar vragen</a>${VP.film ? `<button class="knop groot filmknop paarsknop" type="button" onclick="vpNaar('filmpje')">▶ Bekijk het filmpje</button>` : ''}</div>
    <ul class="usp">${VP.usp.map(u => `<li>${esc(u)}</li>`).join('')}</ul></div></div></section>
   <main class="vp">
   ${VP.film ? `<section class="vpblok" id="filmpje"><div class="vpin vpfilmblok">
    <span class="eyebrow vpey">Het filmpje</span>
    <h2>Zo werkt ${esc(VP.app)}</h2>
    <figure class="kaart vpvideo"><video controls playsinline preload="metadata" poster="${VP.film.poster}"><source src="${VP.film.src}" type="video/mp4"></video><figcaption>${esc(VP.film.tekst)}</figcaption></figure>
   </div></section>` : ''}
   <section class="vpblok vpgrijs"><div class="vpin">
    <span class="eyebrow vpey">Wat oefent uw kind?</span>
    <h2>${VP.onderdelen.length === 3 ? 'Drie' : 'Vier'} onderdelen</h2>
    <div class="vponderdelen">${VP.onderdelen.map(([t, x]) => `<div class="kaart vponderdeel"><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('')}</div>
   </div></section>
   <section class="vpblok" id="zo-werkt-het"><div class="vpin">
    <span class="eyebrow vpey">Zo werkt het</span>
    <h2>Elke app werkt op dezelfde slimme manier</h2>
    <div class="vpkenmerken">${VP_WERKT.map(([t, ic], i) => `<div class="kaart vpkenmerk"><span class="vpicoon">${vpIcoon(ic)}</span><h3>${esc(t)}</h3><p>${esc(VP.werkt[i])}</p></div>`).join('')}</div>
    ${vpSlim()}
   </div></section>
   <section class="vpblok vpgrijs" id="zo-ziet-het-eruit"><div class="vpin">
    <span class="eyebrow vpey">Zo ziet het eruit</span>
    <h2>Een kijkje in de app</h2>
    <div class="vpschermen">${VP.schermen.map(([f, t, x], i) => `<figure class="kaart"><img src="voorpagina/${f}.jpg" alt="${esc(t)}" loading="lazy" width="960" height="640"><figcaption><b>${i + 1}. ${esc(t)}</b>${esc(x)}</figcaption></figure>`).join('')}</div>
   </div></section>
   <section class="vpblok"><div class="vpin">
    <span class="eyebrow vpey">Voor wie en welke niveaus?</span>
    <h2>Van ${esc(VP.doelgroep)}</h2>
    <p class="vplead">${esc(VP.niveaus)}</p>
    <ol class="vpladder" aria-label="De twaalf niveaus">${ladder}</ol>
   </div></section>
   <section class="vpblok vpgrijs" id="aan-de-slag"><div class="vpin">
    <div class="kaart vpstartblok"><div><span class="eyebrow vpey">Aan de slag</span><h2>Probeer 7 dagen gratis</h2>
     <p>U regelt alles op op-niveau.nl: een ouderaccount maken, een of meer apps kiezen en uw kind toevoegen. De eerste 7 dagen zijn gratis. Alle prijzen vindt u op op-niveau.nl. Uw kind heeft geen e-mailadres of wachtwoord nodig: na het inloggen koppelt u het apparaat met een QR-code of link.</p></div>
     <div class="vprij"><a class="knop vpactie" href="${B}account.html?aanmelden=1">Aanmelden</a><a class="knop zacht" href="${B}prijzen.html">Prijzen</a><a class="knop zacht" href="${B}account.html">Inloggen</a></div></div>
   </div></section>
   <section class="vpblok"><div class="vpin">
    <span class="eyebrow vpey">Ook Op Niveau</span>
    <h2>Combineer met een andere app</h2>
    <div class="vpzussen">${VP_VAKKEN.filter(v => v[0] !== VP.vak).map(([k, n, g, x, u]) => `<a class="kaart vpzuskaart" data-vak="${k}" href="${u}"><span class="eyebrow">${esc(g)}</span><h3>${esc(n)}</h3><p>${esc(x)}</p><b>Meer over ${esc(n.replace(' op Niveau', ''))} →</b></a>`).join('')}</div>
    <div class="kaart vpstart"><div><h3>Al een account?</h3><p class="zacht">Log in op op-niveau.nl. Daar koppelt u ook de iPad of laptop van uw kind, met een QR-code of link.</p></div><a class="knop" href="${VP.basis}account.html">Inloggen</a></div>
    ${installLink()}
   </div></section></main>${VOET()}`;
};

// Inlogpagina: alle manieren om binnen te komen op één plek.
SCHERMEN.inloggen = function () {
  if (vpSchool() && !(S && S.naam)) return SCHERMEN.pilotWelkom();
  if (location.hash === '#school') window.VP_SCHOOLINLOG = true;
  if (!window.VP_SCHOOLINLOG && typeof GEZIN !== 'undefined' && GEZIN.url) return `<div class="wrap vpinlog" style="max-width:640px">
   <p class="vpterug"><a href="#" onclick="vpNaarVoorpagina();return false">← Terug naar de voorpagina</a></p>
   <h1>Inloggen</h1>
   <div class="kaart"><h3 style="margin-top:0">Met een ouderaccount</h3>
    <p>Uw ouderaccount regelt u op op-niveau.nl. Daar koppelt u ook dit apparaat: scan de QR-code of open de koppellink op dit apparaat. Dan gaat ${esc(typeof INST_APP !== 'undefined' ? INST_APP : 'de app')} vanzelf open.</p>
    <div class="vprij"><a class="knop" href="${VP.basis}account.html">Inloggen op op-niveau.nl</a><a class="knop zacht" href="${VP.basis}account.html?aanmelden=1">Aanmelden</a></div>
    <p class="klein zacht" style="margin-bottom:0">Heb je een koppelcode gekregen? <a href="#" onclick="go('gezinKoppel');return false">Typ hem hier in</a>.</p></div>
   ${installLink()}</div>${VOET()}`;
  const tegel = (ey, t, x, knop, actie) => `<div class="kaart vptegel"><span class="eyebrow vpey">${ey}</span><h3>${t}</h3><p class="zacht">${x}</p><button class="knop vol" onclick="${actie}">${knop}</button></div>`;
  const tegels = [
    typeof PILOTS !== 'undefined' ? tegel('School', 'Ik heb een kaartje van school', 'Log in met de code op je kaartje.', 'Inloggen met kaartje', "go('pilotWelkom')") : '',
    typeof GEZIN !== 'undefined' && GEZIN.url ? tegel('Thuis', 'Thuis met een ouderaccount', 'Je ouder stuurt je een koppellink van op-niveau.nl. Open die op dit apparaat, of typ hier de code.', 'Koppel dit apparaat', "go('gezinKoppel')") : ''
  ].filter(Boolean);
  return `<div class="wrap vpinlog" style="max-width:1000px">
   <p class="vpterug"><a href="#" onclick="vpNaarVoorpagina();return false">← Terug naar de voorpagina</a></p>
   <h1>Inloggen</h1><p class="zacht vplead">Kies hoe je wilt inloggen.</p>
   ${tegels.length ? `<div class="vptegels">${tegels.join('')}</div>` : ''}
   <div class="welkom-grid" id="aanmelden" style="margin-top:22px">
   ${serverModus() ? `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Terugkomen</span><h3 style="margin:6px 0 0">Ik heb al een account</h3>
    <p class="zacht" style="margin:6px 0 0;font-size:15px">Nieuw apparaat, of de app opnieuw geopend? Vul je leerling-ID en herstelcode in. Je voortgang komt terug.</p>
    <label class="label" for="hId">Leerling-ID</label><input type="text" id="hId" autocapitalize="characters" placeholder="bijv. K1-K7QM">
    <label class="label" for="hCode">Herstelcode (6 cijfers)</label><input type="text" id="hCode" inputmode="numeric" maxlength="6" onkeydown="if(event.key==='Enter')herstelAccount()">
    <div class="voet"><button class="knop vol" onclick="herstelAccount()">Herstel mijn voortgang</button></div></div>` :
    typeof SCHOOL_AAN !== 'undefined' && SCHOOL_AAN ? schoolKaartHtml() : `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Op school</span><h3 style="margin:6px 0 0">Engels op Niveau voor scholen</h3><p class="zacht" style="margin:6px 0 0;font-size:15px">Schoolaccounts en het docentendashboard voor Engels komen binnenkort. Wil uw school meedoen? <a href="#contact" onclick="go('contact');return false">Neem contact op</a>. Thuis oefenen kan nu al met een ouderaccount. Hiernaast kun je de app proberen; je voortgang blijft dan alleen op dit apparaat.</p></div>`}
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Eerste keer</span><h3 style="margin:6px 0 0">Ik ben nieuw</h3>
    <label class="label" for="wNaam">Je voor- en achternaam</label><input type="text" id="wNaam" autocomplete="name">
    <label class="label" for="wKlas">Je groep of klas</label>${klasSelect('wKlas')}
    ${serverModus() ? `<label class="label" for="wCode">Inschrijfcode</label><input type="text" id="wCode" autocomplete="off" autocapitalize="characters">
    <p class="zacht" style="margin:6px 0 0;font-size:14px">Een nieuw account maken kan alleen met een inschrijfcode. Die krijg je van je leerkracht. Thuis oefenen? Dan maakt je ouder een <a href="${VP.basis}">ouderaccount</a>.</p>` : ''}
    <div class="voet"><button class="knop zacht vol" id="wMaak" onclick="nieuwAccount()">Account maken</button></div></div></div>
   <p class="mid zacht" style="margin-top:22px">Ben je leerkracht? <a href="#" onclick="go('docentLogin');return false">Log hier in als docent</a>.</p>
   ${installLink()}</div>${VOET()}`;
};

// Kop en hero van de voorpagina als één vlak (zoals op op-niveau.nl): de hoogtes gaan naar CSS, zodat raster en kleurverloop doorlopen.
function vpNaad() {
  const k = document.querySelector('.topnav'), h = document.querySelector('.vpheld');
  if (!k || !h) { document.body.classList.remove('vpnaad'); return; }
  document.body.style.setProperty('--kopH', k.offsetHeight + 'px');
  document.body.style.setProperty('--heldH', h.offsetHeight + 'px');
  document.body.classList.add('vpnaad');
}
(function () {
  const app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(vpNaad).observe(app, { childList: true });
  window.addEventListener('resize', vpNaad);
  const k = document.querySelector('.topnav');
  if (window.ResizeObserver) { const ro = new ResizeObserver(vpNaad); if (k) ro.observe(k); if (app) ro.observe(app); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(vpNaad);
})();

// ===== Engels op Niveau: spreken met de microfoon (vorm 'zeg') en de ERK-meter per vaardigheid =====
// Spreken: de leerling hoort een Engelse zin of woord, drukt op de microfoon en zegt het na (of geeft antwoord).
// De spraakherkenning van de browser (Chrome, Edge, Safari) zet het gesprokene om in tekst; de app vergelijkt die tekst
// met wat er gezegd moest worden. Let op privacy: in Chrome gaat de audio naar de spraakdienst van Google.
// Daarom (besluit 2-12-2026): thuis staat de microfoon aan, op school staat hij uit tot de school hem aanzet
// (klasinstelling 'microfoon' in het docentendashboard). De leerling kan hem zelf altijd uitzetten.
// Zonder microfoon krijgt de leerling hetzelfde leerdoel als meerkeuze (wat betekent het / wat zeg je terug).
const Spraak = (typeof window!=='undefined')&&(window.SpeechRecognition||window.webkitSpeechRecognition)||null;
const spraakKan = () => !!Spraak;
function micToegestaan(){
  if(typeof S==='undefined'||!S) return false;
  if(S.micUit) return false;                                         // leerling of ouder zette hem uit
  if(S.klasinst&&S.klasinst.microfoon!==undefined) return !!S.klasinst.microfoon;   // de school beslist
  if(S.gezin||S.demo||!S.id||DEV) return true;                      // thuis (ouderaccount), demo, testmodus: aan
  return false;                                                      // schoolaccount zonder instelling: uit
}
const micAan = () => spraakKan()&&micToegestaan();
function zetMic(aan){ S.micUit=!aan; bewaar(false); melding(aan?'Spreken met de microfoon staat aan.':'Spreken met de microfoon staat uit. Je krijgt dezelfde opgaven als meerkeuze.'); if(scherm==='account') go('account') }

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
    const g=$('#zegGehoord'); if(g) g.textContent='Ik hoorde: "'+Q.zegTekst+'"'; if(st) st.textContent='Klopt dit? Kies Zeker of Gok. Of druk nog een keer op de microfoon.' };
  r.onerror=e=>{ if(st) st.textContent=e.error==='not-allowed'||e.error==='service-not-allowed'?'De microfoon mag niet gebruikt worden. Kies "Ik kan nu niet praten".':e.error==='no-speech'?'Ik hoorde niets. Probeer het nog een keer, iets harder.':'Dat lukte niet. Probeer het nog een keer.';
    if(e.error==='not-allowed'||e.error==='service-not-allowed'){ S.micUit=true; bewaar(false) } };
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
  const goed=beste>=ZEG_GRENS-1e-9;
  if(goed){ S.zegGoed=(S.zegGoed||0)+1 }
  return {goed,gegeven:Q.zegTekst,juist:z.doel,fb:goed?'':`Ik hoorde "${esc(Q.zegTekst)}". Het moest zijn: <b lang="en">${esc(z.doel)}</b>. Luister nog een keer en let op elk woord.`,mis:goed?'':'uitspraak'};
};

// ----- ERK-meter: per vaardigheid het geschatte ERK-niveau en het doel van de eigen leerweg -----
const ERK_VOLGORDE = ['pre-A1','A1−','A1','A1+','A2−','A2','A2+','B1','B1+','B2','B2+','C1'];
// geschat niveau in een domein: het hoogste niveau (tot en met het huidige) waarop het domein beheerst is (80%) of een diploma heeft
function domNiveauSchatting(dom){
  if(!S||!S.niv) return 0; let best=0;
  for(let n=1;n<=Math.max(S.niv,S.max||0);n++){ const d=DOM[dom]; if(n<(d.vanaf||1)) continue; if(S.diplomas[n]||domB(n,dom)>=DREMPEL) best=n }
  if(!best&&S.plaatsing&&S.plaatsing.profiel&&S.plaatsing.profiel[dom]) best=Math.max(0,S.plaatsing.profiel[dom]-1);
  return best;
}
function erkVanNiveau(n){ return n<=0?'–':NIVEAUS[Math.min(12,n)-1].erk }
function leerwegVan(klas){ const t=schooltypeVan(klas); return t?t.id:'basisschool' }
function erkKaart(){
  try{
    const lw=leerwegVan(S.klas), doel=ERK_DOEL[lw]; const t=schooltypeVan(S.klas);
    const rijen=ERK_VAARDIGHEDEN.map(v=>{ const n=domNiveauSchatting(v.dom); const dn=ERK_NIV[doel[v.id]]||12; const p=Math.max(0,Math.min(100,Math.round(100*n/dn)));
      return `<div class="minirij erkrij" title="${esc(v.naam)}: nu ${erkVanNiveau(n)}, doel ${doel[v.id]}"><span>${esc(v.naam)}</span>${balk(p,DOM[v.dom].k)}<b>${erkVanNiveau(n)}<small> / ${doel[v.id]}</small></b></div>` }).join('');
    return `<div class="kaart"><h3 class="kaartkop">ERK-meter</h3><p class="zacht klein" style="margin:0 0 8px">Waar je nu staat en wat ${t?'het eindexamen '+esc(t.naam):'de basisschool'} vraagt (doel achter de streep).</p>${rijen}<p class="zacht klein" style="margin:8px 0 0">Een schatting op basis van je oefenresultaten, geen officiële uitslag.</p></div>`;
  }catch(e){ return '' }
}

// ===== Terugknop van de browser en de telefoon =====
// Elk scherm krijgt een eigen plek in de geschiedenis van de browser. Zo werkt de gewone terugknop (laptop, telefoon,
// swipe) overal, en hoeft niemand op "← Terug" te drukken. Het adres blijft gewoon (alleen de inlogpagina heeft #inloggen).
let _terugBezig = false;
const TIJDELIJK = ['quiz', 'code'];                                     // hier ga je met "terug" niet opnieuw naartoe
const VOOR_INLOG = ['welkom', 'inloggen', 'pilotWelkom', 'gezinKoppel']; // na inloggen niet meer terug naar het inlogscherm
const schermUrl = naam => location.pathname + location.search + (naam === 'inloggen' ? '#inloggen' : '');
function geschiedenis(naam, p) {
  if (_terugBezig) return;
  const st = history.state, eigen = st && st.opniveau, url = schermUrl(naam);
  let data; try { data = JSON.parse(JSON.stringify(p || {})) } catch (e) { data = {} }
  const nieuw = { opniveau: 1, s: naam, p: data };
  try {
    if (!eigen || st.s === naam) history.replaceState(nieuw, '', url);   // eerste scherm, of hetzelfde scherm opnieuw getekend
    else history.pushState(nieuw, '', url);
  } catch (e) {}
}
window.addEventListener('popstate', e => {
  const st = e.state, ingelogd = !!(S && S.naam);
  if (!(st && st.opniveau) && location.hash && location.hash !== '#inloggen') return;   // de app zet zelf een #adres (bijv. #docent vlak voor herladen)
  // midden in een toets of instaptoets: eerst vragen; bij "nee" blijft de leerling waar hij was
  if (scherm === 'quiz' && typeof oefenActief !== 'undefined' && oefenActief && typeof SES !== 'undefined' && SES && (SES.soort === 'toets' || SES.soort === 'instap')) {
    if (!confirm(SES.soort === 'toets' ? 'Wil je stoppen met de toets? Je antwoorden tellen dan niet.' : 'Wil je stoppen met de instaptoets? Je kunt hem later opnieuw starten.')) {
      try { history.pushState({ opniveau: 1, s: 'quiz', p: {} }, '', schermUrl('quiz')) } catch (x) {}
      return;
    }
  }
  if (scherm === 'quiz') { try { bewaar() } catch (x) {} }
  let doel = st && st.opniveau ? st.s : (location.hash === '#inloggen' ? 'inloggen' : (ingelogd ? 'home' : 'welkom'));
  if (TIJDELIJK.includes(doel)) { history.back(); return }                 // een afgelopen oefenronde sla je over
  if (ingelogd && VOOR_INLOG.includes(doel)) doel = 'home';
  if (!ingelogd && !VOOR_INLOG.concat(['contact', 'installeren', 'docentLogin', 'pilotInfo', 'docent', 'docentLeerling', 'docentAnalyse', 'docentEffect', 'docentStem', 'werkbladen', 'codekaarten', 'iepInvoer', 'dev']).includes(doel)) doel = 'welkom';
  if (doel === 'home' && ingelogd && typeof KLASSEN !== 'undefined' && !S.niv) doel = 'instapIntro';
  _terugBezig = true;
  try { go(doel, (st && st.opniveau && st.s === doel && st.p) || {}) } finally { _terugBezig = false }
  try { const nu = history.state; if (!nu || !nu.opniveau || nu.s !== scherm) history.replaceState({ opniveau: 1, s: scherm, p: param || {} }, '', schermUrl(scherm)) } catch (x) {}
});

// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// n = niveau (1 t/m 12), p = hoe ver op weg in dat niveau (gemiddelde van de domeinen), d = procent per domein.
const OPN_VAK = {
  id: 'engels', naam: 'Engels',
  voortgang() {
    if (typeof S === 'undefined' || !S || !S.niv) return null;
    // Engels: Lezen en Grammatica beginnen pas op niveau 3. d heeft altijd 5 getallen (K, W, L, G, M);
    // p telt alleen de domeinen die op dit niveau meedoen.
    const d = DOMEINEN.map(x => domB(S.niv, x.id)), actief = domsVan(S.niv).map(x => domB(S.niv, x.id));
    return { n: S.niv, p: actief.reduce((a, b) => a + b, 0) / (actief.length || 1), d, h: this.teHerhalen() };
  },
  // h = hoeveel er klaarstaat om te herhalen: herhalingen die op tijd terug moeten komen + fouten uit de foutenbank
  teHerhalen() { return onderhoudDue().length + fbDue().length; },
  slim() { if (S && S.niv) startOefen({ modus: 'slim' }); },
  // Slimme Start deel 1 (herhalen): eerst wat op tijd terug moet komen, dan de foutenbank; is er niets, dan gewoon slim oefenen
  herhaal() { if (!S || !S.niv) return; startOefen({ modus: onderhoudDue().length ? 'herhaal' : fbDue().length ? 'fouten' : 'slim' }); },
  // Gratis instaptoets in de app (zie opnapp.js): een anonieme toestand op dit apparaat ('Gast', demo: er gaat niets naar
  // de server), groep of klas kiezen, de instaptoets, daarna dicht. Uitslag: niveau en per domein het niveau van de plaatsing.
  test: {
    uitslagScherm: 'uitslag',
    heeftAccount() { return !!(S && !S.opnTest && (S.gezin || S.pilot || S.code || (S.id && S.naam))); },
    isTest() { return !!(S && S.opnTest); },
    start() { S = nieuweStaat(); Object.assign(S, { id: 'TEST-' + Math.random().toString(36).slice(2, 6).toUpperCase(), naam: 'Gast', demo: true, opnTest: true }); bewaar(false); go('klasKiezen'); },
    klaar() { return !!(S && S.opnTest && S.niv); },
    mag(scherm) { return ['klasKiezen', 'instapIntro', 'quiz', 'uitslag'].includes(scherm) || (scherm === 'home' && !S.niv && !!S.klas); },
    uitslag() { const pr = (S.plaatsing && S.plaatsing.profiel) || {}; return { n: S.niv, delen: domsVan(S.niv).map(d => [d.naam, pr[d.id] || S.niv]) }; }
  }
};

// Leerlingdossier: dezelfde getallen gaan bij het opslaan mee naar de server (alleen getallen, geen naam), zodat het
// startscherm, het ouderportaal en de leerkracht alle vakken samen kunnen laten zien. od = aantal oefendagen (5 min of meer).
function opnDossierVak() {
  try {
    const v = OPN_VAK.voortgang(); if (!v || !v.n) return null;
    const dag = (typeof S !== 'undefined' && S && S.dag) || {};
    return { n: v.n, p: Math.round(v.p || 0), d: (v.d || []).map(x => Math.round(x || 0)), h: v.h || 0, od: Object.values(dag).filter(s => s >= 300).length };
  } catch (e) { return null; }
}
