// Engels op Niveau © 2026 Op Niveau.
// "Welk woord klopt niet?" (G3-G12.foutwoord): onder "Andere uitleg" alleen de regel die bij déze fout past.
// Melding Sander 27-12: bij "They have went to the beach" stonden drie regels, waarvan er maar één over deze fout ging.
// De zin-eigen uitleg (met de goede zin) staat al in de feedback; hier komt de algemene regel erachter.
(function(){
  const kaal=w=>String(w||'').replace(/[.,!?:;"]+$/,'').replace(/^[“"]/,'');
  const goedeZin=v=>{ const m=[...String(v.uitleg||'').matchAll(/\[\[([^\]]+)\]\]/g)].map(x=>x[1]).filter(x=>x.trim().split(/\s+/).length>=3); return m.length?m[m.length-1]:'' };
  const heeft=(c,re)=>re.test(c.z);
  const INVERSIE=['hardly','not only','little','under no circumstances','seldom','not until','on no account'];
  const ING_NA=[['look forward to','look forward to'],['looking forward to','look forward to'],['good at','good at'],['enjoys','enjoy'],['enjoy','enjoy'],
    ['gave up','give up'],['avoided','avoid'],['denied','deny'],['suggested','suggest'],['mind','mind'],['used to','be used to']];
  // volgorde telt: de eerste regel die past, wint
  const REGELS=[
    [c=>c.f==='who\'s','[[Whose]] betekent "van wie". [[Who\'s]] is kort voor [[who is]].'],
    [c=>c.f==='who'&&heeft(c,/^the report/),'Gaat het over een ding? Dan gebruik je [[which]]. Over een persoon: [[who]].'],
    [c=>c.f==='with'&&heeft(c,/married/),'Je zegt [[married to]] (getrouwd met), niet [[married with]].'],
    [c=>c.f==='more'&&heeft(c,/\bthe more\b/),'Vergelijk je met meer dan twee? Dan gebruik je [[the most]]: [[the most intelligent student in the class]].'],
    [c=>c.f==='of'&&heeft(c,/^despite/),'Na [[despite]] komt geen [[of]]: [[Despite the rain]]. Met [[of]] is het [[in spite of]].'],
    [c=>c.f==='since'&&heeft(c,/three years/),'Bij een tijdsduur gebruik je [[for]] ([[for three years]]). Bij een beginpunt gebruik je [[since]] ([[since 2015]]).'],
    [c=>c.f==='bored','Iets wat verveelt, is [[boring]]. Iemand die zich verveelt, is [[bored]].'],
    [c=>/^having /.test(c.z),'Na [[having]] komt het voltooid deelwoord: [[having finished]], [[having spent]].'],
    [c=>/^had i /.test(c.z),'Na [[had]] komt het voltooid deelwoord, ook als [[had]] vooraan staat: [[Had I known…]] (= [[If I had known…]]).'],
    [c=>/^should you /.test(c.z),'Na [[should]] komt het hele werkwoord, zonder -s of -ed: [[Should you need any help, …]]'],
    [c=>/^were .* to /.test(c.z),'Na [[to]] komt het hele werkwoord, zonder -s: [[Were the government to raise taxes, …]]'],
    [c=>INVERSIE.some(x=>c.z.startsWith(x+' ')),c=>{ const x=INVERSIE.find(y=>c.z.startsWith(y+' ')); const X=x.charAt(0).toUpperCase()+x.slice(1);
      return `Staat [[${X}]] vooraan? Dan komt het hulpwerkwoord vóór het onderwerp: [[${c.g}]]` }],
    [c=>heeft(c,/^the news /),'[[News]] is enkelvoud, ook al eindigt het op -s: [[The news is…]]'],
    [c=>heeft(c,/^the police /),'[[Police]] is altijd meervoud: [[The police are…]]'],
    [c=>heeft(c,/^(the number of|everybody|every one of)\b/),'Het werkwoord past bij de kern van het onderwerp. [[The number]], [[everybody]] en [[every one]] zijn enkelvoud: [[has]], [[is]], [[was]].'],
    [c=>heeft(c,/^he made me/),'Na [[make]] + iemand komt het hele werkwoord zonder [[to]]: [[He made me clean my room.]]'],
    [c=>heeft(c,/would sooner/),'Na [[I would sooner you]] gebruik je voor het verleden [[had]] + voltooid deelwoord: [[I would sooner you had asked me.]]'],
    [c=>heeft(c,/\bi wish\b/),'Na [[I wish]] ga je een stap terug in de tijd: [[can]] wordt [[could]], [[didn\'t say]] wordt [[hadn\'t said]].'],
    [c=>heeft(c,/^if i was you/),'In [[If I were you]] gebruik je altijd [[were]], ook bij [[I]].'],
    [c=>heeft(c,/asked me where did/),'In een vraag die je doorvertelt, komt geen [[did]] en verandert de volgorde niet: [[She asked me where I lived.]]'],
    [c=>heeft(c,/\bsaid that\b/),'Vertel je na [[said]] door wat iemand zei? Dan ga je een stap terug in de tijd: [[is]] wordt [[was]].'],
    [c=>heeft(c,/^if it rains tomorrow/),'Is er een echte kans? Dan [[if]] + present simple, en daarna [[will]]: [[If it rains tomorrow, we will stay at home.]]'],
    [c=>heeft(c,/^if (she had studied|he studied harder)/),'Gaat het over het verleden, dat anders liep? Dan [[If]] + [[had]] + voltooid deelwoord, en daarna [[would have]] + voltooid deelwoord.'],
    [c=>heeft(c,/^if \w+ would/),'Gaat het over iets wat niet echt zo is? Na [[if]] komt dan geen [[would]], maar de verleden tijd: [[If I had more time, I would…]]'],
    [c=>heeft(c,/^if \w+ will\b/)&&c.f==='will','Na [[if]] komt geen [[will]]: [[If it rains, we will stay at home.]] De [[will]] staat in het andere deel van de zin.'],
    [c=>heeft(c,/^(when i got to the station|when we arrived|by the time)/),'Gebeurde iets nog eerder dan iets anders in het verleden? Dan [[had]] + voltooid deelwoord: [[the train had left]].'],
    [c=>/used/.test(c.f)&&heeft(c,/^did you/),'In een vraag met [[did]] schrijf je [[use to]] zonder -d: [[Did you use to play the piano?]]'],
    [c=>c.f==='use'&&c.n==='to','Vroeger wel, nu niet meer? Dan [[used to]] + werkwoord: [[I used to play the piano.]]'],
    [c=>ING_NA.some(x=>new RegExp('\\b'+x[0]+'$').test(c.voor)),c=>{ const x=ING_NA.find(y=>new RegExp('\\b'+y[0]+'$').test(c.voor));
      return `Na [[${x[1]}]] komt de -ing-vorm: [[${c.g}]]` }],
    [c=>heeft(c,/\bis born\b/),'Over je geboorte praat je in de verleden tijd: [[I was born in 2012.]]'],
    [c=>(/^(is|was|were|are|be)$/.test(c.p)||/^(is|was|were|are|be) /.test(c.f))&&!/ing$/.test(c.f)&&heeft(c,/\b(built?|build|speak|wrote|stole|spoken|written)\b/),'Lijdende vorm: een vorm van [[be]] + voltooid deelwoord: [[was built]], [[is spoken]], [[was written]].'],
    [c=>heeft(c,/^english speaks/),'Lijdende vorm: een vorm van [[be]] + voltooid deelwoord: [[English is spoken in many countries.]]'],
    [c=>/ing$/.test(c.f)&&/^(am|is|are) /.test(c.f),'[[know]], [[want]], [[like]] en [[need]] zijn geen acties. Ze krijgen geen -ing: [[I know]], [[I want]].'],
    [c=>/^(has|have)\b/.test(c.f)&&heeft(c,/\b(ago|last|yesterday|in \d{4})\b/),'Staat er een afgelopen tijdstip, zoals [[yesterday]], [[last year]], [[ago]] of [[in 2020]]? Dan gebruik je de past simple, zonder [[have]] of [[has]].'],
    [c=>/^(have|has|haven't|hasn't|had)$/.test(c.p)||heeft(c,/^(have|has) \w+ (ever|never) /)||/^(have|has|haven't|hasn't) (never|ever|already|just) /.test(c.voor.split(' ').slice(-2).join(' ')+' '),
      'Na [[have]] of [[has]] komt het voltooid deelwoord. Bij onregelmatige werkwoorden leer je dat uit je hoofd: [[go – went – gone]], [[write – wrote – written]].'],
    [c=>heeft(c,/\bsince \d/),'Loopt iets nog door, met [[since]] of [[for]]? Dan gebruik je de present perfect: [[have]] of [[has]] + voltooid deelwoord.'],
    [c=>/^(will|can|must|mustn't)$/.test(c.p),'Na [[will]], [[can]] en [[must]] komt het hele werkwoord. Dus geen -s en geen [[to]]: [[she can swim]], [[it will rain]].'],
    [c=>/^(do|does|did|don't|doesn't|didn't)$/.test(c.p)||(/^(do|does|did) /.test(c.z)&&c.i===2),'Na [[do]], [[does]] en [[did]] komt het hele werkwoord. Dus geen -s en geen -ed. Dat geldt ook na [[don\'t]], [[doesn\'t]] en [[didn\'t]]: [[Does she like…?]]'],
    [c=>/^(don't|doesn't)$/.test(c.f),'Bij [[he]], [[she]] en [[it]] hoort [[doesn\'t]]. Bij [[I]], [[you]], [[we]] en [[they]] hoort [[don\'t]].'],
    [c=>/^(was|were)$/.test(c.p),'Was iemand ergens mee bezig toen er iets gebeurde? Dan [[was]] of [[were]] + -ing: [[We were playing when it started to rain.]]'],
    [c=>/^(am|is|are)$/.test(c.p)||heeft(c,/^(look|listen) it /),'Is iets nu bezig? Dan [[am]], [[is]] of [[are]] + het werkwoord met -ing: [[The baby is sleeping.]]'],
    [c=>/^there$/.test(c.p),'Na [[there]] kijk je naar wat erna komt. Eén ding: [[there is]]. Meer dingen: [[there are]].'],
    [c=>/^(buyed|swimmed|eated)$/.test(c.f),'Sommige werkwoorden zijn onregelmatig. De verleden tijd leer je uit je hoofd: [[buy – bought]], [[eat – ate]], [[swim – swam]].'],
    [c=>heeft(c,/\b(yesterday|last|ago)\b/),'[[Yesterday]], [[last week]] en [[ago]] gaan over iets wat voorbij is. Dan gebruik je de verleden tijd: [[went]], [[watched]], [[were]].'],
    [c=>/^(am|is|are)$/.test(c.f),'Bij [[I]] hoort [[am]]. Bij [[he]], [[she]], [[it]] en één persoon of ding hoort [[is]]. Bij [[you]], [[we]], [[they]] en meer dingen hoort [[are]].'],
    [c=>/^(have|has)$/.test(c.f),'Bij [[he]], [[she]], [[it]] en één persoon of ding hoort [[has]]. Bij [[I]], [[you]], [[we]] en [[they]] hoort [[have]].'],
    [c=>/s$/.test(c.f)&&/^(i|you|we|they)$/.test(c.p),'Bij [[I]], [[you]], [[we]] en [[they]] krijgt het werkwoord geen -s: [[I like]], [[they play]].'],
    [c=>/^(he|she|it)$/.test(c.p)||/^(my|the) \w+$/.test(c.voor)||/^[A-Z][a-z]+$/.test(c.P),'Bij [[he]], [[she]] en [[it]] krijgt het werkwoord een -s. Dat geldt ook bij één persoon of ding: [[she plays]], [[my mum likes]].'],
  ];
  function ctx(v){ const ws=v.woorden.map(kaal), i=v.goed[0];
    return { z:ws.join(' ').toLowerCase(), f:v.goed.map(j=>ws[j]).join(' ').toLowerCase(), p:(ws[i-1]||'').toLowerCase(), P:ws[i-1]||'', n:(ws[v.goed[v.goed.length-1]+1]||'').toLowerCase(),
      voor:ws.slice(0,i).join(' ').toLowerCase(), i, g:goedeZin(v) } }
  function regel(v){ const c=ctx(v); for(const [t,r] of REGELS){ if(t(c)) return typeof r==='function'?r(c):r } return '' }
  globalThis.FOUTWOORD_REGEL=regel;
  // keuring 16 27-12: boven een foutwoord-tikvraag stond "Tik de goede woorden aan"; hier tik je juist wat NIET klopt
  if(typeof vormLabel==='function'){ const _vl=vormLabel;
    vormLabel=function(it){ if(it&&it.vorm==='tik'&&/^G\d+\.foutwoord$/.test(it.ld||'')) return 'Tik aan wat niet klopt'; return _vl.apply(this,arguments) } }
  LDS.filter(l=>/^G\d+\.foutwoord$/.test(l.id)).forEach(ld=>{ const oud=ld.anders;
    ld.anders=v=>{ const r=v&&v.woorden&&v.goed?regel(v):''; return r?enM(r):(oud?oud(v):ld.uitleg) } });
})();
