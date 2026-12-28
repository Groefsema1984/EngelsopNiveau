// ===== Meer goede antwoorden bij zelf typen (keuring Onderwijskwaliteit, ronde 27-12) =====
// Engelse spelling blijft streng, maar een goed Engels woord mag niet fout tellen:
// - met of zonder lidwoord (a bowl, the guest) en werkwoorden met to (to relax);
// - Amerikaanse spelling, ook midden in een samenstelling (neighborhood) en bij woorden die amEN niet kent (gray, mom);
// - vaste extra vertalingen die even goed zijn (school uniform, misty, bully, physics, ...), alleen bij de bedoelde betekenis.
// woordExtra en amENVarianten gebruikt de woordtrainer en de woordenschatmeter ook (woordtrainer.js, woordfamilies.js).
// Past de gedeelde motor niet aan: alleen ld.alt van de vertaal- en contextleerdoelen.

// [Engels woord, stukje van de Nederlandse betekenis, extra goede antwoorden]
const WOORD_EXTRA=[
  ['uniform','schooluniform',['school uniform']],
  ['interview','sollicitatie',['job interview']],
  ['forecast','weersverwachting',['weather forecast']],
  ['foggy','mistig',['misty']],
  ['tease','pesten',['bully']],
  ['honest','eerlijk',['fair']],
  ['rude','onbeleefd',['impolite']],
  ['science','natuurkunde',['physics']],
  ['earn','verdienen',['deserve']],
  ['price','prijs',['prize']],
  ['card','kaart',['ticket']],
  ['wrap','inpakken',['pack']],
  ['break','pauze',['playtime']],
  ['lesson','les',['class']],
  ['mess','rommel',['rubbish','junk']],
  ['scared','bang',['afraid','frightened']],
  ['afraid','bang',['scared','frightened']],
  // ronde 28-12: gangbare synoniemen
  ['customer','klant',['client']],
  ['cancel','afzeggen',['call off']],
  ['cancel','annuleren',['call off']],
  ['angry','boos',['mad','cross']],
  ['exam','examen',['examination']],
  ['stairs','trap',['staircase']],
  ['device','apparaat',['appliance','machine','gadget']],
  ['quick','snel',['fast']],
  ['fast','snel',['quick']]
];
// met a/an verandert de betekenis (a few, a little, a cold): nooit een lidwoord erbij of eraf
const WT_GEEN_LIDWOORD=new Set(['few','little','cold','lot','bit','couple','while','number','dozen','hundred','thousand','million']);
// woordtrainer en woordenschatmeter: alleen deze nagekeken synoniemen tellen ook goed (de kaart toont een zin; ze passen erin)
const WT_SYN={scared:['afraid','frightened'],afraid:['scared','frightened'],frightened:['scared','afraid'],
  glad:['happy'],big:['large'],large:['big'],
  mistake:['error'],error:['mistake'],begin:['start'],start:['begin'],
  movie:['film'],film:['movie'],autumn:['fall'],holiday:['vacation'],rubbish:['garbage','trash'],flat:['apartment'],
  lorry:['truck'],underground:['subway'],pavement:['sidewalk'],biscuit:['cookie'],sweets:['candy'],mobile:['cell phone'],
  shop:['store'],queue:['line'],petrol:['gas'],trousers:['pants'],nappy:['diaper'],tap:['faucet'],
  // ronde 28-12: dezelfde synoniemen als bij "Zeg het in het Engels" (W*.vertalen)
  happy:['glad'],angry:['cross','mad'],ill:['sick'],customer:['client'],exam:['examination'],stairs:['staircase']};
function woordExtra(w,bet){
  const k=String(w||'').toLowerCase(), b=String(bet||'').toLowerCase();
  return WOORD_EXTRA.filter(x=>x[0]===k&&b.includes(x[1])).flatMap(x=>x[2]);
}
const AM_LOS={grey:'gray',programme:'program',tyre:'tire',mum:'mom',jewellery:'jewelry',pyjamas:'pajamas',licence:'license',defence:'defense',offence:'offense',cheque:'check',plough:'plow',kerb:'curb',moustache:'mustache',storey:'story'};
function amENVarianten(x){
  const s=String(x||'').toLowerCase(), uit=new Set();
  const perWoord=s.split(' ').map(w=>{ const v=(typeof amEN==='function'?amEN(w):[])[0]||AM_LOS[w]||w;
    return v.replace(/(neighb|col|fav|behavi|harb|flav|hum|lab|hon|rum|vap|savi|endeav)our/g,'$1or') }).join(' ');
  if(perWoord!==s) uit.add(perWoord);
  (typeof amEN==='function'?amEN(s):[]).forEach(v=>uit.add(v));
  return [...uit];
}
// alle vormen van één goed antwoord: zonder/met lidwoord, met to, Amerikaanse spelling
function woordVormen(x){
  const s=String(x||'').trim(); if(!s) return [];
  // the en to mogen weg; a/an niet (a few, a little, a cold betekenen iets anders dan few, little, cold)
  const kaal=s.replace(/^(the|to) /i,'');
  const basis=[s,kaal].concat(amENVarianten(kaal));
  return [...new Set(basis.flatMap(b=>/^(a|an) /i.test(b)||WT_GEEN_LIDWOORD.has(b.toLowerCase())?[b,'the '+b]:[b,'a '+b,'an '+b,'the '+b,'to '+b]))];
}
(function(){
  if(typeof LDS==='undefined') return;
  LDS.filter(l=>l.dom==='W'&&/\.vertalen$/.test(l.id)&&typeof l.alt==='function').forEach(ld=>{
    const oud=ld.alt;
    ld.alt=v=>{ const e=v&&v.e||{}; const basis=[e.w].concat(oud(v)||[],woordExtra(e.w,e.bet));
      return [...new Set(basis.flatMap(woordVormen))].filter(x=>x!==e.w) };
  });
  // context: de eerste letter staat er al; wie alleen de rest typt (imetable bij t…) heeft het woord ook goed
  LDS.filter(l=>l.dom==='W'&&/\.context$/.test(l.id)&&typeof l.alt==='function').forEach(ld=>{
    const oud=ld.alt;
    ld.alt=v=>{ const e=v&&v.e||{}, w=String(e.w||''); const extra=w.length>=4&&!/\s/.test(w)?[w.slice(1)]:[];
      return [...new Set((oud(v)||[]).concat(extra,amENVarianten(w)))] };
  });
})();
