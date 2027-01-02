// ===== Engels op Niveau: fabrieken voor Engelse leerdoelen =====
// Taal in de opgaven: uitleg en vragen in het Nederlands, Engels in een element met lang="en". Dat regelt de stem
// (Nederlands of Brits-Engels) en helpt schermlezers. Notatie in de lijsten:
//   [[tekst]]  Engels midden in een Nederlandse zin
//   @tekst     de hele tekst is Engels
// Bij leerdoelen met optEN:true zijn alle antwoordopties Engels (grammatica, woorden vertalen).
const E = s => `<span lang="en">${s}</span>`;
// voorbeeldzin met het woord ingevuld; begint de zin met het woord, dan met een hoofdletter ("Eight birds in a tree.")
const vulZinEN=(z,w)=>{ z=String(z||''); const s=z.replace('~',w); return z.charAt(0)==='~'?s.charAt(0).toUpperCase()+s.slice(1):s };
const hoofdW=(z,w)=>String(z||'').charAt(0)==='~'?w.charAt(0).toUpperCase()+w.slice(1):w;
const enM = s => { if(s==null) return s; s=String(s); if(s.charAt(0)==='@') return E(s.slice(1).replace(/\[\[|\]\]/g,'')); return s.replace(/\[\[([^\]]+)\]\]/g,(m,x)=>E(x)) };
const enKaal = s => String(s==null?'':s).replace(/^@/,'').replace(/\[\[|\]\]/g,'');
const heeftEN = s => /lang="en"/.test(String(s));
// optie als Engels tonen (tenzij hij al gemarkeerd is)
const optE = (t,en) => { t=String(t); if(heeftEN(t)) return t; if(t.charAt(0)==='@') return enM(t); return en?E(t):enM(t) };

// Maakt van een leerdoel (uit de algemene fabrieken) een Engels leerdoel: markeringen worden lang="en",
// open antwoorden en fouten krijgen de kale tekst.
function EN(ld,optEN){
  if(!ld||ld._en) return ld; ld._en=true; optEN=optEN!==undefined?optEN:!!ld.optEN;
  if(typeof ld.uitleg==='string') ld.uitleg=enM(ld.uitleg);
  const w=(k,f)=>{ if(typeof ld[k]==='function'){ const o=ld[k]; ld[k]=function(){ return f(o.apply(this,arguments),...arguments) } } };
  w('vraag',x=>enM(x));
  w('goedUitleg',x=>enM(x));
  w('opties',x=>x.map(o=>[optE(o[0],optEN),o[1],o[2]?enM(o[2]):o[2],o[3]]));
  w('antw',x=>enKaal(x));
  w('fouten',x=>x.map(f=>[enKaal(f[0]),f[1]?enM(f[1]):f[1],f[2]]));
  w('alt',x=>x.map(enKaal));
  // checkronde 17-12: twee gaten in één vak ("have … had"): ook goed zonder of met drie puntjes ("have had", "have ... had")
  if(typeof ld.antw==='function'){ const oa=ld.alt, an=ld.antw;
    ld.alt=function(v){ const a=typeof oa==='function'?oa.apply(this,arguments):[]; const g=String(an.apply(this,arguments)||'');
      return /…/.test(g)?a.concat([g.replace(/\s*…\s*/g,' ').trim(),g.replace(/…/g,'...')]):a } }
  return ld;
}

// ---------- meerkeuze en open, Engels ----------
// PE: meerkeuze. regel: 'vraag|goed|fout§feedback|…|uitleg:…' (zoals P). def.opdracht staat boven de vraag.
const punt=s=>/[.!?…]$/.test(s)?s:s+'.';   // zin netjes met één punt afsluiten
// checkronde 17-12: ook geen dubbele vraag als de opdracht de vraag al bevat ("Welke zin is goed Engels?" + "Welke zin is goed?")
const zelfdeVraag=(o,q)=>{ const k=x=>String(x||'').replace(/<[^>]+>/g,'').replace(/[?.!\s]+$/,'').trim().toLowerCase(); return !!o&&!!k(q)&&k(o).startsWith(k(q)) };
const opdrEN=(def,v)=>zelfdeVraag(def.opdracht,v.vraag)?def.opdracht:`${def.opdracht?def.opdracht+'<br>':''}${enM(v.vraag)}`;   // opdracht niet herhalen als de regel dezelfde vraag heeft
function PE(def,regels){ const ld=P(Object.assign({},def,{vraag:v=>opdrEN(def,v)}),regels); return EN(ld,def.optEN) }
// POE: meerkeuze én zelf typen (het goede antwoord is het getypte antwoord)
function POE(def,regels){ const ld=PO(Object.assign({},def,{vraag:v=>opdrEN(def,v)}),regels); return EN(ld,def.optEN!==false) }

