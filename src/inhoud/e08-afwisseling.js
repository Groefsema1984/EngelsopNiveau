// Engels op Niveau © 2026 Op Niveau. Meer afwisseling in de vraagvormen bij Grammatica en schrijven:
// - "Tik de fout aan": in een Engelse zin staat één foute werkwoordsvorm; de leerling tikt hem aan (niveau 3-12).
// - "Bouw de zin": woordgroepen in de goede volgorde zetten (niveau 4-12; niveau 3 heeft G3.zinnen al).
// Elk leerdoel kan ook als meerkeuze verschijnen (welk woord klopt niet / wat komt eerst), zodat de motor kan blijven wisselen.

// aantikken in het Engels: de zin en de opties krijgen lang="en", de uitleg mag [[Engels]] bevatten
function TE(def,regels){
  const ld=T(def,regels);
  ld.foutZoek=true;   // na een fout: "Dit klopt niet: …" in plaats van "Het goede antwoord is …"
  ld.vraag=v=>`Welk woord klopt niet?<br>${E('<i>'+esc(v.zin)+'</i>')}`;   // meerkeuzevorm; bij aantikken staat de opdracht in tik.vraag
  // de uitleg (met de goede zin) komt één keer, via goedUitleg; niet nog eens als feedback bij de fout
  const o=ld.opties; ld.opties=v=>o(v).map(x=>[E(esc(x[0])),x[1],x[1]?'':`Dit woord klopt wel: ${E(esc(x[0]))}.`,x[3]]);   // per foute keuze: dit woord is in orde
  const t=ld.tik; ld.tik=v=>{ const x=t(v); x.uitleg=''; x.en=true; return x };
  ld.goedUitleg=v=>enM(v.uitleg);
  return ld;
}
const TIK_OPDRACHT='Tik het woord of de woorden aan die niet kloppen.';
function tikEN(niv,naam,uitleg,regels){
  TE({id:`G${niv}.foutwoord`,niv,dom:'G',sub:'werkwoorden',naam,tag:'vorm',uitleg},regels.map(r=>TIK_OPDRACHT+'|'+r));
}
function bouwEN(niv,naam,uitleg,regels){
  VGE({id:`G${niv}.bouw`,niv,dom:'G',sub:'zinsbouw',naam,tag:'zinsbouw',uitleg},regels.map(r=>'Bouw de zin: zet de delen in de goede volgorde.|'+r));
}

// ---------- niveau 3 (groep 5) ----------
tikEN(3,'Tik de foute vorm aan: am, is, are, has, have','Bij [[I]] hoort [[am]]. Bij [[he, she, it]] en één ding hoort [[is]] en [[has]]. Bij [[you, we, they]] en meer dingen hoort [[are]] en [[have]].',[
  'I *is* nine years old.|Bij [[I]] hoort [[am]]: [[I am nine years old.]]|vorm',
  'My two cats *is* black.|Twee katten: [[are]]. [[My two cats are black.]]|vorm',
  'We *is* in the garden.|Bij [[we]] hoort [[are]]: [[We are in the garden.]]|vorm',
  'She *have* a red bike.|Bij [[she]] hoort [[has]]: [[She has a red bike.]]|s3',
  'They *has* two dogs.|Bij [[they]] hoort [[have]]: [[They have two dogs.]]|vorm',
  'Tom *are* my best friend.|Tom is één persoon: [[is]]. [[Tom is my best friend.]]|vorm',
  'I *are* happy today.|Bij [[I]] hoort [[am]]: [[I am happy today.]]|vorm',
  'The dogs *is* hungry.|Meer honden: [[are]]. [[The dogs are hungry.]]|vorm',
  'He *have* a big dog.|Bij [[he]] hoort [[has]]: [[He has a big dog.]]|s3',
  'I *has* a brother.|Bij [[I]] hoort [[have]]: [[I have a brother.]]|vorm',
  'You *is* very nice.|Bij [[you]] hoort [[are]]: [[You are very nice.]]|vorm',
  'My mum *are* a teacher.|Mijn moeder is één persoon: [[is]]. [[My mum is a teacher.]]|vorm',
  'We *has* a new car.|Bij [[we]] hoort [[have]]: [[We have a new car.]]|vorm']);

