// ===== Ouderoverzicht: wekelijks rapportje (sterk, moeite, tip voor thuis), te printen of te delen =====
// Gebruikt alleen wat al op het apparaat staat; er worden geen nieuwe persoonsgegevens verzameld.
// Tips: veel Engels horen en gebruiken (series, liedjes, boeken, gesprekjes) is thuis het krachtigst.
const THUISTIP = {
  woorden:['Zet thuis af en toe een Engels liedje of tekenfilm op en vraag welke woorden uw kind herkent.','Benoem samen dingen in huis in het Engels: wie weet de meeste?'],
  opdrachten:['Geef thuis eens een opdrachtje in het Engels: "Can you close the door, please?"','Speel "Simon says" in het Engels: Simon says touch your nose!'],
  verhaal:['Kijk samen een serie of film in het Engels, met Engelse ondertiteling als dat lukt.','Luister samen naar een Engelstalig luisterboek of podcast voor kinderen en praat erover.'],
  informatie:['Laat uw kind op vakantie (of online) Engelse borden, menukaarten en omroepberichten "vertalen".','Kijk samen het Engelstalige jeugdnieuws (bijvoorbeeld BBC Newsround) en laat vertellen wat er gebeurde.'],
  bedoeling:['Vraag na een filmscène: hoe voelt deze persoon zich? Waaraan hoor je dat?','Let samen op beleefde zinnen in series: please, could you, I\'m afraid…'],
  woordlezen:['Lees samen een eenvoudig Engels prentenboek. Laat uw kind de woorden aanwijzen die het kent.','Lees Engelse woorden op verpakkingen en in de supermarkt.'],
  letterlijk:['Lees samen een kort Engels bericht of recept en zoek het antwoord op een paar vragen terug.','Laat uw kind een Engelse handleiding of spelregel uitleggen.'],
  afleiden:['Vraag bij een Engels verhaal: hoe weet je dat? Het staat er niet letterlijk.','Laat voorspellen: wat gebeurt er hierna?'],
  hoofdzaak:['Laat na het lezen in één Nederlandse zin vertellen waar de Engelse tekst over ging.','Kijk samen naar de titel en de eerste zinnen van een Engels artikel: waar zal het over gaan?'],
  verbanden:['Let samen op woorden als but, because, so en however: wat zeggen die over de zin?',''],
  kritisch:['Bespreek Engelstalige reclames of filmpjes: wat wil de maker dat je denkt of doet?','Laat uw kind uitleggen of een Engels bericht een feit of een mening geeft.'],
  fictie:['Laat uw kind een Engels boek kiezen dat het zelf leuk vindt; makkelijke boeken (graded readers) zijn prima.','Praat over het verhaal zoals u over een film zou praten.'],
  betekenis:['Laat uw kind nieuwe woorden in een eigen zin gebruiken, niet alleen vertalen.','Speel woordraden: omschrijf een Engels woord in het Engels.'],
  vertalen:['Overhoor woordjes kort en vaak (5 minuten per dag) in plaats van één keer lang.','Laat de woorden hardop zeggen en daarna opschrijven.'],
  context:['Vraag bij een onbekend woord eerst: wat zou het betekenen, als je naar de rest van de zin kijkt?',''],
  relaties:['Zoek samen andere woorden voor good of nice: great, lovely, brilliant…',''],
  collocaties:['Let samen op vaste combinaties in series: make a mistake, take a photo, have breakfast.',''],
  valkuilen:['Maak samen een lijstje "valse vrienden" (brave = dapper, also = ook) en plak het op de koelkast.',''],
  werkwoorden:['Vraag: gebeurt het nu, gebeurt het vaak, of is het al gebeurd? Dat bepaalt de vorm.','Laat uw kind vertellen wat het gisteren deed, in het Engels (past simple).'],
  zinsbouw:['Laat uw kind een vraag stellen in het Engels aan tafel: Do you like…? Can you…?',''],
  woordsoorten:['Speel "I spy" met a en an: I spy an apple, a cup…',''],
  vergelijken:['Vergelijk samen dingen in het Engels: bigger, smaller, the best.',''],
  spelling:['Laat lastige woorden kijken-zeggen-afdekken-schrijven-controleren.',''],
  schrijven:['Laat uw kind een kort berichtje in het Engels schrijven aan een (denkbeeldige) vriend: wie, wat, waar?','Lees de tekst samen na op hoofdletters en punten.'],
  nazeggen:['Zing samen Engelse liedjes mee; dat is goed voor de uitspraak.','Laat uw kind een zinnetje uit een filmpje nadoen, met dezelfde toon.'],
  reageren:['Voer thuis eens een mini-gesprekje in het Engels: How was school today?',''],
  situaties:['Laat uw kind op vakantie of in een rollenspel thuis iets bestellen in het Engels.',''],
  presenteren:['Laat uw kind een minuut in het Engels vertellen over een hobby, met een paar steekwoorden.',''],
  cultuur:['Kijk samen een documentaire of vlog over een Engelstalig land en praat over wat anders is dan bij ons.',''],
};
// Wat ouders beter niet doen: één zin per onderdeel.
const NIET_DOEN = {
  woorden:'Verbeter de uitspraak niet bij elk woord; plezier en durven praten gaan voor.',
  opdrachten:'Vertaal niet meteen naar het Nederlands; laat eerst raden met gebaren en context.',
  verhaal:'Zet niet steeds stop om te vertalen; begrijpen van de grote lijn is genoeg.',
  informatie:'Geef niet meteen het antwoord; laat nog een keer luisteren.',
  bedoeling:'Leg grappen niet meteen uit; vraag eerst wat uw kind denkt.',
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
  relaties:'Verbeter niet elk woord; prijs het als uw kind een nieuw woord probeert.',
  collocaties:'Vertaal niet woord voor woord; vaste combinaties leert uw kind als geheel.',
  valkuilen:'Ga er niet van uit dat een woord dat op het Nederlands lijkt, ook hetzelfde betekent.',
  werkwoorden:'Leer geen tijden als los rijtje; oefen ze in zinnen over het eigen leven van uw kind.',
  zinsbouw:'Verbeter niet elke fout in een gesprek; herhaal de goede zin gewoon zelf.',
  woordsoorten:'Leer geen regels zonder voorbeelden.',
  vergelijken:'Laat geen regels opzeggen; laat vergelijken met echte dingen.',
  spelling:'Zeg niet "schrijf het zoals je het hoort": in het Engels werkt dat vaak niet.',
  schrijven:'Begin niet met spelfouten verbeteren; eerst de inhoud en de opbouw.',
  nazeggen:'Lach niet om een rare uitspraak; durven praten is het belangrijkst.',
  reageren:'Neem het gesprek niet over; geef uw kind tijd om een antwoord te bedenken.',
  situaties:'Spring niet meteen bij; laat uw kind het eerst zelf proberen.',
  presenteren:'Laat geen tekst uit het hoofd leren; steekwoorden zijn genoeg.',
  cultuur:'Maak er geen overhoring van; laat uw kind vertellen wat het verrassend vond.',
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
// Ouderkaart "Engels thuis" (grote ronde 22-12, "Wat kan erbij" punt 7): wat je thuis kunt doen, ook als je zelf weinig Engels spreekt.
// Achtergrond: buitenschools Engels (series, games, muziek) gaat samen met een grotere woordenschat (Peters 2018; De Wilde, Brysbaert & Eyckmans 2020);
// kijken met Engelse ondertiteling helpt woorden leren meer dan zonder ondertiteling (Montero Perez e.a. 2014).
function engelsThuisKaart(){
  const jong=(S&&S.niv||1)<=6;
  const tips=jong?[
    ['📺','Zet een tekenfilm of serie die uw kind al kent eens in het Engels.','Wat uw kind al kent, is in het Engels makkelijker te volgen. Nederlandse ondertiteling mag.'],
    ['🎵','Luister samen Engelse liedjes en zing mee.','Zoek de songtekst erbij en kijk samen wat een paar woorden betekenen.'],
    ['🔊','Laat uw kind u iets leren uit de app.','Gebruik de luisterknop: dan hoort u allebei hoe een woord klinkt. U hoeft het zelf niet te weten.'],
    ['🎲','Speel een spelletje in het Engels.','Bijvoorbeeld "Simon says", "I spy with my little eye" of tellen tot tien bij verstoppertje.'],
  ]:[
    ['📺','Kijk series en films in het Engels, met Engelse ondertiteling.','Met Engelse ondertiteling hoort en leest uw kind de woorden tegelijk. Dat helpt bij nieuwe woorden. Begin met iets wat uw kind leuk vindt.'],
    ['🎮','Games, YouTube en muziek in het Engels tellen ook.','Vraag eens welke Engelse woorden uw kind daar leert. Zo merkt uw kind dat het Engels echt gebruikt.'],
    ['🔊','Laat uw kind u iets uitleggen uit de app.','Wie iets uitlegt, onthoudt het beter. Met de luisterknop hoort u hoe het klinkt.'],
    ['📖','Lees of luister iets kleins in het Engels.','Een kort nieuwsbericht, een luisterboek of een strip. Makkelijk en veel werkt beter dan moeilijk en weinig.'],
  ];
  return `<div class="kaart engthuis" style="margin-top:14px"><h3 class="kaartkop">Engels thuis</h3>
   <p>U hoeft zelf geen Engels te spreken om te helpen. Het gaat erom dat uw kind vaak Engels hoort en ziet.</p>
   <ul class="engthuislijst">${tips.map(([e,t,u])=>`<li><span aria-hidden="true">${e}</span><div><b>${esc(t)}</b><br><span class="klein">${esc(u)}</span></div></li>`).join('')}</ul>
   <p class="zacht klein">Tien minuten per dag is genoeg. Het moet vooral leuk blijven.</p></div>`;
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
   ${engelsThuisKaart()}
   <p class="zacht klein" style="margin-top:14px">Wat de woorden betekenen: <b>stevig</b> = gaat meestal goed, <b>op weg</b> = gaat steeds beter, <b>in opbouw</b> = net begonnen of nog lastig. Het niveau in de app is een indicatie, geen schooloordeel. Wie ziet wat: de docent ziet de voortgang en fouten van de klas; ouders zien alleen dit overzicht op het apparaat van hun kind.</p>
   <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button><button class="knop zacht" onclick="ouderKopieer()">Tekst kopiëren</button><button class="knop zacht" onclick="go('home')">Terug</button></div></div>`;
};
function ouderKopieer(){ const t=ouderTekst(ouderData()); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>melding('Gekopieerd. Plak het in een mail of app.')).catch(()=>{ prompt('Kopieer deze tekst:',t) }) }
