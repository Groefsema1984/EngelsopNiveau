// ===== Woordtrainer: woordenschat naar A2 met slim herhalen per woord (Sander 10-12-2026, stap 2 van "Engels volledig") =====
// De thema's in de leerdoelen (woordenEN) geven de basis. De woordtrainer voegt daar de woorden aan toe die je nodig hebt voor
// A1 (eind basisschool) en A2 (Cambridge A2 Key, eind onderbouw): veel werkwoorden, bijvoeglijke naamwoorden, kleine woorden
// (voorzetsels, bijwoorden, verbindingswoorden) en de onderwerpen van Cambridge A2 Key. Ongeveer 1.500 woorden tot en met A2.
// Regel: 'Engels woord|Nederlandse betekenis|voorbeeldzin met ~' (Brits-Engels). niv = vanaf welk niveau het thema meedoet.
const WT_THEMAS = [
// ---------- A1: groep 5 t/m 8 ----------
{id:'ww1',niv:3,band:'A1',naam:'Werkwoorden 1',w:[
 'go|gaan|I ~ to school by bike.','come|komen|Can you ~ to my party?','make|maken|Let\'s ~ a cake.','do|doen|I ~ my homework after dinner.',
 'get|krijgen, halen|Can I ~ a glass of water?','see|zien|I can ~ the sea from my window.','look|kijken|~ at this photo!','give|geven|Please ~ me the ball.',
 'take|nemen, pakken|~ an apple from the bowl.','put|leggen, zetten|~ your bag on the floor.','say|zeggen|What did you ~?','tell|vertellen|~ me a story, please.',
 'ask|vragen|Can I ~ you a question?','answer|antwoorden|Please ~ the question.','know|weten, kennen|I ~ the answer!','think|denken|I ~ it is going to rain.',
 'want|willen|I ~ a new bike.','need|nodig hebben|I ~ a pen.','like|leuk vinden|I ~ chocolate.','love|houden van|I ~ my dog.',
 'help|helpen|Can you ~ me?','play|spelen|Let\'s ~ outside.','read|lezen|I ~ a book every night.','write|schrijven|~ your name here.',
 'listen|luisteren|~ to the teacher.','open|openen, openmaken|~ the door, please.','close|sluiten, dichtdoen|~ your eyes.','sit|zitten|~ down, please.',
 'stand|staan|~ up, please.','run|rennen|I ~ very fast.','walk|lopen|We ~ to the park.','jump|springen|Can you ~ over the rope?',
 'eat|eten|We ~ at six o\'clock.','drink|drinken|~ some water.','sleep|slapen|I ~ in a big bed.','wash|wassen|~ your hands.',
 'buy|kopen|I want to ~ a present.','sing|zingen|Let\'s ~ a song.','swim|zwemmen|I can ~ in the sea.','draw|tekenen|~ a house.']},
{id:'bn1',niv:4,band:'A1',naam:'Hoe is het? Bijvoeglijke naamwoorden',w:[
 'big|groot|An elephant is very ~.','small|klein|A mouse is ~.','long|lang|A snake is ~.','short|kort|My hair is ~.',
 'tall|lang (van mensen), hoog|My dad is very ~.','old|oud|My grandpa is ~.','new|nieuw|I have a ~ bike.','young|jong|My sister is too ~ for school.',
 'good|goed|This is a ~ book.','bad|slecht|The weather is ~ today.','hot|heet, warm|The soup is very ~.','cold|koud|It is ~ in winter.',
 'fast|snel|A cheetah is very ~.','slow|langzaam|A snail is ~.','easy|makkelijk|This test is ~.','difficult|moeilijk|Maths is ~ for me.',
 'beautiful|mooi|What a ~ flower!','clean|schoon|My room is ~.','dirty|vies|Your shoes are ~.','full|vol|The bus is ~.',
 'empty|leeg|My glass is ~.','heavy|zwaar|This bag is ~.','strong|sterk|My brother is very ~.','quiet|stil, rustig|Be ~ in the library.',
 'loud|hard (geluid), luid|The music is too ~.','dark|donker|It is ~ at night.','right|goed, juist|That\'s the ~ answer.','wrong|fout|Sorry, that\'s ~.',
 'nice|leuk, aardig|She is very ~.','funny|grappig|That\'s a ~ joke.','kind|aardig, lief|It was ~ of you to help.','hungry|hongerig|I\'m ~. Let\'s eat!',
 'thirsty|dorstig|I\'m ~. Can I have a drink?','rich|rijk|He is ~. He has a big house.','poor|arm (niet rijk)|They are ~ and have no money.','cheap|goedkoop|This T-shirt is ~.']},
{id:'waar',niv:4,band:'A1',naam:'Kleine woorden: waar?',w:[
 'in|in|The cat is ~ the box.','on|op|The book is ~ the table.','under|onder|The dog is ~ the bed.','behind|achter|The ball is ~ the tree.',
 'in front of|voor (de plek)|The bus stops ~ the school.','next to|naast|I sit ~ my friend.','between|tussen|The shop is ~ the bank and the café.','near|dichtbij|I live ~ the park.',
 'above|boven|The clock is ~ the door.','inside|binnen|Let\'s play ~. It\'s raining.','outside|buiten|The children are ~.','opposite|tegenover|The bakery is ~ the station.',
 'here|hier|Come ~, please.','there|daar|Look over ~!','up|omhoog|Look ~ at the sky.','down|omlaag|Sit ~, please.',
 'into|in (naar binnen)|She jumped ~ the pool.','out of|uit|He took a pen ~ his bag.','through|door (doorheen)|We walked ~ the forest.','around|om, rond|We walked ~ the lake.']},
{id:'wanneer',niv:5,band:'A1',naam:'Kleine woorden: wanneer en hoe vaak?',w:[
 'always|altijd|I ~ brush my teeth.','usually|meestal|I ~ walk to school.','often|vaak|We ~ go to the beach.','sometimes|soms|I ~ eat pizza.',
 'never|nooit|I ~ drink coffee.','today|vandaag|~ is Monday.','tomorrow|morgen|See you ~!','yesterday|gisteren|~ I was ill.',
 'now|nu|Do it ~, please.','soon|binnenkort, gauw|We\'ll be home ~.','later|later|I\'ll call you ~.','early|vroeg|I get up ~.',
 'late|laat|Sorry I\'m ~!','before|voor (tijd), voordat|Wash your hands ~ dinner.','after|na|We play football ~ school.','again|opnieuw, weer|Can you say that ~?',
 'already|al|I have ~ finished.','still|nog steeds|It is ~ raining.','every day|elke dag|I read ~.','at the weekend|in het weekend|We go swimming ~.']},
{id:'vraag',niv:5,band:'A1',naam:'Vraagwoorden en verbindingswoorden',w:[
 'who|wie|~ is your teacher?','what|wat|~ is your name?','where|waar|~ do you live?','when|wanneer|~ is your birthday?',
 'why|waarom|~ are you sad?','how|hoe|~ are you?','which|welke|~ colour do you like?','whose|van wie|~ bag is this?',
 'how many|hoeveel (te tellen)|~ brothers have you got?','how much|hoeveel (niet te tellen), hoe duur|~ is this T-shirt?','how old|hoe oud|~ are you?','what time|hoe laat|~ is it?',
 'and|en|I like cats ~ dogs.','but|maar|I like tea, ~ I don\'t like coffee.','or|of|Tea ~ coffee?','because|omdat, want|I\'m happy ~ it\'s my birthday.',
 'so|dus, zodat|It was cold, ~ I wore a coat.','if|als, indien|~ it rains, we stay inside.','also|ook|I ~ have a sister.','very|heel, erg|It\'s ~ hot today.']},
{id:'mensen',niv:6,band:'A1',naam:'Mensen om je heen',w:[
 'man|man|The ~ is wearing a hat.','woman|vrouw|The ~ is reading a book.','boy|jongen|The ~ is playing football.','girl|meisje|The ~ has long hair.',
 'child|kind|Every ~ needs a hug.','children|kinderen|The ~ are in the playground.','baby|baby|The ~ is sleeping.','adult|volwassene|Tickets for an ~ cost ten pounds.',
 'teenager|tiener|My cousin is a ~.','people|mensen|Many ~ live in London.','person|persoon|She is a very kind ~.','aunt|tante|My ~ lives in Spain.',
 'uncle|oom|My ~ has a farm.','cousin|neef, nicht (kind van oom of tante)|My ~ is coming for dinner.','grandparents|opa en oma|I visit my ~ on Sunday.','twins|tweeling|Tom and Tim are ~.',
 'husband|echtgenoot, man|Her ~ is a doctor.','wife|echtgenote, vrouw|His ~ is a teacher.','parents|ouders|My ~ work in an office.','guest|gast|We have a ~ for dinner.']},
{id:'ww2',niv:6,band:'A1',naam:'Werkwoorden 2',w:[
 'begin|beginnen|The film will ~ at eight.','finish|afmaken, eindigen|~ your homework first.','try|proberen|~ again!','use|gebruiken|Can I ~ your pen?',
 'find|vinden|I can\'t ~ my keys.','lose|verliezen, kwijtraken|Don\'t ~ your ticket.','win|winnen|I want to ~ the race.','bring|meebrengen|~ a drink to the party.',
 'send|sturen|~ me a message.','show|laten zien|~ me your new phone.','learn|leren|I ~ English at school.','teach|lesgeven, leren (aan iemand)|My mum will ~ me to swim.',
 'understand|begrijpen|I don\'t ~ this word.','remember|onthouden, zich herinneren|Do you ~ my name?','forget|vergeten|Don\'t ~ your coat!','wait|wachten|~ for me!',
 'stay|blijven|~ at home today.','leave|vertrekken, weggaan|The train will ~ at ten.','live|wonen, leven|I ~ in Haarlem.','work|werken|My dad ~s in a hospital.',
 'call|bellen, roepen|I\'ll ~ you tonight.','talk|praten|Can we ~ later?','speak|spreken|Do you ~ English?','meet|ontmoeten, afspreken|Let\'s ~ at the station.',
 'visit|bezoeken|We ~ Grandma every Sunday.','carry|dragen|Can you ~ this box?','catch|vangen|~ the ball!','throw|gooien|~ the ball to me.',
 'cut|snijden, knippen|~ the paper in half.','build|bouwen|Let\'s ~ a sandcastle.','break|breken|Don\'t ~ the glass!','fall|vallen|Be careful, don\'t ~.',
 'feel|voelen|I ~ happy today.','hear|horen|Can you ~ the music?','hope|hopen|I ~ you feel better soon.','choose|kiezen|~ a card.',
 'pay|betalen|Can I ~ by card?','sell|verkopen|They ~ ice cream here.','cook|koken|My dad likes to ~.','change|veranderen, omkleden|~ your clothes after PE.']}
];