// ---------- niveau 4 (groep 6) ----------
tikEN(4,'Tik de foute vorm aan: present simple en can','Bij [[he, she, it]] krijgt het werkwoord een -s: [[she plays]]. Na [[can]] en na [[do/does]] staat het hele werkwoord zonder -s: [[she can swim]], [[do you like]].',[
  'He *play* football every day.|Bij [[he]] krijgt het werkwoord een -s: [[He plays football every day.]]|s3',
  'My mum *like* pizza.|My mum = she, dus -s: [[My mum likes pizza.]]|s3',
  'I *likes* apples.|Bij [[I]] geen -s: [[I like apples.]]|s3',
  'She can *swims* very well.|Na [[can]] komt het hele werkwoord zonder -s: [[She can swim very well.]]|vorm',
  'There *is* three books on the table.|Drie boeken = meer dingen: [[There are three books on the table.]]|vorm',
  'Do you *likes* music?|Na [[do]] geen -s: [[Do you like music?]]|s3',
  'He *watch* cartoons on Saturday.|Bij [[he]] krijgt het werkwoord -es na ch: [[He watches cartoons on Saturday.]]|s3',
  'She *wash* her hands before dinner.|Bij [[she]] krijgt het werkwoord -es na sh: [[She washes her hands before dinner.]]|s3',
  'He can *plays* the guitar.|Na [[can]] komt het hele werkwoord zonder -s: [[He can play the guitar.]]|vorm',
  'Does she *likes* cats?|Na [[does]] geen -s: [[Does she like cats?]]|s3',
  'My brother *watch* TV every day.|My brother = he, dus -es (na ch): [[My brother watches TV every day.]]|s3',
  'There *are* a cat in the garden.|Eén kat: [[There is a cat in the garden.]]|vorm',
  'They *plays* football after school.|Bij [[they]] geen -s: [[They play football after school.]]|s3']);
bouwEN(4,'Bouw de zin','Een Engelse zin: eerst wie het doet. Dan het werkwoord, dan de rest: [[She + can swim + very well]]. Een vraag begint met [[Do]], [[Can]] of een vraagwoord: [[Do you like pizza?]]',[
  'Do # you # like # pizza?',
  'She # can swim # very well',
  'My dad # works # in # a hospital',
  'There are # two cats # in # the garden|ook=2,3,0,1',
  'Can # I # have # some water?',
  'What # is # your # name?',
  'Can # you # help # me?',
  'My sister # has got # a red bike',
  'I # go to school # by bike',
  'Do # you # like # apples?',
  'My sister # likes # ice cream',
  'Where # is # the # station?',
  'He # can play # the piano']);

// ---------- niveau 5 (groep 7) ----------
tikEN(5,'Tik de foute vorm aan: present simple en continuous','Iets wat je vaak of altijd doet: present simple ([[she plays]], [[she doesn\'t play]]). Iets wat nu bezig is: [[am/is/are + -ing]] ([[she is playing]]). Na [[does]] en [[doesn\'t]] komt het hele werkwoord zonder -s.',[
  'Look! The baby is *sleep*.|Nu bezig: [[is + -ing]]. [[The baby is sleeping.]]|tijd',
  'She *don\'t* like fish.|Bij [[she]] hoort [[doesn\'t]]: [[She doesn\'t like fish.]]|s3',
  'He doesn\'t *plays* tennis.|Na [[doesn\'t]] geen -s: [[He doesn\'t play tennis.]]|s3',
  'Listen! They are *sing* a song.|Nu bezig: [[are + -ing]]. [[They are singing a song.]]|tijd',
  'My brother *go* to school by bus.|My brother = he, dus [[goes]]: [[My brother goes to school by bus.]]|s3',
  'Does she *has* a phone?|Na [[does]] het hele werkwoord: [[Does she have a phone?]]|s3',
  'I *likes* reading comics.|Bij [[I]] geen -s: [[I like reading comics.]]|s3',
  'Be quiet! Dad is *work*.|Nu bezig: [[is + -ing]]. [[Dad is working.]]|tijd',
  'We *doesn\'t* have a dog.|Bij [[we]] hoort [[don\'t]]: [[We don\'t have a dog.]]|s3',
  'My sister *watch* TV every evening.|My sister = she, dus [[watches]]: [[My sister watches TV every evening.]]|s3',
  'Do you *wants* some cake?|Na [[do]] geen -s: [[Do you want some cake?]]|s3',
  'Look! It *snow*!|Nu bezig: [[is + -ing]]. [[Look! It is snowing!]]|tijd',
  'The shop doesn\'t *opens* on Sunday.|Na [[doesn\'t]] geen -s: [[The shop doesn\'t open on Sunday.]]|s3']);
