// ===== Ronde 12C (12-12-2026): meer spreken. Per niveau 3-12 twee korte spreektaken =====
// Bestellen, de weg vragen en wijzen, je mening geven, klagen, reserveren en onderhandelen (conceptkerndoelen 33B en
// 35C: "voert eenvoudige gesprekken in alledaagse situaties"). Elke taak: kies wat je zegt en zeg het hardop
// (microfoon of nazeggen). De foute keuzes zijn echte valkuilen: een Nederlandse zinsbouw, een onbeleefde vorm, of
// iets wat niet bij de situatie past. Situaties worden uit vaste bouwstenen samengesteld.
(function(){
  const NUM=["nul","één","twee","drie","vier","vijf","zes","zeven","acht"], NUM_EN=["zero","one","two","three","four","five","six","seven","eight"];
  const regel=(vraag,goed,fouten)=>[vraag,goed].concat(fouten.map(f=>f[0]+"§"+f[1])).join("|");
  const maak=(n,f)=>{ const uit=[], gezien=new Set(); for(let i=0;uit.length<n&&i<n*40;i++){ const x=f(RNG(i*89+5),i); if(x&&!gezien.has(x)){ gezien.add(x); uit.push(x) } } return uit };
  const DAG=[["Monday","maandag"],["Tuesday","dinsdag"],["Wednesday","woensdag"],["Thursday","donderdag"],["Friday","vrijdag"]];
  const groot=s=>s.charAt(0).toUpperCase()+s.slice(1);
  // keuring 23-12 (lengte-cue): varianten van één keuze, gescheiden door " / ". zegEN kiest per vraag de combinatie
  // waarbij het goede antwoord niet opvalt door zijn lengte. De fout zit in elke variant op dezelfde plek.
  const V=(...a)=>[...new Set(a)].join(" / ");

  // ---------- niveau 3 ----------
  { const eten=[["an apple","een appel"],["a banana","een banaan"],["an ice cream","een ijsje"],["a biscuit","een koekje"],["a sandwich","een broodje"],["a lemonade","een limonade"],["an orange","een sinaasappel"],["a muffin","een muffin"],["a pancake","een pannenkoek"],["a juice","een sapje"],["a pear","een peer"],["an egg","een ei"]];
    zegEN({id:"M3.bestellen",niv:3,dom:"M",sub:"situaties",naam:"Spreektaak: iets vragen in een winkeltje",opdracht:"Wat zeg je?"},maak(12,(r,i)=>{ const e=eten[i%eten.length], o=r.pick(eten.filter(x=>x!==e));
      return regel(`Je wilt ${e[1]}. Wat zeg je?`,`${groot(e[0])}, please.`,[[V(`${groot(o[0])}, please.`,`${groot(o[0])}, please, thank you.`),`Dan vraag je om ${o[1]}.`],[V(`Where is ${e[0]}?`,"Where is it?"),`Dan vraag je waar ${e[1]} is.`],[V("No, thank you.","No, thanks.","No, thank you. I don't want it."),"Dan zeg je dat je het niet wilt."]]) }).concat(["uitleg:Iets vragen doe je met het woord en [[please]]: [[An apple, please.]] [[Please]] betekent alsjeblieft."]));
    const leuk=[["football","voetbal","leuk"],["pizza","pizza","lekker"],["cats","katten","leuk"],["swimming","zwemmen","leuk"],["ice cream","ijs","lekker"],["drawing","tekenen","leuk"],["dogs","honden","leuk"],["music","muziek","leuk"]];
    zegEN({id:"M3.mening",niv:3,dom:"M",sub:"situaties",naam:"Spreektaak: zeggen wat je leuk vindt",opdracht:"Wat zeg je?"},maak(16,(r,i)=>{ const l=leuk[i%leuk.length], ja=i<8, o=r.pick(leuk.filter(x=>x!==l));
      const goed=ja?`I like ${l[0]}.`:`I don't like ${l[0]}.`, anders=ja?`I don't like ${l[0]}.`:`I like ${l[0]}.`;
      return regel(`Je vindt ${l[1]} ${ja?"":"niet "}${l[2]}. Wat zeg je?`,goed,[[anders,ja?"Met [[don't]] zeg je dat je het juist niet leuk vindt.":"Zonder [[don't]] zeg je dat je het wél leuk vindt."],[`Do you like ${l[0]}?`,"Dan stel je een vraag aan iemand anders."],[ja?`I like ${o[0]}.`:`I don't like ${o[0]}.`,`Dan heb je het over ${o[1]}, niet over ${l[1]}.`]]) }).concat(["uitleg:Iets leuk vinden is [[I like…]], niet leuk vinden is [[I don't like…]]."]));
  }
  // ---------- niveau 4 ----------
  { const eten=[["a sandwich","een broodje"],["a pizza","een pizza"],["a burger","een hamburger"],["a pancake","een pannenkoek"]], drink=[["an orange juice","een sinaasappelsap"],["a glass of milk","een glas melk"],["a lemonade","een limonade"],["a hot chocolate","een warme chocolademelk"]];
    zegEN({id:"M4.bestellen",niv:4,dom:"M",sub:"situaties",naam:"Spreektaak: bestellen",opdracht:"Wat zeg je?"},maak(14,(r,i)=>{ const e=eten[i%4], d=drink[(i+Math.floor(i/4))%4], o=r.pick(eten.filter(x=>x!==e));
      return regel(`Je bent in een café. Je wilt ${e[1]} en ${d[1]}. Wat zeg je?`,`Can I have ${e[0]} and ${d[0]}, please?`,[[V(`I have ${e[0]} and ${d[0]}.`,`I have ${e[0]} and ${d[0]}, please.`,`Yes, I have ${e[0]} and ${d[0]}, thank you.`,`I have ${e[0]}.`),"[[I have]] betekent: ik heb. Je wilt iets vragen: [[Can I have…?]]"],[V(`Can I have ${o[0]} and ${d[0]}, please?`,`Can I have ${o[0]} and ${d[0]}?`),`Dan bestel je ${o[1]}.`],[V(`Where is ${e[0]} and ${d[0]}?`,`Excuse me, where is ${e[0]} and ${d[0]}?`),"Dan vraag je waar het is. Je wilt bestellen."]]) }).concat(["uitleg:Beleefd bestellen doe je met [[Can I have…, please?]]"]));
    const plek=[["station","het station"],["library","de bibliotheek"],["toilet","de wc"],["museum","het museum"],["park","het park"],["bus stop","de bushalte"],["supermarket","de supermarkt"],["swimming pool","het zwembad"],["post office","het postkantoor"],["beach","het strand"],["hospital","het ziekenhuis"],["school","de school"]];
    zegEN({id:"M4.weg",niv:4,dom:"M",sub:"situaties",naam:"Spreektaak: de weg vragen",opdracht:"Wat vraag je?"},maak(12,(r,i)=>{ const p=plek[i], o=r.pick(plek.filter(x=>x!==p));
      return regel(`Je zoekt ${p[1]}. Wat vraag je?`,`Excuse me, where is the ${p[0]}?`,[[V(`Excuse me, what is the ${p[0]}?`,`What is the ${p[0]}, please?`,`Excuse me, what is the ${p[0]}, please?`),"[[What]] betekent wat. Je wilt weten waar: [[where]]."],[V(`Excuse me, who is the ${p[0]}?`,`Who is the ${p[0]}, please?`,`Excuse me, who is the ${p[0]}, please?`),"[[Who]] betekent wie. Je wilt weten waar: [[where]]."],[V(`Excuse me, where is the ${o[0]}?`,`Where is the ${o[0]}, please?`,`Excuse me, where is the ${o[0]}, please?`),`Dan vraag je naar ${o[1]}.`]]) }).concat(["uitleg:De weg vragen doe je met [[Excuse me, where is…?]] [[Excuse me]] is beleefd: zo vraag je om aandacht."]));
  }
  // ---------- niveau 5 ----------
  { const eten=[["sandwich","sandwiches","broodjes"],["muffin","muffins","muffins"],["pancake","pancakes","pannenkoeken"],["biscuit","biscuits","koekjes"],["apple","apples","appels"]], drink=[["an orange juice","een sinaasappelsap"],["a lemonade","een limonade"],["a hot chocolate","een warme chocolademelk"]];
    zegEN({id:"M5.bestellen",niv:5,dom:"M",sub:"situaties",naam:"Spreektaak: beleefd bestellen",opdracht:"Wat zeg je?"},maak(16,(r,i)=>{ const e=r.pick(eten), d=r.pick(drink), n=r.int(2,4), n2=r.pick([2,3,4].filter(x=>x!==n));
      const vr=x=>V(`Can I have ${x}, please?`,`Could I have ${x}, please?`,`Can I have ${x}?`);
      return regel(`Je wilt ${NUM[n]} ${e[2]} en ${d[1]}. Wat zeg je?`,vr(`${NUM_EN[n]} ${e[1]} and ${d[0]}`),[[V(`Give me ${NUM_EN[n]} ${e[1]} and ${d[0]}.`,`Give me ${NUM_EN[n]} ${e[1]} and ${d[0]} now.`),"Zo klinkt het als een bevel, en dat is onbeleefd. Vraag het: [[Can I have…, please?]]"],[vr(`${NUM_EN[n]} ${e[0]} and ${d[0]}`),`Bij meer dan één komt er -s achter: [[${e[1]}]].`],[vr(`${NUM_EN[n2]} ${e[1]} and ${d[0]}`),`[[${NUM_EN[n2]}]] is ${NUM[n2]}. Je wilt er ${NUM[n]}.`]]) }).concat(["uitleg:Beleefd bestellen: [[Can I have…, please?]] Bij meer dan één zet je -s achter het woord: [[two muffins]]."]));
    const begin=[["Go straight on","ga rechtdoor"],["Go past the church","ga voorbij de kerk"],["Cross the bridge","ga over de brug"],["Go to the end of the road","ga naar het eind van de weg"]];
    const dan=[["turn left","sla linksaf","turn right"],["turn right","sla rechtsaf","turn left"],["take the first street on the left","neem de eerste straat links","take the first street on the right"],["take the second street on the right","neem de tweede straat rechts","take the second street on the left"]];
    zegEN({id:"M5.weg",niv:5,dom:"M",sub:"situaties",naam:"Spreektaak: de weg wijzen",opdracht:"Wat zeg je?"},maak(16,(r,i)=>{ const b=begin[i%4], d=dan[Math.floor(i/4)%4], b2=r.pick(begin.filter(x=>x!==b));
      const en=(x,y)=>V(`${x} and ${y}.`,`${x} and then ${y}.`,`First ${kl(x)}, and after that ${y}.`), kl=x=>x.charAt(0).toLowerCase()+x.slice(1);
      return regel(`Een toerist vraagt de weg. Zeg: ${b[1]} en ${d[1]}.`,en(b[0],d[0]),[[en(b[0],d[2]),"[[left]] is links en [[right]] is rechts."],[en(b2[0],d[0]),`Dan zeg je: ${b2[1]}.`],[en(groot(d[0]),kl(b[0])),`Nu staat het in de verkeerde volgorde. Eerst: ${b[1]}. Dan: ${d[1]}.`]]) }).concat(["uitleg:De weg wijzen: [[Go straight on]] (rechtdoor), [[turn left]] (linksaf), [[turn right]] (rechtsaf), [[take the first street on the left]] (de eerste straat links)."]));
  }
  // ---------- niveau 6 ----------
  { const doen=[["football","voetbal"],["reading","lezen"],["gaming","gamen"],["swimming","zwemmen"],["cooking","koken"],["drawing","tekenen"]], bn=[["fun","leuk"],["exciting","spannend"],["relaxing","ontspannend"]];
    zegEN({id:"M6.mening",niv:6,dom:"M",sub:"reageren",naam:"Spreektaak: je mening geven met een reden",opdracht:"Wat zeg je?"},maak(18,(r,i)=>{ const a=doen[i%6], b=bn[Math.floor(i/6)%3], b2=r.pick(bn.filter(x=>x!==b));
      const zo=(st,w,x)=>V(`${st} ${a[0]} is ${w} because it's ${x}.`,`${st} ${a[0]} is really ${w} because it's ${x}.`,`${st} ${a[0]} is ${w} because it is ${x}.`);
      return regel(`Iemand vraagt: [[What do you think of ${a[0]}?]] Je vindt het geweldig, omdat het ${b[1]} is.`,zo("I think","great",b[0]),[[zo("I think","boring",b[0]),"[[boring]] betekent saai. Jij vindt het juist geweldig."],[zo("I am thinking","great",b[0]),"Voor je mening zeg je [[I think]], niet [[I am thinking]]."],[zo("I think","great",b2[0]),`[[${b2[0]}]] betekent ${b2[1]}. Jij wilt zeggen: ${b[1]}.`]]) }).concat(["uitleg:Je mening geef je met [[I think…]] en een reden met [[because…]]: [[I think swimming is great because it's fun.]]"]));
    const ding=[["T-shirt","dit T-shirt"],["cap","deze pet"],["book","dit boek"],["bag","deze tas"],["ball","deze bal"],["game","dit spel"],["watch","dit horloge"],["pen","deze pen"],["scarf","deze sjaal"],["poster","deze poster"],["mug","deze mok"],["lamp","deze lamp"]];
    zegEN({id:"M6.winkel",niv:6,dom:"M",sub:"situaties",naam:"Spreektaak: de prijs vragen",opdracht:"Wat vraag je?"},maak(12,(r,i)=>{ const d=ding[i];
      const vr=x=>V(`Excuse me, ${x} this ${d[0]}?`,`${groot(x)} this ${d[0]}, please?`,`Excuse me, ${x} this ${d[0]}, please?`);
      return regel(`Je wilt weten wat ${d[1]} kost. Wat vraag je?`,vr("how much is"),[[vr("how many is"),"[[How many]] gebruik je voor een aantal. Voor een prijs zeg je [[how much]]."],[vr("how much costs"),"Na [[how much]] komt hier [[is]]: [[How much is this…?]] (of [[How much does this… cost?]])."],[vr("where is"),"Dan vraag je waar het is, niet wat het kost."]]) }).concat(["uitleg:De prijs vraag je met [[How much is this…?]]"]));
  }
  // ---------- niveau 7 ----------
  { const plek=[["station","het station"],["library","de bibliotheek"],["cinema","de bioscoop"],["museum","het museum"]], rang=[["first","eerste","second"],["second","tweede","first"]], kant=[["left","links","right"],["right","rechts","left"]];
    const pos=[["next to","naast","opposite","tegenover"],["opposite","tegenover","next to","naast"],["behind","achter","next to","naast"]], bij=[["bank","de bank"],["church","de kerk"],["park","het park"]];
    zegEN({id:"M7.weg",niv:7,dom:"M",sub:"situaties",naam:"Spreektaak: de weg wijzen met herkenningspunten",opdracht:"Wat zeg je?"},maak(18,(r,i)=>{ const p=r.pick(plek), o=r.pick(rang), k=r.pick(kant), ps=pos[i%3], b=r.pick(bij);
      return regel(`Een toerist zoekt ${p[1]}. Jij weet: de ${o[1]} straat ${k[1]}, ${ps[1]} ${b[1]}.`,`Take the ${o[0]} street on the ${k[0]}. It's ${ps[0]} the ${b[0]}.`,[[`Take the ${o[0]} street on the ${k[2]}. It's ${ps[0]} the ${b[0]}.`,`[[${k[2]}]] is de andere kant op. ${groot(k[1])} is [[${k[0]}]].`],[`Take the ${o[0]} street on the ${k[0]}. It's ${ps[2]} the ${b[0]}.`,`[[${ps[2]}]] betekent ${ps[3]}. Jij wilt zeggen: ${ps[1]}, [[${ps[0]}]].`],[`Take the ${o[2]} street on the ${k[0]}. It's ${ps[0]} the ${b[0]}.`,`De ${o[1]} straat is [[the ${o[0]} street]].`]]) }).concat(["uitleg:Bij de weg wijzen helpen herkenningspunten: [[next to]] (naast), [[opposite]] (tegenover), [[behind]] (achter)."]));
    const stel=[
      ["Homework is useless.","Huiswerk heeft geen zin.",false,"it helps me remember things","het me helpt dingen te onthouden"],
      ["Summer is the best season.","De zomer is het beste seizoen.",true,"you can be outside all day","je de hele dag buiten kunt zijn"],
      ["Video games are bad for you.","Gamen is slecht voor je.",false,"some games teach you a lot","je van sommige games veel leert"],
      ["Dogs are better pets than cats.","Honden zijn betere huisdieren dan katten.",true,"you can play outside with a dog","je met een hond buiten kunt spelen"],
      ["Reading is boring.","Lezen is saai.",false,"a good book is really exciting","een goed boek heel spannend is"],
      ["School should start later.","School moet later beginnen.",true,"many students are tired in the morning","veel leerlingen 's ochtends moe zijn"],
      ["Sport is a waste of time.","Sport is tijdverspilling.",false,"it keeps you fit and healthy","het je fit en gezond houdt"],
      ["Learning English is useful.","Engels leren is nuttig.",true,"you need it when you travel","je het nodig hebt als je reist"],
      ["Phones should be banned at school.","Telefoons moeten op school verboden worden.",true,"they distract you in class","ze je afleiden in de les"],
      ["Breakfast isn't important.","Ontbijt is niet belangrijk.",false,"it gives you energy for the day","het je energie geeft voor de dag"],
      ["Winter is boring.","De winter is saai.",false,"you can go ice skating","je dan kunt schaatsen"],
      ["Cycling to school is a good idea.","Naar school fietsen is een goed idee.",true,"it's healthy and cheap","het gezond en goedkoop is"]];
    zegEN({id:"M7.mening",niv:7,dom:"M",sub:"reageren",naam:"Spreektaak: het eens of oneens zijn",opdracht:"Wat zeg je?"},stel.map((s,i)=>{ const o=stel[(i+5)%stel.length];
      const zo=(w,x)=>V(`${w}, because ${x}.`,`${w} with you, because ${x}.`,`${/not|n't/.test(w)?"No":"Yes"}, ${w}, because ${x}.`);
      const goed=s[2]?zo("I agree",s[3]):zo("I don't agree",s[3]);
      return regel(`Je vriend zegt: [[${s[0]}]] Je bent het ${s[2]?"ermee eens":"er niet mee eens"}, omdat ${s[4]}.`,goed,[[s[2]?zo("I don't agree",s[3]):zo("I agree",s[3]),s[2]?"Met [[I don't agree]] zeg je dat je het er niet mee eens bent.":"Met [[I agree]] zeg je dat je het er wél mee eens bent."],[s[2]?zo("I am agree",s[3]):zo("I am not agree",s[3]),s[2]?"[[I am agree]] bestaat niet in het Engels. Zeg [[I agree]].":"[[I am not agree]] bestaat niet in het Engels. Zeg [[I don't agree]]."],[s[2]?zo("I agree",o[3]):zo("I don't agree",o[3]),"Die reden past niet bij wat jij wilt zeggen."]]) }).concat(["uitleg:Eens zijn: [[I agree]]. Oneens zijn: [[I don't agree]]. Geef er een reden bij met [[because]]. Let op: [[I am agree]] bestaat niet."]));
  }
  // ---------- niveau 8 ----------
  { const gerecht=[["a cheese sandwich","een broodje kaas"],["tomato soup","tomatensoep"],["a chicken salad","een salade met kip"],["fish and chips","vis met patat"],["a veggie burger","een vegaburger"],["a pancake","een pannenkoek"]];
    zegEN({id:"M8.klagen",niv:8,dom:"M",sub:"situaties",naam:"Spreektaak: beleefd zeggen dat er iets mis is",opdracht:"Wat zeg je?"},maak(16,(r,i)=>{ const [x,y]=r.shuffle(gerecht).slice(0,2);
      const zo=(w,a,b)=>V(`Excuse me, I ${w} ${a}, but this is ${b}.`,`Sorry, I ${w} ${a}, but this is ${b}.`,`Excuse me, I think I ${w} ${a}, but this is ${b}.`,`Sorry, I ${w} ${a}, not ${b}.`);
      return regel(`Je hebt in een restaurant ${x[1]} besteld, maar je krijgt ${y[1]}. Wat zeg je?`,zo("ordered",x[0],y[0]),[[zo("order",x[0],y[0]),"Je hebt het al besteld: dat is verleden tijd, [[ordered]]."],[zo("ordered",y[0],x[0]),"Nu zeg je het omgekeerd."],[V(`This is wrong! Bring me ${x[0]} now!`,`Hey! This is wrong! Bring me ${x[0]} right now!`,`Wrong! I want ${x[0]}!`,`Hey, this is all wrong! I ordered ${x[0]}, so bring it to me right now!`),"Dat is onbeleefd. Begin met [[Excuse me]] en zeg rustig wat er mis is."]]) }).concat(["uitleg:Beleefd klagen: begin met [[Excuse me]] en zeg wat er mis is: [[I ordered…, but this is…]]"]));
    const plan=[["go swimming","gaan zwemmen"],["watch a film","een film kijken"],["play football","voetballen"],["go to the beach","naar het strand gaan"],["bake a cake","een taart bakken"],["visit the museum","naar het museum gaan"]];
    zegEN({id:"M8.voorstel",niv:8,dom:"M",sub:"reageren",naam:"Spreektaak: iets anders voorstellen",opdracht:"Wat zeg je?"},maak(16,(r,i)=>{ const [p1,p2]=r.shuffle(plan).slice(0,2);
      return regel(`Je vriend zegt: [[Let's ${p1[0]}.]] Jij wilt liever ${p2[1]}. Wat zeg je?`,V(`Why don't we ${p2[0]} instead?`,`Hmm, why don't we ${p2[0]} instead?`,`Why don't we just ${p2[0]} instead?`,`Why not ${p2[0]} instead?`),[[V(`Why we don't ${p2[0]} instead?`,`Hmm, why we don't ${p2[0]} instead?`,`Why we don't just ${p2[0]} instead?`),"In een vraag komt [[don't]] vóór [[we]]: [[Why don't we…?]]"],[V(`Why don't we ${p1[0]} instead?`,`Hmm, why don't we ${p1[0]} instead?`,`Why don't we just ${p1[0]} instead?`),"Dat stelde je vriend al voor. Jij wilt iets anders."],[V(`We must ${p2[0]}!`,`No, we must ${p2[0]} instead!`,`No! We must ${p2[0]} now!`,`No, no, no! We must ${p2[0]} instead, and we must do it right now!`),"Zo klinkt het als een bevel. Een voorstel doe je met [[Why don't we…?]]"]]) }).concat(["uitleg:Iets anders voorstellen doe je met [[Why don't we… instead?]] of [[How about…?]]"]));
  }
  // ---------- niveau 9 ----------
  { const tijd=[["seven o'clock","zeven uur","six o'clock"],["half past seven","half acht","half past eight"],["eight o'clock","acht uur","seven o'clock"],["half past six","half zeven","half past five"]];
    zegEN({id:"M9.reserveren",niv:9,dom:"M",sub:"situaties",naam:"Spreektaak: een tafel reserveren",opdracht:"Wat zeg je?"},maak(18,(r,i)=>{ const n=r.int(2,6), d=r.pick(DAG), t=r.pick(tijd), d2=r.pick(DAG.filter(x=>x!==d));
      const zo=(w,dd,tt)=>V(`Hello, ${w} book a table for ${NUM_EN[n]} on ${dd} at ${tt}, please.`,`Hi, ${w} book a table for ${NUM_EN[n]} on ${dd} at ${tt}.`,`Good afternoon, ${w} book a table for ${NUM_EN[n]} people on ${dd} at ${tt}, please.`);
      return regel(`Je belt een restaurant. Je wilt een tafel voor ${NUM[n]} personen op ${d[1]} om ${t[1]}.`,zo("I'd like to",d[0],t[0]),[[zo("I want",d[0],t[0]),"Na [[want]] komt [[to]]. Beleefder is [[I'd like to…]]"],[zo("I'd like to",d[0],t[2]),t[0].startsWith("half")?`Let op: ${t[1]} is [[${t[0]}]] (een half uur ná het vorige hele uur).`:`${groot(t[1])} is [[${t[0]}]].`],[zo("I'd like to",d2[0],t[0]),`[[${d2[0]}]] is ${d2[1]}. Jij wilt ${d[1]}.`]]) }).concat(["uitleg:Reserveren: [[I'd like to book a table for… on… at…, please.]] Let op de tijd: half acht is [[half past seven]]."]));
    const stel=[
      ["Teenagers spend too much time online.","they also learn a lot online","ze online ook veel leren"],
      ["Homework should be banned.","a little practice at home helps","een beetje oefenen thuis helpt"],
      ["School uniforms are pointless.","they can stop arguments about clothes","ze ruzies over kleding kunnen voorkomen"],
      ["Everyone should cycle to school.","not everyone lives close enough","niet iedereen dichtbij genoeg woont"],
      ["Fast food should be banned.","an occasional burger does no harm","af en toe een hamburger geen kwaad kan"],
      ["Books are better than films.","some films are better than the book","sommige films beter zijn dan het boek"],
      ["Tests are a waste of time.","they show you what you still need to practise","ze laten zien wat je nog moet oefenen"],
      ["Pets are too much work.","they also make you happy","ze je ook blij maken"],
      ["Summer holidays are too long.","you need time to relax","je tijd nodig hebt om uit te rusten"],
      ["Everyone should learn to cook.","not everyone has time for it","niet iedereen er tijd voor heeft"],
      ["Children should do chores at home.","they also need time to play","ze ook tijd nodig hebben om te spelen"],
      ["Social media are dangerous.","they help you stay in touch with friends","ze helpen contact te houden met vrienden"],
      ["Everyone should play an instrument.","not everyone is musical","niet iedereen muzikaal is"],
      ["Weekends should be three days long.","schools would need longer days","scholen dan langere dagen nodig hebben"],
      ["Zoos should be closed.","some zoos help protect rare animals","sommige dierentuinen zeldzame dieren helpen beschermen"]];
    zegEN({id:"M9.mening",niv:9,dom:"M",sub:"reageren",naam:"Spreektaak: het deels eens zijn",opdracht:"Wat zeg je?"},stel.map(s=>regel(`Iemand zegt: [[${s[0]}]] Je bent het er deels mee eens, maar je wilt zeggen dat ${s[2]}.`,V(`I partly agree, but ${s[1]}.`,`I partly agree with you, but ${s[1]}.`,`I agree up to a point, but ${s[1]}.`),[[V(`I completely agree, and ${s[1]}.`,`I completely agree with you, and ${s[1]}.`,`I agree completely, and ${s[1]}.`),"Met [[I completely agree]] ben je het er helemaal mee eens."],[V(`I partly agree, so ${s[1]}.`,`I partly agree with you, so ${s[1]}.`,`I agree up to a point, so ${s[1]}.`),"[[so]] betekent dus. Je wilt een tegenwerping maken: [[but]]."],[V(`I don't agree at all, but ${s[1]}.`,`I don't agree with you at all, but ${s[1]}.`,`I disagree completely, but ${s[1]}.`),"Met [[I don't agree at all]] ben je het er helemaal niet mee eens."]])).concat(["uitleg:Deels eens: [[I partly agree, but…]] of [[That's true to some extent, but…]]"]));
  }
  // ---------- niveau 10 ----------
  { const ding=["kettle","phone charger","lamp","watch","speaker","toaster","backpack","alarm clock","keyboard","hairdryer","calculator","torch","printer","blender","umbrella"];
    const nl=["deze waterkoker","deze telefoonoplader","deze lamp","dit horloge","deze speaker","deze broodrooster","deze rugzak","deze wekker","dit toetsenbord","deze föhn","deze rekenmachine","deze zaklamp","deze printer","deze blender","deze paraplu"];
    zegEN({id:"M10.klagen",niv:10,dom:"M",sub:"situaties",naam:"Spreektaak: je geld terugvragen",opdracht:"Wat zeg je?"},ding.map((d,i)=>regel(`Je kocht vorige week ${nl[i]}. ${nl[i].startsWith("dit ")?"Het":"Hij"} is kapot en je wilt je geld terug.`,V(`I bought this ${d} last week, but it's broken. Could I have a refund, please?`,`I bought this ${d} last week, but it's broken. Can I have a refund?`,`I bought this ${d} last week and it's broken. I'd like a refund, please.`),[[V(`I have bought this ${d} last week, but it's broken. Could I have a refund, please?`,`I have bought this ${d} last week, but it's broken. Can I have a refund?`,`I have bought this ${d} last week and it's broken. I'd like a refund, please.`),"Met [[last week]] gebruik je de verleden tijd: [[I bought]]."],[V(`I bought this ${d} last week, but it's broken. Could I have a receipt, please?`,`I bought this ${d} last week, but it's broken. Can I have a receipt?`,`I bought this ${d} last week and it's broken. I'd like a receipt, please.`),"[[A receipt]] is een kassabon. Je geld terug is [[a refund]]."],[V(`I bought this ${d} last week, but it's broken. Give me my money back now.`,`I bought this ${d} last week, but it's broken. Give me my money!`,`I bought this ${d} last week and it's broken. Give me my money back right now.`),"Dat klinkt onbeleefd. Vraag het: [[Could I have a refund, please?]]"]])).concat(["uitleg:Je geld terugvragen: zeg wat er mis is en vraag beleefd: [[Could I have a refund, please?]] Bij [[last week]] hoort de verleden tijd."]));
    const paar=[
      ["phones are useful in class","telefoons nuttig zijn in de les","they distract most students","ze de meeste leerlingen afleiden","telefoons in de les"],
      ["tourism brings money","toerisme geld oplevert","too many tourists spoil a city","te veel toeristen een stad bederven","toerisme"],
      ["online lessons are flexible","online lessen flexibel zijn","students learn more in a classroom","leerlingen meer leren in een klas","online lessen"],
      ["cars are convenient","auto's handig zijn","cities should have fewer cars","steden minder auto's moeten hebben","auto's in de stad"],
      ["exams are stressful","examens stress geven","they prepare you for real life","ze je voorbereiden op later","examens"],
      ["social media can be harmful","sociale media schadelijk kunnen zijn","they help people stay in touch","ze mensen helpen contact te houden","sociale media"],
      ["fast fashion is cheap","fast fashion goedkoop is","it is bad for the environment","het slecht is voor het milieu","goedkope kleding"],
      ["homework takes time","huiswerk tijd kost","it helps you practise","het je helpt oefenen","huiswerk"],
      ["flying is quick","vliegen snel is","trains are better for the climate","treinen beter zijn voor het klimaat","vliegen"],
      ["video games can be addictive","games verslavend kunnen zijn","they can improve your English","ze je Engels beter kunnen maken","games"],
      ["e-books are practical","e-books praktisch zijn","many people prefer paper books","veel mensen papieren boeken fijner vinden","e-books"],
      ["school uniforms are expensive","schooluniformen duur zijn","they make everyone equal","ze iedereen gelijk maken","schooluniformen"],
      ["sugar taxes raise prices","een suikertaks dingen duurder maakt","they make people eat more healthily","ze mensen gezonder laten eten","een suikertaks"],
      ["zoos keep animals in cages","dierentuinen dieren opsluiten","they protect rare species","ze zeldzame soorten beschermen","dierentuinen"],
      ["gap years delay your studies","een tussenjaar je studie uitstelt","they help you choose the right course","het je helpt de goede studie te kiezen","een tussenjaar"]];
    zegEN({id:"M10.mening",niv:10,dom:"M",sub:"reageren",naam:"Spreektaak: je mening met een tegenargument",opdracht:"Wat zeg je?"},paar.map(p=>{ const zo=(a,b)=>V(`${a} ${p[0]}, ${b}I think ${p[2]}.`,`${a} ${p[0]}, ${b}I still think ${p[2]}.`,`${a} ${p[0]}, ${b}I believe ${p[2]}.`);
      return regel(`Je geeft je mening over ${p[4]}. Je geeft eerst toe dat ${p[1]}, en zegt dan dat ${p[3]}.`,zo("Although",""),[[zo("Although","but "),"Na een zin met [[although]] komt geen [[but]]. Eén van de twee is genoeg."],[zo("Despite",""),"Na [[despite]] komt geen hele zin. Bij een hele zin gebruik je [[although]]."],[zo("Because",""),"[[Because]] betekent omdat. Je wilt een tegenstelling: [[although]]."]]) }).concat(["uitleg:Met [[Although…, I think…]] geef je eerst toe en zeg je daarna wat jij vindt. Gebruik niet [[although]] en [[but]] in dezelfde zin."]));
  }
  // ---------- niveau 11 ----------
  { const werk=[["essay","werkstuk"],["presentation","presentatie"],["project","project"]];
    zegEN({id:"M11.vragen",niv:11,dom:"M",sub:"situaties",naam:"Spreektaak: beleefd om uitstel vragen",opdracht:"Wat zeg je tegen je docent?"},maak(18,(r,i)=>{ const w=werk[i%3], [d1,d2]=r.shuffle(DAG).slice(0,2);
      const zo=(h,a,b)=>V(`Would it be possible to ${h} my ${w[0]} on ${a} instead of ${b}?`,`Could I possibly ${h} my ${w[0]} on ${a} instead of ${b}?`,`Would it be possible for me to ${h} my ${w[0]} on ${a} instead of on ${b}?`);
      return regel(`Je wilt je ${w[1]} op ${d2[1]} inleveren in plaats van op ${d1[1]}. Wat vraag je je docent?`,zo("hand in",d2[0],d1[0]),[[zo("hand in",d1[0],d2[0]),"Nu draai je de dagen om."],[zo("hand on",d2[0],d1[0]),"Inleveren is [[hand in]], niet [[hand on]]."],[V(`I will hand in my ${w[0]} on ${d2[0]} instead of ${d1[0]}.`,`I will just hand in my ${w[0]} on ${d2[0]} instead of on ${d1[0]}.`,`I'm handing in my ${w[0]} on ${d2[0]}, not ${d1[0]}.`),"Dat is geen vraag maar een mededeling. Vraag beleefd om toestemming: [[Would it be possible…?]]"]]) }).concat(["uitleg:Beleefd iets vragen aan een docent: [[Would it be possible to…?]] of [[Could I possibly…?]]"]));
    const stel=[
      ["Exams should be abolished.","without exams it is hard to compare students","het zonder examens lastig is om leerlingen te vergelijken"],
      ["Everyone should become vegetarian.","not everyone can afford special food","niet iedereen speciaal eten kan betalen"],
      ["Schools should teach only online.","students also learn from each other","leerlingen ook van elkaar leren"],
      ["Cities should ban all cars.","some people depend on their car","sommige mensen hun auto echt nodig hebben"],
      ["Teenagers should not have phones.","phones can also keep them safe","telefoons ze ook veiliger kunnen maken"],
      ["Tourists should pay to enter old cities.","it might keep poorer visitors away","het minder rijke bezoekers kan weren"],
      ["All homework should be optional.","many students would never practise","veel leerlingen dan nooit zouden oefenen"],
      ["Grades are the best way to measure progress.","grades don't show what you can actually do","cijfers niet laten zien wat je echt kunt"],
      ["Everyone should learn Chinese.","English is already enough for most jobs","Engels voor de meeste banen al genoeg is"],
      ["Celebrities are good role models.","many celebrities show an unrealistic picture of life","veel beroemdheden een onrealistisch beeld van het leven laten zien"],
      ["Video calls are just as good as meeting in person.","body language is harder to read on a screen","lichaamstaal lastiger te lezen is op een scherm"],
      ["Every student should do a sport.","not every student enjoys sport","niet iedere leerling sport leuk vindt"],
      ["Zoos should be closed.","some zoos help protect rare animals","sommige dierentuinen zeldzame dieren helpen beschermen"],
      ["Students should choose their own teachers.","popular teachers would get far too many students","populaire docenten dan veel te veel leerlingen krijgen"],
      ["Robots will replace all teachers.","students need human contact to learn","leerlingen menselijk contact nodig hebben om te leren"]];
    zegEN({id:"M11.mening",niv:11,dom:"M",sub:"reageren",naam:"Spreektaak: beleefd tegenspreken in een discussie",opdracht:"Wat zeg je?"},stel.map((s,i)=>{ const o=stel[(i+4)%stel.length];
      return regel(`In een discussie zegt iemand: [[${s[0]}]] Je wilt beleefd zeggen dat ${s[2]}.`,V(`I see your point, but ${s[1]}.`,`I see what you mean, but ${s[1]}.`,`That's a fair point, but ${s[1]}.`),[[V(`I see your point, so ${s[1]}.`,`I see what you mean, so ${s[1]}.`,`That's a fair point, so ${s[1]}.`),"[[so]] betekent dus. Je wilt een tegenargument: [[but]]."],[V(`You are completely wrong, because ${s[1]}.`,`You're wrong, because ${s[1]}.`,`That's nonsense, because ${s[1]}.`),"Dat is niet beleefd. Begin met [[I see your point, but…]]"],[V(`I see your point, but ${o[1]}.`,`I see what you mean, but ${o[1]}.`,`That's a fair point, but ${o[1]}.`),"Dat tegenargument past niet bij wat jij wilt zeggen."]]) }).concat(["uitleg:Beleefd tegenspreken: [[I see your point, but…]] of [[That's a fair point, but…]]"]));
  }
  // ---------- niveau 12 ----------
  { const term=["sustainable fashion","the attention economy","screen time","a fair test","informal learning","media literacy","the gender gap","circular economy","peer pressure","fake news","a gap year","work-life balance","cognitive load","a carbon footprint","confirmation bias"];
    zegEN({id:"M12.verduidelijking",niv:12,dom:"M",sub:"situaties",naam:"Spreektaak: om verduidelijking vragen",opdracht:"Wat vraag je?"},term.map(t=>{ const zo=x=>V(`Could you clarify ${x} ${t}?`,`Sorry, could you clarify ${x} ${t}?`,`Could you explain ${x} ${t}, please?`);
      return regel(`Bij een lezing snap je niet wat de spreker bedoelt met [[${t}]]. Je vraagt beleefd om uitleg.`,zo("what you mean by"),[[zo("what do you mean by"),"In een vraag binnen een vraag gebruik je geen [[do]]: [[what you mean]]."],[zo("what you mean with"),"Je zegt [[mean by]], niet [[mean with]]."],[V(`What are you talking about? ${groot(t)} makes no sense.`,`${groot(t)}? That makes no sense.`,`What on earth are you talking about? ${groot(t)} makes no sense at all.`),"Dat is onbeleefd. Vraag het: [[Could you clarify…?]]"]]) }).concat(["uitleg:Om verduidelijking vragen: [[Could you clarify what you mean by…?]] Let op: [[what you mean]], zonder [[do]]."]));
    const paar=[
      ["social media connect people","sociale media mensen verbinden","they can also increase loneliness","ze eenzaamheid ook kunnen vergroten"],
      ["tourism creates jobs","toerisme banen oplevert","it can drive up housing costs","het huizen duurder kan maken"],
      ["exams are stressful","examens stress geven","they give a fair picture of what students know","ze een eerlijk beeld geven van wat leerlingen weten"],
      ["online learning is flexible","online leren flexibel is","many students miss contact with classmates","veel leerlingen het contact met klasgenoten missen"],
      ["electric cars are cleaner","elektrische auto's schoner zijn","their batteries require scarce materials","hun accu's schaarse grondstoffen nodig hebben"],
      ["school uniforms limit self-expression","schooluniformen eigen stijl beperken","they reduce pressure to wear expensive clothes","ze de druk verminderen om dure kleren te dragen"],
      ["fast fashion is affordable","fast fashion betaalbaar is","its environmental cost is enormous","de schade aan het milieu enorm is"],
      ["artificial sweeteners reduce sugar intake","zoetstoffen minder suiker betekenen","their long-term effects are still debated","er nog discussie is over de effecten op lange termijn"],
      ["working from home saves time","thuiswerken tijd bespaart","it blurs the line between work and free time","het de grens tussen werk en vrije tijd vager maakt"],
      ["video games can be addictive","games verslavend kunnen zijn","they can also train problem-solving skills","ze ook kunnen helpen bij problemen oplossen"],
      ["printed newspapers are declining","papieren kranten minder gelezen worden","quality journalism is more important than ever","goede journalistiek belangrijker is dan ooit"],
      ["streaming is convenient","streamen handig is","artists often earn very little from it","artiesten er vaak heel weinig aan verdienen"],
      ["standardised tests are objective","gestandaardiseerde toetsen objectief zijn","they reward only a narrow set of skills","ze maar een klein deel van je vaardigheden belonen"],
      ["self-driving cars could prevent accidents","zelfrijdende auto's ongelukken kunnen voorkomen","the question of who is responsible remains unsolved","de vraag wie verantwoordelijk is nog niet opgelost is"],
      ["smartwatches encourage exercise","smartwatches aanzetten tot bewegen","constant tracking can cause stress","het steeds meten stress kan geven"]];
    zegEN({id:"M12.mening",niv:12,dom:"M",sub:"reageren",naam:"Spreektaak: toegeven en toch tegenspreken",opdracht:"Wat zeg je in het debat?"},paar.map(p=>{ const zo=(a,b)=>V(`${a}, ${p[0]}; ${b}, ${p[2]}.`,`${a}, ${p[0]}; ${b}, I would argue that ${p[2]}.`,`${a}, ${p[0]}. ${groot(b)}, ${p[2]}.`);
      return regel(`In een debat geef je eerst toe dat ${p[1]}. Daarna zeg je dat ${p[3]}.`,zo("Admittedly","nevertheless"),[[zo("Admittedly","therefore"),"[[therefore]] betekent daarom: dat is geen tegenstelling."],[zo("Nevertheless","admittedly"),"Nu staan de woorden omgedraaid: eerst geef je toe ([[admittedly]]), dan volgt je tegenargument ([[nevertheless]])."],[zo("Admittedly","moreover"),"[[moreover]] betekent bovendien: dat voegt iets toe, het is geen tegenstelling."]]) }).concat(["uitleg:In een debat geef je eerst toe met [[admittedly]] (toegegeven) en spreek je daarna tegen met [[nevertheless]] (toch, desondanks)."]));
  }
  // groep 5-6 typt niet: naast meerkeuze koppelen ze de situatie aan wat je zegt
  for(const id of ["M3.bestellen","M3.mening","M4.bestellen","M4.weg"]){ const ld=LD[id]; if(!ld||!ld.pool) continue;
    const kaal=s=>String(s).replace(/<[^>]+>/g,"").replace(/\[\[|\]\]/g,"").trim();
    const paren=[]; const l=new Set(), rr=new Set(); ld.pool.forEach(q=>{ const a=kaal(q.vraag), b=kaal(q.goed); if(l.has(a)||rr.has(b)) return; l.add(a); rr.add(b); paren.push([esc(a.replace(/ Wat (zeg|vraag) je\?$/,"")),E(esc(b)),a]) });
    if(paren.length<6) continue;
    ld.koppel=(v,r)=>{ const huidig=paren.find(p=>p[2]===kaal(v&&v.vraag)); const rest=r.shuffle(paren.filter(p=>p!==huidig)).slice(0,huidig?3:4);
      return {vraag:"Koppel elke situatie aan wat je zegt.",paren:r.shuffle((huidig?[huidig]:[]).concat(rest)).map(p=>[p[0],p[1]])} } }
})();