// ---------- woordenschat ----------
// regel: 'woord|betekenis in het Nederlands|voorbeeldzin met ~|plaatje (emoji)|synoniem|tegenstelling'
// Niveau 1–2: alleen horen (het woord wordt uitgesproken, de leerling kiest het plaatje). Geen Engels in beeld.
// Vanaf niveau 3: betekenis (Engels → Nederlands), zelf het Engelse woord (Nederlands → Engels), woord in de zin,
// en vanaf niveau 6 synoniemen en tegenstellingen.
function parseWoordEN(x){ const [w,bet,zin,pic,syn,teg]=x.split('|').map(y=>(y||'').trim()); return {w,bet,zin,pic,syn,teg} }
// alle synoniemparen uit alle woordlijsten: een synoniem uit een ander thema is ook geen foute keuze (rubbish ≈ waste)
const SYN_EN={}; const synEN=(a,b)=>{ RELBUREN_C.clear(); (SYN_EN[a]=SYN_EN[a]||new Set()).add(b); (SYN_EN[b]=SYN_EN[b]||new Set()).add(a) };
// snelle start (kwaliteitscontrole 1-1-2027): relBuren wordt bij het opstarten tienduizenden keren gevraagd; onthoud de uitkomst
const RELBUREN_C=new Map();
const synVan=w=>SYN_EN[w]||new Set();
// herkeuring 17-12: alle tegenstellingen uit alle lijsten, en woorden die bij een relatievraag nooit een foute keuze mogen zijn
// (angry ↔ happy is voor een kind net zo goed een tegenstelling als angry ↔ calm; upset betekent ook boos)
const TEG_EN={}; const tegEN=(a,b)=>{ RELBUREN_C.clear(); (TEG_EN[a]=TEG_EN[a]||new Set()).add(b); (TEG_EN[b]=TEG_EN[b]||new Set()).add(a) };
const NIET_AFL_EN={angry:['happy','glad','pleased','cheerful','upset','mad','annoyed','furious','cross'],cross:['angry','upset','mad','annoyed','furious','happy','glad','pleased'],
  calm:['relaxed','quiet','peaceful','nervous','worried','stressed'],happy:['glad','pleased','cheerful','sad','unhappy','upset','angry','thrilled'],sad:['unhappy','upset','happy','glad','cheerful','thrilled','excited'],
  clean:['messy','untidy','tidy','mess','order'],dirty:['tidy','neat'],crowded:['quiet','cramped','busy','packed','spacious','roomy'],casual:['smart'],smart:['casual','fashionable','stylish','elegant','formal'],
  cosy:['comfy','comfortable','warm'],comfortable:['cosy','comfy'],mitigate:['intensify','worsen','increase'],explicit:['unclear','ambiguous','vague','unambiguous'],clear:['unambiguous','explicit'],
  cure:['treatment','therapy'],claim:['maintain','state','argue'],diminish:['weaken','mitigate','reduce','strengthen'],undermine:['diminish','damage'],weaken:['diminish','undermine'],
  scared:['anxious','nervous','calm','relaxed'],afraid:['anxious','nervous'],worried:['afraid','scared'],anxious:['afraid','scared'],nervous:['scared','afraid'],
  excited:['calm','relaxed'],kind:['rude','selfish','unkind'],mess:['messy','tidy','untidy','clean','dirty'],messy:['mess','order','dirty','clean'],
  shout:['mumble','mutter'],whisper:['mumble','mutter'],mumble:['whisper'],mutter:['whisper'],strong:['tired','exhausted'],
  funny:['boring','dull'],boring:['brilliant','interesting','funny'],abroad:['domestic'],reject:['support','back'],stressed:['chill out','calm','relax'],
  'pay back':['refund'],hoover:['clean'],'set out':['explain'],busy:['hard-working']};
const relBuren=w=>{ if(RELBUREN_C.has(w)) return RELBUREN_C.get(w); const s=new Set([...synVan(w),...(TEG_EN[w]||[]),...(NIET_AFL_EN[w]||[])]); for(const t of (TEG_EN[w]||[])) for(const y of synVan(t)) s.add(y);
  // ook de tegenstellingen van synoniemen (crowded ≈ busy ↔ quiet) en de afleider-lijst van synoniemen
  for(const y of synVan(w)){ for(const t of (TEG_EN[y]||[])) s.add(t); for(const t of (NIET_AFL_EN[y]||[])) s.add(t) }
  RELBUREN_C.set(w,s); return s };
// woordsoort uit de Engelse uitgang (alleen als die duidelijk is): zn = zelfstandig naamwoord, bn = bijvoeglijk naamwoord
const soortEN=w=>{ w=String(w||'').toLowerCase(); if(/\s/.test(w)||w.length<6) return '';
  if(/(tion|sion|ment|ness|ship|hood|ance|ence|ity|ism|ist)$/.test(w)) return 'zn';
  if(/(ful|ous|ive|less|able|ible|ical|ary|ent|ant)$/.test(w)) return 'bn'; return '' };