bouwEN(5,'Bouw de zin','Vragen in de present simple maak je met [[do/does]]: [[Where + do + you + live?]] Een ontkenning met [[don\'t/doesn\'t]]: [[She + doesn\'t + like + tomatoes]].',[
  'She # doesn\'t # like # tomatoes',
  'Where # do # you # live?',
  'They # are playing # football # in the park|ook=3,0,1,2',
  'What time # do # you # get up?',
  'My brother # is # taller # than me',
  'Does # your sister # speak # English?',
  'My cat # doesn\'t # like # water',
  'Do # your parents # work # in Amsterdam?',
  'Why # are # you # laughing?',
  'The children # are # playing # outside',
  'How # does # your dad # get # to work?',
  'I # don\'t # eat # meat',
  'What # is # your brother # doing?']);

// ---------- niveau 6 (groep 8) ----------
tikEN(6,'Tik de foute vorm aan: past simple','Voor iets wat voorbij is (gisteren, vorige week): past simple. Regelmatig: -ed ([[watched]]). Onregelmatig: leren ([[go → went]], [[buy → bought]]). Na [[did]] en [[didn\'t]] komt het hele werkwoord: [[Did you see…?]]',[
  'Yesterday I *go* to the beach.|Yesterday = voorbij: [[went]]. [[Yesterday I went to the beach.]]|tijd',
  'We *watch* a film last night.|Last night = voorbij: [[We watched a film last night.]]|tijd',
  'Yesterday she *buyed* a new bag.|[[buy]] is onregelmatig: [[bought]]. [[Yesterday she bought a new bag.]]|vorm',
  'Did you *saw* the match?|Na [[did]] het hele werkwoord: [[Did you see the match?]]|vorm',
  'He didn\'t *came* to school.|Na [[didn\'t]] het hele werkwoord: [[He didn\'t come to school.]]|vorm',
  'Last summer they *swimmed* in the lake.|[[swim]] is onregelmatig: [[swam]]. [[Last summer they swam in the lake.]]|vorm',
  'I *buyed* a new game.|[[buy]] is onregelmatig: [[bought]]. [[I bought a new game.]]|vorm',
  'Last week we *are* in London.|Last week = voorbij: [[were]]. [[Last week we were in London.]]|tijd',
  'Did she *went* to school?|Na [[did]] het hele werkwoord: [[Did she go to school?]]|vorm',
  'Yesterday she *go* to the dentist.|Yesterday = voorbij: [[went]]. [[Yesterday she went to the dentist.]]|tijd',
  'They *eated* all the cake.|[[eat]] is onregelmatig: [[ate]]. [[They ate all the cake.]]|vorm',
  'Two days ago I *see* a fox in the garden.|Two days ago = voorbij: [[saw]]. [[Two days ago I saw a fox in the garden.]]|tijd',
  'We didn\'t *played* outside.|Na [[didn\'t]] het hele werkwoord: [[We didn\'t play outside.]]|vorm']);
bouwEN(6,'Bouw de zin','In de past simple maak je vragen met [[did]]: [[Did + you + see + the film?]] Na [[did]] komt het hele werkwoord. Een tijd zoals [[last Sunday]] mag achteraan of vooraan.',[
  'We # went # to the zoo # last Sunday|ook=3,0,1,2',
  'Did # you # see # the film?',
  'She # bought # a new # jacket',
  'Where # did # they # go?',
  'I # didn\'t # do # my homework',
  'What # did # you # have # for lunch?',
  'Did # she # call # you?',
  'I # didn\'t # see # him',
  'What # did # you # buy?',
  'They # were # very # tired',
  'Where # did # you # find # it?',
  'My parents # bought # a new # car',
  'Why # was # he # late?']);

