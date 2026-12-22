// ===== Cambridge-taaktypen (grote ronde 22-12, Top 5 Engels stap 5) =====
// Vier taaktypen uit het onderdeel Reading and Use of English van Cambridge B2 First, volgens de officiële beschrijving
// (cambridgeenglish.org, exam format, en de B2 First teaching tips):
//  - Open cloze (deel 2): één woord per gat, vooral grammatica en vaste combinaties. Een samentrekking (didn't) telt als twee woorden.
//  - Key word transformation (deel 4): maak de tweede zin af met 2 tot 5 woorden, inclusief het gegeven woord. Dat woord verander je niet.
//  - Gapped text (deel 6): kies de zin die in het gat past. Op het examen: 6 gaten en 7 zinnen, waarvan één over.
//  - Multiple matching (deel 7): bij welke tekst of persoon hoort de bewering?
// In de app oefen je één gat of één bewering per keer. Dit is oefenen in de vorm van het examen; het is geen officieel
// Cambridge-materiaal en het levert geen certificaat of uitslag op. "Cambridge" staat hier alleen om het taaktype te beschrijven.
(function(){
  const NOOT=' Dit taaktype komt voor in Cambridge B2 First (Reading and Use of English). Hier oefen je één opgave per keer. Het is geen officieel examenmateriaal en je krijgt er geen certificaat mee.';

  // ---------- Open cloze: één woord per gat ----------
  const cloze=PGO({id:'G10.opencloze',niv:10,dom:'G',sub:'zinsbouw',naam:'Open cloze: één woord per gat',opdracht:'Welk woord past in het gat? Er past maar één woord.',
    uitleg:'Bij een open cloze vul je in elk gat precies één woord in. Meestal is het een klein woord: een voorzetsel (for, of, in), een hulpwerkwoord (had, do), een lidwoord (the) of een verbindingswoord (nor, than, despite). Lees de hele zin, en kijk wat ervoor en erna staat. Een samentrekking zoals didn\'t telt als twee woorden, dus die past niet.'+NOOT},[
    "@I've been waiting for you ___ over an hour!|for|since§Since gebruik je met een beginpunt (since three o'clock). Bij een tijdsduur: for.|during§During staat voor een gebeurtenis (during the film), niet voor een tijdsduur.",
    "@She isn't used ___ getting up so early.|to|for§De vaste combinatie is be used to + -ing.|with§Be used to = gewend zijn aan. With past hier niet.",
    "@It was ___ a beautiful day that we went to the beach.|such|so§So staat voor een bijvoeglijk naamwoord zonder a: so beautiful. Met a beautiful day: such.|very§Very past niet in de combinatie ... that (zo ... dat).",
    "@Neither Tom ___ his sister wanted to go to the party.|nor|or§Bij neither hoort nor.|and§Neither ... nor = geen van beiden.",
    "@I fell asleep ___ the middle of the film.|in|at§De vaste combinatie is in the middle of.|on§On the middle bestaat niet in deze betekenis.",
    "@Take an umbrella ___ case it rains.|in|for§De vaste combinatie is in case (voor het geval dat).|on§On case bestaat niet.",
    "@___ the noise outside, the baby slept well.|Despite|Although§Na although komt een hele zin met onderwerp en werkwoord. Hier staat alleen the noise: despite.|However§However kan niet voor een zelfstandig naamwoord als the noise staan.",
    "@This is the house ___ my grandfather was born.|where|which§Met which heb je ook in nodig (in which). Eén woord voor een plaats: where.|who§Who gebruik je voor personen.",
    "@I'd rather stay at home ___ go out tonight.|than|then§Then = dan (daarna). Bij een vergelijking: than.|to§Na would rather ... komt than.",
    "@He asked me ___ I had ever been to Scotland.|if|that§Bij een ja-neevraag in de indirecte rede gebruik je if of whether.|what§What past niet: het is een ja-neevraag.",
    "@We ran out ___ milk, so I went to the shop.|of|from§De vaste combinatie is run out of (niets meer over hebben).|off§Off past niet in run out of.",
    "@The more you practise, ___ better you get.|the|more§Het patroon is the more ..., the better ...|so§Bij dit patroon staat er twee keer the.",
    "@She has lived in London ___ 2015.|since|for§For gebruik je met een tijdsduur (for ten years). Bij een beginpunt (2015): since.|from§From ... to gebruik je bij een begin en een eind.",
    "@Hardly ___ we sat down when the phone rang.|had|did§Na hardly aan het begin komt inversie met de past perfect: had we sat down.|have§Het gaat over het verleden: had.",
    "@'I don't like coffee.' 'Neither ___ I.'|do|am§Bij like (een gewoon werkwoord) gebruik je do.|so§So do I betekent 'ik wel'. Bij een ontkenning: neither do I.",
    "@I'll always support you, ___ matter what happens.|no|not§De vaste combinatie is no matter what (wat er ook gebeurt).|any§Any matter bestaat niet in deze betekenis.",
    "@He apologised ___ being late.|for|of§De vaste combinatie is apologise for (sorry zeggen voor iets).|to§Apologise to gebruik je voor de persoon: apologise to your teacher.",
    "@It took me two weeks to get ___ my cold.|over|off§Get over = herstellen van. Get off = uitstappen.|out§Get out of = ergens uit komen."
  ]);
  const CLOZE_ALT={"@He asked me ___ I had ever been to Scotland.":['whether']};
  cloze.alt=v=>CLOZE_ALT[v.vraag]||[];

  // ---------- Key word transformation: 2 tot 5 woorden, met het gegeven woord ----------
  const KWT_UITLEG='Je krijgt een zin, een woord in hoofdletters en een tweede zin met een gat. Maak de tweede zin af, zodat hij hetzelfde betekent als de eerste. Gebruik 2 tot 5 woorden, inclusief het gegeven woord, en verander dat woord niet. Een samentrekking zoals haven\'t telt als twee woorden.';
  const kwt=(a,woord,b)=>`@${a} <b lang="en">${woord}</b> → ${b}`;
  const KWT=[
    [kwt("I last saw Anna three years ago.","HAVEN'T","I ___ three years."),"haven't seen Anna for",["have not seen Anna for"],"haven't seen Anna since§Since hoort bij een beginpunt. Bij een tijdsduur (three years): for.","didn't see Anna for§Het gaat tot nu toe: present perfect, haven't seen."],
    [kwt("It isn't necessary for you to come.","HAVE","You ___ come."),"don't have to",["do not have to"],"mustn't have to§Mustn't en have to samen kan niet.","haven't to§In het Engels zeg je don't have to."],
    [kwt("They will build a new school next year.","BE","A new school ___ next year."),"will be built",["is going to be built"],"will be build§Na be komt het voltooid deelwoord: built.","will built§Na will komt be + voltooid deelwoord: will be built."],
    [kwt("I'm sorry that I didn't study harder.","WISH","I ___ harder."),"wish I had studied",["wish I'd studied"],"wish I studied§Spijt over het verleden: wish + past perfect (had studied).","wish I would study§Wish + would gaat over iets wat je anders wilt zien, niet over spijt achteraf."],
    [kwt("'I'll call you tomorrow,' Tom said to me.","WOULD","Tom told me that he ___ the next day."),"would call me",[],"will call me§In de indirecte rede wordt will: would.","would called me§Na would komt het hele werkwoord: call."],
    [kwt("Perhaps she missed the train.","MIGHT","She ___ the train."),"might have missed",[],"might missed§Na might komt have + voltooid deelwoord.","might has missed§Na might komt altijd have, nooit has."],
    [kwt("Although it was raining, we went for a walk.","SPITE","We went for a walk ___ the rain."),"in spite of",[],"despite of§Despite gebruik je zonder of. Met spite: in spite of.","in spite§In spite heeft of nodig."],
    [kwt("I didn't go to the party because I was ill.","IF","I would have gone to the party ___ ill."),"if I hadn't been",["if I had not been"],"if I wasn't§Het gaat over het verleden: third conditional met had (not) been.","if I haven't been§In de third conditional staat de past perfect: hadn't been."],
    [kwt("He started playing the piano five years ago.","BEEN","He ___ the piano for five years."),"has been playing",[],"is playing§Bij for five years tot nu toe: present perfect continuous.","has been play§Na been komt de -ing-vorm."],
    [kwt("This is the best film I have ever seen.","NEVER","I ___ a better film."),"have never seen",[],"never saw§Ervaring tot nu toe: present perfect, have never seen.","have never see§Na have komt het voltooid deelwoord: seen."],
    [kwt("Nobody in the class is taller than Mark.","TALLEST","Mark is ___ the class."),"the tallest in",["the tallest person in","the tallest pupil in","the tallest student in","the tallest boy in"],"the tallest of§Bij een groep of plaats (the class) gebruik je in.","tallest in§Bij een overtreffende trap hoort the."],
    [kwt("Can you lend me your bike?","BORROW","Can I ___ bike?"),"borrow your",[],"borrow me your§Bij borrow is er geen me: je leent iets van iemand.","lend your§Gebruik het gegeven woord borrow en verander het niet."],
    [kwt("It was such a hot day that we stayed inside.","SO","The day was ___ we stayed inside."),"so hot that",[],"such hot that§Such staat voor a + zelfstandig naamwoord. Voor alleen hot: so.","so hot as§Het patroon is so ... that."],
    [kwt("My brother is too young to drive.","OLD","My brother is not ___ to drive."),"old enough",[],"enough old§Enough staat na het bijvoeglijk naamwoord: old enough.","too old§Too old betekent te oud. Dat is niet dezelfde betekenis."],
    [kwt("The last time I went swimming was in July.","BEEN","I ___ since July."),"haven't been swimming",["have not been swimming"],"didn't go swimming§Met since en tot nu toe: present perfect.","haven't been swim§Na been komt hier de -ing-vorm: swimming."],
    [kwt("Someone made us wait for an hour.","WERE","We ___ wait for an hour."),"were made to",[],"were made§In de lijdende vorm komt to na made: were made to wait.","were make to§Na were komt het voltooid deelwoord: made."]
  ];
  const kw=PGO({id:'G11.transformatie',niv:11,dom:'G',sub:'zinsbouw',naam:'Key word transformation: zelfde betekenis, ander woord',opdracht:'Maak de tweede zin af met 2 tot 5 woorden. Gebruik het woord in hoofdletters.',
    uitleg:KWT_UITLEG+NOOT},KWT.map(x=>[x[0],x[1]].concat(x.slice(3)).join('|')));
  const KWT_ALT={}; KWT.forEach(x=>{ KWT_ALT[x[0]]=x[2] });
  kw.alt=v=>KWT_ALT[v.vraag]||[];

  // ---------- Gapped text: welke zin past in het gat? ----------
  const gat=(voor,na)=>`@<i lang="en">${voor} ___ ${na}</i> Which sentence fits the gap?`;
  PG({id:'L10.gatentekst',niv:10,dom:'L',sub:'verbanden',naam:'Gapped text: welke zin past in het gat?',opdracht:'Welke zin past in het gat?',
    uitleg:'Bij een gapped text is er een zin uit de tekst gehaald. Kijk naar de zin vóór en na het gat. Verwijswoorden (this, they, it, such), signaalwoorden (however, as a result, for example) en herhaalde woorden laten zien welke zin past. Op het examen zijn er zes gaten en zeven zinnen: één zin blijft over.'+NOOT},[
    gat("Many teenagers say they cannot study without music.","However, research suggests that songs with lyrics make it harder to remember what you read.")+"|They believe it helps them to concentrate.|As a result, they never listen to music while studying.§As a result past niet: de vorige zin zegt juist dat ze wel muziek luisteren.|This is why schools have banned music.§Over scholen gaat het niet; however daarna verwijst naar wat de tieners geloven.",
    gat("The village used to have three shops.","Now the nearest supermarket is twelve kilometres away.")+"|One by one, they all closed down.|They were all opened last year by the same family.§Dan zou er nog een winkel zijn. De zin erna zegt dat de dichtstbijzijnde ver weg is.|Two of them sold bread.§Dat verklaart niet waarom de supermarkt nu zo ver weg is.",
    gat("Our school started a vegetable garden in March.","By June, the pupils were cooking soup with their own carrots and beans.")+"|At first, nothing seemed to grow.|Soon the garden was closed again.§Dan konden de leerlingen in juni niet koken met hun eigen groente.|The pupils did not like vegetables.§Dat sluit niet aan bij de zin erna over koken met eigen groente.",
    gat("Electric scooters are popular in many cities.","For example, some riders leave them in the middle of the pavement.")+"|But they also cause problems.|They are cheap and fast.§For example erna geeft een voorbeeld van een probleem, niet van een voordeel.|Most cities have banned them.§Dat zou niet passen bij 'are popular in many cities'.",
    gat("Some people think that video games make children lazy.","Players have to plan, solve problems and work together with others.")+"|Others argue that games can train useful skills.|Children should play outside more often after school.§De zin erna noemt vaardigheden die je leert; dat sluit aan bij een tegengeluid.|Video games are very expensive.§Over geld gaat de zin erna niet.",
    gat("Bees are vital for our food supply.","Without them, there would be far fewer fruits and vegetables in the shops.")+"|They pollinate about a third of the crops we eat.|Some people are afraid of being stung when they eat outside.§Them verwijst naar de bijen als bestuivers; de angst voor steken legt dat niet uit.|Honey is sold in most supermarkets.§De zin erna gaat over fruit en groente, niet over honing.",
    gat("Last summer I worked in a café for the first time.","By the end of the summer, I could carry four plates at once.")+"|At the beginning, I kept dropping things.|I did not really want to work there at all that summer.§Dat sluit niet aan bij de vooruitgang in de zin erna.|The café was closed in August.§Dan kon ik aan het eind van de zomer daar niet werken.",
    gat("Learning a language takes time.","Even ten minutes a day can make a real difference.")+"|The key is to practise a little every day.|Most people give up after a week.§Even ten minutes erna gaat over wat helpt; deze zin geeft geen advies.|Some languages have very difficult grammar.§Dat sluit niet aan bij de tien minuten per dag.",
    gat("The first mobile phones were very large.","Today, a phone fits easily in your pocket.")+"|Some of them weighed almost a kilogram.|They were also very cheap, so most families bought one.§De zin erna gaat over grootte, niet over prijs.|Everybody had one in 1985.§Dat klopt niet en sluit niet aan bij de grootte.",
    gat("Our neighbours keep chickens in their garden.","In return, they give us fresh eggs every week.")+"|When they go on holiday, we feed the chickens for them.|The chickens make a lot of noise early in the morning, even at weekends.§In return verwijst naar iets wat wij voor de buren doen.|Chickens need a lot of space.§In return past niet na een feit over kippen.",
    gat("Volunteering can be good for your health.","These people also say they feel less stressed.")+"|Studies show that volunteers often sleep better.|Many charities need more volunteers.§These people verwijst naar mensen over wie al iets gezegd is; also wijst op een eerder voordeel.|You do not get paid for volunteering.§Dat sluit niet aan bij 'also say they feel less stressed'.",
    gat("The museum was almost empty when we arrived.","An hour later, it was so busy that we could hardly see the paintings.")+"|But that soon changed.|We decided to go home.§Dan waren we een uur later niet meer in het museum.|It is open every day.§Dat legt de verandering van leeg naar druk niet uit.",
    gat("Plastic bottles take hundreds of years to break down.","That is why more and more people carry a reusable bottle.")+"|Meanwhile, they pollute the oceans.|They are also very light, which makes them easy to carry around.§That is why verwijst naar een nadeel; licht zijn is een voordeel.|Water in bottles is expensive.§De zin ervoor en erna gaan over afval, niet over prijs.",
    gat("My grandmother did not learn to swim until she was sixty.","Now she swims twenty lengths every morning.")+"|She was afraid of water for most of her life.|She swam in competitions as a child.§Dat past niet bij 'did not learn to swim until she was sixty'.|The pool closed when she was sixty.§Dan kon ze daar nu niet elke ochtend zwemmen.",
    gat("Many people check their phones as soon as they wake up.","Instead, they suggest reading, stretching or simply having breakfast first.")+"|Experts say this is not a healthy habit.|Phones have become much cheaper and faster over the last ten years.§Instead en they suggest verwijzen naar experts met een advies.|Some people have two phones.§Dat sluit niet aan bij het advies in de zin erna.",
    gat("Our class wanted to raise money for a local shelter.","In the end, we sold more than two hundred cakes.")+"|So we decided to organise a bake sale.|The shelter already had enough money from the town council that year.§Dan was er geen reden om geld in te zamelen.|Nobody in our class can bake.§Dat sluit niet aan bij 'sold more than two hundred cakes'."
  ]);

  // ---------- Multiple matching: wie zegt het? ----------
  const SETS=[
    {t:"Four teenagers talk about their weekend jobs. <b>Amira:</b> I work at a riding school. The pay is low, but I can ride the horses for free. <b>Ben:</b> I deliver newspapers at six in the morning. It's quiet, and I'm home before anyone else is awake. <b>Chloe:</b> I help at my uncle's restaurant. It's hard work, but I'm learning to cook. <b>Daniel:</b> I tutor younger children in maths. I'm saving for a laptop.",
     v:[["Who can use something for free at work?","Amira","Chloe§Chloe leert koken, maar zegt niets over iets gratis gebruiken.","Ben§Ben noemt alleen dat het rustig is."],
        ["Who starts work very early?","Ben","Daniel§Daniel noemt geen tijd.","Amira§Amira zegt niets over de tijd."],
        ["Who is learning a new skill?","Chloe","Daniel§Daniel geeft les; hij leert zelf geen nieuwe vaardigheid.","Amira§Amira rijdt al paard en noemt niets nieuws."],
        ["Who is saving for something?","Daniel","Amira§Amira zegt dat het loon laag is, niet waarvoor ze spaart.","Ben§Ben zegt niets over sparen."]]},
    {t:"Four people describe a city trip. <b>Eva:</b> Rome was beautiful, but far too crowded in August. <b>Finn:</b> In Lisbon I walked everywhere, although the hills were tiring. <b>Grace:</b> Edinburgh was cheaper than I expected, so I stayed two extra nights. <b>Hugo:</b> I loved Berlin's museums, but it rained every single day.",
     v:[["Who changed their plans during the trip?","Grace","Finn§Finn zegt niets over zijn plannen veranderen.","Eva§Eva noemt alleen de drukte."],
        ["Who complains about the weather?","Hugo","Eva§Eva klaagt over de drukte, niet over het weer.","Finn§Finn noemt de heuvels, niet het weer."],
        ["Who mentions a problem with the number of tourists?","Eva","Hugo§Hugo noemt regen, niet drukte.","Grace§Grace was blij met de prijs."],
        ["Who found getting around physically hard?","Finn","Grace§Grace zegt niets over lopen.","Hugo§Hugo noemt musea en regen."]]},
    {t:"Four students talk about how they revise. <b>Isla:</b> I make flashcards and test myself on the bus. <b>Jack:</b> I study with a friend, because explaining things out loud helps me. <b>Kaya:</b> I need complete silence, so I go to the library. <b>Leo:</b> I used to read my notes again and again, but now I do old exam papers instead.",
     v:[["Who has changed their way of revising?","Leo","Isla§Isla noemt geen verandering.","Kaya§Kaya zegt wat ze nodig heeft, niet dat het anders is dan vroeger."],
        ["Who revises while travelling?","Isla","Kaya§Kaya gaat naar de bibliotheek.","Jack§Jack noemt niet waar hij leert."],
        ["Who learns best by talking?","Jack","Leo§Leo maakt oude examens.","Isla§Isla overhoort zichzelf, maar noemt niet hardop uitleggen."],
        ["Who cannot work with noise around them?","Kaya","Jack§Jack werkt juist samen en praat hardop.","Leo§Leo zegt niets over geluid."]]},
    {t:"Four readers review the same novel. <b>Maya:</b> The story was gripping, but the ending felt rushed. <b>Noah:</b> I didn't like the main character at first, but by the end I understood her. <b>Olivia:</b> It's far too long; I nearly gave up halfway. <b>Pablo:</b> The descriptions of the island made me want to travel there.",
     v:[["Who changed their opinion of a character?","Noah","Maya§Maya gaat over het verhaal en het einde.","Olivia§Olivia gaat over de lengte."],
        ["Who was disappointed by how the book finishes?","Maya","Olivia§Olivia klaagt over de lengte, niet over het einde.","Noah§Noah begreep het hoofdpersonage aan het eind juist beter."],
        ["Who almost stopped reading?","Olivia","Pablo§Pablo was juist enthousiast.","Maya§Maya vond het verhaal spannend."],
        ["Who was inspired by the setting?","Pablo","Noah§Noah gaat over het hoofdpersonage.","Maya§Maya noemt de plek niet."]]}
  ];
  const mm=[]; SETS.forEach(s=>s.v.forEach(q=>{ mm.push(`@<span lang="en">${s.t}</span> <b lang="en">${q[0]}</b>|`+q.slice(1).join('|')) }));
  PG({id:'L11.matching',niv:11,dom:'L',sub:'letterlijk',naam:'Multiple matching: wie zegt wat?',opdracht:'Wie zegt dit? Zoek het stukje in de tekst.',
    uitleg:'Bij multiple matching lees je een paar korte teksten of meningen. Bij elke bewering zoek je wie het zegt. Lees eerst de bewering en zoek dan gericht (scannen). Let op: vaak staat er in een andere tekst een woord dat erop lijkt, maar het betekent iets anders.'+NOOT},mm);
})();