const WT_BESTAAND=[];   // alle woordlijsten van de leerdoelen, ook voor de woordtrainer (woordtrainer.js)
function woordenEN(niv,thema,naam,regels){
  const lijst=regels.map(parseWoordEN); const id=`W${niv}.${thema}`; WT_BESTAAND.push({niv,thema,naam,lijst});
  lijst.forEach(e=>{ if(e.syn) synEN(e.w,e.syn); if(e.teg) tegEN(e.w,e.teg) });
  // betekenisdelen ('wedstrijd, competitie' -> ['wedstrijd','competitie']): woorden die een betekenis delen zijn geen foute keuze
  const delen=e=>e.bet.split(/,\s*|\s*\/\s*|\s*;\s*/).map(x=>x.trim().toLowerCase()).filter(Boolean);
  const deeltBet=(a,b)=>{ const p=delen(a); return delen(b).some(x=>p.includes(x)) };
  const anderen=(r,e,veld,n=3)=>r.shuffle(lijst.filter(x=>x!==e&&!overlapW(x,e)&&x[veld]&&x[veld]!==e[veld]&&x.w!==e.w&&!deeltBet(x,e)&&x.w!==e.syn&&x.syn!==e.w&&!synVan(e.w).has(x.w))).slice(0,n).map(x=>x[veld]);
  // ook goed bij zelf typen: het synoniem en woorden uit de lijst met dezelfde betekenis
  const ookGoed=e=>[...new Set([e.syn].concat(lijst.filter(x=>x!==e&&x.w!==e.w&&deeltBet(x,e)).map(x=>x.w)).filter(x=>x&&x!==e.w))];
  const plaatje=e=>`<span class="plaatje" aria-hidden="true">${e.pic||''}</span> ${esc(e.bet)}`;
  // checkronde 17-12: geen foute keuze die het goede antwoord ook is (een kip is ook een vogel)
  // keuring 22-12: ook geen twee keuzes die op elkaar lijken (moeder en tante, boek en schrift) of hetzelfde plaatje hebben
  const OVERLAP={bird:['chicken','duck','owl','parrot','penguin'],fish:['shark','goldfish'],grandparents:['grandma','grandpa'],
    mother:['aunt'],father:['uncle'],sister:['twins','aunt'],brother:['twins','uncle'],book:['notebook'],pen:['crayon'],shoes:['boots'],
    yellow:['gold','orange'],gold:['orange','brown'],head:['face'],'teddy bear':['toy'],bed:['bedroom'],ball:['football'],doctor:['nurse'],ferry:['boat'],
    'orange juice':['juice','apple juice'],driver:['taxi','lorry'],soup:['tea'],
    refugee:['immigrant'],climate:['environment'],trophy:['champion'],cable:['connection'],van:['lorry'],heat:['freezing']};
  const overlapW=(a,b)=>(OVERLAP[a.w]||[]).includes(b.w)||(OVERLAP[b.w]||[]).includes(a.w);
  // bij plaatjesvragen telt ook hetzelfde plaatje als overlap (in woordvragen niet: maandag en dinsdag mogen daar samen)
  const overlap=(a,b)=>overlapW(a,b)||!!(a.pic&&a.pic===b.pic);
  if(niv<=2){
    L({id:id+'.horen',niv,dom:'W',sub:'betekenis',naam:`${naam}: luister en kies`,
      uitleg:'Luister goed naar het Engelse woord. Niet zeker? Druk dan nog een keer op de luisterknop 🔊. Kies dan het plaatje dat erbij hoort.',
      gen:r=>{ const e=r.pick(lijst); return {e,f:r.shuffle(lijst.filter(x=>x!==e&&x.bet!==e.bet&&!overlap(x,e))).slice(0,3)} },
      dictee:v=>v.e.w,
      vraag:()=>'🎧 Luister. Welk plaatje hoort bij het Engelse woord?',
      opties:v=>[[plaatje(v.e),true]].concat(v.f.map(x=>[plaatje(x),false,`Luister nog een keer. Het woord betekent: ${esc(v.e.bet)} ${v.e.pic||''}.`,'woord'])),
      goedUitleg:v=>`Goed: ${esc(v.e.bet)} ${v.e.pic||''}`, lijst});
    const metZin=lijst.filter(x=>x.zin);
    if(metZin.length>=4) L({id:id+'.zin',niv,dom:'W',sub:'context',naam:`${naam}: in een zinnetje`,
      uitleg:'Je hoort een kort Engels zinnetje. Luister naar het woord dat je kent. Kies dan het plaatje.',
      // tweede controle 2-1-2027: geen fout plaatje van een woord dat ook in het zinnetje zit (bread with cheese: kaas niet als foute keuze)
      gen:r=>{ const e=r.pick(metZin); const zin=String(vulZinEN(e.zin,e.w)).toLowerCase(); const inZin=x=>String(x.w||'').toLowerCase().split(/\s+/).some(w=>w&&new RegExp('\\b'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es)?\\b').test(zin));
        return {e,f:r.shuffle(lijst.filter(x=>x!==e&&x.bet!==e.bet&&!overlap(x,e)&&!inZin(x))).slice(0,3)} },
      dictee:v=>vulZinEN(v.e.zin,v.e.w),
      vraag:()=>'🎧 Luister naar het zinnetje. Welk plaatje hoort erbij?',
      opties:v=>[[plaatje(v.e),true]].concat(v.f.map(x=>[plaatje(x),false,`Luister nog een keer. Het zinnetje ging over: ${esc(v.e.bet)} ${v.e.pic||''}.`,'woord'])),
      goedUitleg:v=>`Goed: ${esc(v.e.bet)} ${v.e.pic||''}`});
    return lijst;
  }
  // checkronde 17-12: woorden die in het Nederlands hetzelfde zijn (museum, laptop, winter) niet vragen bij betekenis en vertalen:
  // het antwoord staat dan al in de vraag. In de zin (context) blijven ze wel.
  // keuring 27-12: nooit meer terugvallen op de hele lijst; elk thema heeft genoeg eigen woorden (alleen de maanden: 8 van 12 verschillen)
  const leer=lijst.filter(x=>!delen(x).includes(String(x.w).toLowerCase()));
  (globalThis.W_LIJST=globalThis.W_LIJST||{})[id]={lijst,leer,niv};
  L({id:id+'.betekenis',niv,dom:'W',sub:'betekenis',naam:`${naam}: wat betekent het?`,flits:true,
    uitleg:'Lees het Engelse woord en zeg het zacht voor jezelf. Lijkt het op een Nederlands woord? Pas op: soms lijkt het erop, maar betekent het iets anders.',
    gen:r=>{ const e=r.pick(leer); return {e,f:anderen(r,e,'bet')} },
    vraag:v=>`Wat betekent ${E('<b>'+esc(v.e.w)+'</b>')}?`,
    dictee:v=>niv<=4?v.e.w:'',
    // plaatje alleen als alle keuzes er een hebben: anders verklapt het plaatje het goede antwoord (kwaliteitsronde 14-12)
    opties:v=>{ const pic=b=>{ const x=lijst.find(y=>y.bet===b); return x&&x.pic||'' }; const met=niv<=5&&[v.e.bet].concat(v.f).every(b=>pic(b));
      const t=b=>`${met?pic(b)+' ':''}${esc(b)}`;
      return [[t(v.e.bet),true]].concat(v.f.map(b=>[t(b),false,`Dat is een ander woord. ${E(esc(v.e.w))} betekent: ${esc(v.e.bet)}.`,'woord'])) },
    koppel:(v,r)=>({vraag:'Koppel elk Engels woord aan de betekenis.',paren:r.shuffle(leer).slice(0,4).map(x=>[E(esc(x.w)),esc(x.bet)])}),
    goedUitleg:v=>v.e.zin?E(esc(vulZinEN(v.e.zin,v.e.w))):''});
  L({id:id+'.vertalen',niv,dom:'W',sub:'vertalen',naam:`${naam}: zeg het in het Engels`,flits:true,
    uitleg:'Bedenk eerst hoe je het woord uitspreekt. Engelse woorden schrijf je vaak anders dan je ze hoort. Leer het woordbeeld: kijk goed hoe het woord eruitziet.',
    gen:r=>{ const e=r.pick(leer); return {e,f:anderen(r,e,'w')} },
    // keuring 27-12: geen plaatje achter het Nederlandse woord; het woord staat er al en het plaatje misleidde soms (⏸️ bij schoolpauze)
    vraag:v=>`Wat is <b>${esc(v.e.bet)}</b> in het Engels?`,
    opties:v=>[[E(esc(v.e.w)),true]].concat(v.f.map(x=>[E(esc(x)),false,`${E(esc(x))} is een ander woord. ${esc(v.e.bet)} = ${E(esc(v.e.w))}.`,'woord'])),
    // keuring 22-12: Amerikaanse spelling (color, favorite) is ook goed (amEN staat in z9c-actief.js)
    antw:v=>v.e.w, alt:v=>ookGoed(v.e).concat(amEN(String(v.e.w).toLowerCase())),
    fouten:v=>v.f.map(x=>[x,`${x} is een ander woord. ${esc(v.e.bet)} = ${E(esc(v.e.w))}.`,'woord']),
    goedUitleg:v=>v.e.zin?E(esc(vulZinEN(v.e.zin,v.e.w))):''});
  const metZin=lijst.filter(x=>x.zin&&x.zin.includes('~'));
  if(niv>=4&&metZin.length>=4) L({id:id+'.context',niv,dom:'W',sub:'context',naam:`${naam}: het goede woord in de zin`,
    uitleg:'Lees de hele Engelse zin. Waar gaat hij over? Welk woord past daar? De Nederlandse betekenis helpt je.',
    // checkronde 17-12: foute keuzes bij voorkeur met dezelfde beginletter, anders is de eerste letter al het antwoord
    gen:r=>{ const e=r.pick(metZin); const k=x=>x[0].toLowerCase(); const f=anderen(r,e,'w',lijst.length); return {e,f:f.filter(x=>k(x)===k(e.w)).concat(f.filter(x=>k(x)!==k(e.w))).slice(0,3)} },
    // de Nederlandse betekenis erbij: anders passen vaak meer woorden (I a… with you: agree, am, …)
    vraag:v=>`Welk Engels woord past op de open plek? Het betekent: <b>${esc(v.e.bet)}</b>.<br>${E(esc(v.e.zin).replace('~',`<span class="gat">${esc(hoofdW(v.e.zin,v.e.w)[0])}…</span>`))}`,
    opties:v=>[[E(esc(v.e.w)),true]].concat(v.f.map(x=>[E(esc(x)),false,`${E(esc(x))} past hier niet. Het goede woord betekent: ${esc(v.e.bet)}.`,'woord'])),
    // checkronde 17-12: staat er een uitgang achter de open plek (~s, ~ed), dan is de vervoegde vorm ook goed (emphasises, rejected)
    antw:v=>v.e.w, alt:v=>{ const suf=(String(v.e.zin).match(/~([a-z]+)/)||[])[1]; return ookGoed(v.e).filter(x=>x[0].toLowerCase()===v.e.w[0].toLowerCase()&&!/\s/.test(x)===!/\s/.test(v.e.w)).concat(suf?[v.e.w+suf]:[]) },
    fouten:v=>v.f.map(x=>[x,`${x} past hier niet. Het goede woord betekent: ${esc(v.e.bet)}.`,'woord']),
    goedUitleg:v=>`${E(esc(v.e.w))} = ${esc(v.e.bet)}.`});
  const rel=lijst.filter(x=>x.syn||x.teg);
  if(niv>=5&&rel.length>=4) L({id:id+'.relaties',niv,dom:'W',sub:'relaties',naam:`${naam}: hetzelfde of het tegenovergestelde`,flits:true,
    uitleg:'Een synoniem betekent (bijna) hetzelfde, een tegenstelling het omgekeerde. Zet het woord in een zin. Klopt de zin nog, of zegt hij nu het omgekeerde?',
    // checkronde 17-12: ook bij tegenstellingen geen synoniem van het goede woord als foute keuze (leave/depart, calm/relaxed)
    gen:r=>{ const e=r.pick(rel); const soort=e.syn&&(!e.teg||r.ja())?'syn':'teg'; const pool=lijst.filter(x=>x!==e&&!deeltBet(x,e)).flatMap(x=>[x.w,x.syn,x.teg]).filter(x=>x&&x!==e[soort]&&x!==e.w&&x!==e.syn&&x!==e.teg&&!synVan(e.w).has(x)&&!synVan(e[soort]).has(x)&&!relBuren(e.w).has(x)&&!relBuren(e[soort]).has(x)&&!relBuren(x).has(e.w)&&!relBuren(x).has(e[soort]));
      const g=e[soort], sch0=r.shuffle([...new Set(pool)]);   // eerst foute keuzes die ongeveer even lang zijn (lengte-cue, kwaliteitsronde 14-12)
      // kwaliteitscontrole 1-1-2027: eerst foute keuzes van dezelfde woordsoort (zelfstandig naamwoord bij qualification), zodat de vorm niets verraadt
      const ws=soortEN(e.w), rang=x=>{ const k=soortEN(x); return !ws||k===ws?0:k?2:1 };
      const f=sch0.filter(x=>x.length>=g.length*.8).concat(sch0.filter(x=>x.length<g.length*.8)).slice(0,3);
      // alleen als het goede antwoord de enige van zijn soort is: één foute keuze van dezelfde soort en ongeveer dezelfde lengte erin
      if(ws&&!f.some(x=>soortEN(x)===ws)&&f.filter(x=>rang(x)===2).length>=2){ const k=sch0.find(x=>!f.includes(x)&&soortEN(x)===ws&&Math.abs(x.length-g.length)<=3);
        if(k){ const i=f.findIndex(x=>rang(x)===2&&Math.abs(x.length-k.length)<=3); if(i>=0) f[i]=k; else f[f.findIndex(x=>rang(x)===2)]=k } }
      return {e,soort,f} },
    vraag:v=>v.soort==='syn'?`Welk woord betekent ongeveer hetzelfde als ${E('<b>'+esc(v.e.w)+'</b>')}?`:`Wat is het tegenovergestelde van ${E('<b>'+esc(v.e.w)+'</b>')}?`,
    opties:v=>[[E(esc(v.e[v.soort])),true]].concat(v.f.map(x=>[E(esc(x)),false,`${E(esc(v.e.w))} betekent: ${esc(v.e.bet)}. ${E(esc(x))} past daar niet bij.`,'woord'])),
    goedUitleg:v=>`${E(esc(v.e.w))} (${esc(v.e.bet)}) ${v.soort==='syn'?'≈':'↔'} ${E(esc(v.e[v.soort]))}`});
  return lijst;
}

// ---------- luisteren ----------
// Fragmenten worden voorgelezen met de Britse stem; de tekst staat niet in beeld (pas na het antwoord, onder "Lees wat je hoorde").
// fragment: {titel, soort, tekst (Engels), vragen:['vraag|goed|fout§feedback|…'], sub (optioneel)}
const LUISTERUITLEG_EN={
  laag:'Luister naar het hele stukje. Je hoeft niet elk woord te verstaan. Let op de woorden die je kent. Niet zeker? Druk dan op "Luister nog een keer".',
  midden:'Lees eerst de vraag. Luister dan gericht naar dat stukje. Let op woorden als but, because en so: die vertellen hoe het verhaal loopt.',
  hoog:'Lees eerst de vragen. Luister naar de opbouw: wat is de hoofdzaak, welke argumenten hoor je, en wat is de toon (serieus, grappig, kritisch)? Bij twijfel: luister nog een keer naar het begin en het eind.'
};
const LABEL_EN=/(^|[.!?…"'”’]\s+|\n)([A-Z][A-Za-z]*(?: [A-Z][A-Za-z]*)?(?: \([^)]*\))?): /g;
function sprekerlabelsEN(t){
  t=String(t||''); const namen=new Set(); let m; LABEL_EN.lastIndex=0;
  while((m=LABEL_EN.exec(t))) namen.add(m[2]);
  return t.replace(LABEL_EN,(x,voor,naam)=>(naam==='Narrator'||namen.size===1)?voor:x);
}
function luisterEN(niv,sub,naam,fragmenten,extra={}){
  const pool=[]; fragmenten.forEach(f=>f.vragen.forEach(q=>pool.push({f,q:parseMC(q)})));
  return EN(L(Object.assign({id:`K${niv}.${sub}`,niv,dom:'K',sub,naam,ctx:niv>=7,
    uitleg:niv<=4?LUISTERUITLEG_EN.laag:niv<=8?LUISTERUITLEG_EN.midden:LUISTERUITLEG_EN.hoog,
    gen:r=>{ const p=r.pick(pool); return {fi:fragmenten.indexOf(p.f),q:p.q} },
    // herkeuring 22-12: de stem zegt geen "Narrator:" en geen label als er maar één spreker is (namen bij een gesprek blijven: één stem, dan hoor je wie praat)
    dictee:v=>sprekerlabelsEN(fragmenten[v.fi].tekst),
    vraag:v=>`🎧 <b>${esc(fragmenten[v.fi].titel)}</b> <span class="zacht klein">(${esc(fragmenten[v.fi].soort)})</span><br>${v.q.vraag}`,
    opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||'Luister nog een keer naar dat stukje.',f[2]||'luisteren'])),
    goedUitleg:v=>(v.q.uitleg?enM(v.q.uitleg)+' ':'')+(niv>=3?`<details><summary>Lees wat je hoorde</summary><p lang="en">${esc(fragmenten[v.fi].tekst)}</p></details>`:''),
    pool},extra)));
}
// korte zinnen of opdrachten horen en het plaatje of de betekenis kiezen. regel: 'Engelse zin|goed|fout|fout|fout'
function luisterZinnen(niv,sub,naam,regels,extra={}){
  // regel mag na de zin een eigen vraag hebben: 'Engelse zin|?Hoeveel snoepjes zijn er?|goed|fout…' (eenduidiger dan "Wat hoor je?")
  const pool=regels.map(x=>{ const [zin,...rest]=x.split('|'); const vr=rest[0]&&rest[0].trim().charAt(0)==='?'?rest.shift().trim().slice(1):''; return Object.assign({zin:zin.trim(),vr},parseMC('vraag|'+rest.join('|'))) });
  return EN(L(Object.assign({id:`K${niv}.${sub}`,niv,dom:'K',sub,naam,
    uitleg:niv<=4?LUISTERUITLEG_EN.laag:LUISTERUITLEG_EN.midden,
    gen:r=>Object.assign({},r.pick(pool)),
    dictee:v=>v.zin,
    vraag:v=>v&&v.vr?'🎧 Luister. '+v.vr:(extra.opdracht||'🎧 Luister. Wat hoort erbij?'),
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>[f[0],false,f[1]||'Luister nog een keer.',f[2]||'luisteren'])),
    goedUitleg:v=>(v.uitleg?enM(v.uitleg)+' ':'')+(niv>=3?`Je hoorde: ${E(esc(v.zin))}`:''),
    pool},extra)));
}