// ---------- niveau 7 (klas 1) ----------
tikEN(7,'Tik de foute vorm aan: tijden in de brugklas','Was je ergens mee bezig? [[was/were + -ing]]. Ervaring of resultaat: [[have/has + voltooid deelwoord]] ([[have eaten]], [[has gone]]). Na [[will]] komt het hele werkwoord zonder [[to]].',[
  'We were *play* football when it started to rain.|Bezig in het verleden: [[were playing]].|tijd',
  'Have you ever *eat* sushi?|Na [[have]] komt het voltooid deelwoord: [[Have you ever eaten sushi?]]|vorm',
  'They didn\'t *went* to the party.|Na [[didn\'t]] het hele werkwoord: [[They didn\'t go to the party.]]|vorm',
  'She hasn\'t *went* home yet.|Voltooid deelwoord van [[go]] is [[gone]]: [[She hasn\'t gone home yet.]]|vorm',
  'It will *to* rain tomorrow.|Na [[will]] geen [[to]]: [[It will rain tomorrow.]]|vorm',
  'She *is* born in 2012.|Geboren worden is voorbij: [[She was born in 2012.]]|tijd',
  'I was *read* when the phone rang.|Bezig in het verleden: [[was reading]]. [[I was reading when the phone rang.]]|tijd',
  'Has he ever *saw* a whale?|Na [[has]] het voltooid deelwoord: [[Has he ever seen a whale?]]|vorm',
  'We will *to* visit you soon.|Na [[will]] geen [[to]]: [[We will visit you soon.]]|vorm',
  'They haven\'t *went* to the beach yet.|Voltooid deelwoord van [[go]] is [[gone]]: [[They haven\'t gone to the beach yet.]]|vorm',
  'She *don\'t* like horror films.|Bij [[she]] hoort [[doesn\'t]]: [[She doesn\'t like horror films.]]|s3',
  'I have never *drive* a car.|Na [[have]] het voltooid deelwoord: [[I have never driven a car.]]|vorm',
  'We were *sit* in the garden when it started to rain.|Bezig in het verleden: [[were sitting]].|tijd']);
bouwEN(7,'Bouw de zin','Present perfect: [[have/has + (ever/never) + voltooid deelwoord]]: [[Have you ever been to London?]] Past continuous: [[was/were + -ing]]. Een tijd of bijzin mag vaak ook vooraan.',[
  'I # was walking # home # when it started to rain|ook=3,0,1,2',
  'Have # you # ever # been # to London?',
  'She # has # never # eaten # sushi',
  'It # is going to # rain # tomorrow|ook=3,0,1,2',
  'How long # does # the journey # take?',
  'We # will # help # you',
  'Has # she # ever # been # to Paris?',
  'They # were # watching # TV',
  'I # have # never # seen # snow',
  'Are # you # going to # buy # it?',
  'What # were # you # doing?',
  'We # will # call # you',
  'He # has # lost # his keys']);

// ---------- niveau 8 (klas 2) ----------
tikEN(8,'Tik de foute vorm aan: present perfect of past simple?','Staat er een afgelopen tijdstip ([[yesterday, last year, ago, in 2019]])? Dan past simple, geen [[have/has]]. Met [[since]] of [[for]] voor iets wat nog doorloopt: present perfect ([[I have lived here since 2015]]). Na [[if]] geen [[will]].',[
  'I *live* here since 2015.|[[since]] en het loopt nog door: present perfect. [[I have lived here since 2015.]]|tijd',
  'She *has* finished her homework an hour ago.|[[an hour ago]] is een afgelopen tijdstip: [[She finished her homework an hour ago.]]|tijd',
  'We *have* visited London last year.|[[last year]] is voorbij: [[We visited London last year.]]|tijd',
  'If it *will* rain, we will stay at home.|Na [[if]] geen [[will]]: [[If it rains, we will stay at home.]]|tijd',
  'He has *flew* to Spain three times since May.|Voltooid deelwoord van [[fly]] is [[flown]]: [[He has flown to Spain three times since May.]]|vorm',
  'I *am knowing* the answer.|[[know]] gebruik je niet met -ing: [[I know the answer.]]|tijd',
  'I *have seen* him yesterday.|[[yesterday]] is voorbij: [[I saw him yesterday.]]|tijd',
  'She has *wrote* three books since 2020.|Voltooid deelwoord van [[write]] is [[written]]: [[She has written three books since 2020.]]|vorm',
  'We *know* each other since 2018.|[[since]] en het loopt nog door: [[We have known each other since 2018.]]|tijd',
  'If you *will* help me, I will help you.|Na [[if]] geen [[will]]: [[If you help me, I will help you.]]|tijd',
  'He has *broke* his arm twice since January.|Voltooid deelwoord van [[break]] is [[broken]]: [[He has broken his arm twice since January.]]|vorm',
  'I *am wanting* a new bike.|[[want]] gebruik je niet met -ing: [[I want a new bike.]]|tijd',
  'They *have* moved to Spain in 2020.|[[in 2020]] is een afgelopen tijdstip: [[They moved to Spain in 2020.]]|tijd']);
