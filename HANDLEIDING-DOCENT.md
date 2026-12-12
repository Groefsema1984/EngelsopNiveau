# Engels op Niveau: handleiding voor de docent

Eén adaptieve leerlijn Engels van groep 3 tot het eindexamen vwo, in twaalf niveaus. Niveau 1–6 = groep 3–8 (eind basisschool A1),
niveau 7–12 = voortgezet onderwijs. Vmbo basis werkt toe naar niveau 9 (A2), vmbo kader en mavo naar niveau 10 (A2+/B1), havo naar
niveau 11 (B2) en vwo naar niveau 12 (C1). De niveaus zijn nog niet statistisch geijkt.

## Domeinen
- **Luisteren en kijken:** woorden verstaan, opdrachten volgen, verhalen en dialogen, informatie zoeken in een fragment, bedoeling en toon.
  De app spreekt het Engels uit met een Britse stem; de tekst staat niet in beeld (na het antwoord kan de leerling hem openklappen).
- **Woordenschat:** betekenis, zelf het Engelse woord typen, woord in de zin, synoniemen en tegenstellingen, vaste combinaties en idioom,
  valse vrienden (*actually*, *eventually*, *sensible*).
- **Lezen** (vanaf niveau 3): woorden en zinnen lezen, wat er staat, tussen de regels, hoofdgedachte en opbouw, signaalwoorden en
  verwijzingen, doel, mening en argumenten, fictie en literatuur. Op niveau 9–12 in de stijl van het centraal examen.
- **Grammatica en schrijven** (vanaf niveau 3): werkwoordstijden, zinsbouw en vragen, lidwoorden, meervoud en voornaamwoorden,
  bijvoeglijk naamwoord en bijwoord, spelling, schrijven (berichten ordenen, fout zoeken en herschrijven, formeel en informeel).
  Schrijven wordt (nog) niet met AI nagekeken; laat leerlingen daarnaast echte teksten schrijven.
- **Spreken en gesprekken:** nazeggen en uitspraak, reageren in een gesprek, gesprekken in situaties (winkel, weg vragen, telefoon,
  sollicitatie), presenteren, taal en cultuur. Met de **microfoon** zegt de leerling het antwoord hardop en de app herkent of het klopt.
- Niveau 1 en 2 zijn alleen luisteren en praten: er staat geen Engels in beeld.
- Welke leerdoelen er per niveau zijn en hoe ze aansluiten bij de kerndoelen, het ERK en de eindtermen, staat in [DEKKING.md](DEKKING.md).

## Microfoon op school
Thuis staat de microfoon aan. Op school staat hij **uit** tot u hem per klas aanzet: Docent › klas › **Spreken met de microfoon**.
Zet hem pas aan als de leerlingen koptelefoons met microfoon hebben of in een rustige ruimte werken. Zonder microfoon kiezen
leerlingen bij spreekopgaven het goede antwoord. De app slaat geen geluid op. De browser zet het gesproken antwoord om in tekst; in Chrome (ook op Chromebooks) en Edge gebeurt dat via
de spraakdienst van Google of Microsoft. Bespreek dat met de privacyfunctionaris voordat u de microfoon op school aanzet.

## Voor leerlingen
1. Open de app (tip: zet hem op het beginscherm). Log in met de inschrijfcode van de school of het account dat u heeft klaargezet.
2. Maak de **instaptoets** (past zich aan). Daarna oefen je met **Verder oefenen**; bij elk antwoord kies je **Zeker** of **Gok**.
3. Staan alle domeinen van je niveau op 80%, dan gaat de **niveautoets** voor het volgende niveau open.
4. **Woordflits (2 minuten):** snel woorden en werkwoordsvormen herkennen. Goed als start van de les.
5. **Oefentoetsen:** eind basisschool (A1) en examentraining vmbo, mavo, havo en vwo.
6. **Lees voor:** elke opgave kan worden voorgelezen, Engels met een Britse stem en Nederlands met een Nederlandse stem.

## Hoe het adaptief werkt
Zoals in Rekenen en Taal op Niveau: na een fout volgen een uitgewerkt voorbeeld met checkvraag en een voorbeeld met één open stap; fouten
komen in de foutenbank en keren gespreid terug; beheerste onderdelen komen terug na 2 dagen tot 2 maanden; interleaving mengt verwarbare
leerdoelen (bijvoorbeeld present simple en present continuous). Bij meerkeuze telt een goed antwoord minder zwaar (gokkans); een leerdoel
met een open vorm geldt pas als beheerst na een goed zelf getypt of gezegd antwoord.