// ---------- spreken: nazeggen (microfoon) met meerkeuze als het niet kan ----------
// regel: 'Engelse zin|betekenis in het Nederlands|ook goed (andere uitspraakvorm; met ;)'
function nazeggen(niv,thema,naam,regels){
  const lijst=regels.map(x=>{ const [en,nl,ook]=x.split('|').map(y=>(y||'').trim()); return {en,nl,ook:ook?ook.split(';').map(y=>y.trim()):[]} });
  return L({id:`M${niv}.${thema}`,niv,dom:'M',sub:'nazeggen',naam,
    uitleg:'Luister goed naar de Engelse stem. Kies wat het betekent. Zeg het woord daarna zelf ook even. Let op Engelse klanken. Bijvoorbeeld de th in [[thank you]]. En de w in [[water]].',
    gen:r=>{ const e=r.pick(lijst); return {e,f:r.shuffle(lijst.filter(x=>x!==e&&x.nl!==e.nl)).slice(0,3)} },
    dictee:v=>v.e.en,
    zeg:v=>({opdracht:'🎧 Luister en zeg het na in het Engels.',toon:niv>=3?v.e.en:'',nl:`Het betekent: ${esc(v.e.nl)}`,horen:v.e.en,doel:v.e.en,ook:v.e.ook}),
    vraag:()=>'🎧 Luister. Wat betekent dit?',
    opties:v=>[[esc(v.e.nl),true]].concat(v.f.map(x=>[esc(x.nl),false,niv<=2?`Luister nog een keer. Het betekent: ${punt(esc(v.e.nl))}`:`Je hoorde: ${E(esc(v.e.en))} Dat betekent: ${punt(esc(v.e.nl))}`,'luisteren'])),
    goedUitleg:v=>niv<=2?`Het betekent: ${esc(v.e.nl)}`:`${E(esc(v.e.en))} = ${esc(v.e.nl)}`});
}

