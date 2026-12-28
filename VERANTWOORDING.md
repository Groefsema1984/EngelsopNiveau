# Engels op Niveau: verantwoording

Deze verantwoording legt uit waarop de opbouw en de didactiek van Engels op Niveau zijn gebaseerd, en wat de app (nog) niet kan claimen.
De motor is dezelfde als die van Rekenen en Taal op Niveau; hier staat wat specifiek is voor Engels.

## Leerlijn en referentiekaders
- **Kerndoelen Engels primair onderwijs** (bijgestelde kerndoelen, SLO): Engels vanaf groep 7 verplicht, eindniveau A1 voor luisteren,
  lezen, spreken, gesprekken en schrijven, met nadruk op mondelinge vaardigheid. Veel scholen beginnen eerder (vroeg vreemdetalenonderwijs,
  vvto); daarom start de app in groep 3 met luisteren en nazeggen.
- **Kerndoelen onderbouw vo** en de **eindtermen** (examenprogramma's Engelse taal en cultuur, met de conceptexamenprogramma's van SLO)
  bepalen het eindniveau per leerweg: vmbo basis A2, vmbo kader A2/B1, mavo B1, havo B2 (schrijven B1+), vwo C1 (gesprekken B2+, schrijven B2).
  Deze doelen staan in de app als `ERK_DOEL`; de leerling ziet op het dashboard een ERK-meter per vaardigheid.
- Het **Europees Referentiekader (ERK/CEFR)** en de *Companion Volume* (Raad van Europa, 2020) zijn gebruikt voor de beschrijvingen per niveau.
- De vijf domeinen volgen de ERK-vaardigheden: luisteren (en kijken), lezen, spreken, gesprekken voeren en schrijven, plus woordenschat
  en grammatica als ondersteunende kennis. Leesvaardigheid weegt op havo en vwo het zwaarst, zoals in het centraal examen; de
  oefentoetsen voor havo en vwo bestaan daarom vooral uit leesvragen.

## Eerst horen, dan lezen
- Groep 3 en 4 (niveau 1–2) zijn **alleen luisteren en praten**: jonge kinderen leren een vreemde taal het best via veel begrijpelijke
  input (Krashen) en herhaling, en Engelse spelling verschilt sterk van de Nederlandse. Lezen en schrijven beginnen op niveau 3.
- Woorden worden in samenhangende thema's aangeboden (dieren, school, eten, het weer) en keren in volgende niveaus terug (spiraal).
- Woordkeuze per niveau volgt de frequentie: eerst de meest gebruikte woorden, vanaf niveau 9 ook academische woordenschat
  (tier-2-woorden zoals *significant*, *assume*), vanaf niveau 11 idioom en register.

## Valse vrienden en transfer
- Nederlandstalige leerlingen maken voorspelbare transferfouten: woordvolgorde (*I have yesterday...*), *since/for*, *make/do*, het weglaten van
  de -s bij he/she/it, en valse vrienden (*eventually*, *actually*, *sensible*). De foutantwoorden van de meerkeuzevragen zijn op die fouten
  gebouwd, zodat elke fout een herkenbare denkfout oplevert met gerichte uitleg (zie `src/misconcepties.js`).

## Taal- en cultuurbewustzijn
- Kerndoel basisschool 34A (talen vergelijken) en 34B (culturen verkennen): woorden die Nederlands én Engels zijn, één woord in vier
  talen (Engels, Nederlands, Duits, Frans, Spaans), lijkende woorden, valse vrienden, Engels als wereldtaal en Brits tegenover Amerikaans
  Engels. We vragen een kind nooit welke taal het thuis spreekt.
- Onderbouw vo: Britse en Amerikaanse spelling, landen waar Engels een officiële taal is, Engels als *lingua franca* (34A: taalvariëteiten
  en Engels als gemeenschappelijke taal), accenten (35A: klanken van Engelse taalvariëteiten onderscheiden; 36B: geen accent is "het goede")
  en duidelijk communiceren met mensen met een andere moedertaal (36C).
- Accenten echt horen gebeurt in de luistertoetsen: daar spreken Britse, Amerikaanse, Australische en Indiase stemmen. De leerdoelen over
  accenten beschrijven de verschillen in tekst; de gewone voorleesstem is Brits-Engels.