bouwEN(8,'Bouw de zin','Present perfect met [[for]] (een periode) of [[since]] (een beginpunt): [[I + have lived + here + for ten years]]. Overtreffende trap: [[the best player]]. Advies: [[should + hele werkwoord]]. Na [[if]] geen [[will]]: [[We will stay at home if it rains]].',[
  'I # have lived # here # for ten years|ook=3,0,1,2',
  'She # is # the best # player # in the team',
  'How many # countries # have # you # visited?',
  'He # has just # finished # his homework',
  'You # should # wear # a helmet',
  'We # will stay # at home # if it rains|ook=3,0,1,2',
  'We # have known # each other # for years|ook=3,0,1,2',
  'This # is # the most # expensive # bag',
  'Have # you # finished # your # homework?',
  'You # shouldn\'t # eat # so many # sweets',
  'She # has # already # left|ook=0,1,3,2',
  'Which # is # the biggest # city?',
  'How long # have # you # lived # here?']);

// ---------- niveau 9 (klas 3, A2) ----------
tikEN(9,'Tik de foute vorm aan: passive, used to en -ing','Lijdende vorm: [[be + voltooid deelwoord]] ([[was built]], [[is spoken]]). Vroeger wel, nu niet meer: [[used to]]. Na [[good at]], [[enjoy]] en [[look forward to]] komt de -ing-vorm.',[
  'The museum was *build* in 1890.|Lijdende vorm: [[was + built]]. [[The museum was built in 1890.]]|vorm',
  'English *speaks* in many countries.|Het Engels spreekt niet zelf: lijdende vorm. [[English is spoken in many countries.]]|vorm',
  'I *use* to play the piano when I was young.|Vroeger: [[used to]]. [[I used to play the piano.]]|vorm',
  'She is good at *swim*.|Na [[good at]] de -ing-vorm: [[She is good at swimming.]]|vorm',
  'I look forward to *meet* you.|Na [[look forward to]] de -ing-vorm: [[I look forward to meeting you.]]|vorm',
  'He enjoys *to read* comics.|Na [[enjoy]] de -ing-vorm: [[He enjoys reading comics.]]|vorm',
  'The letter was *wrote* by my grandmother.|Lijdende vorm: [[was + voltooid deelwoord]]: [[The letter was written by my grandmother.]]|vorm',
  'I am looking forward to *see* you.|Na [[look forward to]] komt de -ing-vorm: [[I am looking forward to seeing you.]]|vorm',
  'We *use* to live in a flat, but now we have a house.|Vroeger wel, nu niet meer: [[used to]]. [[We used to live in a flat.]]|tijd',
  'English *is speak* in many countries.|Lijdende vorm: [[is spoken]]. [[English is spoken in many countries.]]|vorm',
  'She is good at *draw* animals.|Na een voorzetsel ([[at]]) komt de -ing-vorm: [[She is good at drawing animals.]]|vorm',
  'The new school will be *build* next year.|Lijdende vorm in de toekomst: will be + voltooid deelwoord, dus [[built]]. [[The new school will be built next year.]]|vorm',
  'He gave up *smoke* last year.|Na [[give up]] komt de -ing-vorm: [[He gave up smoking last year.]]|vorm',
  'My bike *was stole* yesterday.|Lijdende vorm: [[was stolen]]. [[My bike was stolen yesterday.]]|vorm',
  'Did you *used* to play the piano?|Na [[did]] staat [[use to]] zonder -d: [[Did you use to play the piano?]]|vorm']);