// ---------- spelling: hoor het woord en schrijf het (dictee) ----------
// regel: 'woord|Engelse zin met ~|fout,fout,fout|tip (optioneel)'
function spellingEN(niv,thema,naam,uitleg,regels){
  const lijst=regels.map(x=>{ const [w,zin,f,tip]=x.split('|').map(y=>(y||'').trim()); return {w,zin,f:f?f.split(',').map(y=>y.trim()).filter(Boolean):[],tip:tip||''} });
  return L({id:`G${niv}.${thema}`,niv,dom:'G',sub:'spelling',naam,uitleg:enM(uitleg),flits:true,hoofd:lijst.some(x=>/[A-Z]/.test(x.w)),
    gen:r=>Object.assign({},r.pick(lijst)),
    vraag:v=>`🎧 Luister en schrijf het Engelse woord.<br>${E(esc(v.zin).replace('~','<span class="gat"></span>'))}`,
    dictee:v=>`${v.w}. ${vulZinEN(v.zin,v.w)}`,
    antw:v=>v.w,
    fouten:v=>v.f.map(x=>[x,`Zo schrijf je het niet. Het is ${E('<b>'+esc(v.w)+'</b>')}.${v.tip?' '+enM(v.tip):''}`,'spelling']),
    opties:v=>[[E(esc(v.w)),true]].concat(v.f.slice(0,3).map(x=>[E(esc(x)),false,`Het is ${E('<b>'+esc(v.w)+'</b>')}.${v.tip?' '+enM(v.tip):''}`,'spelling'])),
    goedUitleg:v=>v.tip?enM(v.tip):E(esc(vulZinEN(v.zin,v.w))), lijst});
}
// in meerkeuze bij spelling: welk woord is goed geschreven? (dan geen dictee, het woord staat in de opties)
const _maakItemSpEN=maakItem;
maakItem=function(id,opt={}){ const it=_maakItemSpEN(id,opt); const ld=LD[id]; if(ld&&ld.dom==='G'&&ld.sub==='spelling'&&ld.lijst&&it.vorm==='mc'){ it.vraag=`Welk woord is goed geschreven?<br>${E(esc(it.v.zin).replace('~','<span class="gat"></span>'))}`; it.dictee=it.v.zin.replace('~',it.v.w); spellingKeuzesZelfLezen(it) } return it };

