// ===== Kwaliteitsronde 28-12, panel punt 3: cultuur via Engelse input =====
// Elk cultuurleerdoel (niveau 3-12) krijgt een korte Engelse bron: een ansichtkaart, menu, bord, brief of citaat.
// Bij die bron horen drie vragen over wat er staat en één vergelijkvraag met Nederland (kerndoel taal en cultuur:
// vergelijken en reflecteren). Elke vraag toont de bron opnieuw, zodat de vragen los van elkaar te maken zijn.
// Dit bestand staat na de koppelbouwers: een bron hoort niet in een koppelset (dan staat de hele bron in elk paar).
// Een bronvraag is daarom altijd een meerkeuzevraag.
(function(){
  const bron=(id,regels)=>{ const ld=LD[id]; if(!ld||!ld.pool) return; regels.forEach(r=>{ const q=parseMC(r); q.bron=1; ld.pool.push(q) }) };

  // ---------- niveau 3: ansichtkaart uit Londen ----------
  const k3='Sam stuurt een kaart: [[Hello from London! The buses are red. Cars drive on the left. Love, Sam]]<br>';
  bron('M3.cultuur',[
    k3+'Uit welke stad schrijft Sam?|uit Londen|uit Amsterdam§Sam schrijft: Hello from London.|uit Parijs§Er staat London: Londen.|uit New York§Er staat London: Londen.|uitleg:Hello from London betekent: hallo uit Londen.',
    k3+'Welke kleur hebben de bussen?|rood|blauw§Er staat: the buses are red. Red is rood.|geel§Er staat: the buses are red. Red is rood.|groen§Er staat: the buses are red. Red is rood.|uitleg:The buses are red: de bussen zijn rood.',
    k3+'Aan welke kant rijden de auto\'s in Londen?|links|rechts§Er staat: on the left. Left is links.|in het midden§Er staat: on the left. Left is links.|op de stoep§Er staat: on the left. Left is links.|uitleg:On the left betekent: links.',
    k3+'In Londen rijden auto\'s links. Hoe is dat in Nederland?|Hier rijden ze rechts.|Hier rijden ze ook links.§In Nederland rijden auto\'s rechts.|Hier rijden ze in het midden.§In Nederland rijden auto\'s rechts.|Hier rijden geen auto\'s.§In Nederland rijden auto\'s rechts.|uitleg:In Nederland rijden auto\'s rechts. In het Verenigd Koninkrijk rijden ze links.'
  ]);

  // ---------- niveau 4: menu van een fish-and-chipswinkel ----------
  const k4='Op het menu staat: [[Fish and chips £6. Chips £2. Peas £1. Tea £1.50.]]<br>';
  bron('M4.cultuur',[
    k4+'Wat kost [[fish and chips]]?|6 pond|2 pond§2 pond kosten alleen de chips.|1 pond§1 pond kosten de erwten (peas).|15 pond§Er staat £6: 6 pond.|uitleg:Het teken £ betekent pond. Fish and chips kost £6.',
    k4+'Wat zijn [[peas]]?|erwten|patat§Patat heet hier chips.|vis§Vis heet fish.|thee§Thee heet tea.|uitleg:Peas zijn erwten. In Engeland eet je ze vaak bij fish and chips.',
    k4+'Wat kost een kopje thee?|1 pond 50|1 pond§1 pond kosten de erwten.|2 pond§2 pond kosten de chips.|6 pond§6 pond kost fish and chips.|uitleg:Tea £1.50: thee kost 1 pond en 50 pence.',
    k4+'In Engeland betaal je met ponden (£). Waarmee betaal je in Nederland?|met euro\'s|ook met ponden§Het pond is het geld van het Verenigd Koninkrijk.|met dollars§De dollar is onder andere het geld van de VS.|met guldens§De gulden is in 2002 vervangen door de euro.|uitleg:In Nederland betaal je met euro\'s (€). In het Verenigd Koninkrijk met ponden (£).'
  ]);

  // ---------- niveau 5: bord bij de bakker op Pancake Day ----------
  const k5='Bij de bakker staat: [[Pancake Day is on Tuesday! Pancakes with lemon and sugar. Pancake race in the park at 12 o\'clock.]]<br>';
  bron('M5.cultuur',[
    k5+'Op welke dag is Pancake Day?|op dinsdag|op zondag§Er staat: on Tuesday. Tuesday is dinsdag.|op donderdag§Thursday is donderdag. Er staat Tuesday: dinsdag.|op zaterdag§Er staat: on Tuesday. Tuesday is dinsdag.|uitleg:Tuesday is dinsdag. Pancake Day valt altijd op een dinsdag in februari of maart.',
    k5+'Wat doen de mensen op de pannenkoeken?|citroen en suiker|stroop en poedersuiker§Op het bord staat: lemon and sugar.|kaas en spek§Op het bord staat: lemon and sugar.|appel en kaneel§Op het bord staat: lemon and sugar.|uitleg:Lemon and sugar: citroen en suiker. Zo eten veel Britten hun pannenkoek.',
    k5+'Wat gebeurt er om 12 uur in het park?|een pannenkoekenrace|een picknick met pannenkoeken§Er staat: pancake race. Race betekent wedstrijd.|een bakwedstrijd voor koks§Er staat: pancake race. Je rent met een pannenkoek in een pan.|een optocht met muziek§Er staat: pancake race. Race betekent wedstrijd.|uitleg:Bij een pancake race ren je met een pan. Onderweg gooi je de pannenkoek omhoog.',
    k5+'Na Pancake Day begint de vastentijd. Welk Nederlands feest eindigt op dezelfde dinsdag?|carnaval|Koningsdag§Koningsdag is meestal op 27 april.|Sinterklaas§Sinterklaas vieren we op 5 december.|Pasen§Pasen komt juist aan het eind van de vastentijd.|uitleg:Carnaval eindigt op de dinsdag voor de vastentijd. Dat is dezelfde dag als Pancake Day.'
  ]);

  // ---------- niveau 6: een Brits en een Amerikaans berichtje ----------
  const k6='Twee berichtjes over hetzelfde plan:<br>Amy (Londen): [[Let\'s meet at the underground. Then we go to the cinema.]]<br>Jake (New York): [[Let\'s meet at the subway. Then we go to the movie theater.]]<br>';
  bron('M6.cultuur',[
    k6+'Waar gaan Amy en Jake na het afspreken heen?|naar de bioscoop|naar het theater§Movie theater is Amerikaans voor bioscoop.|naar het station§Daar spreken ze eerst af.|naar een concert§Cinema en movie theater betekenen allebei bioscoop.|uitleg:Cinema (Brits) en movie theater (Amerikaans) betekenen allebei: bioscoop.',
    k6+'Welk Amerikaans woord gebruikt Jake voor [[underground]]?|subway|station§Station staat niet in de berichtjes.|movie theater§Movie theater is de bioscoop.|cinema§Cinema is het Britse woord voor bioscoop.|uitleg:De metro heet in Londen the underground en in New York the subway.',
    k6+'Welk woord voor bioscoop is Brits-Engels?|cinema|movie theater§Movie theater zegt Jake. Dat is Amerikaans-Engels.|subway§Subway is Amerikaans voor metro.|underground§Underground is Brits, maar betekent metro.|uitleg:Amy uit Londen zegt cinema. Dat is Brits-Engels.',
    k6+'Brits- en Amerikaans-Engels hebben soms een ander woord voor hetzelfde. Waar heeft het Nederlands ook soms een ander woord voor hetzelfde?|in Nederland en Vlaanderen|alleen in het Fries§Fries is een eigen taal, geen variant van het Nederlands.|nergens, het Nederlands is overal gelijk§In Vlaanderen zeggen ze soms iets anders, zoals gsm voor mobiel.|alleen in oude boeken§Ook nu verschillen woorden tussen Nederland en Vlaanderen.|uitleg:In Vlaanderen zeggen ze bijvoorbeeld gsm en in Nederland mobiel. Zo is het ook met Brits- en Amerikaans-Engels.'
  ]);

  // ---------- niveau 7: brief van een Britse school ----------
  const k7='Een brief van een school in Engeland: [[Dear parents, from Monday all pupils must wear their school uniform: a blue jumper, a white shirt and a school tie. Lunch is in the dining hall at 12.30. Mrs Hill, Head Teacher]]<br>';
  bron('M7.cultuur',[
    k7+'Wat moeten de leerlingen vanaf maandag dragen?|hun schooluniform|hun gymkleding§Er staat: school uniform.|een blauwe jas en een pet§Er staat: a blue jumper, een blauwe trui.|hun eigen kleren§Ze moeten juist hun uniform dragen.|uitleg:School uniform betekent schooluniform. Een jumper is een trui.',
    k7+'Waar eten de leerlingen hun lunch?|in de eetzaal|in hun eigen klaslokaal§Er staat: in the dining hall.|thuis bij hun ouders§Er staat: in the dining hall.|op het schoolplein§Er staat: in the dining hall.|uitleg:Dining hall betekent eetzaal. Op veel Britse scholen eten leerlingen daar samen.',
    k7+'Wie heeft deze brief geschreven?|de directeur van de school|de mentor van de klas§Head Teacher is de directeur.|een van de ouders§Mrs Hill schrijft juist aan de ouders.|een leerling§Mrs Hill is de Head Teacher: de directeur.|uitleg:Head Teacher is in Engeland de directeur van de school.',
    k7+'In Engeland dragen de meeste leerlingen een schooluniform. Hoe is dat op de meeste Nederlandse scholen?|Daar is geen schooluniform.|Daar is ook een uniform verplicht.§Op de meeste Nederlandse scholen draag je je eigen kleren.|Daar draag je alleen op vrijdag een uniform.§Op de meeste Nederlandse scholen is er geen uniform.|Daar moeten alleen leraren een uniform dragen.§Ook leraren dragen in Nederland gewone kleren.|uitleg:Op de meeste Nederlandse scholen draag je je eigen kleren. In Engeland is een schooluniform heel gewoon.'
  ]);

  // ---------- niveau 8: bord in Yellowstone ----------
  const k8='Op een bord in de Verenigde Staten staat: [[Welcome to Yellowstone, America\'s first national park (1872). Stay at least 25 yards away from bison. Do not feed the animals.]]<br>';
  bron('M8.cultuur',[
    k8+'Hoe ver moet je minstens van een bizon blijven?|25 yards|250 yards§Er staat at least 25 yards: minstens 25 yards.|1872 yards§1872 is het jaar waarin het park begon.|25 feet§Er staat yards, niet feet. 25 feet is maar ongeveer 8 meter.|uitleg:At least 25 yards: minstens 25 yards, dat is ongeveer 23 meter.',
    k8+'Wat mag je volgens het bord niet doen?|de dieren eten geven|foto\'s maken van de dieren§Er staat: do not feed the animals.|in het park wandelen§Er staat: do not feed the animals.|het park binnengaan§Je bent juist welkom: welcome to Yellowstone.|uitleg:Do not feed the animals: geef de dieren geen eten.',
    k8+'Wat is bijzonder aan Yellowstone?|het is het eerste nationale park|het is het grootste dierenpark§Er staat: America\'s first national park.|het is de oudste stad van de VS§Yellowstone is een natuurpark, geen stad.|het is pas net geopend§Het park bestaat al sinds 1872.|uitleg:Yellowstone werd in 1872 het eerste nationale park van de VS en van de wereld.',
    k8+'In de VS meten ze afstanden vaak in yards en miles. Wat gebruiken we in Nederland?|meters en kilometers|ook yards en miles§In Nederland meten we in meters en kilometers.|voeten en duimen§Die oude maten gebruiken we niet meer.|alleen kilometers§Korte afstanden meten we in meters.|uitleg:Nederland gebruikt meters en kilometers. In de VS zie je yards, feet en miles.'
  ]);

  // ---------- niveau 9: bord op een Australisch strand ----------
  const k9='Op een strand in Australië staat in december: [[Christmas at the beach? Swim between the red and yellow flags. Slip, slop, slap: put on a shirt, sunscreen and a hat.]]<br>';
  bron('M9.cultuur',[
    k9+'Waar mag je volgens het bord zwemmen?|tussen de rode en gele vlaggen|bij de rode vlag alleen§Er staat: between the red and yellow flags.|achter de gele vlaggen, ver weg§Je zwemt tussen de vlaggen. Daar letten strandwachten op.|overal, het hele strand§Er staat: swim between the flags.|uitleg:Tussen de rode en gele vlaggen letten strandwachten op de zwemmers.',
    k9+'Wat moet je bij [[slap]] doen?|een hoed opzetten|een shirt aantrekken§Dat hoort bij slip.|zonnebrand smeren§Dat hoort bij slop.|in de schaduw gaan zitten§Er staat: slip, slop, slap: shirt, sunscreen, hat.|uitleg:Slip, slop, slap: shirt aan, zonnebrand op, hoed op. De derde stap is de hoed.',
    k9+'Waarom moet je [[slip, slop, slap]] doen?|als bescherming tegen de sterke zon|om sneller te kunnen zwemmen§Shirt, zonnebrand en hoed helpen niet bij het zwemmen.|als reclame voor een winkel in hoeden§Het bord geeft veiligheidsregels.|omdat het daar in december erg koud is§In december is het in Australië juist zomer.|uitleg:Shirt, zonnebrand en hoed beschermen je huid tegen de sterke Australische zon.',
    k9+'In Australië valt kerst in de zomer. Welk seizoen is het met kerst in Nederland?|winter|zomer§Nederland ligt op het noordelijk halfrond. Daar is het met kerst winter.|lente§De lente begint pas in maart.|herfst§De herfst eindigt rond 21 december. Met kerst is het winter.|uitleg:Australië ligt op het zuidelijk halfrond. Daar is het zomer als het in Nederland winter is.'
  ]);

  // ---------- niveau 10: brief over de Britse TV Licence ----------
  const k10='In een brief in het Verenigd Koninkrijk staat: [[You need a TV Licence to watch live TV on any channel or to use BBC iPlayer. The licence fee pays for the BBC.]]<br>';
  bron('M10.cultuur',[
    k10+'Wanneer heb je volgens de brief een TV Licence nodig?|als je live tv kijkt of BBC iPlayer gebruikt|alleen als je een nieuwe televisie koopt§Er staat: to watch live TV or to use BBC iPlayer.|alleen als je naar de BBC kijkt§Er staat: live TV on any channel, dus op elke zender.|als je een film in de bioscoop ziet§De brief gaat over tv kijken thuis.|uitleg:Live TV on any channel: live tv op elke zender. Ook voor BBC iPlayer heb je de licence nodig.',
    k10+'Waar gaat het geld van de [[licence fee]] naartoe?|naar de BBC|naar alle tv-zenders samen§Er staat: the licence fee pays for the BBC.|naar de koning§Er staat: the licence fee pays for the BBC.|naar de makers van televisies§Er staat: the licence fee pays for the BBC.|uitleg:The licence fee pays for the BBC: met dat geld wordt de BBC betaald.',
    k10+'Wat is [[BBC iPlayer]] waarschijnlijk?|een dienst om BBC-programma\'s online te kijken|een radiozender van de BBC§Bij iPlayer gaat het om tv kijken, zoals bij live TV.|een tijdschrift van de BBC§In de brief gaat het om kijken.|een spelcomputer§De brief gaat over tv en de BBC.|uitleg:BBC iPlayer is de online dienst van de BBC. Je kijkt er programma\'s op je telefoon, tablet of computer.',
    k10+'De BBC wordt betaald met de licence fee. Hoe wordt de Nederlandse publieke omroep (NPO) vooral betaald?|met geld van de overheid|met een kijkgeld per huishouden§Het kijk- en luistergeld is in 2000 afgeschaft.|alleen met reclame§De NPO heeft wel reclame, maar krijgt vooral geld van de overheid.|met abonnementen per zender§Voor de NPO-zenders betaal je geen abonnement.|uitleg:Sinds 2000 betaalt de overheid de publieke omroep uit belastinggeld. Daarvoor was er kijk- en luistergeld, net als de Britse licence fee.'
  ]);

  // ---------- niveau 11: blauw bord aan een huis in Londen ----------
  const k11='Op een blauw bord aan een huis in Londen staat: [[Emmeline Pankhurst 1858-1928, Pioneer of Women\'s Suffrage, lived here.]]<br>';
  bron('M11.cultuur',[
    k11+'Wat vertelt dit bord?|dat Pankhurst in dit huis woonde|dat Pankhurst hier een school begon voor meisjes§Er staat: lived here, woonde hier.|dat dit huis in 1858 is gebouwd§1858 is het jaar waarin Pankhurst werd geboren.|dat hier nu een museum over vrouwenrechten is§Er staat alleen: lived here.|uitleg:Blauwe borden in Londen laten zien waar een bekend persoon heeft gewoond.',
    k11+'Waarvoor zette Emmeline Pankhurst zich in?|voor kiesrecht voor vrouwen|voor betere scholen voor kinderen§Er staat: Women\'s Suffrage. Suffrage is kiesrecht.|voor de bouw van nieuwe huizen§Er staat: Women\'s Suffrage. Suffrage is kiesrecht.|voor de rechten van arbeiders in fabrieken§Er staat: Women\'s Suffrage, kiesrecht voor vrouwen.|uitleg:A pioneer of Women\'s Suffrage: een voorvechter van kiesrecht voor vrouwen.',
    k11+'In welk jaar overleed Emmeline Pankhurst?|1928|1858§In 1858 werd ze geboren.|1918§Het bord noemt 1858-1928. Ze overleed in 1928.|1945§Het bord noemt 1858-1928. Ze overleed in 1928.|uitleg:1858-1928: ze werd geboren in 1858 en overleed in 1928. Dat jaar kregen alle Britse vrouwen hetzelfde kiesrecht als mannen.',
    k11+'In 1928 kregen alle Britse vrouwen hetzelfde kiesrecht als mannen. Wanneer kregen vrouwen in Nederland kiesrecht?|in 1919|in 1848§In 1848 kwam er een nieuwe grondwet, nog zonder kiesrecht voor vrouwen.|in 1945§Vrouwen stemden in Nederland al voor de Tweede Wereldoorlog.|in 1971§In 1971 mochten vrouwen in Nederland al ruim vijftig jaar stemmen.|uitleg:In Nederland kregen vrouwen in 1919 kiesrecht. Dat was eerder dan het gelijke kiesrecht in het Verenigd Koninkrijk (1928).'
  ]);

  // ---------- niveau 12: citaat van Shakespeare ----------
  const k12='Uit een toneelstuk van Shakespeare (rond 1600): [[All the world\'s a stage, and all the men and women merely players.]]<br>';
  bron('M12.cultuur',[
    k12+'Waarmee vergelijkt de schrijver de wereld?|met een toneel|met een sportveld§Players zijn hier toneelspelers, geen sporters.|met een groot huis§Er staat: the world\'s a stage.|met een feest§Er staat: the world\'s a stage. Stage is toneel.|uitleg:All the world\'s a stage: de hele wereld is een toneel.',
    k12+'Wat zijn de mensen volgens dit citaat?|toneelspelers|toeschouwers§Er staat: merely players. Players zijn spelers.|schrijvers§Er staat: merely players. Players zijn spelers.|koningen§Er staat: merely players. Players zijn spelers.|uitleg:Merely players: slechts spelers. Iedereen speelt een rol in het leven.',
    k12+'Welk stijlmiddel gebruikt de schrijver hier?|een metafoor|een vraag aan de lezer§Er staat een bewering, geen vraag.|een opsomming van feiten§De wereld wordt hier vergeleken met een toneel.|een overdrijving van een getal§Er staat geen getal in het citaat.|uitleg:De wereld wordt een toneel genoemd, zonder het woord zoals. Dat is een metafoor.',
    k12+'Welke Nederlandse schrijver werkte in dezelfde tijd als Shakespeare?|Joost van den Vondel|Multatuli§Multatuli schreef in de 19e eeuw (Max Havelaar, 1860).|Annie M.G. Schmidt§Annie M.G. Schmidt schreef in de 20e eeuw.|Gerard Reve§Gerard Reve schreef in de 20e eeuw.|uitleg:Shakespeare leefde van 1564 tot 1616. Vondel (1587-1679) schreef in de Gouden Eeuw toneelstukken, zoals Gijsbrecht van Aemstel.'
  ]);
  const _maakItemBron=maakItem;
  maakItem=function(id,opt){ const it=_maakItemBron(id,opt);
    if(it&&it.v&&it.v.bron&&it.vorm!=='mc'&&!(opt&&opt.vorm)) return _maakItemBron(id,Object.assign({},opt,{vorm:'mc'}));
    return it };
})();
