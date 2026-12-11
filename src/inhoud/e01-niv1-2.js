// ===== Niveau 1 en 2 (groep 3 en 4, pre-A1): alleen luisteren en nazeggen, geen Engels in beeld =====
// Kerndoel po: kinderen maken spelenderwijs kennis met Engels. Ze verstaan losse woorden en korte opdrachten
// en zeggen woorden en vaste zinnetjes na. Lezen en schrijven in het Engels begint op niveau 3.

// ---------- Niveau 1: woordenschat ----------
woordenEN(1,'kleuren','Kleuren',[
  'red|rood|My ball is ~.|🔴','blue|blauw|The sky is ~.|🔵','green|groen|The grass is ~.|🟢','yellow|geel|The sun is ~.|🟡',
  'orange|oranje|I like ~.|🟠','purple|paars|My bag is ~.|🟣','black|zwart|The cat is ~.|⚫','white|wit|The snow is ~.|⚪',
  'brown|bruin|The dog is ~.|🟤','pink|roze|The pig is ~.|🩷']);
woordenEN(1,'dieren','Dieren',[
  'cat|kat|Look, a ~!|🐱','dog|hond|I have a ~.|🐶','bird|vogel|The ~ can fly.|🐦','fish|vis|The ~ can swim.|🐟',
  'horse|paard|I can ride a ~.|🐴','cow|koe|The ~ says moo.|🐮','pig|varken|The ~ is pink.|🐷','rabbit|konijn|My ~ can jump.|🐰',
  'duck|eend|The ~ is in the water.|🦆','mouse|muis|A little ~!|🐭']);
woordenEN(1,'getallen','Getallen tot tien',[
  'one|een (1)|I have ~ nose.|1️⃣','two|twee (2)|I have ~ eyes.|2️⃣','three|drie (3)|~ little cats.|3️⃣','four|vier (4)|A dog has ~ legs.|4️⃣',
  'five|vijf (5)|I have ~ fingers.|5️⃣','six|zes (6)|I am ~.|6️⃣','seven|zeven (7)|I am ~ years old.|7️⃣','eight|acht (8)|~ birds in a tree.|8️⃣',
  'nine|negen (9)|~ red apples.|9️⃣','ten|tien (10)|Count to ~!|🔟']);

// ---------- Niveau 1: luisteren ----------
luisterZinnen(1,'opdrachten','Opdrachten in de klas',[
  'Stand up, please.|🧍 opstaan|🪑 gaan zitten|👏 in je handen klappen|🤫 stil zijn',
  'Sit down, please.|🪑 gaan zitten|🧍 gaan staan|🦘 omhoog springen|👋 naar iemand zwaaien',
  'Clap your hands.|👏 in je handen klappen|👋 naar iemand zwaaien|🦘 hoog springen|🧍 gaan staan',
  'Wave goodbye.|👋 zwaaien|👏 in je handen klappen|🪑 gaan zitten|🤫 stil zijn',
  'Jump!|🦘 springen|🪑 gaan zitten|👋 zwaaien|👂 luisteren',
  'Be quiet, please.|🤫 stil zijn|🦘 springen|👏 in je handen klappen|🧍 opstaan',
  'Listen!|👂 luisteren|👀 kijken|🦘 springen|👋 zwaaien',
  'Look at me.|👀 naar de juf of meester kijken|👂 goed luisteren naar een liedje|🪑 op je stoel gaan zitten|👏 in je handen klappen',
  'Turn around.|🔄 omdraaien|🦘 springen|🧍 opstaan|🤫 stil zijn'],{opdracht:'🎧 Luister. Wat moet je doen?'});
luisterZinnen(1,'woorden','Mijn lichaam',[
  'This is my nose.|👃 neus|👂 oor|👁️ oog|👄 mond',
  'This is my ear.|👂 oor|👃 neus|✋ hand|🦶 voet',
  'These are my eyes.|👀 ogen|👂 oren|🦵 benen|✋ handen',
  'This is my mouth.|👄 mond|👃 neus|👁️ oog|🦶 voet',
  'This is my hand.|✋ hand|🦶 voet|👂 oor|👄 mond',
  'This is my foot.|🦶 voet|✋ hand|👃 neus|👁️ oog',
  'Touch your head.|🙆 hoofd|🦵 been|✋ hand|👂 oor',
  'Touch your legs.|🦵 benen|🙆 hoofd|👀 ogen|👄 mond'],{opdracht:'🎧 Luister. Over welk deel van je lichaam gaat het?'});