bouwEN(9,'Bouw de zin','Lijdende vorm: [[onderwerp + be + voltooid deelwoord]]: [[The bridge + was built + in 1890]]. In een beleefde, ingesloten vraag staat de gewone woordvolgorde: [[Could you tell me where the station is?]]',[
  'The bridge # was built # by the Romans',
  'I # used to # live # in Spain',
  'She # is # interested # in # photography',
  'Football # is played # all over # the world|ook=2,3,0,1',
  'He # enjoys # playing # the guitar',
  'Could # you # tell me # where # the station is?',
  'The museum # was opened # by the Queen',
  'We # used to # go # camping # every summer|ook=4,0,1,2,3',
  'I # am # looking forward # to # the holidays',
  'Could # you # tell me # what time # the film starts?',
  'The windows # are cleaned # by the caretaker',
  'She # is # afraid # of # spiders',
  'They # stopped # talking # when the teacher # came in|ook=3,4,0,1,2',
  'Do you know # where # the nearest # bank is?',
  'This song # was written # by my aunt']);

// ---------- niveau 10 (eind vmbo kader en mavo, B1) ----------
tikEN(10,'Tik de foute vorm aan: if-zinnen, past perfect en wish','Onwaarschijnlijk of onwerkelijk: [[If I had…, I would…]] (geen [[would]] na [[if]]). Eerder in het verleden: [[had + voltooid deelwoord]]. Na [[I wish]] een stap terug in de tijd: [[I wish I could…]]',[
  'If I *would have* more time, I would learn Spanish.|Na [[if]] geen [[would]]: [[If I had more time, I would learn Spanish.]]|tijd',
  'When I got to the station, the train *has* left.|Eerder in het verleden: [[had left]].|tijd',
  'If it rains tomorrow, we *would* stay at home.|Echte kans (if + present simple), dan [[will]]: [[If it rains tomorrow, we will stay at home.]]|tijd',
  'The letter was *wrote* by my grandmother.|Voltooid deelwoord: [[written]]. [[The letter was written by my grandmother.]]|vorm',
  'You mustn\'t *to* shout in the library.|Na [[mustn\'t]] geen [[to]]: [[You mustn\'t shout.]]|vorm',
  'If he *studied* harder last month, he would have passed the test.|Onwerkelijk verleden: [[If he had studied harder last month, he would have passed.]]|tijd',
  'If I *would have* money, I would buy a new phone.|In de if-zin geen would: [[If I had money, I would buy a new phone.]]|tijd',
  'I wish I *can* speak Chinese.|Na [[I wish]] over nu: past simple. [[I wish I could speak Chinese.]]|tijd',
  'When we arrived, the film already *started*.|Eerder in het verleden: past perfect. [[the film had already started.]]|tijd',
  'If she had studied, she *would pass* the exam yesterday.|Derde voorwaardelijke zin: [[If she had studied, she would have passed the exam yesterday.]]|tijd',
  'Last week he said that he *is* ill, but now he feels fine.|Indirecte rede na [[said]]: een stap terug in de tijd. Hij is nu niet meer ziek. [[Last week he said that he was ill, but now he feels fine.]]|tijd',
  'I wish I *have* a bigger bedroom.|Na [[I wish]] een stap terug in de tijd: [[I wish I had a bigger bedroom.]]|tijd',
  'She asked me where *did I live*.|In een indirecte vraag gewone woordvolgorde: [[She asked me where I lived.]]|zinsbouw',
  'By the time the police came, the thief *escaped*.|Eerder in het verleden: [[had escaped]].|tijd',
  'I wish I *didn\'t say* that last night.|Spijt over het verleden: [[I wish I hadn\'t said that.]]|tijd']);
