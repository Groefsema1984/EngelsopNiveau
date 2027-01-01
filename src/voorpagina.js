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
    ['Luisteren en spreken', 'Alle Engelse zinnen worden voorgelezen met een Britse stem. In de luistertoetsen hoort uw kind ook Amerikaans-, Australisch- en Indiaas-Engels. Thuis kan uw kind ook hardop nazeggen met de microfoon.'],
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
  // Zo werken de vragen (Sander 11-12): per vraagsoort een schermafbeelding, gemaakt met tools/vraagschermen.js
  vragen: [
    ['vraag-luisteren', 'Luisteren met plaatjes (groep 3 en 4)', 'Uw kind hoort een Engelse zin en tikt het plaatje aan dat erbij past. Er staat nog geen Engels in beeld.'],
    ['vraag-letters', 'Letters in de goede volgorde (groep 5 en 6)', 'Uw kind maakt het Engelse woord zelf, zonder te typen: het tikt de letters in de goede volgorde aan.'],
    ['vraag-koppelen', 'Koppelen', 'Uw kind koppelt wat iemand zegt aan een goed antwoord, of een Engels woord aan de betekenis.'],
    ['vraag-fout', 'Tik de fout aan', 'In een Engelse zin staat één fout. Uw kind zoekt hem en tikt hem aan. Daarna volgt de regel in het Nederlands.'],
    ['vraag-bouwen', 'Zinnen bouwen', 'Uw kind zet stukjes van een zin in de goede volgorde en oefent zo de Engelse woordvolgorde.'],
    ['vraag-dictee', 'Luisteren en invullen (vanaf groep 7)', 'Uw kind hoort een Engelse zin en typt het woord dat op de open plek hoort.'],
    ['vraag-citeren', 'Citeren uit de tekst (havo en vwo)', 'Zoals op het eindexamen: uw kind zoekt in de tekst de woorden die het antwoord geven.'],
    ['vraag-spreken', 'Spreekkaarten', 'Uw kind beantwoordt vragen hardop, neemt zichzelf op en luistert terug. De opname blijft op het apparaat.'],
    ['vraag-schrijven', 'Schrijven en vergelijken', 'Uw kind schrijft eerst zelf een antwoord. Daarna vergelijkt het drie voorbeelden, kiest het beste en ziet waarom de andere minder goed zijn.']
  ],
  niveaus: 'Twaalf niveaus, van de eerste Engelse woordjes in groep 3 tot het eindexamen vwo (ERK pre-A1 tot C1). In groep 3 en 4 luistert en spreekt uw kind alleen. In groep 5 en 6 komt lezen erbij, en zelf Engels typen komt vanaf groep 7. Met de dyslexiemodus wordt alles vanzelf voorgelezen en telt een kleine spelfout bij woordenschat niet mee. Uw kind begint op het niveau dat past, niet op het niveau van de klas.'
};
// Alle tien vakken, in dezelfde volgorde en met dezelfde tekst als op op-niveau.nl
const VP_VAKKEN = [
  ['rekenen', 'Rekenen op Niveau', 'Groep 3 tot en met 6 vwo', 'Getallen, verhoudingen, meten en meetkunde, verbanden.', 'https://rekenenopniveau.nl/'],
  ['taal', 'Taal op Niveau', 'Groep 3 tot en met 6 vwo', 'Lezen, woordenschat, spelling en grammatica, met voorleesknop.', 'https://taal-op-niveau.nl/'],
  ['topo', 'Topo op Niveau', 'Groep 4 tot en met de brugklas', 'Nederland, Europa en de wereld op een echte kaart.', 'https://topoopniveau.nl/'],
  ['engels', 'Engels op Niveau', 'Groep 3 tot en met 6 vwo', 'Woorden, grammatica, lezen en luisteren, met een Britse voorleesstem.', 'https://engelsopniveau.nl/'],
  ['lezen', 'Begrijpend Lezen op Niveau', 'Groep 3 tot en met 6 vwo', 'Teksten begrijpen met vaste leesstrategieën, stap voor stap.', 'https://op-niveau.nl/begrijpend-lezen/uitleg/'],
  ['natuur', 'Natuur & Techniek op Niveau', 'Groep 3 tot en met klas 3', 'Planten, dieren, het lichaam, techniek en proefjes om zelf te doen.', 'https://natuurentechniekopniveau.nl/uitleg/'],
  ['burgerschap', 'Burgerschap op Niveau', 'Groep 3 tot en met 6 vwo', 'Samenleven, democratie, rechten en mediawijsheid.', 'https://burgerschapopniveau.nl/uitleg/'],
  ['geschiedenis', 'Geschiedenis op Niveau', 'Groep 5 tot en met klas 3', 'De tien tijdvakken en de canon, met tijdlijnen en bronnen.', 'https://geschiedenisopniveau.nl/uitleg/'],
  ['verkeer', 'Verkeer op Niveau', 'Groep 3 tot en met klas 4', 'Borden, voorrang en veilig fietsen, tot verkeersexamen en brommertheorie.', 'https://verkeeropniveau.nl/uitleg/'],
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
   ${VP.vragen ? `<section class="vpblok" id="vraagsoorten"><div class="vpin">
    <span class="eyebrow vpey">Zo werken de vragen</span>
    <h2>Niet alleen kiezen, ook zelf doen</h2>
    <p class="vplead">Uw kind oefent met veel soorten vragen. Zo wisselt het af en onthoudt het de stof beter. Hieronder ziet u ze allemaal.</p>
    <div class="vpschermen">${VP.vragen.map(([f, t, x]) => `<figure class="kaart"><img src="voorpagina/${f}.jpg" alt="${esc(t)}" loading="lazy" width="960" height="640"><figcaption><b>${esc(t)}</b>${esc(x)}</figcaption></figure>`).join('')}</div>
   </div></section>` : ''}
   <section class="vpblok"><div class="vpin">
    <span class="eyebrow vpey">Voor wie en welke niveaus?</span>
    <h2>Van ${esc(VP.doelgroep)}</h2>
    <p class="vplead">${esc(VP.niveaus)}</p>
    <ol class="vpladder" aria-label="De twaalf niveaus">${ladder}</ol>
   </div></section>
   <section class="vpblok vpgrijs" id="aan-de-slag"><div class="vpin">
    <div class="kaart vpstartblok"><div><span class="eyebrow vpey">Aan de slag</span><h2>Probeer 7 dagen gratis</h2>
     <p>U regelt alles op op-niveau.nl: een ouderaccount maken, alle vakken of één vak kiezen en uw kind toevoegen. De eerste 7 dagen zijn gratis. Alle prijzen vindt u op op-niveau.nl. Uw kind heeft geen e-mailadres of wachtwoord nodig: na het inloggen koppelt u het apparaat met een QR-code of link.</p></div>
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
    <label class="label" for="wNaam">Je bijnaam (geen echte naam)</label><input type="text" id="wNaam" autocomplete="off">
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