luisterEN(1,'verhaal','Korte verhaaltjes',[
  {titel:'Tom en zijn huisdier',soort:'verhaaltje',tekst:'Hello! I am Tom. I have a dog. My dog is brown. His name is Max. Max can jump!',
   vragen:['Welk dier heeft Tom?|🐶 een hond|🐱 een kat|🐟 een vis|🐰 een konijn','Welke kleur heeft het dier?|🟤 bruin|⚫ zwart|⚪ wit|🔴 rood','Wat kan Max?|🦘 springen|🐟 zwemmen|🐦 vliegen|🎤 zingen']},
  {titel:'Op de boerderij',soort:'verhaaltje',tekst:'Look! A farm. I see a cow. I see a pig. The pig is pink. And I see three ducks.',
   vragen:['Hoeveel eenden zie je?|3️⃣ drie|1️⃣ één|5️⃣ vijf|🔟 tien','Welke kleur heeft het varken?|🩷 roze|🟤 bruin|⚫ zwart|🟢 groen','Waar zijn de dieren?|🚜 op de boerderij|🏫 op school|🏖️ op het strand|🏠 in de keuken']},
  {titel:'Mia is jarig',soort:'verhaaltje',tekst:'Hi, I am Mia. Today I am seven! I have a cake. The cake is yellow. Happy birthday, Mia!',
   vragen:['Hoe oud is Mia vandaag?|7️⃣ zeven|6️⃣ zes|8️⃣ acht|🔟 tien','Welke kleur heeft de taart?|🟡 geel|🔵 blauw|🟢 groen|🟣 paars','Wat is er vandaag?|🎂 Mia is jarig|🏫 Mia gaat naar school|🐶 Mia krijgt een hond|🌧️ Het regent']}]);

// ---------- Niveau 1: spreken ----------
nazeggen(1,'groeten','Groeten en bedanken',[
  'Hello!|Hallo!|hi','Good morning!|Goedemorgen!','Goodbye!|Dag! Tot ziens!|bye;bye bye','Thank you!|Dank je wel!|thanks',
  'Please.|Alsjeblieft.','My name is Sam.|Ik heet Sam.','How are you?|Hoe gaat het met je?','I am fine.|Het gaat goed met me.|I\'m fine']);
nazeggen(1,'tellen','Tellen en kleuren noemen',[
  'One, two, three!|Een, twee, drie!','Four, five, six!|Vier, vijf, zes!','It is red.|Het is rood.|it\'s red','It is blue.|Het is blauw.|it\'s blue',
  'I like green.|Ik vind groen mooi.','I have a cat.|Ik heb een kat.','Look, a dog!|Kijk, een hond!','I see a fish.|Ik zie een vis.']);
luisterZinnen(1,'reageren','Wat vraagt de juf?',[
  'What is your name?|Hoe heet je?|Hoe oud ben je?|Hoe gaat het met je?|Wat is je lievelingskleur?',
  'How old are you?|Hoe oud ben je?|Hoe heet je?|Waar woon je?|Heb je een huisdier?',
  'How are you?|Hoe gaat het met je?|Hoe oud ben je?|Hoe heet je?|Wat is je lievelingsdier?',
  'What colour is it?|Welke kleur is het?|Hoeveel zijn het er?|Welk dier is het?|Hoe heet je?',
  'How many cats?|Hoeveel katten zijn er?|Welke kleur heeft de kat?|Waar is de kat?|Hoe heet de kat?',
  'Do you have a pet?|Heb je een huisdier?|Hoe oud ben je?|Welke kleur is het?|Hoe gaat het met je?'],
  {id:'M1.reageren',dom:'M',sub:'reageren',opdracht:'🎧 Luister naar de vraag. Wat wil de juf weten?'});

// ---------- Niveau 2: woordenschat ----------
woordenEN(2,'school','In de klas',[
  'pen|pen|I write with a ~.|🖊️','pencil|potlood|Can I have a ~?|✏️','book|boek|Open your ~.|📕','bag|tas|My ~ is heavy.|🎒',
  'chair|stoel|Sit on your ~.|🪑','table|tafel|The book is on the ~.|🟫','scissors|schaar|Cut with the ~.|✂️','ruler|liniaal|Draw a line with your ~.|📏',
  'teacher|juf of meester|Listen to the ~.|🧑‍🏫','computer|computer|Play a game on the ~.|💻']);
