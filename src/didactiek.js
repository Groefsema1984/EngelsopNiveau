// ===== Didactiek Engels: regel terug bij een fout, regelkaart als hulpmiddel, extra informatie voor de docent =====
// Bij rekenen zakt een leerling na een fout terug naar het model (strook, getallenlijn). Bij Engels is dat de regel of de
// strategie: na een fout op trede 3 staat bij de volgende opgave van dat leerdoel de regel er meteen bij
// (expliciete instructie + direct toepassen). Alleen bij oefenen, niet in toetsen.
function modelSteun(it){
  try{
    if(!SES||SES.soort!=='oefen'||it.trede!==3||it.bron==='spiegel') return '';
    const x=ldS(it.ld); if(!(x.frij>=1)) return '';
    return `<div class="uitlegblok modelsteun"><span class="eyebrow">Vorige keer ging het mis · denk aan de regel</span><p>${LD[it.ld].uitleg}</p></div>`;
  }catch(e){ return '' }
}
// Leerdoelen waarbij snelheid ertoe doet (automatiseren): woorden vlot lezen en veelvoorkomende werkwoordvormen.
const AUTOMATISEREN = [];
function didactiekLabels(){ LDS.forEach(ld=>{ if(AUTOMATISEREN.includes(ld.id)||ld.auto) ld.auto=true }) }
// ----- regelkaart (grammatica- en strategiekaart als hulpmiddel, ook voor leerlingen met dyslexie). Aan te zetten bij Account. -----
// Alleen bij oefenen; in toetsen niet. Gebruik wordt bij de opgave bewaard.
const REGELKAART = {
  werkwoorden:['Present simple (gewoonte, feit): I/you/we/they play, he/she/it plays. Ontkennen en vragen met do/does: She doesn\'t play. Does he play?','Present continuous (nu bezig): am/is/are + -ing: She is playing now.','Past simple (afgelopen tijdstip): -ed of onregelmatig (went, saw). Vragen en ontkennen met did + hele werkwoord: Did you go? I didn\'t go.','Present perfect (geen tijdstip, ervaring of tot nu): have/has + voltooid deelwoord: I have seen it. Met for (periode) en since (beginpunt).','Toekomst: will (besluit nu, voorspelling, belofte), going to (plan, je ziet het aankomen).','Na if geen will of would: If it rains, we will stay. If I had money, I would buy it.'],
  zinsbouw:['Woordvolgorde: onderwerp + werkwoord + rest: I play football on Saturday.','Vragen: hulpwerkwoord vooraan (Is she…? Can you…?), anders Do/Does/Did: Do you like it?','always/often/never vóór het gewone werkwoord (I always walk), maar áchter am/is/are (She is never late).','who (personen), which (dingen), that (allebei), where (plaatsen), whose (van wie).'],
  woordsoorten:['a voor een medeklinkerklank (a dog), an voor een klinkerklank (an apple, an hour).','Meervoud: -s, na s/sh/ch/x -es, medeklinker + y → -ies. Onregelmatig: children, men, women, feet, mice.','Onderwerp: I, you, he, she, it, we, they. Na een werkwoord of voorzetsel: me, you, him, her, it, us, them.','Bezit: my, your, his, her, its, our, their. Let op: its (van het) en it\'s (it is).','much (ontelbaar: money, time) en many (telbaar: friends, books); a lot of kan bij allebei.'],
  vergelijken:['Kort woord: -er / the -est (tall, taller, the tallest). Lang woord: more / the most (more expensive).','Onregelmatig: good – better – the best; bad – worse – the worst.','Bijwoord (hoe doe je het?): meestal + -ly: quickly, carefully. good → well, fast → fast.'],
  spelling:['Leer het woordbeeld: kijk, zeg, dek af, schrijf, controleer.','Stille letters: knee, write, listen, Wednesday. Dagen en maanden met een hoofdletter (Monday, May). I altijd met een hoofdletter.','-ing en -ed: e valt weg (making), korte klinker + medeklinker verdubbelt (swimming, stopped), medeklinker + y → -ied (tried).','Woorden die hetzelfde klinken: their/there/they\'re, your/you\'re, to/too/two, its/it\'s.'],
  schrijven:['Bedenk eerst: voor wie schrijf je (informeel of formeel) en wat wil je bereiken?','Informeel: Hi …, Love / Best wishes. Formeel: Dear Sir or Madam / Dear Mr …, Yours faithfully / Kind regards, geen afkortingen.','Een alinea = één punt: kernzin, uitleg, voorbeeld. Signaalwoorden: firstly, moreover, however, for example, therefore, in conclusion.'],
  betekenis:['Lijkt het op een Nederlands woord? Controleer of het in de zin past: er zijn valse vrienden (brave = dapper, also = ook).','Kijk naar de woorden eromheen: waar gaat de zin over?'],
  vertalen:['Zeg het woord hardop en schrijf het dan letter voor letter. Engels schrijf je vaak anders dan je het hoort.'],
  context:['Lees de hele zin. Welk soort woord past (een ding, een actie, een eigenschap)? De eerste letter helpt.'],
  collocaties:['make: a mistake, a decision, friends, noise. do: homework, the dishes, sport, your best.','take a photo, have breakfast, catch a bus, pay attention.','Phrasal verbs: give up (stoppen met), look after (zorgen voor), find out (ontdekken), put off (uitstellen).'],
  valkuilen:['Valse vrienden: brave = dapper, also = ook, become = worden, actually = eigenlijk, eventually = uiteindelijk, sensible = verstandig, chef = kok.','borrow = lenen van, lend = uitlenen aan.'],
  letterlijk:['Lees eerst de vraag. Zoek in de tekst naar namen, getallen of woorden uit de vraag. Lees dat stuk precies.'],
  afleiden:['Het staat er niet letterlijk. Zoek aanwijzingen in de tekst: wat zegt of doet iemand? Kies het antwoord dat je kunt bewijzen.'],
  hoofdzaak:['Kijk naar de titel, de eerste en laatste alinea en de eerste zin van elke alinea.','Hoofdgedachte = het belangrijkste wat de schrijver zegt over het onderwerp. Een detail past maar bij één alinea.'],
  verbanden:['Tegenstelling: but, however, although, yet, whereas. Reden: because, since, as. Gevolg: so, therefore, as a result.','Voorbeeld: for example, such as. Toevoeging: moreover, in addition, furthermore. Conclusie: in conclusion, to sum up.','Verwijswoorden (it, they, this, that, which) verwijzen terug: zoek waarnaar.'],
  kritisch:['Doel: informeren, overtuigen, amuseren of instrueren?','Let op woorden die een mening of toon tonen: surely, sadly, absurd, of course, I believe.','Functie van een alinea: inleiding, voorbeeld, argument, tegenargument, nuancering, conclusie.'],
  fictie:['Wie zijn de personages, wat willen ze en wat is het probleem?','Gevoelens staan er vaak niet letterlijk: kijk naar wat iemand doet of zegt.','Thema = waar het verhaal eigenlijk over gaat (vriendschap, eenzaamheid). Beeldspraak: vergelijking (like, as) of metafoor.'],
  reageren:['Past het antwoord bij de vraag? How are you? → I\'m fine. Do you…? → Yes, I do.','Beleefd: please, thank you, could you…?, would you like…?','Bij slecht nieuws: I\'m sorry to hear that. Bij goed nieuws: That\'s great!'],
  situaties:['Iets vragen: Can I have…, please? / Could you…? Excuse me, where is…?','Klagen: Excuse me, I\'m afraid there\'s a problem with… Beleefd blijven werkt het best.'],
};
function regelkaartKnop(it){
  if(!S.regelkaart||!SES||SES.soort!=='oefen'||!REGELKAART[it.sub]) return '';
  return `<button class="rmknop" onclick="toonRegelkaart()" title="Regelkaart">📋 Regelkaart</button>`;
}
function toonRegelkaart(){
  const el=$('#rekenmachine'); if(!el) return; if(!el.hidden&&el.dataset.soort==='rk'){ el.hidden=true; return }
  const it=Q&&Q.it; if(!it) return; it.rkGebruikt=true;
  el.dataset.soort='rk'; el.hidden=false;
  el.innerHTML=`<div class="kaart tafelkaart regelkaart"><div class="mkop"><b>Regelkaart · ${esc(subVan(it.dom,it.sub).naam)}</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div><ul>${REGELKAART[it.sub].map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`;
}
function zetRegelkaart(aan){ S.regelkaart=aan; bewaar(); melding(aan?'De regelkaart staat aan bij het oefenen.':'De regelkaart staat uit.'); if(scherm==='account') go('account') }
// ----- docent: vastgelopen, opdrachten, hulpmiddelen -----
function docentExtraHtml(){
  const op=Object.entries(S.opdr||{}); const opd=op.length?`<p class="klein"><b>Opdrachten:</b> ${op.map(([k,v])=>`${v.g} van ${v.n} goed (${datumKort(v.u)})`).join(' · ')}</p>`:'';
  const vast=S.vast&&Object.keys(S.vast).length?`<p class="klein"><b>Vastgelopen op:</b> ${Object.entries(S.vast).map(([n,t])=>`Niveau ${n} (${datumKort(t)})`).join(', ')}</p>`:'';
  const hulp=(S.regelkaart||S.rustig||S.leessteun)?`<p class="klein"><b>Hulpmiddelen aan:</b> ${[S.leessteun?'dyslexiemodus':'',S.regelkaart?'regelkaart':'',S.rustig?'rustige modus':'',extraTijd()?'50% extra tijd bij toetsen':''].filter(x=>x).join(', ')}</p>`:'';
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&ldS(l.id).b<50);
  const per={}; zwak.forEach(l=>{ per[l.dom]=(per[l.dom]||0)+1 });
  const tip=zwak.length?`<p class="klein"><b>Lastige leerdoelen op dit niveau:</b> ${Object.entries(per).map(([k,v])=>`${DOM[k].kort} ${v}`).join(' · ')}.${per.L>=2?' Tip: modelleer hardop hoe je een leesvraag aanpakt (vraag lezen, terugzoeken, aanwijzingen combineren).':''}${per.G>=2?' Tip: herhaal kort de regel met twee voorbeeldzinnen en laat vijf zinnen direct toepassen.':''}${per.K>=2?' Tip: laat een fragment twee keer horen: eerst voor de grote lijn, dan gericht op de vraag.':''}${per.M>=2?' Tip: oefen de vaste zinnetjes klassikaal hardop (koorlezen) en daarna in tweetallen.':''}</p>`:'';
  return tip+opd+vast+hulp;
}
didactiekLabels();
