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

## Spreken met de microfoon
- Spreken wordt geoefend met **nazeggen** (uitspraak) en **reageren** in een situatie. De browser zet het gesproken antwoord om in tekst;
  de app vergelijkt die met de goede antwoorden (met ruimte voor kleine verschillen). De app slaat geen geluid op en stuurt het niet naar
  de eigen server. Let op: in Chrome en Edge loopt de spraakherkenning zelf via de spraakdienst van de browsermaker (Google of Microsoft).
  Dat is een reden waarom de microfoon op school pas aangaat als de school dat kiest; neem het op in de privacyafspraken met de school.
- Spraakherkenning werkt niet in elke browser en is minder betrouwbaar bij kinderstemmen. Daarom kan de leerling altijd ook kiezen of typen,
  en telt een spreekopgave niet zwaarder dan een gewone. Op school staat de microfoon standaard uit tot de docent hem per klas aanzet.

## Lezen en luisteren
- Leesvragen horen altijd bij een **echte, samenhangende tekst** (blog, nieuwsbericht, interview, betoog, verhaal, gedicht), ingedeeld naar
  leesprocessen: wat staat er, tussen de regels, hoofdgedachte, verbanden, doel en mening, fictie. Op niveau 9–12 in de vraagvormen van
  het centraal examen (functie van een alinea, toon, bedoeling van de schrijver).
- Bij literatuur op vwo-niveau zijn alleen teksten in het publieke domein gebruikt (zoals Shakespeare, *Sonnet 18*).
- Luisterfragmenten worden voorgelezen met een Britse stem; de tekst staat niet in beeld en is na het antwoord te openen.

## Grammatica en schrijven
- Grammatica wordt in context aangeboden (in een zin of kort bericht), met een vaste denkstap per onderwerp in de **regelkaart**
  (bijvoorbeeld: signaalwoord → tijd → vorm).
- Schrijven wordt (nog) niet met AI beoordeeld. De app oefent deelvaardigheden die wel na te kijken zijn: berichten ordenen, verbindingswoorden,
  formeel tegenover informeel, de fout in een tekst vinden en herschrijven. Dat vervangt geen echte schrijfopdrachten met feedback.

## Algemene leerprincipes (zoals in Rekenen en Taal op Niveau)
Ophaaloefening (retrieval practice), gespreide herhaling, uitgewerkte voorbeelden met afnemende ondersteuning (fading), interleaving van
verwarbare leerdoelen, directe feedback op de denkfout, en Zeker/Gok om overmoedige fouten zichtbaar te maken.

## Wat de app (nog) niet kan claimen
- De niveaus en toetsen zijn **niet geijkt** op een normgroep of vergeleken met het centraal examen; een gehaald niveau is een indicatie, en
  de ERK-meter is een schatting op basis van de oefenresultaten, geen officiële ERK-beoordeling.
- De vragenbank is door één maker samengesteld (met automatische controle op vorm). Laat vóór gebruik op grote schaal een docent Engels
  de inhoud nakijken, vooral de lees- en schrijfvragen op niveau 9–12.
- Echte gesprekken, presentaties en schrijfopdrachten blijven een taak voor de les.
- Welke leerdoelen bij welke kerndoelen, ERK-niveaus en eindtermen horen, staat in DEKKING.md (gemaakt met `node tools/dekking.js`).

## Gegevens
Zoals in Rekenen en Taal op Niveau: alleen naam, groep/klas en oefengegevens, opgeslagen in een eigen Google Sheet. Gesproken antwoorden
worden niet door de app opgeslagen; zie hierboven voor de spraakdienst van de browser.