## Inloggen op school
- **Leerlingen** loggen in met de inlogcode op hun kaartje (Inloggen › Ik heb een inlogcode). Op elk apparaat komen ze terug bij hun eigen voortgang.
  Op de server staat alleen hun nummer in de klas; een naam die ze in de app kiezen, blijft op het apparaat.
- **Kaartjes en klassen** maakt de schoolbeheerder in het schoolportaal van Op Niveau (`school.html`): klas toevoegen, aantal leerlingen,
  kaartjes printen. Een code is maar één keer te zien; kwijt? Maak een nieuwe (de oude werkt dan niet meer, de voortgang blijft).
- **Leerkrachten** worden door de schoolbeheerder uitgenodigd met hun e-mailadres en de klassen die ze mogen zien.

## Kerndoelen

Elk leerdoel heeft een kerndoelcode uit de conceptkerndoelen moderne vreemde talen (SLO, november 2025). Op de basisschool (niveau 1-6) zijn dat EN-PO-33A tot en met 34B, in de onderbouw (niveau 7-8) EN-VO-34A tot en met 36C. Kerndoelen gelden niet in de bovenbouw. Op niveau 9-12 staat daarom het dichtstbijzijnde onderbouwdoel. De codes staan bij het kiezen van een leerdoel voor een opdracht en in de itemanalyse (CSV). Het hele overzicht staat in `kerndoelen/koppeling.json`. Let op: de kerndoelen zijn nog een concept en worden naar verwachting vanaf 1 augustus 2027 wettelijk.

## Docentenscherm
Klik op **Docent** en log in met uw e-mailadres: u krijgt een code per e-mail, een wachtwoord is niet nodig. U ziet alleen uw eigen klassen. U ziet per klas niveau en domeinscores (Luisteren, Woordenschat, Lezen, Grammatica en
schrijven, Spreken), de hardnekkigste fouten, denkfouten per categorie (bijv. "-s vergeten bij he/she/it", "valse vriend",
"letterlijk vertaald"), signalen, de analyse van de vragen, opdrachten voor de klas en de terugblik van vandaag met **Op het bord**.

## Oude schoolserver (niet meer nodig)
Scholen lopen via het platform van Op Niveau (zie hierboven). De stappen hieronder horen bij de oude opzet met een eigen Google Sheet
en Apps Script en zijn alleen nog ter informatie.
1. Maak een nieuwe Google Sheet "Engels op Niveau – resultaten". Kies Extensies › Apps Script.
2. Plak de inhoud van `server/Code.gs` in het script en sla op.
3. Projectinstellingen › Scripteigenschappen: voeg `DOCENT_CODE` toe met een eigen code en `MASTER_CODE` met de master-ontwikkelaarscode
   (dezelfde als in de andere apps). Voeg ook `INSCHRIJFCODE` toe (één of meer codes, met komma ertussen); zonder code kan niemand zelf een account maken.
4. Kies de functie `setup` en klik op Uitvoeren (geef toestemming). De tabbladen worden aangemaakt.
5. Implementeren › Nieuwe implementatie › Web-app: uitvoeren als **jijzelf**, toegang **iedereen**. Kopieer de URL.
6. Bouw de app met die URL: `ENDPOINT=<de URL> python3 src/build.py` en zet `index.html` en het nieuwe `app.*.js` op GitHub.

Na een wijziging in Code.gs: Implementeren › Implementaties beheren › bewerken › Nieuwe versie (de URL blijft hetzelfde).

## Master-ontwikkelaarsinlog (alleen voor de maker)
Eén persoonlijke code opent alle apps. Typ hem in het veld **Docentcode** (zonder server: **Ontwikkelaarscode**). De app zet de
ontwikkelaarsmodus aan (alle niveaus open, elk vraagtype bekijken) en opent, als de server de code kent, ook het docentendashboard.
*Master-inlog uitzetten op dit apparaat* (menu 🛠 Ontwikkelaar) vergrendelt alles weer. In de app staat alleen een hash van de code
(`src/master.js`, in alle apps gelijk). Nieuwe code: `node tools/masterhash.js "nieuwe code"`.