// ---------- Saboteur, volgorde en drie antwoorden vergelijken, in het Engels ----------
function SBE(def,regels){
  const ld=SB(Object.assign({vrij:false},def),regels);
  ld.vraag=v=>`${v.intro}<br>${v.zinnen.map((z,i)=>`<span class="nr">${i+1}</span>${E(esc(z))}`).join('<br>')}<br><b>In welke zin staat een fout?</b>`;
  // vraag als platte tekst: vraag.js toont hem met esc() (checkronde 17-12: <span> stond in beeld)
  const s=ld.sab; ld.sab=v=>{ const x=s(v); x.stappen=x.stappen.map(E); x.goed=x.goed.map(E); x.uitleg=enM(x.uitleg); x.vraag=`Hoe moet "${v.fw}" wel?`; return x };
  const o=ld.opties; ld.opties=v=>o(v).map(x=>[x[0],x[1],x[2]?enM(x[2]):x[2],x[3]]);
  const g=ld.goedUitleg; ld.goedUitleg=v=>enM(g(v));
  return ld;
}
function VGE(def,regels){
  const ld=VG(def,regels);
  ld.vraag=v=>`${v.vraag}<br>${RNG(v.delen.join('').length).shuffle(v.delen.map((d,i)=>i===0?kleinBegin(d):d)).map(d=>`• ${E(esc(d))}`).join('<br>')}<br><b>Wat komt eerst?</b>`;
  const o=ld.opties; ld.opties=v=>o(v).map(x=>[E(x[0]),x[1],x[2],x[3]]);
  const vo=ld.volg; ld.volg=v=>{ const x=vo(v); x.delen=x.delen.map(E); return x };
  return ld;
}
function V3E(def,regels){
  const ld=V3(def,regels);
  const o=ld.opties; ld.opties=v=>o(v).map(x=>[E(x[0]),x[1],x[2]?enM(x[2]):x[2],x[3]]);
  const t=ld.v3; ld.v3=v=>{ const x=t(v); x.goed=E(x.goed); x.bijna=E(x.bijna); x.fout=E(x.fout); x.vraag=enM(x.vraag); x.kijkwijzer=x.kijkwijzer.map(enM); return x };
  const vr=ld.vraag; ld.vraag=v=>enM(vr(v));
  const tk=ld.tekst; ld.tekst=v=>{ const h=tk(v); return h?`<div lang="en">${h}</div>`:'' };
  const g=ld.goedUitleg; ld.goedUitleg=v=>enM(g(v));
  return ld;
}