## Spreken met de microfoon
- Spreken wordt geoefend met **nazeggen** (uitspraak) en **reageren** in een situatie. De browser zet het gesproken antwoord om in tekst;
  de app vergelijkt die met de goede antwoorden (met ruimte voor kleine verschillen). De app slaat geen geluid op en stuurt het niet naar
  de eigen server. Let op: de spraakherkenning zelf loopt via de spraakdienst van de browsermaker: Google in Chrome en op Android, Apple in Safari op
  iPad en iPhone, Microsoft in Edge.
  Dat is een reden waarom de microfoon op school pas aangaat als de school dat kiest; neem het op in de privacyafspraken met de school.
- Spraakherkenning werkt niet in elke browser en is minder betrouwbaar bij kinderstemmen. Daarom kan de leerling altijd ook kiezen of typen,
  en telt een spreekopgave niet zwaarder dan een gewone. Op school staat de microfoon standaard uit tot de docent hem per klas aanzet.

## Lezen en luisteren
- Leesvragen horen altijd bij een **echte, samenhangende tekst** (blog, nieuwsbericht, interview, betoog, verhaal, gedicht), ingedeeld naar
  leesprocessen: wat staat er, tussen de regels, hoofdgedachte, verbanden, doel en mening, fictie. Op niveau 9–12 in de vraagvormen van
  het centraal examen (functie van een alinea, toon, bedoeling van de schrijver).
- Bij literatuur op vwo-niveau zijn alleen teksten in het publieke domein gebruikt (zoals Shakespeare, *Sonnet 18*).
- Luisterfragmenten worden voorgelezen met een Britse stem; de tekst staat niet in beeld en is na het antwoord te openen.
- **Leesboekjes** (vanaf groep 7): korte, eigen verhalen per ERK-band (A1 tot B2) om veel en makkelijk te lezen, met voorlezen en
  een woordenteller. Er zijn geen vragen en er is geen cijfer. Achtergrond: extensive reading (Nation & Waring 2020). De leerling zegt na
  het lezen of het makkelijk, goed te doen of te moeilijk was, en krijgt dan een tip voor het volgende boekje.
- De **woordenschatmeter** toont ook een schatting per frequentieband: hoeveel van de 1000, 2000 en 3000 meest gebruikte woordfamilies de
  leerling kent. De banden zijn gemaakt met de frequentielijst van wordfreq (Robyn Speer, CC BY-SA 4.0), teruggebracht tot de stam van
  het woord. Het is een schatting op basis van de woorden die de leerling in de trainer oefent.

## Grammatica en schrijven
- Grammatica wordt in context aangeboden (in een zin of kort bericht), met een vaste denkstap per onderwerp in de **regelkaart**
  (bijvoorbeeld: signaalwoord → tijd → vorm).
- Schrijven oefent de leerling op twee manieren. Er zijn deelvaardigheden die de app zelf nakijkt: berichten ordenen, verbindingswoorden,
  formeel tegenover informeel, de fout in een tekst vinden en herschrijven. Daarnaast zijn er echte schrijfopdrachten (een bericht, mail,
  verhaal of betoog per niveau). Daar kijkt de app alleen na wat zeker kan: het aantal woorden, of de inhoudspunten erin lijken te staan,
  en bekende fouten van Nederlanders, steeds met uitleg. Daarna vergelijkt de leerling de eigen tekst met een modeltekst en vinkt een
  checklist af. Ook beoordeelt de leerling de tekst zelf op de vier punten van de schrijfschaal van de Cambridge-examens: inhoud,
  toon en doel, opbouw en taal. De app geeft daarbij een tip, maar geen officieel cijfer. Er komt geen AI aan te pas, en de tekst blijft op het apparaat: hij gaat nooit naar de server.
- Een cijfer voor een schrijftekst geeft de app niet. Beoordeling met feedback blijft een taak voor de docent.

## Algemene leerprincipes (zoals in Rekenen en Taal op Niveau)
Ophaaloefening (retrieval practice), gespreide herhaling, uitgewerkte voorbeelden met afnemende ondersteuning (fading), interleaving van
verwarbare leerdoelen, directe feedback op de denkfout, en Zeker/Twijfel om overmoedige fouten zichtbaar te maken.

## Het goede antwoord valt niet op door zijn lengte

Een kind dat gokt, kiest vaak het langste antwoord. Daarom meet de automatische controle bij elk leerdoel hoe vaak het goede antwoord het langste, het op één na langste, enzovoort is. Geen van die plaatsen mag vaker dan 40% voorkomen.