bouwEN(10,'Bouw de zin','Tweede voorwaardelijke zin: [[If + past simple, + would + hele werkwoord]]. Indirecte rede: [[She told me that she was tired]]. Een ingesloten vraag heeft de gewone woordvolgorde: [[He asked me where I lived]].',[
  'I # would # travel # the world # if I had more money|ook=4,0,1,2,3',
  'She # told me # that # she # was tired',
  'The film # had already # started # when we arrived|ook=3,0,1,2',
  'I wish # I # could # speak # Japanese',
  'He # asked me # where # I lived',
  'You # don\'t have to # come # if you don\'t want to|ook=3,0,1,2',
  'I would # learn # to play the guitar # if I had # more time|ook=3,4,0,1,2',
  'She # told me # that # she # had lost # her keys',
  'I wish # I # could # fly',
  'We would have # caught # the train # if we had # left earlier|ook=3,4,0,1,2',
  'He # asked me # whether # I # liked # jazz',
  'The shop # had closed # by the time # we arrived|ook=2,3,0,1',
  'We will # go # to the beach # if it is sunny tomorrow|ook=3,0,1,2',
  'They # said # that they # would come # to the party',
  'I wish # I # had # listened # to you']);

// ---------- niveau 11 (eind havo, B2) ----------
tikEN(11,'Tik de foute vorm aan: congruentie en lastige constructies','Het werkwoord past bij de kern van het onderwerp: [[The number of students has…]], [[Everybody has…]]. [[News]] is enkelvoud, [[police]] meervoud. Na [[deny]] de -ing-vorm. Na [[Hardly]] vooraan volgt inversie: [[Hardly had I…]]',[
  'The number of students *have* increased this year.|De kern is [[the number]] (enkelvoud): [[has increased]].|vorm',
  'Everybody *have* a role to play.|[[Everybody]] is enkelvoud: [[Everybody has a role to play.]]|vorm',
  'He has lived here *since* three years.|Bij een tijdsduur gebruik je [[for]], bij een beginpunt [[since]]: [[He has lived here for three years.]]|vorm',
  'Despite *of* the rain, we went for a walk.|Na [[despite]] komt geen [[of]]: [[Despite the rain, we went for a walk.]]|vorm',
  'He denied *to steal* the money.|Na [[deny]] de -ing-vorm: [[He denied stealing the money.]]|vorm',
  'Hardly *I had* arrived when it started to rain.|Na [[Hardly]] vooraan: inversie. [[Hardly had I arrived when…]]|zinsbouw',
  'The number of students *are* growing every year.|De kern is [[the number]] (enkelvoud): [[The number of students is growing.]]|vorm',
  'The news *are* not very good today.|[[News]] is enkelvoud, ook al eindigt het op -s: [[The news is not very good today.]]|vorm',
  'Not only *she plays* the piano, but she also sings.|Na [[Not only]] vooraan: inversie. [[Not only does she play the piano…]]|zinsbouw',
  'He made me *to clean* my room.|Na [[make someone]] komt het hele werkwoord zonder to: [[He made me clean my room.]]|vorm',
  'Every one of the answers *were* correct.|De kern is [[every one]] (enkelvoud): [[Every one of the answers was correct.]]|vorm',
  'Hardly *I had* sat down when the phone rang.|Na [[Hardly]] vooraan: inversie. [[Hardly had I sat down…]]|zinsbouw',
  'She avoided *to answer* my question yesterday.|Na [[avoid]] komt de -ing-vorm: [[She avoided answering my question yesterday.]]|vorm',
  'The police *is* investigating the case.|[[Police]] is altijd meervoud: [[The police are investigating the case.]]|vorm',
  'He suggested *to go* to the cinema.|Na [[suggest]] de -ing-vorm of een that-zin: [[He suggested going to the cinema.]]|vorm',
  'He is married *with* a doctor.|Getrouwd met iemand is [[married to]]: [[He is married to a doctor.]]|vorm',
  'I don\'t know *who\'s* bag this is.|Bij bezit gebruik je [[whose]]. [[Who\'s]] betekent [[who is]]: [[I don\'t know whose bag this is.]]|vorm',
  'She is the *more* intelligent student in the class.|Bij de hoogste van een groep: [[the most]]. [[She is the most intelligent student in the class.]]|vorm']);
bouwEN(11,'Bouw de zin','Begint een zin met een ontkennend of beperkend woord ([[Hardly, Not only, Never]]), dan volgt inversie: [[Hardly + had + we + arrived]]. Vergelijkende constructie: [[The more…, the better…]]. [[Neither… nor…]] verbindt twee onderwerpen.',[
  'Hardly # had # we # arrived # when the storm began',
  'Not only # is # she # clever, # she is also kind',
  'The more # you # practise, # the better # you get',
  'It # is # high time # we left',
  'Neither # my brother # nor # my sister # likes # spiders',
  'She # is used to # working # late',
  'Not only # did she # win the race, # but she # also # broke the record',
  'Hardly # had I # arrived # when # it started # to rain',
  'Never # have I # seen # such # a beautiful sunset',
  'It\'s time # we # went # home',
  'I\'d rather # you # didn\'t # tell # anyone',
  'The number of # cars # in the city # has increased|ook=0,1,3,2',
  'Only then # did he # realise # his mistake',
  'Rarely # do we # see # snow # in April',
  'No sooner # had she # left # than # the phone rang']);