// ---------- lezen: Engelse teksten met vragen (vragen in het Nederlands, Engels waar dat het examen ook doet) ----------
// TEKST(niv,{titel, tekst:[alinea's], vragen:[[soort, vraag, goed, fout§feedback, …, 'uitleg:…'], …], bron?})
// soort: woordlezen, letterlijk, afleiden, hoofdzaak, verbanden, kritisch, fictie
const LEESNAAM_EN={woordlezen:'Woorden en zinnen lezen',letterlijk:'Wat staat er in de tekst?',afleiden:'Tussen de regels lezen',hoofdzaak:'Onderwerp, hoofdgedachte en opbouw',verbanden:'Signaalwoorden en verwijswoorden',kritisch:'Doel, mening en argumenten',fictie:'Verhalen, gedichten en literatuur'};
const LEESUITLEG_EN={
  woordlezen:'Lees het woord of zinnetje rustig. Kijk naar het plaatje en naar woorden die je al kent.',
  letterlijk:'Lees eerst de vraag. Zoek in de tekst het stukje waar het over gaat. Kijk naar namen, getallen en woorden uit de vraag. Je hoeft niet elk woord te kennen.',
  afleiden:'Het antwoord staat er niet letterlijk. Zoek aanwijzingen in de tekst. Kies het antwoord dat je met de tekst kunt bewijzen.',
  hoofdzaak:'Kijk naar de titel en naar de eerste en laatste alinea. Lees ook de eerste zin van elke alinea. Het onderwerp is waar de hele tekst over gaat. Past een antwoord maar bij één alinea? Dan is het een detail.',
  verbanden:'Signaalwoorden laten het verband zien: [[but, however, although]] (tegenstelling), [[because, since]] (reden), [[so, therefore, as a result]] (gevolg), [[for example, such as]] (voorbeeld), [[moreover, in addition]] (aanvulling). Verwijswoorden ([[it, they, this, which]]) verwijzen terug: zoek waarnaar.',
  kritisch:'Waarom schreef de schrijver dit? Om te informeren, overtuigen, amuseren of waarschuwen? Let op woorden die een mening of toon laten zien ([[surely, absurd, sadly, of course]]). Een standpunt is wat de schrijver vindt, een argument is de reden.',
  fictie:'Bij een verhaal of gedicht: wie zijn de personages? Wat willen ze, en wat is het probleem? Let op hoe iemand zich voelt (dat staat er vaak niet letterlijk) en op beeldspraak.'
};
// uitleg vooraf per niveau: groep 3-8 alleen de signaalwoorden die in de vragen voorkomen, met vertaling (keuze Sander 15-12)
function leesUitlegEN(s,niv){
  if(s==='verbanden'&&niv<=6) return 'Signaalwoorden laten het verband zien: [[but]] (maar: tegenstelling), [[because]] (omdat: reden), [[so]] (dus: gevolg), [[for example]] (bijvoorbeeld). Verwijswoorden zoals [[it]] en [[they]] verwijzen terug: zoek waarnaar.';
  if(s==='verbanden'&&niv<=8) return 'Signaalwoorden laten het verband zien: [[but, however]] (maar: tegenstelling), [[because]] (omdat: reden), [[so, therefore]] (dus: gevolg), [[for example]] (bijvoorbeeld). Verwijswoorden ([[it, they, this]]) verwijzen terug: zoek waarnaar.';
  if(s==='kritisch'&&niv<=6) return 'Waarom schreef de schrijver dit? Om te informeren, over te halen of om je te laten lachen? Welke woorden laten zien wat de schrijver vindt? Bijvoorbeeld [[great]] (geweldig) of [[sadly]] (helaas).';
  if(s==='kritisch'&&niv<=8) return 'Waarom schreef de schrijver dit? Om te informeren, overtuigen, amuseren of waarschuwen? Let op woorden die een mening laten zien, zoals [[of course]] (natuurlijk) en [[sadly]] (helaas). Een standpunt is wat de schrijver vindt, een argument is de reden.';
  return LEESUITLEG_EN[s];
}
const TEKSTEN_EN=[];
function TEKSTEN_EN_tel(niv){ return TEKSTEN_EN.filter(x=>x.niv===niv).length }
function TEKSTE(niv,t){ t.niv=niv; t.id='e'+niv+'.'+(TEKSTEN_EN_tel(niv)+1); TEKSTEN_EN.push(t); if(typeof TEKSTEN!=='undefined') TEKSTEN.push(t); return t }
function tekstHtmlEN(t,nummer){ return `<div lang="en"><h4>${esc(t.titel)}</h4>${t.tekst.map((a,i)=>`<p>${nummer&&t.tekst.length>2?`<span class="nr">${i+1}</span>`:''}${a}</p>`).join('')}</div>${t.bron?`<p class="zacht klein">${esc(t.bron)}</p>`:''}` }
// Engelse examenvraag ('EN:' vooraan): vraag en keuzes Engels tonen en met de Engelse stem lezen, zonder 'EN:' in beeld
const enVraag=q=>{ if(!/^EN:/.test(q.vraag)) return q; q.vraag='[['+q.vraag.slice(3).replace(/\[\[|\]\]/g,'').trim()+']]'; const at=x=>/^@/.test(x)?x:'@'+x; q.goed=at(q.goed); q.fout=q.fout.map(f=>{ f=f.slice(); f[0]=at(f[0]); return f }); return q };
function leesLeerdoelenEN(){
  const soorten=['woordlezen','letterlijk','afleiden','hoofdzaak','verbanden','kritisch','fictie'];
  for(let niv=1;niv<=12;niv++){
   const pools={}; soorten.forEach(s=>pools[s]=[]);
   TEKSTEN_EN.filter(t=>t.niv===niv).forEach(t=>t.vragen.forEach(q=>{ const s=t.fictie&&q[0]!=='woordlezen'?'fictie':q[0]; pools[s].push({t,q:enVraag(parseMC(q.slice(1).join('|')))}) }));
   const klein=soorten.filter(s=>pools[s].length&&pools[s].length<3), groot=soorten.filter(s=>s!=='woordlezen'&&s!=='fictie'&&pools[s].length>=3).sort((a,b)=>pools[b].length-pools[a].length)[0];
   if(groot) klein.filter(s=>s!=='woordlezen').forEach(s=>{ pools[groot].push(...pools[s]); pools[s]=[] });
   soorten.forEach(s=>{
    const pool=pools[s]; if(!pool.length) return;
    EN(L({id:`L${niv}.${s}`,niv,dom:'L',sub:s,naam:LEESNAAM_EN[s],uitleg:leesUitlegEN(s,niv),ctx:true,
      gen:r=>{ const p=r.pick(pool); return {tid:p.t.id,q:p.q} },
      tekst:v=>{ const t=TEKSTEN_EN.find(x=>x.id===v.tid); return t.tekst.length?tekstHtmlEN(t,niv>=7):'' },
      vraag:v=>v.q.vraag,
      opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||(s==='letterlijk'?'Dat is niet het antwoord op deze vraag. Zoek het terug in de tekst.':s==='afleiden'?'Daar is in de tekst geen aanwijzing voor.':''),f[2]||({letterlijk:'letterlijk',afleiden:'afleiden',hoofdzaak:'hoofdzaak',verbanden:'verband',kritisch:'mening',woordlezen:'letterlijk',fictie:'afleiden'})[s]])),
      goedUitleg:v=>v.q.uitleg}));
   });
  }
}