woordenEN(2,'familie','Mijn familie',[
  'mother|moeder|This is my ~.|👩','father|vader|My ~ is tall.|👨','sister|zus|My ~ is ten.|👧','brother|broer|My ~ plays football.|👦',
  'baby|baby|The ~ is sleeping.|👶','grandma|oma|I visit my ~.|👵','grandpa|opa|My ~ has a dog.|👴','family|gezin, familie|This is my ~.|👨‍👩‍👧‍👦']);
woordenEN(2,'eten','Eten en drinken',[
  'apple|appel|I eat an ~.|🍎','banana|banaan|The monkey likes a ~.|🍌','bread|brood|I have ~ with cheese.|🍞','milk|melk|A glass of ~, please.|🥛',
  'cheese|kaas|I like ~.|🧀','egg|ei|An ~ for breakfast.|🥚','water|water|I drink ~.|💧','cake|taart|Happy birthday! Have some ~.|🎂',
  'pizza|pizza|We eat ~ on Friday.|🍕','orange juice|sinaasappelsap|A glass of ~.|🧃']);
woordenEN(2,'kleding','Kleren',[
  'shirt|shirt, bloes|My ~ is white.|👕','trousers|lange broek|My ~ are blue.|👖','dress|jurk|A pink ~.|👗','shoes|schoenen|Put on your ~.|👟',
  'hat|hoed, muts|A hat on my head: a ~.|🎩','socks|sokken|Red ~.|🧦','coat|jas|It is cold. Put on your ~.|🧥','scarf|sjaal|A long ~.|🧣']);

// ---------- Niveau 2: luisteren ----------
luisterZinnen(2,'opdrachten','Wat moet je doen?',[
  'Open your book.|📖 je boek openen|📕 je boek dichtdoen|✏️ je potlood pakken|🎒 je tas inpakken',
  'Close your book.|📕 je boek dichtdoen|📖 je boek openen|🖊️ schrijven|✂️ knippen',
  'Take out your pencil.|✏️ je potlood pakken|📏 je liniaal pakken|✂️ je schaar pakken|🎒 je tas pakken',
  'Close the door, please.|🚪 de deur dichtdoen|🪟 het raam opendoen|💡 het licht aandoen|🪑 gaan zitten',
  'Open the window, please.|🪟 het raam opendoen|🚪 de deur dichtdoen|💡 het licht uitdoen|📖 je boek openen',
  'Put your hand up.|✋ je vinger opsteken|👏 in je handen klappen|👋 naar iemand zwaaien|🦶 met je voeten stampen',
  'Draw a cat.|🐱 een kat tekenen|🐶 een hond tekenen|🐱 een kat kleuren|✂️ een kat knippen',
  'Colour the apple red.|🍎 de appel rood kleuren|🍏 de appel groen kleuren|🍎 een appel tekenen|🍌 de banaan geel kleuren',
  'Point to the door.|👉🚪 naar de deur wijzen|👉🪟 naar het raam wijzen|🚪 de deur openen|👉🪑 naar de stoel wijzen'],{opdracht:'🎧 Luister. Wat moet je doen?'});
luisterZinnen(2,'informatie','Hoeveel en welke?',[
  'I have twelve pencils.|?Hoeveel potloden heeft de spreker?|12 potloden|2 potloden|20 potloden|11 potloden',
  'There are eleven children.|?Hoeveel kinderen zijn er?|11 kinderen|7 kinderen|12 kinderen|1 kind',
  'Sam is eight years old.|?Hoe oud is Sam?|8 jaar|6 jaar|18 jaar|9 jaar',
  'My bag is blue.|?Welke kleur heeft de tas?|🔵 blauw|🔴 rood|🟢 groen|⚫ zwart',
  'I have two brothers.|?Hoeveel broers of zussen heeft de spreker?|2 broers|2 zussen|3 broers|1 broer',
  'My shoes are black.|?Welke kleur hebben de schoenen?|⚫ zwart|🟤 bruin|⚪ wit|🔵 blauw',
  'I like bananas.|?Wat vindt de spreker lekker?|🍌 bananen|🍎 appels|🍞 brood|🧀 kaas',
  'Twenty sweets for the class!|?Hoeveel snoepjes zijn er voor de klas?|20 snoepjes|12 snoepjes|2 snoepjes|10 snoepjes'],{opdracht:'🎧 Luister goed. Wat hoor je?'});
