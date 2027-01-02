// ===== Actief luisteren en lezen (verbeterronde 6, akkoord Sander 11-12) =====
// 1) Gatendictee (K5-K12, leerdoel K{n}.gatdictee): je hoort een zin uit de luisterfragmenten van het niveau en typt
//    het woord dat op de open plek hoort. Meerkeuze blijft als tweede vorm (toetsen, dyslexiemodus).
// getallen als woord: ook goed als cijfer
const GETAL_GAT_EN=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const RANG_EN={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16,seventeenth:17,eighteenth:18,nineteenth:19,twentieth:20,thirtieth:30};
const rangEN=w=>{ const n=RANG_EN[w]; if(!n) return []; const s=n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th'; return [n+s,String(n)] };
// Britse spelling -> Amerikaanse spelling (centre -> center, favour -> favor, cancelled -> canceled, recognises -> recognizes)
const amEN=w=>{ const u=w.replace(/^(.*[vlnbmi])our(s|ed|ing|ite|ites|able)?$/,(m,a,b)=>w==='flour'?m:a+'or'+(b||'')).replace(/(cent|met|lit|theat|fib|lus)re(s?)$/,'$1er$2')
    .replace(/(cance|trave|labe|mode|fue|signa|tota|quarre)ll(ed|ing|er|ers)$/,'$1l$2').replace(/(recogn|real|organ|apolog|critic|emphas|summar|memor|priorit|minim|maxim|special|standard|civil|modern|categor|sympath|util|visual|final|global|author)is(e|es|ed|ing|ation)$/,'$1iz$2')
    .replace(/(anal|paral)ys(e|es|ed|ing)$/,'$1yz$2').replace(/(catal|dial|monol)ogue$/,'$1og'); return u!==w?[u]:[] };
const GETAL_TIENTAL_EN={thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,thousand:1000};
// 2) Citeren en kort antwoord (L9-L12, leerdoel L{n}.citeren): zoals op het centraal examen. Citeer de eerste twee woorden
//    van de zin die het antwoord geeft, of typ een kort antwoord (getal, jaartal, naam).
// 3) Synoniemen en tegenstellingen zelf typen (W9-W12 .relaties), met beginletter en aantal letters als steun.
// Laadt na z9-slot en z9b; past de gedeelde motor niet aan: alleen nieuwe leerdoelen en eigenschappen per leerdoel.
(function(){
  const kaal=s=>enKaal(String(s==null?'':s)).replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/gi,"'").replace(/\s+/g,' ').trim();
  const zonderLeestekens=s=>String(s).replace(/["“”‘’'.,:;!?()]/g,'').replace(/\s+/g,' ').trim();

  // ---------- 1) gatendictee ----------
  const STOP=('about above after again also always another anyone anything around because been before being below between both bring came come could does doing done down during each else even ever every from gets getting give goes going gone have having here hers herself himself into itself just know made make many might more most much must myself need never next only other ours over really said same says should since some something such sure take than that their them then there these they thing think this those though through told took very want wants were what when where whether which while will with would your yours yourself yeah okay sorry thanks thank please hello well right still back last first lots quite');
  const stop=new Set(STOP.split(' '));
  // keuring 22-12: ook sprekers van twee woorden ('Shop assistant:') en regie ('Voice (reading the note):') zijn geen gesproken tekst
  const zinnenVan=t=>String(t).replace(/\b[A-Z][a-zA-Z]*( [A-Z][a-zA-Z]*)?:\s/g,'|').replace(/(^|\||[.!?]\s)\s*[A-Z][a-z]+(?: [a-z]+)?(?: \([^)]*\))?:\s/g,'$1|').replace(/([.!?])\s+/g,'$1|').split('|').map(z=>z.trim()).filter(Boolean);
  for(let n=5;n<=12;n++){
    const bron=new Set();
    LDS.filter(l=>l.dom==='K'&&l.niv===n&&l.pool).forEach(l=>l.pool.forEach(p=>{ if(p.f&&p.f.tekst) zinnenVan(p.f.tekst).forEach(z=>bron.add(z)); else if(p.zin) bron.add(p.zin.trim()) }));
    const items=[];
    [...bron].forEach(z=>{ const w=z.split(/\s+/); if(w.length<5||w.length>20||/["“”]/.test(z)) return;
      const kand=w.map(x=>x.replace(/[.,!?;:]+$/,'')).filter(x=>/^[a-z]{4,12}$/.test(x)&&!stop.has(x)&&w.filter(y=>y.replace(/[.,!?;:]+$/,'').toLowerCase()===x).length===1);
      kand.sort((a,b)=>b.length-a.length).slice(0,2).forEach(x=>items.push({zin:z,w:x})) });
    if(items.length<15) continue;
    const woorden=[...new Set(items.map(i=>i.w))];
    const gat=v=>E(esc(v.zin.replace(new RegExp('\\b'+v.w+'\\b'),'___')));
    L({id:`K${n}.gatdictee`,niv:n,dom:'K',sub:'woorden',naam:'Woorden opvangen: luister en vul in',ctx:n>=7,
      uitleg:'Luister naar de hele zin, ook als je het woord al denkt te weten. Let op klanken die samensmelten ([[going to]] klinkt als [[gonna]]). Schrijf het woord zoals je het hoort. Controleer daarna de spelling: past het in de zin?',
      // checkronde 17-12: eerst foute keuzes die erop lijken (zelfde beginletter, zelfde uitgang -ed/-ing/-s), dan pas de rest
      gen:r=>{ const it=r.pick(items); const w=it.w.toLowerCase(), lijk=x=>{ x=x.toLowerCase(); return (x[0]===w[0]?2:0)+(x.slice(-2)===w.slice(-2)?2:0)+(x.slice(-1)===w.slice(-1)?1:0) };
        // keuring 22-12: na 'an' alleen foute keuzes met een klinkerklank, na 'a' alleen met een medeklinker ('After an ___': niet alleen hour)
        const lw=(it.zin.match(new RegExp('\\b(a|an)\\s+'+it.w+'\\b','i'))||[])[1], klinker=x=>/^(?:[aeiou]|hour|honest|honou?r)/i.test(x)&&!/^(?:uni|use|eu|one)/i.test(x);
        const past=x=>!lw||(lw.toLowerCase()==='an')===klinker(x);
        const f=r.shuffle(woorden.filter(x=>x!==it.w&&past(x)&&Math.abs(x.length-it.w.length)<=3&&!new RegExp('\\b'+x+'\\b','i').test(it.zin))).sort((a,b)=>lijk(b)-lijk(a)).slice(0,3); return {zin:it.zin,w:it.w,f} },
      dictee:v=>v.zin,
      vraag:v=>`🎧 Luister naar de zin. Welk woord hoort op de open plek?<br>${gat(v)}`,
      opties:v=>[[E(esc(v.w)),true]].concat(v.f.map(x=>[E(esc(x)),false,`Luister nog een keer: op de open plek hoor je het woord ${E(esc(v.w))}.`,'luisteren'])),
      // 'fifteen' of '15' is allebei goed gehoord
      // keuring 22-12: ook rangtelwoorden als cijfer ('14th') en de Amerikaanse spelling (center, favor, canceled) zijn goed gehoord
      antw:v=>v.w, alt:v=>{ const w=v.w.toLowerCase(), g=GETAL_GAT_EN.indexOf(w); return (g>0?[String(g)]:(GETAL_TIENTAL_EN[w]?[String(GETAL_TIENTAL_EN[w])]:[])).concat(rangEN(w),amEN(w)) },
      fouten:v=>v.f.map(x=>[x,`Luister nog een keer: op de open plek hoor je het woord ${E(esc(v.w))}.`,'luisteren']),
      goedUitleg:v=>`Je hoorde: ${E(esc(v.zin))}`, gatPool:items});
  }

  // ---------- 2) citeren en kort antwoord ----------
  // per tekst (titel): [soort, vraag, [goede antwoorden], uitleg, (bij kort:) [foute keuzes]]
  const CITEER={
   9:{
    'Teen saves £5,000 for school trip by baking':[
     ['citeer','Welke zin in alinea 2 laat zien dat Ellie soms heel lang doorwerkte?',['Some weeks'],'De zin is: "Some weeks I baked until midnight."'],
     ['kort','Hoeveel pond hield Ellie over na de reis? Typ alleen het getal.',['300','£300'],'In alinea 3 staat: she also had £300 left.',['500','3000','5000']]],
    'Westbay Leisure Centre':[
     ['kort','Hoeveel kost een kaartje voor iemand onder de 18? Typ het bedrag in ponden.',['4.00','4','£4.00','£4','4,00'],'Bij PRICES staat: under-18s £4.00.',['6.50','2.00','18']],
     ['kort','Vanaf welke leeftijd mag je in de gym? Typ het getal.',['16'],'Bij GYM staat: Minimum age 16.',['12','18','14']]],
    'Dear Jamie (advice column)':[
     ['citeer','Welke zin in alinea 2 zegt dat Sophie met haar vriendin moet praten in plaats van te appen?',['First of'],'De zin begint met First of all: try to talk to her face to face, not by text.'],
     ['citeer','Met welke zin in alinea 3 zegt Jamie dat het niet Sophies schuld is dat de vriendschap verandert?',['Remember: friendships','Remember friendships'],'De zin is: Remember: friendships change, and that is nobody\'s fault.']],
    'Fast fashion: the real price of a cheap T-shirt':[
     ['kort','Hoeveel liter water is er nodig voor één katoenen T-shirt? Typ het getal.',['2700','2,700','2.700'],'In alinea 2 staat: about 2,700 litres.',['300','3','300000']],
     ['citeer','Welke zin in alinea 3 is een uitspraak van een actievoerder?',['The most'],'De zin is: "The most sustainable T-shirt," says one campaigner, "is the one already in your wardrobe."']],
    'Learning a language with an app':[
     ['citeer','Welke zin in alinea 2 legt uit waarom apps alleen niet genoeg zijn?',['Most apps'],'Most apps focus on single words and short sentences: in een echt gesprek moet je snel reageren.'],
     ['citeer','Welke zin in alinea 3 geeft het advies van de schrijver?',['Therefore, the','Therefore the'],'Alinea 3: Therefore, the best approach is probably a combination.']],
    'Why every teenager should learn to cook':[
     ['kort','Binnen hoeveel minuten kun je volgens de schrijver veel gezonde maaltijden maken? Typ het getal.',['20','twenty','twintig'],'In alinea 4 staat: in less than twenty minutes.',['15','30','10']],
     ['citeer','Welke zin in alinea 5 geeft het standpunt van de schrijver?',['That is'],'That is why I believe every secondary school should offer cooking lessons.']],
    'The secret life of city foxes':[
     ['citeer','Welke zin in alinea 3 zegt wanneer stadsvossen vooral actief zijn?',['Urban foxes'],'Urban foxes are mainly active at night, when streets are quiet.'],
     ['citeer','Welke zin in alinea 5 geeft het advies van deskundigen?',['Experts say'],'Experts say the best way to live with foxes is simple: close your bins properly and do not feed them.']],
    'My week without a smartphone':[
     ['kort','Hoeveel leerlingen gingen de uitdaging aan? Typ het getal.',['11','eleven','elf'],'In alinea 1 staat: eleven of us accepted the challenge.',['7','12','2']],
     ['citeer','Welke zin in alinea 4 vertelt dat de schrijver verdwaalde en een feest miste?',['Without a'],'Without a map on my phone, I got lost… and I missed a birthday party.']],
    'The girl who saved the library':[
     ['kort','Hoeveel handtekeningen kreeg de petitie in twee weken? Typ het getal.',['3000','3,000','3.000'],'In alinea 3 staat: 3,000 signatures in two weeks.',['200','300','14']],
     ['citeer','Welke zin in alinea 4 beschrijft de oplossing waarmee de bibliotheek openbleef?',['In the'],'In the end, a compromise was found: the library would stay open three days a week.']]},
   10:{
    'The four-day school week':[
     ['kort','Hoeveel scholen in de VS zijn (minstens) overgestapt op een vierdaagse schoolweek? Typ het getal.',['1600','1,600','1.600'],'In alinea 1 staat: More than 1,600 schools.',['160','16000','4']],
     ['citeer','Welke zin in alinea 2 noemt de belangrijkste reden voor de vierdaagse schoolweek?',['The main'],'The main reason is money.']],
    'Review: The Last Lighthouse':[
     ['kort','Hoeveel sterren geeft de recensent het boek? Typ het getal.',['4','four','vier'],'Boven de recensie staan vier gevulde sterren (★★★★☆).',['3','5','2']],
     ['citeer','Welke zin in alinea 3 bevat het enige punt van kritiek?',['My only'],'My only criticism is the ending, which feels rushed.']],
    'Why we should all eat less sugar':[
     ['kort','Hoeveel theelepels suiker zitten er in één blikje cola? Typ het getal.',['9','nine','negen'],'In alinea 1 staat: a single can of cola contains nine teaspoons.',['3','2','12']],
     ['citeer','Met welke zin begint het positieve deel van de tekst in alinea 3?',['The good'],'The good news is that small changes make a big difference.']],
    'Job advert: Summer staff wanted':[
     ['kort','Wat is de minimumleeftijd voor deze banen? Typ het getal.',['18'],'In alinea 2 staat: minimum age 18.',['16','15','21']],
     ['kort','Hoeveel pond per uur verdien je? Typ het bedrag.',['11.50','11,50','£11.50'],'In alinea 3 staat: £11.50 per hour.',['15.50','18','12.50']]],
    'Night owls and early birds':[
     ['citeer','Welke zin in alinea 2 zegt dat laat slapen bij tieners niet aan luiheid ligt?',['This is'],'This is not laziness; it is biology.'],
     ['kort','Hoeveel uur later maakt het lichaam van tieners melatonine aan? Typ het getal.',['2','two','twee'],'In alinea 2 staat: about two hours later.',['1','6','8']]],
    'Why teenagers can\'t get up in the morning':[
     ['citeer','Welke zin in alinea 3 noemt hoeveel slaap tieners nodig hebben?',['Most teenagers'],'Most teenagers need between eight and ten hours of sleep a night.'],
     ['citeer','Met welke zin begint alinea 6, waarin de nadelen van een latere start staan?',['Not everyone'],'Not everyone is convinced.']],
    'Volunteering abroad: help or holiday?':[
     ['citeer','Welke zin in alinea 2 noemt het belangrijkste bezwaar van critici?',['Their main'],'Their main objection is that many projects are designed for the volunteers rather than for the local community.'],
     ['citeer','Welke zin in alinea 5 vergelijkt twee soorten vrijwilligers met elkaar?',['A trained'],'A trained nurse who works in a clinic for six months contributes far more than a student who spends a week painting walls.']],
    'Is boredom good for you?':[
     ['citeer','Welke zin in alinea 4 maakt de bewering over verveling minder sterk?',['This does'],'This does not mean that all boredom is useful.'],
     ['citeer','Welke zin in alinea 3 geeft de verklaring voor het resultaat van het experiment?',['The explanation'],'The explanation seems to be that boredom pushes our minds to wander.']],
    'The Last Match':[
     ['kort','Met welke uitslag verloren de Hawks? Typ de uitslag (bijvoorbeeld 3-0).',['2-1','1-2','two-one','2 - 1'],'In alinea 5 staat: the Hawks had lost two-one.',['1-0','3-1','2-2']],
     ['citeer','Welke zin in alinea 4 laat zien dat Rosa haar verdriet even vergeet?',['Rosa laughed'],'Rosa laughed for the first time that evening.']],
    'The Lighthouse Keeper\'s Daughter':[
     ['kort','Hoeveel treden telt de trap van de vuurtoren? Typ het getal.',['104','one hundred and four','honderdvier'],'In alinea 1 staat: the 104 steps.',['15','100','140']]]},
   11:{
    'The loneliness of the connected generation':[
     ['citeer','Welke zin in alinea 2 maakt het verschil tussen contact en echte verbinding duidelijk met een voorbeeld?',['Scrolling through'],'Scrolling through a friend\'s photos is not the same as talking to them.'],
     ['citeer','Welke zin in alinea 4 geeft volgens de schrijver de eigenlijke vraag?',['The question'],'The question, then, is not whether teenagers should be online, but how…']],
    'In defence of boredom':[
     ['citeer','Welke zin in alinea 2 geeft de conclusie van de onderzoekers?',['The researchers'],'The researchers concluded that a bored mind starts to wander.'],
     ['citeer','Welke zin in alinea 3 noemt de nadelen van langdurige verveling?',['Chronic boredom'],'Chronic boredom… is linked to depression and risky behaviour.']],
    'Should museums return looted treasures?':[
     ['kort','In welk jaar werden de Benin Bronzes meegenomen? Typ het jaartal.',['1897'],'In alinea 1 staat: in 1897.',['1987','1900','1789']],
     ['citeer','Welke zin in alinea 3 noemt de zorg dat teruggeven tot steeds meer claims leidt?',['Others worry'],'Others worry that returning one collection would set a precedent.']],
    'The case for a sugar tax':[
     ['kort','In welk jaar voerde het Verenigd Koninkrijk de suikertaks in? Typ het jaartal.',['2018'],'In alinea 1 staat: In 2018 the UK introduced a tax on sugary soft drinks.',['2008','2015','2021']],
     ['citeer','Welke zin in alinea 2 beschrijft wat de meeste bedrijven deden in plaats van de belasting te betalen?',['Rather than'],'Rather than paying the tax, most companies simply reduced the sugar in their recipes.']],
    'Old enough to vote?':[
     ['kort','In welk jaar verlaagde Oostenrijk de kiesleeftijd naar zestien? Typ het jaartal.',['2007'],'In alinea 2 staat: Austria lowered the voting age to sixteen… in 2007.',['2017','2025','1997']],
     ['citeer','Welke zin in alinea 3 zegt dat stemmen een gewoonte is?',['Voting, research','Voting research'],'Voting, research suggests, is a habit.']],
    'The wolf is back':[
     ['kort','In welk jaar werden de eerste wolvenwelpen op de Veluwe geboren? Typ het jaartal.',['2019'],'In alinea 1 staat: in 2019 the first pups were born.',['2015','2018','2025']],
     ['citeer','Welke zin in alinea 4 geeft de vermoedelijke verklaring van deskundigen voor het gedrag van sommige wolven?',['Experts suspect'],'Experts suspect that some of these animals have been fed.']],
    'Why lies travel faster than the truth':[
     ['kort','Hoeveel verhalen volgden de onderzoekers ongeveer? Typ het getal.',['126000','126,000','126.000'],'In alinea 2 staat: about 126,000 stories.',['1500','70','12600']],
     ['citeer','Welke zin in alinea 4 geeft een eerste verklaring waarom mensen leugens delen?',['One explanation'],'One explanation is novelty.']],
    'The cashless society':[
     ['citeer','Welke zin in alinea 4 zegt wat de autoriteiten in Zweden nu aanraden?',['Authorities there'],'Authorities there now advise citizens to keep some cash at home in case of an emergency.'],
     ['citeer','Welke zin in alinea 5 zet contant geld tegenover digitaal betalen?',['Cash, by','Cash by'],'Cash, by contrast, is anonymous.']],
    'The hidden cost of free apps':[
     ['citeer','Welke zin in alinea 4 noemt het gevolg van lange, ingewikkelde privacyverklaringen?',['Consequently, consent','Consequently consent'],'Consequently, consent is given without real understanding.'],
     ['citeer','Welke zin in alinea 5 geeft het voorstel van de schrijver?',['Perhaps the','Users should'],'Perhaps the solution lies not in abolishing free apps, but in making the deal more transparent.']]},
   12:{
    'The tyranny of the algorithm':[
     ['citeer','Welke zin in alinea 2 zegt waarvoor algoritmes zijn ontworpen?',['Algorithms are'],'Algorithms are designed to keep us listening.'],
     ['citeer','Welke zin in alinea 4 brengt onderzoek in tegen de kritiek op algoritmes?',['Some researchers'],'Some researchers point out that streaming users actually listen to a wider range of artists.']],
    'In praise of the generalist':[
     ['citeer','Welke zin in alinea 1 noemt een voorbeeld dat vaak als bewijs voor vroeg specialiseren wordt gebruikt?',['The story'],'The story of Tiger Woods… is often held up as proof.'],
     ['citeer','Welke zin in alinea 4 noemt beroepen waarin je wel specialist moet zijn?',['Surgeons and'],'Surgeons and pilots, after all, should be specialists.']],
    'Letters: Why we must protect local newspapers':[
     ['kort','Op welke datum verscheen het hoofdartikel waarop de briefschrijver reageert? Typ de datum zoals in de tekst.',['12 March','12 maart','March 12'],'In alinea 1 staat: ("The slow death of local news", 12 March).',['3 December','1 March','12 May']],
     ['citeer','Welke zin in alinea 2 noemt meetbare gevolgen van het sluiten van een lokale krant?',['Studies in'],'Studies in the United States have found that when a local paper closes, the cost of municipal borrowing rises and voter turnout falls.']],
    'The myth of multitasking':[
     ['citeer','Welke zin in alinea 1 zegt wat multitasken eigenlijk is?',['Yet a'],'Yet a substantial body of research suggests that what we call multitasking is… rapid switching between tasks.'],
     ['citeer','Welke zin in alinea 2 beschrijft een veelgeciteerd onderzoek?',['In one'],'In one frequently cited study, heavy media multitaskers performed worse on tests of attention.']],
    'The paradox of choice':[
     ['kort','Hoeveel soorten jam stonden er bij de grote proefkraam? Typ het getal.',['24','twenty-four','vierentwintig'],'In alinea 2 staat: twenty-four varieties of jam.',['6','50','5']],
     ['citeer','Welke zin in alinea 4 zegt dat later onderzoek het resultaat niet altijd bevestigde?',['It should'],'It should be noted, though, that later attempts to replicate the findings have produced mixed results.']],
    'The cult of productivity':[
     ['kort','Hoeveel uur per week zou de generatie van de kleinkinderen volgens een econoom gaan werken? Typ het getal.',['15','fifteen','vijftien'],'In alinea 3 staat: around fifteen hours a week.',['40','5','50']],
     ['citeer','Welke zin in alinea 5 zegt wanneer zelfverbetering een probleem wordt?',['The problem'],'The problem arises when self-improvement becomes an obligation rather than a choice.']],
    'The city that banished cars':[
     ['kort','In welk jaar werden auto\'s uit het centrum van Pontevedra geweerd? Typ het jaartal.',['1999'],'In alinea 1 staat: In 1999, the newly elected mayor…',['2009','1989','2019']],
     ['citeer','Welke zin in alinea 4 legt uit waarom Pontevedra een makkelijk geval is?',['The city'],'The city is compact, which means that almost everything is within walking distance.']],
    'Pen versus keyboard':[
     ['kort','In welk jaar verscheen het onderzoek van Mueller en Oppenheimer? Typ het jaartal.',['2014'],'In alinea 2 staat: a study published in 2014.',['2004','2019','2010']],
     ['citeer','Welke zin in alinea 4 zegt dat herhalingen van het onderzoek een kleiner voordeel vonden?',['When other'],'When other researchers later repeated the experiments, the advantage of handwriting turned out to be smaller.']]}
  };
  const eersteTwee=z=>kaal(z).trim().replace(/^["“‘']+/,'').split(/\s+/).slice(0,2).join(' ').replace(/[.!?;,:]+$/,'');
  for(const n of [9,10,11,12]){
    const pool=[];
    for(const [titel,vragen] of Object.entries(CITEER[n])){
      const t=TEKSTEN_EN.find(x=>x.niv===n&&x.titel===titel); if(!t) continue;
      const zinnen=t.tekst.flatMap(a=>kaal(a).replace(/([.!?…])\s+(?=["“]?[A-Z])/g,'$1\u0001').split('\u0001')).filter(z=>z.split(' ').length>=3);
      vragen.forEach(q=>{ const [soort,vraag,goed,uitleg,fout]=q;
        // afleiders uit ANDERE alinea's dan die in de vraag: dan is er zeker maar één goed antwoord
        const an=+((vraag.match(/alinea (\d+)/)||[])[1]||0);
        const andere=t.tekst.filter((a,i)=>i+1!==an).flatMap(a=>kaal(a).replace(/([.!?…])\s+(?=["“]?[A-Z])/g,'$1\u0001').split('\u0001')).filter(z=>z.split(' ').length>=3).map(eersteTwee).filter(x=>/^[A-Za-z]+[,:;]? [A-Za-z]/.test(x));
        const zelfde=an?kaal(t.tekst[an-1]||'').replace(/([.!?…])\s+(?=["“]?[A-Z])/g,'$1\u0001').split('\u0001').filter(z=>z.split(' ').length>=3).map(eersteTwee).filter(x=>/^[A-Za-z]+[,:;]? [A-Za-z]/.test(x)):[];
        const isGoed=x=>goed.some(g=>zonderLeestekens(g).toLowerCase()===zonderLeestekens(x).toLowerCase());
        let f=soort==='citeer'?[...new Set(andere)].filter(x=>!isGoed(x)):fout;
        if(soort==='citeer'&&f.length<3) f=f.concat([...new Set(zelfde)].filter(x=>!isGoed(x)&&!f.includes(x)));
        pool.push({tid:t.id,soort,vraag,goed,uitleg,f}) });
    }
    if(pool.length<15) continue;
    L({id:`L${n}.citeren`,niv:n,dom:'L',sub:'letterlijk',naam:'Citeren en kort antwoord (zoals op het examen)',ctx:true,
      uitleg:'Op het examen moet je soms zelf iets opschrijven. Bij een citeervraag zoek je de zin die het antwoord geeft en schrijf je de eerste twee woorden over, precies zoals ze er staan. Lees eerst de vraag, kijk welke alinea het is en lees die alinea helemaal. Bij een kort antwoord typ je alleen wat er gevraagd wordt (een getal, jaartal of datum).',
      gen:r=>{ const p=r.pick(pool); return Object.assign({},p,{f:r.shuffle(p.f.slice()).slice(0,3)}) },
      tekst:v=>{ const t=TEKSTEN_EN.find(x=>x.id===v.tid); return tekstHtmlEN(t,true) },
      vraag:v=>v.soort==='citeer'?`${esc(v.vraag)} Citeer de eerste twee woorden van die zin.`:esc(v.vraag),
      opties:v=>[[E(esc(v.goed[0])),true]].concat(v.f.map(x=>[E(esc(x)),false,v.soort==='citeer'?'Die zin geeft niet het antwoord op de vraag. Kijk in de alinea die de vraag noemt.':'Zoek het getal of de datum nog eens op in de tekst.','letterlijk'])),
      antw:v=>v.goed[0], alt:v=>v.goed.slice(1).concat(v.goed.map(zonderLeestekens)),
      fouten:v=>v.f.map(x=>[x,v.soort==='citeer'?'Die zin geeft niet het antwoord op de vraag. Kijk in de alinea die de vraag noemt.':'Zoek het getal of de datum nog eens op in de tekst.','letterlijk']),
      goedUitleg:v=>enM(esc(v.uitleg)), citeerPool:pool});
  }

  // ---------- 3) synoniem of tegenstelling zelf typen (W9-W12) ----------
  const patroon=w=>w.split(' ').map((d,i)=>i===0?d[0]+'_'.repeat(d.length-1):'_'.repeat(d.length)).join(' ');
  for(const ld of LDS){ if(ld.dom!=='W'||ld.niv<9||!/\.relaties$/.test(ld.id)||ld.antw) continue;
    ld.typRel=true; ld.antw=v=>v.e[v.soort]; ld.alt=()=>[];
    ld.fouten=v=>v.f.map(x=>[x,`${x} past hier niet. ${v.e.w} ${v.soort==='syn'?'≈':'↔'} ${v.e[v.soort]}.`,'woord']) }
  const _maakItemActief=maakItem;
  maakItem=function(id,opt={}){ const it=_maakItemActief(id,opt); const ld=LD[id];
    if(ld&&ld.typRel&&it.vorm==='open'){ const g=String(it.antw);
      it.vraag=(it.v.soort==='syn'?`Typ een woord dat ongeveer hetzelfde betekent als ${E('<b>'+esc(it.v.e.w)+'</b>')}.`:`Typ het tegenovergestelde van ${E('<b>'+esc(it.v.e.w)+'</b>')}.`)+`<br><i>Het woord: <b>${E(esc(patroon(g)))}</b> (${g.replace(/ /g,'').length} letters)</i>` }
    if(ld&&ld.citeerPool&&it.vorm==='mc'&&it.v.soort==='kort') it.vraag=it.vraag.replace(/ Typ [^?]*$/,'');
    if(ld&&ld.citeerPool&&it.vorm==='open'&&it.v.soort==='citeer') it.vraag+='<br><i>Typ precies de eerste twee woorden, zonder aanhalingstekens.</i>';
    return it };
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__actiefEN={dictee:LDS.filter(l=>/\.gatdictee$/.test(l.id)).length,citeren:LDS.filter(l=>/\.citeren$/.test(l.id)).length};
})();