// ---------- spreken in situaties: wat zeg je? (meerkeuze, of met de microfoon zelf zeggen) ----------
// regel: 'situatie in het Nederlands, met [[wat je hoort]]|goed antwoord (ook goed: " / ")|fout§feedback|fout|fout|uitleg:…'
// Wat tussen [[ ]] staat, hoort de leerling ook (Britse stem). Met de microfoon zegt de leerling het antwoord zelf;
// tot en met niveau 4 staat het goede antwoord als steun in beeld (dan is het hardop lezen en nazeggen).
const hoorDeel = s => (String(s).match(/\[\[([^\]]+)\]\]/g)||[]).map(x=>x.slice(2,-2)).join(' ');
// lengte-cue (keuring 16): het goede antwoord mag niet steeds even lang zijn ten opzichte van de foute keuzes.
// Elke vraag krijgt een vaste 'doelrang' (1 = langst) uit een hash van de vraag; we kiezen het goede alternatief
// waarvan de lengterang daar het dichtst bij ligt. Groep 3 en 4 (niveau 1-4) krijgen altijd het eerste, voorbeeldige antwoord.
function zegMcGoed(v,niv){
  const alle=[v.goed].concat(v.ook||[]), fl=v.fout.map(f=>String(f[0]).length);
  if(alle.length<2||!fl.length||niv<=4) return v.goed;
  let h=0; for(const c of String(v.vraag)) h=(h*31+c.charCodeAt(0))>>>0;
  const doel=1+h%(fl.length+1), rang=x=>1+fl.filter(y=>y>x.length).length;
  // alleen bij doelrang 1 mag het goede antwoord meer dan 1,1 x zo lang zijn als de langste foute keuze
  const mf=Math.max(...fl), ok=alle.filter(x=>x.length<=1.1*mf), keus=ok.length&&doel>1?ok:alle;
  return keus.reduce((best,x)=>Math.abs(rang(x)-doel)<Math.abs(rang(best)-doel)?x:best,keus.includes(v.goed)?v.goed:keus[0]);
}
// keuring 23-12 (lengte-cue): een foute keuze mag varianten hebben ("tekst A / tekst B"), net als het goede antwoord.
// Per vraag wordt de combinatie gekozen waarbij het goede antwoord op een vaste, per vraag wisselende lengterang staat
// (1 = langst). Zo valt het goede antwoord niet op door zijn lengte. Zonder varianten blijft het zegMcGoed.
function zegKies(v,niv){
  const fv=v.fout.map(f=>f.var||[f[0]]);
  if(!fv.some(x=>x.length>1)) return {g:zegMcGoed(v,niv),f:fv.map(x=>x[0])};
  const gv=[v.goed].concat(v.ook||[]);
  let h=0; for(const c of String(v.vraag)) h=(h*31+c.charCodeAt(0))>>>0;
  let combos=[[]]; for(const x of fv){ const nw=[]; for(const c of combos) for(const y of x){ if(nw.length<400) nw.push(c.concat([y])) } combos=nw }
  // alle mogelijke combinaties met hun lengterang (het goede antwoord nooit duidelijk het langst: 1,25 x)
  const kand=[]; gv.forEach((g,gi)=>combos.forEach((c,ci)=>{ const L=c.map(y=>y.length), mf=Math.max(...L);
    if(g.length>1.25*mf) return; kand.push({r:1+L.filter(y=>y>g.length).length,t:L.filter(y=>y===g.length).length,g,c,k:(gi*977+ci*131+h)%9973+(gi?0.5:0)}) }));
  // keuring 16 (PR 104): even lang telt naar rato over de gedeelde rangen; kies daarom liefst een combinatie zonder gelijke lengte
  const zonder=kand.filter(x=>x.t===0), pool=zonder.length?zonder:kand;
  if(!kand.length) return {g:v.goed,f:fv.map(x=>x[0])};
  // doelrang: om de beurt per vraag in de lijst (v.nr), alleen uit de rangen die bij deze vraag kunnen
  const kan=[...new Set(pool.map(x=>x.r))].sort();
  const doel=kan[(v.nr!==undefined?v.nr:h)%kan.length];
  return pool.filter(x=>x.r===doel).sort((a,b)=>a.k-b.k).map(x=>({g:x.g,f:x.c}))[0];
}
function zegEN(def,regels){
  const alg=regels.filter(x=>/^uitleg:/.test(x)).map(x=>x.slice(7).trim()).join(' ');
  const pool=regels.filter(x=>!/^uitleg:/.test(x)).map(x=>{ const q=parseMC(x); const [g,...ook]=q.goed.split(' / ').map(y=>y.trim()); q.goed=g; q.ook=ook; if(!q.uitleg) q.uitleg=alg;
    q.fout.forEach(f=>{ const vs=f[0].split(' / ').map(y=>y.trim()).filter(Boolean); if(vs.length>1){ f.var=vs; f[0]=vs[0] } }); return q });
  pool.forEach((q,i)=>{ if(q.fout.some(f=>f.var)) q.nr=i });
  const opdr=def.opdracht||'Wat zeg je?';
  const ld=L(Object.assign({sub:'reageren',uitleg:'Lees of luister goed: wie praat er, en wat wil die persoon? Kies een antwoord dat past bij de vraag én bij de situatie. Is het vriendelijk en beleefd? Zeg het daarna hardop.',
    gen:r=>Object.assign({},r.pick(pool)),
    dictee:v=>hoorDeel(v.vraag),
    vraag:v=>`${opdr}<br>${enM(v.vraag)}`,
    opties:v=>{ const k=zegKies(v,def.niv); return [[k.g,true]].concat(v.fout.map((f,i)=>[k.f[i],false,f[1]||'Dit past niet bij de situatie of de vraag.',f[2]||def.tag||'reageren'])) },
    goedUitleg:v=>enM(v.uitleg||''),
    zeg:v=>({opdracht:'🗣️ '+opdr+' Zeg het hardop in het Engels.',toon:def.niv<=4?v.goed:'',nl:enM(v.vraag),horen:hoorDeel(v.vraag),doel:v.goed,ook:v.ook}),
    pool},def));
  return EN(ld,true);
}
// grammatica en woordgebruik: meerkeuze (PG) of meerkeuze + zelf typen (PGO), opties Engels
const PG = (def,regels) => PE(Object.assign({optEN:true},def),regels);
const PGO = (def,regels) => POE(Object.assign({optEN:true},def),regels);
