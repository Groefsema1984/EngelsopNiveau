# Engels op Niveau

Eén adaptieve leerlijn Engels zonder klasgrenzen, van groep 3 tot het eindexamen vwo. Een losse app van **Op Niveau**, met dezelfde
motor als Rekenen en Taal op Niveau (adaptief oefenen, foutenbank, herhaalplanning, instaptoets, niveautoets, docentenscherm, ouders,
offline wachtrij, itemanalyse) en de huisstijl Op Niveau (`huisstijl/`, `data-vak="engels"`). Brits-Engels (en-GB); Amerikaanse
spelling en woorden worden goed gerekend.

Twaalf niveaus, vijf domeinen:
**Luisteren en kijken**, **Woordenschat**, **Lezen** (vanaf niveau 3), **Grammatica en schrijven** (vanaf niveau 3) en **Spreken en gesprekken**.
Niveau 1 en 2 (groep 3 en 4) zijn alleen luisteren en praten: er staat dan geen Engels in beeld, alles wordt voorgelezen.

| Niveau | Doelgroep | ERK |
|---|---|---|
| 1–2 | groep 3–4 | pre-A1 (luisteren en nazeggen) |
| 3–4 | groep 5–6 | op weg naar A1 |
| 5–6 | groep 7–8 | A1 (kerndoelen eind basisschool) |
| 7–8 | klas 1–2 | A1+ / A2− |
| 9 | klas 3, eind vmbo basis | A2 |
| 10 | eind vmbo kader en mavo | A2+ / B1 |
| 11 | eind havo | B2 |
| 12 | eind vwo | C1 (lezen, luisteren, spreken), B2 (schrijven) |

Startniveau en doel per leerweg: vmbo basis 4 → 9, vmbo kader 4 → 10, mavo 5 → 10, havo 6 → 11, vwo 6 → 12 (instaptoets stelt bij).
De ERK-eindniveaus per leerweg en vaardigheid staan in `src/core.js` (`ERK_DOEL`), volgens de conceptexamenprogramma's Engelse taal en cultuur (SLO).

## Bestanden en commando's
- **App:** `index.html` met de app-code in `app.<bouwcode>.js`, allebei gebouwd uit `src/` met `python3 src/build.py` (commit ze samen).
- **Vragenbank:** `src/inhoud/` (`b1-engels.js` = vraagfabrieken voor Engels, `e01`–`e07` = inhoud per niveau, `e08` = extra vraagvormen (fout aantikken, zin bouwen), 329 leerdoelen, 49 Engelse teksten).
- **Op school:** `src/school.js` (inloggen met inlogcode, leerkracht met e-mail en code, via de functie `school` op het platform van Op Niveau). Staat uit tot de lancering (`SCHOOL_AAN`).
- **Oude schoolserver:** `server/Code.gs` staat hier alleen nog voor de tests en wordt niet gebruikt. Scholen lopen via het platform, en daar staat van een leerling alleen een nummer.
- **Controle van alle opgaven:** `node tools/controleer.js` (300 varianten per leerdoel en vorm).
- **Dekking kerndoelen, ERK en eindtermen:** `node tools/dekking.js` maakt [DEKKING.md](DEKKING.md).
- **Tests:** `node tools/servertest.js`, `node tools/beveiligingstest.js`; met `python3 -m http.server 8765` ook `apptest.js`,
  `installtest.js`, `xsstest.js`, `contacttest.js` en `voorpaginatest.js`.
- **Afbeeldingen:** `node tools/schermafbeeldingen.js` (voorpagina, manifest, Google Play, uit de echte app) en `node tools/deelbeelden.js` (og-afbeelding en feature graphic, in de huisstijl).
- **Automatisch:** de controles draaien bij elke push op GitHub (`.github/workflows/controle.yml`).
- **Generale repetitie:** [TESTLIJST.md](TESTLIJST.md) · **Onderbouwing:** [VERANTWOORDING.md](VERANTWOORDING.md) · **Google Play:** `play/`.

**Opslag:** thuis (ouderaccount) bewaart de app de voortgang in de ouderomgeving van Op Niveau (Supabase, EU; pakket of extra `engels`,
zie `platform/` in RekenenopNiveau). Op school gaat het via hetzelfde platform (functie `school`, schoolportaal `school.html` op de site):
de school maakt klassen en inlogkaartjes, leerkrachten zien alleen hun eigen klassen, op de server staat van een leerling alleen een nummer.
Aanzetten bij de lancering: functie `school` uitrollen (live-workflow in RekenenopNiveau) en `SCHOOL_AAN` in `src/school.js` op `true`.
Test: `node platform/tests/schoolapptest.mjs engels` in RekenenopNiveau, met deze app op poort 8765.
`server/Code.gs` blijft in de repo, maar wordt niet gebruikt.

Live: `https://engelsopniveau.nl/` (GitHub Pages, `CNAME`); `engels-op-niveau.nl` stuurt door.
Zonder server-URL draait de app in testmodus (alles blijft op het apparaat). De server-URL zet je bij het bouwen:
`ENDPOINT=https://script.google.com/macros/s/.../exec python3 src/build.py`. Gebruik **niet** de server van Taal of Rekenen.

Engels op Niveau gebruikt eigen opslagsleutels (`engniveau-…`) en een eigen service worker met eigen caches (`eon-…`), zodat
het naast de andere apps kan draaien zonder dat ze elkaars gegevens raken.

## Eigendom
© 2026 Op Niveau. Alle rechten voorbehouden. Zie [LICENSE](LICENSE).