luisterEN(2,'verhaal','Verhaaltjes over thuis en school',[
  {titel:'Lunch met Ben',soort:'verhaaltje',tekst:'This is Ben. Ben is hungry. He has bread with cheese and an apple. He drinks milk. Yummy!',
   vragen:['Wat heeft Ben op zijn brood?|🧀 kaas|🥚 een ei|🍫 chocola|🍓 jam','Wat drinkt Ben?|🥛 melk|💧 water|🧃 sap|🍵 thee','Hoe voelt Ben zich eerst?|🍽️ hij heeft honger|😴 hij is moe|😢 hij is verdrietig|🥶 hij heeft het koud']},
  {titel:'De familie van Lisa',soort:'verhaaltje',tekst:'Hi, I am Lisa. I have a sister and a brother. My sister is a baby. My brother is ten. My grandma lives with us.',
   vragen:['Hoeveel broers heeft Lisa?|1 broer|2 broers|3 broers|geen broers','Wie is nog een baby?|👶 de zus van Lisa|👦 de broer van Lisa|👵 oma|👧 Lisa zelf','Wie woont er ook bij Lisa thuis?|👵 oma|👴 opa|🐶 een hond|👩 een tante']},
  {titel:'Het is koud',soort:'verhaaltje',tekst:'Brrr, it is cold today! Put on your coat. Put on your hat and your scarf. My scarf is red.',
   vragen:['Hoe is het weer?|🥶 koud|☀️ warm|🌧️ het regent|🌬️ het waait hard','Welke kleur heeft de sjaal?|🔴 rood|🔵 blauw|🟡 geel|🟢 groen','Welke kleding hoor je NIET?|🩳 een korte broek|🧥 een dikke jas|🎩 een warme muts|🧣 een lange sjaal']}]);

// ---------- Niveau 2: spreken ----------
nazeggen(2,'eten','Iets vragen en zeggen wat je lekker vindt',[
  'Can I have some water, please?|Mag ik wat water, alsjeblieft?|can i have water please','I like pizza.|Ik vind pizza lekker.','I don\'t like cheese.|Ik vind kaas niet lekker.|i do not like cheese',
  'An apple, please.|Een appel, alsjeblieft.','Yes, please.|Ja, graag.','No, thank you.|Nee, dank je.|no thanks','I am hungry.|Ik heb honger.|i\'m hungry','Yummy!|Lekker!']);
nazeggen(2,'mijzelf','Over mezelf vertellen',[
  'I am eight years old.|Ik ben acht jaar.|i\'m eight;i am eight','I have a brother.|Ik heb een broer.','I have a sister.|Ik heb een zus.','My favourite colour is blue.|Mijn lievelingskleur is blauw.|my favorite colour is blue',
  'This is my mum.|Dit is mijn mama.|this is my mom','I live in Holland.|Ik woon in Nederland.|i live in the netherlands','I can swim.|Ik kan zwemmen.','I like football.|Ik vind voetbal leuk.']);
luisterZinnen(2,'reageren','Wat zeg je terug?',[
  'Hello! How are you?|Je zegt dat het goed met je gaat.|Je zegt hoe je heet.|Je zegt hoe oud je bent.|Je zegt dat je honger hebt.',
  'What is your name?|Je zegt hoe je heet.|Je zegt hoe oud je bent.|Je zegt waar je woont.|Je zegt welke kleur je mooi vindt.',
  'How old are you?|Je zegt hoe oud je bent.|Je zegt hoe je heet.|Je zegt hoeveel broers je hebt.|Je zegt dat het goed met je gaat.',
  'Do you like apples?|Je zegt of je appels lekker vindt.|Je zegt hoeveel appels je hebt.|Je vraagt om een appel.|Je zegt welke kleur een appel heeft.',
  'Thank you!|Je zegt: graag gedaan.|Je zegt: tot ziens.|Je zegt hoe je heet.|Je zegt: goedemorgen.',
  'Goodbye!|Je zegt ook gedag.|Je zegt: goedemorgen.|Je zegt: dank je wel.|Je zegt hoe oud je bent.'],
  {id:'M2.reageren',dom:'M',sub:'reageren',opdracht:'🎧 Iemand zegt iets tegen je. Wat zeg je terug?'});