// ---------- niveau 12 (eind vwo, C1) ----------
tikEN(12,'Tik de foute vorm aan: formeel en geavanceerd Engels','Inversie in een voorwaardelijke zin: [[Had I known…]] (= [[If I had known]]). Na [[Little]] of [[Under no circumstances]] vooraan: inversie met een hulpwerkwoord. [[Be used to]] + -ing. Iets wat verveelt is [[boring]], wie zich verveelt is [[bored]]. Een deelwoordzin: [[Having finished…]]',[
  'Had I *knew* about the problem, I would have helped.|Na [[had]] het voltooid deelwoord: [[Had I known…]]|vorm',
  'Little *he knew* what was waiting for him.|Na [[Little]] vooraan: inversie. [[Little did he know…]]|zinsbouw',
  'I would sooner you *have* asked me first.|Na [[I would sooner you]] (over het verleden): [[had asked]].|tijd',
  'Under no circumstances *you should* open this door.|Na [[Under no circumstances]]: inversie. [[Under no circumstances should you open this door.]]|zinsbouw',
  'She is used to *work* late.|Na [[be used to]] de -ing-vorm: [[She is used to working late.]]|vorm',
  'Having *finish* the report, he went home.|Deelwoordzin: [[Having finished the report, he went home.]]|vorm',
  'Were the government *to raises* taxes, many people would protest.|Na [[Were … to]] het hele werkwoord: [[Were the government to raise taxes…]]|vorm',
  'Should you *needed* any help, please contact us.|Na [[Should you]] het hele werkwoord: [[Should you need any help…]]|vorm',
  'Not until the next morning she *realised* what had happened.|Na [[Not until …]] vooraan: inversie. [[Not until the next morning did she realise…]]|zinsbouw',
  'Having *spend* years abroad, she spoke four languages.|Deelwoordzin: [[Having spent years abroad…]]|vorm',
  'The film was so *bored* that I fell asleep.|Iets wat jou verveelt is [[boring]]; jij bent [[bored]]: [[The film was so boring that I fell asleep.]]|vorm',
  'Seldom *we have* seen such dedication.|Na [[Seldom]] vooraan: inversie. [[Seldom have we seen…]]|zinsbouw',
  'The report, *who* was published yesterday, caused a stir.|Bij een ding: [[which]]. [[The report, which was published yesterday…]]|vorm',
  'On no account *you should* leave the building.|Na [[On no account]]: inversie. [[On no account should you leave the building.]]|zinsbouw',
  'Would you mind *to open* the window?|Na [[Would you mind]] komt de -ing-vorm: [[Would you mind opening the window?]]|vorm']);
bouwEN(12,'Bouw de zin','Formele inversie: [[Had I known…]], [[Were the government to…]], [[Little did he know…]], [[Not until…did we…]], [[Only then did she…]]. Het hulpwerkwoord staat dan vóór het onderwerp.',[
  'Had I # known # about the delay, # I would have # taken # the train',
  'Little # did # he # know # what was waiting for him',
  'Under no circumstances # should # you # open # this door',
  'Were # the government # to raise taxes, # many people # would protest',
  'Not until # the next morning # did # we # realise # our mistake',
  'Only then # did # she # understand # the problem',
  'Had I # known # the truth, # I would # have acted # differently',
  'Were # the plan # to fail, # we would # need # a backup',
  'Little # did they # know # what # lay ahead',
  'Should # you # require # further information, # please contact us',
  'On no account # should # visitors # feed # the animals',
  'Not until # later # did I # understand # her decision',
  'Seldom # has # a book # caused # such controversy',
  'Having # completed # the survey, # the students # analysed # the data',
  'So # tired # was she # that # she fell asleep # immediately']);