- Zijn twee keuzes even lang, dan telt het goede antwoord voor de helft op elk van die plaatsen mee. Bij drie even lange keuzes telt het voor een derde mee. Wie op lengte gokt, kan bij gelijke lengte namelijk niet kiezen.
- Vragen met alleen heel korte keuzes tellen niet mee: hoogstens 3 woorden en 20 tekens per keuze, en hoogstens 8 tekens verschil tussen de langste en de kortste. Dat geldt alleen als het leerdoel over álle vragen samen ook nergens boven 40% komt. Anders tellen ook de korte vragen mee, want dan is het goede antwoord bijvoorbeeld steeds het kortste. Het goede antwoord mag nooit duidelijk het langst zijn (1,25 keer de langste foute keuze).
- Verandert de meetmethode, dan mag de lijst alleen opnieuw worden vastgelegd met een akkoord van de keuring, en nergens hoger dan dezelfde meting op de inhoud die al live staat.
- Leerdoelen die nog boven de 40% zitten, staan op een lijst. Ze mogen alleen beter worden, en gaan in rondes omlaag.
- Bij spreektaken heeft een keuze soms meerdere varianten met precies dezelfde fout. De app kiest per vraag de variant die de lengte goed verdeelt.

## Nakijken van getallen
- Vraagt een vraag om een getal ("Typ het getal"), dan tellen ook de uitgeschreven vormen in het Engels en het Nederlands als goed:
  5, five en vijf, of 21, twenty-one, twenty one en eenentwintig. Zo'n vraag toetst of je het getal hebt verstaan of gelezen, niet hoe
  je het schrijft. Bij het gatdictee is het antwoord juist het Engelse woord: daar verandert niets.
- Bij een luistervraag laat "Zo zit het" zien wat je bij die vraag hoorde, niet een algemene luistertip.

## Wat de app (nog) niet kan claimen
- De niveaus en toetsen zijn **niet geijkt** op een normgroep of vergeleken met het centraal examen; een gehaald niveau is een indicatie, en
  de ERK-meter is een schatting op basis van de oefenresultaten, geen officiële ERK-beoordeling.
- De vragenbank is door één maker samengesteld (met automatische controle op vorm). Laat vóór gebruik op grote schaal een docent Engels
  de inhoud nakijken, vooral de lees- en schrijfvragen op niveau 9–12.
- Echte gesprekken, presentaties en schrijfopdrachten blijven een taak voor de les.
- Welke leerdoelen bij welke kerndoelen, ERK-niveaus en eindtermen horen, staat in DEKKING.md (gemaakt met `node tools/dekking.js`).

## Bewuste keuze: de app wordt niet opgesplitst

We hebben gemeten welk deel van de app los kan laden. Dat is ongeveer 260 kB van 2,45 MB (11%): luistertoetsen, gesprekken, schrijven, woordfamilies en leesboekjes. De rest zijn leerdoelen die de app bij de start nodig heeft. Een tweede laadpad geeft risico's bij offline gebruik en in de cache, en die wegen niet op tegen 11%. Samen met Platform besloten we (23-12-2026) de app daarom niet op te splitsen. We kijken opnieuw als de bundel groter wordt dan ongeveer 4 MB of als de app op oude iPads traag start.

## Gegevens
Engels op Niveau is anoniem door ontwerp, net als de andere vakken van Op Niveau. Er zijn geen tracking- of advertentiecookies.
Alleen als een ouder een koppellink opent op een iPad of iPhone, bewaart de app de koppelcode 7 dagen in een cookie, zodat de
koppeling ook lukt in de app op het beginscherm.
- Thuis zonder ouderaccount blijft alles op het apparaat. Met een ouderaccount gaat de voortgang (scores en foute antwoorden, zonder naam) naar de
  ouderomgeving van Op Niveau (Supabase, in de EU). Een naam die het kind in de app kiest, gaat nooit naar de server.
- Op school staat op de server van een leerling alleen een nummer in de klas, met de oefengegevens (scores en foute antwoorden). Namen koppelt de school
  zelf, op papier of in een eigen lijst; die komen niet bij Op Niveau.
- Schrijfteksten en antwoorden in het leesdossier blijven alleen op het apparaat en gaan nooit naar de server. Wat een leerling
  hardop zegt, slaat de app niet op. Bij spreken bewaart de app alleen of het goed,
  bijna goed of fout was. Zie hierboven voor de spraakdienst van de browser: daarom staat de microfoon op school uit tot de school
  hem aanzet, en thuis tot de ouder hem aanzet in het portaal op op-niveau.nl.
- De app laat sommige foto's zien van Unsplash (images.unsplash.com). Die dienst ziet dan het IP-adres van het apparaat, maar geen
  gegevens van het kind.
Het volledige privacybeleid staat op [op-niveau.nl/privacy](https://op-niveau.nl/privacy.html).
