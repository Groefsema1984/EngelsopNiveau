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
  ['letterlijk','Waar was de sleutel?','aan een haakje boven de deur','in het slot','onder de boekenkast','in het dagboek'],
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
  'Je verstaat de persoon aan de telefoon niet goed.|Sorry, could you speak a bit more slowly, please? / Sorry, I can\'t hear you very well.|Sorry, could you speak faster?§Dan wordt het nog moeilijker.|Thank you, goodbye.§Dan beëindig je het gesprek.|What is your name?§Dat helpt niet om hem te verstaan.',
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
