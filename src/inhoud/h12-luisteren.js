// ===== Ronde 12C (12-12-2026): meer luisteren. Per niveau 3-12 een kort bericht en een gesprek =====
// De conceptkerndoelen (33A, 35A) en het examenprogramma leggen meer nadruk op mondeling dan de app had (3-4 luister-
// leerdoelen per niveau). Elk bericht of gesprek wordt uit vaste bouwstenen samengesteld, zodat er veel verschillende
// fragmenten zijn. De foute keuzes zijn vaak dingen die je óók hoort (een oude dag, een ander getal, een plan dat niet
// doorgaat): zo oefen je gericht luisteren naar het juiste stukje, en niet alleen woorden herkennen.
(function(){
  const NUM=["nul","één","twee","drie","vier","vijf","zes","zeven","acht","negen","tien","elf","twaalf"];
  const NUM_EN=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
  const regel=(zin,vr,goed,fouten)=>[zin,"?"+vr,goed].concat(fouten.map(f=>f[0]+"§"+f[1])).join("|");
  // n regels uit een maker; i telt op, r geeft een vast toeval per regel. Dubbele regels tellen niet mee.
  const maak=(n,f)=>{ const uit=[], gezien=new Set(); for(let i=0;uit.length<n&&i<n*40;i++){ const x=f(RNG(i*97+13),i); if(x&&!gezien.has(x)){ gezien.add(x); uit.push(x) } } return uit };
  const ander=(r,lijst,niet,k)=>r.shuffle(lijst.filter(x=>!niet.includes(x))).slice(0,k);
  // Lengte als verklapper voorkomen: g (goed) en fs (fout) zijn lijsten met varianten van dezelfde betekenis.
  // Per vraag (t telt op) kiest rangKies de combinatie waarin het goede antwoord om de beurt de langste, de op één
  // na langste enzovoort is. Zo valt het goede antwoord nooit op door zijn lengte.
  // volgorde (niet verplicht): de rangen om de beurt, bijvoorbeeld minder vaak rang 1 als andere vragen van
  // hetzelfde leerdoel het goede antwoord al vaak als langste hebben.
  const rangKies=(t,g,fs,volgorde)=>{ const lijsten=[g].concat(fs), combis=[[]];
    lijsten.forEach(l=>{ const n=combis.length; for(let a=0;a<n;a++){ const c=combis.shift(); l.forEach(x=>combis.push(c.concat([x]))) } });
    const rang=c=>1+c.slice(1).filter(x=>x.length>c[0].length).length;
    const bereik=[...new Set(combis.map(rang))].sort((a,b)=>a-b), vlg=(volgorde||bereik).filter(x=>bereik.includes(x)), doel=vlg[t%vlg.length];
    const pas=combis.filter(c=>rang(c)===doel), maat=c=>c[0].length/Math.max(...c.slice(1).map(x=>x.length));
    pas.sort((a,b)=>Math.abs(maat(a)-1)-Math.abs(maat(b)-1));
    const k=pas[Math.floor(t/bereik.length)%Math.min(pas.length,3)];
    return {g:k[0],f:k.slice(1)} };
  const DAG=[["Monday","maandag"],["Tuesday","dinsdag"],["Wednesday","woensdag"],["Thursday","donderdag"],["Friday","vrijdag"],["Saturday","zaterdag"],["Sunday","zondag"]];
  const NAAM=["Tom","Emma","Sam","Lily","Max","Mia","Jack","Zoe"];

  // ---------- niveau 3 ----------
  { const uren=[2,3,4,5,6], spul=[["swimsuit","je zwempak"],["football","je voetbal"],["bike","je fiets"],["coat","je jas"],["hat","je hoed"],["torch","je zaklamp"]];
    luisterZinnen(3,"informatie","Kort bericht: een uitnodiging",maak(24,(r,i)=>{ const n=r.pick(NAAM), h=r.pick(uren), s=r.pick(spul);
      const zin=`Hi, it's ${n}. Come to my party at ${NUM_EN[h]} o'clock. Bring your ${s[0]}!`;
      if(i%2) return regel(zin,`Hoe laat begint het feest van ${n}?`,`om ${h} uur`,ander(r,uren,[h],3).map(x=>[`om ${x} uur`,`Je hoorde [[${NUM_EN[h]} o'clock]]: dat is ${h} uur, niet ${x} uur.`]));
      return regel(zin,`Wat moet je meenemen naar het feest van ${n}?`,s[1],ander(r,spul,[s],3).map(x=>[x[1],`Dat is [[your ${x[0]}]]. Je hoorde [[your ${s[0]}]].`])) }),{id:"K3.bericht"});
    const eten=[["apples","appels"],["bananas","bananen"],["grapes","druiven"],["pears","peren"],["carrots","worteltjes"],["strawberries","aardbeien"]];
    luisterZinnen(3,"verhaal","Kort gesprek: wat vind je lekker?",maak(24,(r,i)=>{ const [a,b]=r.shuffle(NAAM).slice(0,2), [f1,f2]=r.shuffle(eten).slice(0,2);
      const zin=`${a}: Do you like ${f1[0]}? ${b}: No, I don't. I like ${f2[0]}.`;
      if(i%2) return regel(zin,`Wat eet ${b} graag?`,f2[1],[[f1[1],`${a} vraagt naar [[${f1[0]}]], maar ${b} zegt: [[No, I don't.]]`]].concat(ander(r,eten,[f1,f2],2).map(x=>[x[1],`[[${x[0]}]] hoorde je niet. ${b} zegt: [[I like ${f2[0]}.]]`])));
      return regel(zin,`Waar vraagt ${a} naar?`,f1[1],[[f2[1],`[[${f2[0]}]] eet ${b} graag. ${a} vraagt: [[Do you like ${f1[0]}?]]`]].concat(ander(r,eten,[f1,f2],2).map(x=>[x[1],`[[${x[0]}]] hoorde je niet. ${a} vraagt: [[Do you like ${f1[0]}?]]`]))) }),{id:"K3.gesprek"});
  }
  // ---------- niveau 4 ----------
  { const plek=[["zoo","naar de dierentuin"],["beach","naar het strand"],["park","naar het park"],["museum","naar het museum"],["farm","naar de boerderij"],["forest","naar het bos"]];
    const mee=[["raincoat","een regenjas"],["towel","een handdoek"],["cap","een pet"],["pencil","een potlood"],["lunchbox","een broodtrommel"],["ball","een bal"]];
    luisterZinnen(4,"informatie","Kort bericht van de juf of meester",maak(24,(r,i)=>{ const p=r.pick(plek), m=r.pick(mee);
      const d=r.pick(DAG.slice(0,5)); const zin=`Hello, class! On ${d[0]} we are going to the ${p[0]}. Please bring a ${m[0]}.`;
      if(i%2) return regel(zin,`Waar gaat de klas op ${d[1]} naartoe?`,p[1],ander(r,plek,[p],3).map(x=>[x[1],`Dat is [[the ${x[0]}]]. Je hoorde [[the ${p[0]}]].`]));
      return regel(zin,`Wat moeten de kinderen op ${d[1]} meenemen?`,m[1],ander(r,mee,[m],3).map(x=>[x[1],`Dat is [[a ${x[0]}]]. Je hoorde [[a ${m[0]}]].`])) }),{id:"K4.bericht"});
    const eten=[["sandwich","een broodje"],["pizza","een pizza"],["burger","een hamburger"],["salad","een salade"],["pancake","een pannenkoek"]];
    const drink=[["a glass of orange juice","sinaasappelsap"],["a glass of milk","melk"],["a glass of apple juice","appelsap"],["a glass of lemonade","limonade"],["a cup of hot chocolate","warme chocolademelk"],["a glass of water","water"]];
    luisterZinnen(4,"verhaal","Kort gesprek: iets bestellen",maak(24,(r,i)=>{ const n=r.pick(NAAM), f=r.pick(eten), d=r.pick(drink);
      const zin=`Waiter: Hello! What would you like? ${n}: A ${f[0]} and ${d[0]}, please.`;
      if(i%2) return regel(zin,`Wat wil ${n} drinken?`,d[1],[[f[1],`Dat wil ${n} eten: [[a ${f[0]}]].`]].concat(ander(r,drink,[d],2).map(x=>[x[1],`Dat is [[${x[0]}]]. Je hoorde [[${d[0]}]].`])));
      return regel(zin,`Wat wil ${n} eten?`,f[1],[[d[1],`Dat wil ${n} drinken: [[${d[0]}]].`]].concat(ander(r,eten,[f],2).map(x=>[x[1],`Dat is [[a ${x[0]}]]. Je hoorde [[a ${f[0]}]].`]))) }),{id:"K4.gesprek"});
  }
  // ---------- niveau 5 ----------
  { const waar=[["lunchboxes","de broodtrommels"],["T-shirts","de T-shirts"],["footballs","de voetballen"],["notebooks","de schriften"],["sunglasses","de zonnebrillen"],["umbrellas","de paraplu's"]];
    luisterZinnen(5,"informatie","Kort bericht: omroep in de winkel",maak(26,(r,i)=>{ const w=r.pick(waar), [p,g]=r.shuffle([2,3,4,5,6,7,8,9]).slice(0,2);
      const zin=`Good morning, shoppers! Today ${w[0]} are only ${p} pounds each. You can find them in aisle ${g}.`;
      const rest=ander(r,[2,3,4,5,6,7,8,9],[p,g],2);
      if(i%2) return regel(zin,`Hoeveel kosten ${w[1]} per stuk?`,`${p} pond`,[[`${g} pond`,`${g} is het nummer van het gangpad ([[aisle ${g}]]), niet de prijs.`]].concat(rest.map(x=>[`${x} pond`,`Je hoorde [[only ${p} pounds each]], niet ${x}.`])));
      return regel(zin,`In welk gangpad liggen ${w[1]}?`,`gangpad ${g}`,[[`gangpad ${p}`,`${p} is de prijs in ponden, niet het gangpad.`]].concat(rest.map(x=>[`gangpad ${x}`,`Je hoorde [[aisle ${g}]], niet ${x}.`]))) }),{id:"K5.bericht"});
    const plek=[["station","het station"],["library","de bibliotheek"],["swimming pool","het zwembad"],["post office","het postkantoor"],["museum","het museum"],["cinema","de bioscoop"]];
    const rang=[["first","eerste"],["second","tweede"],["third","derde"]], kant=[["left","links"],["right","rechts"]];
    const bij=[["bank","de bank"],["bakery","de bakker"],["church","de kerk"],["school","de school"],["supermarket","de supermarkt"]];
    luisterZinnen(5,"verhaal","Kort gesprek: de weg vragen",maak(26,(r,i)=>{ const p=r.pick(plek), o=r.pick(rang), k=r.pick(kant), b=r.pick(bij);
      const zin=`A: Excuse me, where is the ${p[0]}? B: Go straight on and take the ${o[0]} street on the ${k[0]}. It's next to the ${b[0]}.`;
      const k2=kant.find(x=>x!==k), o2=r.pick(rang.filter(x=>x!==o));
      if(i%2) return regel(zin,`Hoe kom je bij ${p[1]}?`,`rechtdoor, dan de ${o[1]} straat ${k[1]}`,[
        [`rechtdoor, dan de ${o[1]} straat ${k2[1]}`,`[[on the ${k[0]}]] betekent ${k[1]}.`],
        [`rechtdoor, dan de ${o2[1]} straat ${k[1]}`,`[[the ${o[0]} street]] is de ${o[1]} straat.`],
        [`rechtdoor, dan de ${o2[1]} straat ${k2[1]}`,`Je hoorde [[the ${o[0]} street on the ${k[0]}]]: de ${o[1]} straat ${k[1]}.`]]);
      return regel(zin,`Waar ligt ${p[1]}?`,`naast ${b[1]}`,[[`tegenover ${b[1]}`,`[[next to]] betekent naast, niet tegenover.`]].concat(ander(r,bij,[b],2).map(x=>[`naast ${x[1]}`,`Je hoorde [[next to the ${b[0]}]].`]))) }),{id:"K5.gesprek"});
  }
  // ---------- niveau 6 ----------
  { // tijden: half past three = half vier (de bekende valkuil)
    const tijd=(h,s)=>s===0?{en:`half past ${NUM_EN[h]}`,nl:`half ${NUM[h+1]}`}:s===1?{en:`quarter past ${NUM_EN[h]}`,nl:`kwart over ${NUM[h]}`}:{en:`quarter to ${NUM_EN[h]}`,nl:`kwart voor ${NUM[h]}`};
    const stad=["London","Leeds","York","Bristol","Oxford","Brighton"];
    luisterZinnen(6,"informatie","Kort bericht: omroep op het station",maak(26,(r,i)=>{ const h=r.int(2,10), s=r.int(0,2), t=tijd(h,s), c=r.pick(stad), sp=r.pick([1,2,3,4,5,6,7,8,9].filter(x=>x!==h));
      const zin=`Attention, please. The train to ${c} will leave from platform ${sp} at ${t.en}.`;
      if(i%2){ const opties=[`half ${NUM[h]}`,`half ${NUM[h+1]}`,`kwart over ${NUM[h]}`,`kwart voor ${NUM[h]}`,`kwart over ${NUM[h+1]}`].filter(x=>x!==t.nl);
        const fout=(s===0?[`half ${NUM[h]}`]:[]).concat(r.shuffle(opties.filter(x=>x!==`half ${NUM[h]}`))).slice(0,3);
        return regel(zin,`Hoe laat vertrekt de trein naar ${c==="London"?"Londen":c}?`,t.nl,fout.map(x=>[x,x===`half ${NUM[h]}`&&s===0?`Let op: [[half past ${NUM_EN[h]}]] is een half uur ná ${NUM[h]} uur. In het Nederlands is dat half ${NUM[h+1]}.`:`Je hoorde [[${t.en}]]: dat is ${t.nl}, niet ${x}.`])) }
      return regel(zin,`Van welk spoor vertrekt de trein?`,`spoor ${sp}`,[[`spoor ${h}`,`${NUM[h]} hoort bij de tijd ([[${t.en}]]), niet bij het spoor.`]].concat(ander(r,[1,2,3,4,5,6,7,8,9],[sp,h],2).map(x=>[`spoor ${x}`,`Je hoorde [[platform ${sp}]], niet ${x}.`]))) }),{id:"K6.bericht"});
    const plek=[["cinema","naar de bioscoop"],["beach","naar het strand"],["zoo","naar de dierentuin"],["park","naar het park"],["swimming pool","naar het zwembad"],["museum","naar het museum"]];
    const reden=[["I have a football match",["heeft een wedstrijd","heeft een voetbalwedstrijd"]],["I have a piano lesson",["heeft pianoles","heeft die dag pianoles"]],["I'm going to a birthday party",["gaat naar een feest","gaat naar een verjaardagsfeest"]],["I have a swimming lesson",["heeft zwemles","heeft die dag zwemles"]],["I have a dance class",["heeft dansles","heeft die dag dansles"]],["I have to visit my grandma",["gaat naar oma","gaat bij oma op bezoek"]]];
    luisterZinnen(6,"verhaal","Kort gesprek: een afspraak maken",maak(26,(r,i)=>{ const [a,b]=r.shuffle(NAAM).slice(0,2), p=r.pick(plek), rd=r.pick(reden);
      const zin=`${a}: Shall we go to the ${p[0]} on Saturday? ${b}: Sorry, I can't on Saturday. ${rd[0]}. What about Sunday? ${a}: OK, Sunday is fine!`;
      if(i%2) return regel(zin,`Wanneer gaan ze ${p[1]}?`,"op zondag",[["op zaterdag",`${b} zegt: [[Sorry, I can't on Saturday.]]`],["op vrijdag","[[Friday]] (vrijdag) hoorde je niet. Ze spreken af op [[Sunday]]."],["vandaag","[[Today]] (vandaag) hoorde je niet. Ze spreken af op [[Sunday]]."]]);
      const af=ander(r,reden,[rd],3), k=rangKies(i>>1,rd[1].map(x=>`${b} ${x}`),af.map(x=>x[1].map(y=>`${b} ${y}`)));
      return regel(zin,`Waarom kan ${b} zaterdag niet?`,k.g,k.f.map(x=>[x,`Dat hoorde je niet. ${b} zegt: [[${rd[0]}.]]`])) }),{id:"K6.gesprek"});
  }
  // ---------- niveau 7 ----------
  { const reden=[["I have to go to the dentist",n=>`${n} moet naar de tandarts`],["I have football practice",n=>`${n} heeft voetbaltraining`],["my bike is broken",n=>`de fiets van ${n} is kapot`],["I have to look after my little brother",n=>`${n} moet op een broertje passen`],["I have a lot of homework",n=>`${n} heeft veel huiswerk`],["I'm ill",n=>`${n} is ziek`]];
    luisterZinnen(7,"informatie","Kort bericht: ingesproken op je telefoon",maak(26,(r,i)=>{ const n=r.pick(NAAM), [d1,d2]=r.shuffle(DAG.slice(0,6)).slice(0,2), rd=r.pick(reden);
      const zin=`Hi, it's ${n}. Sorry, I can't meet you on ${d1[0]} because ${rd[0]}. Can we meet on ${d2[0]} instead? Call me back. Bye!`;
      if(i%2) return regel(zin,`Wanneer wil ${n} nu afspreken?`,`op ${d2[1]}`,[[`op ${d1[1]}`,`Op [[${d1[0]}]] kan ${n} juist niet: [[I can't meet you on ${d1[0]}]].`]].concat(ander(r,DAG,[d1,d2],2).map(x=>[`op ${x[1]}`,`[[${x[0]}]] hoorde je niet. ${n} vraagt: [[Can we meet on ${d2[0]} instead?]]`])));
      return regel(zin,`Waarom kan ${n} niet op ${d1[1]}?`,rd[1](n),ander(r,reden,[rd],3).map(x=>[x[1](n),`Dat hoorde je niet. ${n} zegt: [[because ${rd[0]}]].`])) }),{id:"K7.bericht"});
    const ding=[["jacket","de jas"],["backpack","de rugzak"],["skateboard","het skateboard"],["lamp","de lamp"],["watch","het horloge"],["game","het spel"]];
    const reactie=[["Great, I'll take it!",["De klant koopt het.","De klant besluit het meteen te kopen."]],["Hmm, I need to think about it.",["De klant twijfelt nog.","De klant denkt er nog over na."]],["Do you have it in blue?",["De klant wil blauw.","De klant vraagt naar een andere kleur."]],["I'll come back tomorrow.",["De klant komt morgen terug.","De klant komt morgen nog een keer terug."]]];
    luisterZinnen(7,"verhaal","Kort gesprek: in de winkel",maak(26,(r,i)=>{ const d=r.pick(ding), p1=r.pick([20,25,30,40,50,60]), korting=r.pick([5,10,15].filter(x=>p1!==2*x)), p2=p1-korting, re=r.pick(reactie);
      const zin=`Customer: Excuse me, how much is this ${d[0]}? Assistant: It was ${p1} pounds, but today it's only ${p2}. Customer: ${re[0]}`;
      if(i%2){ const extra=[p2+5,p2-5,p1+5].find(x=>x>0&&x!==p1&&x!==korting);
        return regel(zin,`Wat kost ${d[1]} vandaag?`,`${p2} pond`,[[`${p1} pond`,`[[It was ${p1} pounds]]: zoveel kostte het eerst. Vandaag is het [[only ${p2}]].`],[`${korting} pond`,`${korting} pond is de korting, niet de prijs.`],[`${extra} pond`,`Dat bedrag hoorde je niet. Je hoorde [[today it's only ${p2}]].`]]) }
      const k=rangKies(i>>1,re[1],ander(r,reactie,[re],3).map(x=>x[1]));
      return regel(zin,"Wat doet de klant aan het eind?",k.g,k.f.map(x=>[x,`Dat hoorde je niet. De klant zegt: [[${re[0]}]]`])) }),{id:"K7.gesprek"});
  }
  // ---------- niveau 8 ----------
  { luisterZinnen(8,"informatie","Kort bericht: regels van de bibliotheek",maak(40,(r,i)=>{ const n=r.pick([3,4,5,6,8]), w=r.pick([2,3,4,5,6].filter(x=>x!==n&&x+3!==n)), p=r.pick([10,15,20,25,50]);
      const zin=`Welcome to the library. You can borrow ${n} books at a time, for ${w} weeks. If you bring a book back late, you pay ${p} pence a day.`;
      const v=i%3;
      if(v===0) return regel(zin,"Hoeveel weken mag je een boek houden?",`${w} weken`,[[`${n} weken`,`${n} is het aantal boeken dat je mag lenen.`],[`${w+3} weken`,`Je hoorde [[for ${w} weeks]].`],[`${p} weken`,`${p} is het bedrag in pence per dag te laat.`]]);
      if(v===1) return regel(zin,"Hoeveel boeken mag je tegelijk lenen?",`${n} boeken`,[[`${w} boeken`,`${w} is het aantal weken dat je een boek mag houden.`],[`${n+5} boeken`,`Je hoorde [[${n} books at a time]].`],[`${p} boeken`,`${p} is het bedrag in pence per dag te laat.`]]);
      return regel(zin,"Wat betaal je per dag als je een boek te laat terugbrengt?",`${p} pence`,[[`${n} pence`,`${n} is het aantal boeken dat je mag lenen.`],[`${w} pence`,`${w} is het aantal weken.`],[`${p*2} pence`,`Je hoorde [[${p} pence a day]].`]]) }),{id:"K8.bericht"});
    const tijden=[["half past four","half vijf","half vier"],["half past six","half zeven","half zes"],["quarter past five","kwart over vijf","kwart voor vijf"],["quarter to seven","kwart voor zeven","kwart over zeven"],["seven o'clock","zeven uur","half zeven"],["half past three","half vier","half drie"]];
    const mee=[["your water bottle","een drinkfles"],["your shin pads","scheenbeschermers"],["your rain jacket","een regenjas"],["a towel","een handdoek"],["your own ball","een eigen bal"]];
    luisterZinnen(8,"verhaal","Kort gesprek: de trainer belt",maak(28,(r,i)=>{ const [d1,d2]=r.shuffle(DAG.slice(0,5)).slice(0,2), t=r.pick(tijden), m=r.pick(mee), n=r.pick(NAAM);
      const zin=`Coach: Hi ${n}. From now on, training is on ${d1[0]}, not on ${d2[0]} any more. ${n}: OK. What time? Coach: At ${t[0]}. And don't forget ${m[0]}.`;
      const v=i%3;
      if(v===0) return regel(zin,"Op welke dag is de training nu?",`op ${d1[1]}`,[[`op ${d2[1]}`,`[[not on ${d2[0]} any more]]: daar was de training eerst.`]].concat(ander(r,DAG,[d1,d2],2).map(x=>[`op ${x[1]}`,`[[${x[0]}]] hoorde je niet.`])));
      if(v===1) return regel(zin,"Hoe laat begint de training?",`om ${t[1]}`,[[`om ${t[2]}`,t[0].startsWith("half")?`Let op: [[${t[0]}]] is een half uur ná het hele uur. In het Nederlands is dat ${t[1]}.`:`Je hoorde [[${t[0]}]]: dat is ${t[1]}.`]].concat(ander(r,tijden,[t],5).filter(x=>x[1]!==t[2]).slice(0,2).map(x=>[`om ${x[1]}`,`Je hoorde [[${t[0]}]]: dat is ${t[1]}.`])));
      return regel(zin,`Wat moet ${n} meenemen?`,m[1],ander(r,mee,[m],3).map(x=>[x[1],`Dat hoorde je niet. De trainer zegt: [[don't forget ${m[0]}]].`])) }),{id:"K8.gesprek"});
  }
  // ---------- niveau 9 ----------
  { const act=[["sports day","de sportdag"],["school trip","het schoolreisje"],["school concert","het schoolconcert"],["talent show","de talentenshow"],["parents' evening","de ouderavond"]];
    const reden=[["the weather forecast is bad",["het weer slecht wordt","er slecht weer wordt verwacht"]],["the hall is being painted",["de aula wordt geverfd","de aula van de school wordt geverfd"]],["the bus company is on strike",["de bussen staken","het busbedrijf staakt"]],["several teachers are ill",["leraren ziek zijn","een aantal leraren ziek is"]],["the heating in the gym is broken",["de verwarming kapot is","de verwarming in de gymzaal kapot is"]]];
    // keuring 22-12: alleen redenen die bij de activiteit passen (geen schoolreisje verplaatst om de verwarming in de gymzaal)
    const pastBij={"sports day":[0,4,3],"school trip":[0,2,3],"school concert":[1,3],"talent show":[1,3],"parents' evening":[1,3]};
    luisterZinnen(9,"informatie","Kort bericht: omroep op school",maak(28,(r,i)=>{ const a=r.pick(act), [d1,d2]=r.shuffle(DAG.slice(0,5)).slice(0,2), rd=reden[r.pick(pastBij[a[0]])];
      const zin=`Attention, students. The ${a[0]}, which was planned for ${d1[0]}, has been moved to ${d2[0]} because ${rd[0]}. More information will follow by email.`;
      if(i%2) return regel(zin,`Wanneer is ${a[1]} nu?`,`op ${d2[1]}`,[[`op ${d1[1]}`,`[[which was planned for ${d1[0]}]]: daar stond het eerst gepland.`]].concat(ander(r,DAG,[d1,d2],2).map(x=>[`op ${x[1]}`,`[[${x[0]}]] hoorde je niet. Je hoorde [[has been moved to ${d2[0]}]].`])));
      const k=rangKies(i>>1,rd[1].map(x=>`omdat ${x}`),ander(r,reden,[rd],3).map(x=>x[1].map(y=>`omdat ${y}`)),[2,3,4,2,3,4,1]);
      return regel(zin,`Waarom is ${a[1]} verplaatst?`,k.g,k.f.map(x=>[x,`Die reden hoorde je niet. Je hoorde [[because ${rd[0]}]].`])) }),{id:"K9.bericht"});
    const plan=[["go swimming","gaan zwemmen","the pool is closed today","het zwembad vandaag dicht is"],["play football in the park","in het park voetballen","it's going to rain","het gaat regenen"],["go to the cinema","naar de bioscoop gaan","I haven't got enough money","er niet genoeg geld is"],["cycle to the beach","naar het strand fietsen","it's too far","het te ver is"],["bake a cake","een taart bakken","we haven't got any eggs","er geen eieren zijn"],["play a board game","een bordspel doen","we did that yesterday","ze dat gisteren al deden"]];
    luisterZinnen(9,"verhaal","Kort gesprek: samen iets kiezen",maak(28,(r,i)=>{ const [a,b]=r.shuffle(NAAM).slice(0,2), [p1,p2]=r.shuffle(plan).slice(0,2);
      const zin=`${a}: Let's ${p1[0]} this afternoon. ${b}: Hmm, that sounds fun, but ${p1[2]}. Why don't we ${p2[0]} instead? ${a}: Fine, good idea.`;
      if(i%2) return regel(zin,"Wat gaan ze vanmiddag doen?",p2[1],[[p1[1],`Dat stelt ${a} eerst voor, maar ${b} heeft een bezwaar en ${a} zegt daarna: [[Fine, good idea.]]`]].concat(ander(r,plan,[p1,p2],2).map(x=>[x[1],`Dat plan hoorde je niet. ${b} stelt voor: [[Why don't we ${p2[0]} instead?]]`])));
      return regel(zin,`Waarom wil ${b} niet ${p1[1]}?`,`omdat ${p1[3]}`,ander(r,plan,[p1],3).map(x=>[`omdat ${x[3]}`,`Die reden hoorde je niet. ${b} zegt: [[${p1[2]}]].`])) }),{id:"K9.gesprek"});
  }
  // ---------- niveau 10 ----------
  { const stad=[["Dublin","Dublin"],["Madrid","Madrid"],["Rome","Rome"],["Oslo","Oslo"],["Vienna","Wenen"],["Lisbon","Lissabon"]];
    luisterZinnen(10,"informatie","Kort bericht: omroep op het vliegveld",maak(28,(r,i)=>{ const [c,cNL]=r.pick(stad), [g1,g2]=r.shuffle([4,7,9,12,15,18,21,24]).slice(0,2), m=r.pick([20,30,40,45]), nr=r.pick([215,308,452,617,734]);
      const zin=`Passengers on flight ${nr} to ${c}, please note: your gate has changed from gate ${g1} to gate ${g2}. Boarding will now start ${m} minutes later than planned.`;
      if(i%2) return regel(zin,`Naar welke gate moeten de reizigers naar ${cNL}?`,`gate ${g2}`,[[`gate ${g1}`,`[[from gate ${g1}]]: dat was de oude gate.`],[`gate ${m}`,`${m} is het aantal minuten vertraging.`],[`gate ${nr}`,`${nr} is het nummer van de vlucht.`]]);
      const ander2=[10,15,20,30,40,45,50].filter(x=>x!==m&&x!==g1&&x!==g2);
      return regel(zin,"Hoeveel later begint het instappen?",`${m} minuten`,[[`${g2} minuten`,`${g2} is de nieuwe gate.`],[`${g1} minuten`,`${g1} is de oude gate.`],[`${r.pick(ander2)} minuten`,`Je hoorde [[${m} minutes later than planned]].`]]) }),{id:"K10.bericht"});
    luisterZinnen(10,"verhaal","Kort gesprek: een kamer boeken",maak(36,(r,i)=>{ const [d1,d2]=r.shuffle(DAG).slice(0,2), p=r.pick([75,85,90,110,120]), ontbijt=r.f()<0.5, ho=r.pick(["Park Hotel","Sea View Hotel","Station Hotel"]);
      const zin=`Receptionist: Good morning, ${ho}. We have a double room on ${d1[0]}, but on ${d2[0]} we are fully booked. Caller: Then I'll come on ${d1[0]}. How much is it? Receptionist: It's ${p} pounds a night, and breakfast is ${ontbijt?"included":"not included"}.`;
      const v=i%3;
      if(v===0) return regel(zin,`Op welke dag komt de beller naar het ${ho}?`,`op ${d1[1]}`,[[`op ${d2[1]}`,`[[On ${d2[0]} we are fully booked]]: dan is het hotel vol.`]].concat(ander(r,DAG,[d1,d2],2).map(x=>[`op ${x[1]}`,`[[${x[0]}]] hoorde je niet.`])));
      if(v===1) return regel(zin,`Wat kost een kamer in het ${ho} per nacht?`,`${p} pond`,[[`${p+20} pond`,`Je hoorde [[${p} pounds a night]].`],[`${p-15} pond`,`Je hoorde [[${p} pounds a night]].`],[`${p*2} pond`,`Je hoorde [[${p} pounds a night]]: dat is de prijs voor één nacht.`]]);
      const ja=["ja, het zit bij de prijs","ja, het ontbijt is inbegrepen"], nee=["nee, dat betaal je apart","nee, het ontbijt kost extra"];
      const k=rangKies(Math.floor(i/3),ontbijt?ja:nee,[ontbijt?nee:ja,["alleen op zondag","alleen op zondag en op feestdagen"],["alleen voor kinderen","alleen voor kinderen onder de twaalf"]]);
      return regel(zin,`Zit het ontbijt in het ${ho} bij de prijs?`,k.g,[[k.f[0],ontbijt?"[[included]] betekent: inbegrepen, het zit bij de prijs.":"[[not included]] betekent: niet inbegrepen."],[k.f[1],"Over zondag hoorde je niets bij het ontbijt."],[k.f[2],"Over kinderen hoorde je niets."]]) }),{id:"K10.gesprek"});
  }
  // ---------- niveau 11 ----------
  { const museum=[["Science Museum","het wetenschapsmuseum"],["Maritime Museum","het scheepvaartmuseum"],["Toy Museum","het speelgoedmuseum"],["Art Gallery","het kunstmuseum"]];
    luisterZinnen(11,"informatie","Kort bericht: kaartjes en regels",maak(40,(r,i)=>{ const mu=r.pick(museum), p=r.pick([8,10,12,14,16]), leeftijd=r.pick([5,6,7,12]);
      const zin=`Welcome to the ${mu[0]}. Tickets cost ${p} pounds. Students pay half price, except at weekends. Children under ${leeftijd} go free.`;
      const v=i%3, h=p/2;
      if(v===0) return regel(zin,`Wat betaalt een student op zaterdag in ${mu[1]}?`,`${p} pond`,[[`${h} pond`,"[[except at weekends]]: in het weekend geldt de korting niet."],["niets",`Gratis is alleen voor kinderen onder de ${leeftijd}.`],[`${p*2} pond`,`Dat bedrag hoorde je niet. Studenten betalen in het weekend gewoon [[${p} pounds]].`]]);
      if(v===1) return regel(zin,`Wat betaalt een student op dinsdag in ${mu[1]}?`,`${h} pond`,[[`${p} pond`,"Op een doordeweekse dag betalen studenten de halve prijs: [[half price]]."],["niets",`Gratis is alleen voor kinderen onder de ${leeftijd}.`],[`${p+h} pond`,`Je hoorde [[${p} pounds]] en [[half price]]: dat is ${h} pond.`]]);
      return regel(zin,`Wat betaalt een kind van ${leeftijd-1} in ${mu[1]}?`,"niets",[[`${p} pond`,`[[Children under ${leeftijd} go free]]: een kind van ${leeftijd-1} betaalt niets.`],[`${h} pond`,"De halve prijs is voor studenten."],[`${p*2} pond`,"Dat bedrag hoorde je niet."]]) }),{id:"K11.bericht"});
    const mening=[
      ["homework should be banned","huiswerk verboden moet worden","a month without homework and lower marks","een maand zonder huiswerk, waarin de cijfers zakten","a little homework helps you remember things","een beetje huiswerk helpt om dingen te onthouden"],
      ["phones should be allowed in class","telefoons in de les mogen","I noticed how often I checked my phone","merken hoe vaak er op de telefoon gekeken werd","phones distract too much","telefoons te veel afleiden"],
      ["school should start later","school later moet beginnen","we tried it for a week","een proefweek waarin school later begon","it doesn't really matter when school starts","het niet zoveel uitmaakt hoe laat school begint"],
      ["online friends aren't real friends","vrienden online geen echte vrienden zijn","an online friend helped me through a difficult time","hulp van een online vriend in een moeilijke tijd","online friends can be real friends too","online vrienden ook echte vrienden kunnen zijn"],
      ["reading books is old-fashioned","boeken lezen ouderwets is","I read a brilliant fantasy series last summer","een geweldige fantasyserie, vorige zomer","books are still worth reading","boeken nog steeds de moeite waard zijn"],
      ["video games are a waste of time","gamen tijdverspilling is","I learned a lot of English from games","veel Engels leren van games","games can teach you useful things","je van games nuttige dingen kunt leren"],
      ["school uniforms are a bad idea","schooluniformen een slecht idee zijn","I visited a school where everyone wore one","een bezoek aan een school waar iedereen er een droeg","uniforms make things fairer","uniformen het eerlijker maken"]];
    luisterZinnen(11,"verhaal","Kort gesprek: van mening veranderd",maak(28,(r,i)=>{ const n=r.pick(NAAM), m=r.pick(mening), o=ander(r,mening,[m],2);
      const zin=`Interviewer: ${n}, do you think ${m[0]}? ${n}: I used to think so, but after ${m[2]}, I changed my mind. Now I think ${m[4]}.`;
      if(i%2) return regel(zin,`Wat vindt ${n} nu?`,`dat ${m[5]}`,[[`dat ${m[1]}`,`[[I used to think so]]: zo dacht ${n} vroeger. Daarna kwam [[I changed my mind]].`]].concat(o.map(x=>[`dat ${x[5]}`,`Over dit onderwerp ging het niet. ${n} zegt: [[Now I think ${m[4]}]].`])));
      return regel(zin,`Wat zorgde ervoor dat ${n} van mening veranderde?`,m[3],o.concat(ander(r,mening,[m].concat(o),1)).map(x=>[x[3],`Dat hoorde je niet. ${n} zegt: [[after ${m[2]}]].`])) }),{id:"K11.gesprek"});
  }
  // ---------- niveau 12 ----------
  { // onderzoeksberichten: verzonnen oefenvoorbeelden, geen echte onderzoeken
    const studie=[
      ["teenagers who read for fun every day","started the school year with a better vocabulary","only followed the students for six weeks","het onderzoek maar zes weken duurde","lezen voor je plezier"],
      ["students who walk or cycle to school","feel more awake in the first lesson","only asked the students how they felt, without measuring anything","alleen gevraagd is hoe leerlingen zich voelden, zonder iets te meten","lopen of fietsen naar school"],
      ["pupils who use a planner","hand in their homework on time more often","was carried out at just one school","het maar op één school is gedaan","werken met een planner"],
      ["children who play outside every day","sleep better at night","was paid for by a company that sells outdoor toys","het betaald is door een bedrijf dat buitenspeelgoed verkoopt","elke dag buiten spelen"],
      ["teenagers who turn off their phones at night","feel less tired in the morning","included only a small group of volunteers","er maar een kleine groep vrijwilligers meedeed","de telefoon 's nachts uit"],
      ["students who learn a musical instrument","score higher in maths","cannot show that music is the cause","niet aangetoond is dat muziek de oorzaak is","een muziekinstrument leren"],
      ["pupils who eat breakfast","concentrate better in class","relied on what the pupils remembered about their breakfast","het alleen uitging van wat leerlingen zich herinnerden","ontbijten"]];
    luisterZinnen(12,"informatie","Kort bericht: nieuws over een onderzoek",maak(28,(r,i)=>{ const s=r.pick(studie), pct=r.pick([58,62,64,71,73]), n=r.pick([300,450,800,1200]);
      const zin=`According to a new study of ${n} ${s[0]}, ${pct} percent ${s[1]}. However, the researchers point out that the study ${s[2]}, so the results should be treated with caution.`;
      const zelfrap=[studie[1],studie[6]];   // keuring 22-12: allebei zelfrapportage, nooit elkaars foute keuze
      if(i%2) return regel(zin,`Waarom moet je voorzichtig zijn met het onderzoek over ${s[4]}?`,`omdat ${s[3]}`,ander(r,studie.filter(x=>!(zelfrap.includes(x)&&zelfrap.includes(s)&&x!==s)),[s],3).map(x=>[`omdat ${x[3]}`,`Dat zeggen de onderzoekers niet. Je hoorde [[the study ${s[2]}]].`]));
      return regel(zin,`Welk percentage noemt het bericht over ${s[4]}?`,`${pct} procent`,[[`${pct+10} procent`,`Je hoorde [[${pct} percent]], niet ${pct+10}.`],[`${100-pct} procent`,`Je hoorde [[${pct} percent]], niet ${100-pct}.`],[`${pct-20} procent`,`Je hoorde [[${pct} percent]].`]]) }),{id:"K12.bericht"});
    const debat=[
      ["Surely everyone should learn to code","iedereen zou moeten leren programmeren","coding teaches you to think logically","je van programmeren logisch leert denken","not everyone needs it for their future job","niet iedereen het nodig heeft voor later","programmeren saai is voor de meeste leerlingen","computers het programmeren straks zelf doen"],
      ["Surely schools should ban fast food","scholen zouden fastfood moeten verbieden","healthy food helps students concentrate","gezond eten helpt bij concentreren","banning things rarely changes habits","verbieden gewoonten zelden verandert","fastfood te duur is voor leerlingen","leerlingen dan buiten school gaan eten"],
      ["Surely tests are the best way to measure learning","toetsen zijn de beste manier om leren te meten","tests show quickly what you know","toetsen snel laten zien wat je weet","they don't show what you can do in practice","ze niet laten zien wat je in de praktijk kunt","toetsen veel stress geven","leraren te veel tijd kwijt zijn aan nakijken"],
      ["Surely social media make teenagers lonely","sociale media maken jongeren eenzaam","some people compare themselves too much","sommigen zich te veel vergelijken","many teenagers use them to stay in touch with friends","veel jongeren zo contact houden met vrienden","jongeren te veel tijd online doorbrengen","sociale media slecht zijn voor je slaap"],
      ["Surely tourism is good for a city","toerisme is goed voor een stad","it brings in money and jobs","het geld en banen oplevert","too many tourists push up house prices","te veel toeristen huizen duurder maken","toeristen veel afval achterlaten","de stad er te druk door wordt"],
      ["Surely cars should be banned from city centres","auto's zouden uit binnensteden moeten","the air would be cleaner","de lucht schoner zou worden","shops may lose customers","winkels klanten kunnen verliezen","fietsers dan veiliger zijn","bewoners hun auto nergens kwijt kunnen"],
      ["Surely e-books will replace printed books","e-books zullen papieren boeken vervangen","e-books are cheap and easy to carry","e-books goedkoop zijn en makkelijk mee te nemen","many readers still prefer paper","veel lezers nog steeds papier verkiezen","e-books slecht zijn voor je ogen","boekwinkels dan verdwijnen"]];
    luisterZinnen(12,"verhaal","Kort gesprek: deels eens, deels oneens",maak(28,(r,i)=>{ const [a,b]=r.shuffle(NAAM).slice(0,2), d=r.pick(debat);   // herkeuring 17-12: foute keuzes uit hetzelfde gesprek (d[6], d[7]: niet gezegd)
      const zin=`${a}: ${d[0]}? ${b}: Up to a point. It's true that ${d[2]}, but ${d[4]}.`;
      if(i%2) return regel(zin,`Wat geeft ${b} toe?`,`dat ${d[3]}`,[[`dat ${d[5]}`,`Dat is juist het bezwaar van ${b}: het komt na [[but]].`]].concat([d[6],d[7]].map(x=>[`dat ${x}`,`Dat zegt ${b} niet. ${b} geeft toe: [[It's true that ${d[2]}]].`])));
      return regel(zin,`Wat is het bezwaar van ${b}?`,`dat ${d[5]}`,[[`dat ${d[3]}`,`Dat geeft ${b} juist toe ([[It's true that…]]). Het bezwaar komt na [[but]].`]].concat([d[6],d[7]].map(x=>[`dat ${x}`,`Dat zegt ${b} niet. ${b} zegt: [[but ${d[4]}]].`]))) }),{id:"K12.gesprek"});
  }
})();
