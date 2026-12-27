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
  if(tag==='woordvorm') return 'Woordvorm (betekenis goed)';   // geen spelling: het woord klopt, de vorm niet
  if(tag){ const m=MISCONCEPTIES.find(x=>x.id===tag); if(m) return m.naam }
  const t=String(fb||'').replace(/<[^>]+>/g,' ').toLowerCase(); if(!t.trim()) return '';
  const m=MISCONCEPTIES.find(x=>x.re.test(t)); return m?m.naam:'Overige denkfout';
}
const misTip = naam => (MISCONCEPTIES.find(m=>m.naam===naam||ontsmet(m.naam)===naam)||{}).tip||'';
