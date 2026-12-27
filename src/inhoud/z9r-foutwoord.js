// ===== "Welk woord klopt niet?" niet meer te raden (melding Sander 27-12) =====
// In G3-G12.foutwoord is het foute woord bijna altijd een werkwoord. In de meerkeuzevorm was het in 64 van de 138 vragen
// ook het enige werkwoord tussen de keuzes: wie steeds het werkwoord koos, had het goed zonder de regel te kennen.
// Nu:
// 1) staan er andere werkwoorden uit de zin tussen de foute keuzes (will, visit naast to);
// 2) heeft de zin geen ander werkwoord, dan vraagt de meerkeuzevorm: "Wat moet er staan in plaats van is?"
//    De keuzes zijn vormen van hetzelfde werkwoord die in deze zin fout zijn; het foute woord zelf staat er niet bij.
// Aantikken (tik) blijft zoals het was. Past de gedeelde motor niet aan: alleen vraag en opties van deze leerdoelen.
(function(){
  if(typeof LDS==='undefined'||typeof SCHEMA_EN==='undefined') return;
  const {maakEd,maakS,maakIng}=SCHEMA_EN;
  const IRR=Object.assign({},SCHEMA_EN.IRR,{drive:['drove','driven'],spend:['spent','spent'],draw:['drew','drawn'],stand:['stood','stood'],
    feel:['felt','felt'],hear:['heard','heard'],wear:['wore','worn'],keep:['kept','kept'],pay:['paid','paid'],sell:['sold','sold']});
  const VERLEDEN={}, DEELW={}; Object.entries(IRR).forEach(([b,[p,d]])=>{ p.split(' / ').forEach(x=>VERLEDEN[x]=b); DEELW[d]=b });
  const HULP=new Set(('am is are was were be been being have has had having do does did don\'t doesn\'t didn\'t will would can could '+
    'shall should may might must mustn\'t can\'t won\'t wouldn\'t isn\'t aren\'t wasn\'t weren\'t haven\'t hasn\'t').split(' '));
  const BASIS=new Set(('play like swim watch wash go work sing sleep snow want open eat read drive sit visit rain live know move finish meet see '+
    'build speak use draw smoke attend apologise help stay shout pass study start escape need realise spend wish say steal take raise '+
    'increase grow come investigate insist deny suggest enjoy look wait buy stop cry write break fly fall lose give get make run drink '+
    'think find tell leave ride forget begin win send stand feel hear wear keep pay sell happen arrive learn love hate travel ask cause publish contact protest tell').split(' '));
  const NIET_WW=new Set(['building','meeting','report','match','play','swimming','rain']);
  const kaal=w=>String(w||'').replace(/[.,!?:;"]+$/,'').replace(/^[“"]/,'');
  // de basisvorm van een werkwoordsvorm, of '' als het geen werkwoord is
  function basis(w){ w=kaal(w).toLowerCase(); if(!w) return '';
    if(VERLEDEN[w]) return VERLEDEN[w]; if(DEELW[w]) return DEELW[w]; if(BASIS.has(w)) return w;
    const kand=[w.replace(/ies$/,'y'),w.replace(/es$/,''),w.replace(/s$/,''),w.replace(/ied$/,'y'),w.replace(/ed$/,''),w.replace(/d$/,''),
      w.replace(/(.)\1ed$/,'$1'),w.replace(/ing$/,''),w.replace(/ing$/,'e'),w.replace(/(.)\1ing$/,'$1'),w.replace(/ying$/,'ie')];
    return kand.find(k=>k!==w&&BASIS.has(k))||'' }
  // zelfstandige naamwoorden die op een werkwoord lijken tellen niet mee, behalve als werkwoord na to (to play, to rain)
  const isWW=(w,vorige)=>{ const k=kaal(w).toLowerCase(); if(NIET_WW.has(k)&&vorige!=='to') return false; return HULP.has(k)||!!basis(k) };
  // de goede zin staat als laatste [[...]] met minstens drie woorden in de uitleg
  function goedeZin(v){ const m=[...String(v.uitleg||'').matchAll(/\[\[([^\]]+)\]\]/g)].map(x=>x[1]).filter(x=>x.trim().split(/\s+/).length>=3); return m.length?m[m.length-1]:'' }
  // wat er op de plek van het foute woord moet staan (alleen als de rest van de zin gelijk blijft)
  function vervanging(v){ const z=goedeZin(v); if(!z) return null;
    const f=v.woorden.map(kaal).map(x=>x.toLowerCase()), g=z.split(/\s+/).map(kaal).map(x=>x.toLowerCase());
    let p=0; while(p<f.length&&p<g.length&&f[p]===g[p]) p++;
    let s=0; while(s<f.length-p&&s<g.length-p&&f[f.length-1-s]===g[g.length-1-s]) s++;
    // het aangetikte stuk mag groter zijn dan wat verschilt (is speak -> is spoken): neem dan het hele aangetikte stuk
    const P=Math.min(p,v.goed[0]), S=Math.min(s,f.length-1-v.goed[v.goed.length-1]);
    const fout=f.slice(P,f.length-S), goed=g.slice(P,g.length-S);
    const idx=[]; for(let i=P;i<f.length-S;i++) idx.push(i);
    if(!fout.length||!goed.length||goed.length>2||idx.join()!==v.goed.join()) return null;
    return {fout:v.goed.map(i=>kaal(v.woorden[i])).join(' '),goed:goed.join(' '),voor:f[P-1]||'',hulp:f.slice(0,P).some(x=>/^(have|has|had|was|were|be|been|is|are|am)$/.test(x))} }
  // vormen van hetzelfde werkwoord die in deze zin fout zijn (geen andere tijd die ook zou kunnen)
  // vormen van hetzelfde werkwoord die in deze zin fout zijn (geen andere tijd die ook zou kunnen);
  // keuring 27-12: steeds minstens twee vervoegde vormen erbij, anders is het enige vervoegde woord het antwoord
  // vormen van hetzelfde werkwoord die in deze zin fout zijn (geen andere tijd die ook zou kunnen);
  // keuring 27-12: minstens drie vervoegde vormen, en het goede antwoord staat nooit als los woord in een afleider
  function vormen(r){ const c=r.goed, w=r.fout.toLowerCase(), uit=[];
    const bevat=x=>(' '+x.toLowerCase()+' ').includes(' '+c.toLowerCase()+' ');
    const zet=a=>a.forEach(x=>{ if(x&&x!==c&&x.toLowerCase()!==w&&!bevat(x)&&!uit.includes(x)) uit.push(x) });
    const verl=b=>IRR[b]?IRR[b][0].split(' / ')[0]:maakEd(b), deelw=b=>IRR[b]?IRR[b][1]:maakEd(b);
    if(c==='am') zet(['are','is','were','be']);
    else if(c==='is') zet(['am','are','were','be']);
    else if(c==='are') zet(['am','is','was','be']);
    else if(c==='was') zet(['were','are','am','been']);
    else if(c==='were') zet(['was','is','am','been']);
    else if(c==='have') zet(['haves','has got','having']);
    else if(c==='has') zet(['haves','have got','is have']);
    else if(/^(don't|doesn't)$/.test(c)) zet(['don\'t','doesn\'t','isn\'t','aren\'t','not']);
    else if(/^(have|has) \w+$/.test(c)){ const [h,x]=c.split(' '), b=basis(x); if(!b) return [];
      const ander=h==='have'?'has':'have'; zet([ander+' '+b,verl(b)===x?'':verl(b),maakIng(b),'is '+maakIng(b),ander+' '+maakS(b)]) }
    else if(/^(is|are|was|were|be) \w+$/.test(c)){ const [h,x]=c.split(' '), b=basis(x); if(!b) return [];
      zet([h+' '+b,verl(b)!==x?h+' '+verl(b):'',IRR[b]?h+' '+maakEd(b):'',maakIng(b)]) }
    else if(c.split(' ').length===1){ const b=basis(c); if(!b) return [];
      const ver=verl(b), dl=deelw(b);
      if(c===dl&&r.hulp&&c!==b) zet([ver!==dl?ver:'',maakS(b),b,maakIng(b)]);
      else if(c===ver&&c!==b) zet([maakS(b),dl!==ver?dl:'',maakIng(b),'is '+b,'has '+b]);
      else if(c===maakIng(b)) zet(r.voor==='to'?[b,maakS(b),ver,'be '+b]:[b,maakS(b),'to '+b,'to '+maakS(b)]);
      else if(c===maakS(b)) zet((/(ch|sh|ss|x|o)es$/.test(c)?[b+'s']:[]).concat(['is '+b,maakIng(b),'to '+b,'to '+c]));
      else zet(['is '+maakIng(b),maakIng(b),maakS(b),'does '+maakS(b)]) }
    return uit }
  function plan(v){
    const g=v.goed.map(i=>kaal(v.woorden[i])).join(' '), gw=g.toLowerCase().split(' ');
    const niet=(NIET_KIEZEN[v.zin]||[]).map(x=>x.toLowerCase());
    const extra=EXTRA_KIEZEN[v.zin]||[];
    const rest=[...new Set(v.woorden.filter((x,i)=>!v.goed.includes(i)).map(kaal))].filter(x=>x&&!gw.includes(x.toLowerCase())&&!niet.includes(x.toLowerCase()));
    const vorig=x=>{ const i=v.woorden.findIndex(y=>kaal(y)===x); return i>0?kaal(v.woorden[i-1]).toLowerCase():'' };
    let ww=rest.filter(x=>isWW(x,vorig(x))); let anders=rest.filter(x=>!isWW(x,vorig(x)));
    // lange woorden (12+ letters) alleen als er anders te weinig keuzes zijn: een heel lang woord valt op
    const kort=a=>{ const k=a.filter(x=>x.length<12); return k.length>=2?k:a }; ww=kort(ww); anders=kort(anders);
    const r=RNG(v.woorden.length*7+v.goed[0]);
    // twee woorden als goed antwoord: ook een afleider van twee woorden (twee naast elkaar, niet uit het goede stuk)
    const paar=[]; if(gw.length===2) for(let i=0;i<v.woorden.length-1;i++){ if(v.goed.includes(i)||v.goed.includes(i+1)) continue; const a=kaal(v.woorden[i]), b=kaal(v.woorden[i+1]);
      if(a&&b&&kaal(v.woorden[i])===v.woorden[i]&&!niet.includes(a.toLowerCase())&&!niet.includes(b.toLowerCase())) paar.push(a+' '+b) }
    const paarK=paar.filter(x=>x.split(' ').some(y=>isWW(y))), paarKeus=(paarK.length?paarK:paar).slice().sort((x,y)=>Math.abs(x.length-g.length)-Math.abs(y.length-g.length)).slice(0,1);
    const inPaar=x=>paarKeus.some(q=>q.toLowerCase().split(' ').includes(x.toLowerCase()));
    ww=ww.filter(x=>!inPaar(x)); anders=anders.filter(x=>!inPaar(x)); const restP=kort(rest.filter(x=>!inPaar(x)));
    if(extra.length) return {soort:'kies',opties:[g].concat(extra,r.shuffle(ww).slice(0,1),r.shuffle(restP)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4)};
    if(ww.length){ const k=r.shuffle(ww).slice(0,Math.min(2,ww.length)); return {soort:'kies',opties:[g].concat(paarKeus,k,r.shuffle(anders)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4)} }
    const vv=vervanging(v), vs=vv?vormen(vv):[];
    if(vv&&vs.length>=3) return {soort:'vervang',fout:vv.fout,goed:vv.goed,opties:[vv.goed].concat(vs.filter(x=>x.length<12).concat(vs.filter(x=>x.length>=12)).slice(0,3))};
    return {soort:'kies',opties:[g].concat(paarKeus,r.shuffle(restP)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4)} }
  // keuring 27-12: werkwoorden die je ook zou kunnen veranderen om de zin goed te maken (will -> want, enjoys -> likes) zijn geen afleider
  const NIET_KIEZEN={'We will to visit you soon.':['will'],'It will to rain tomorrow.':['will'],'He enjoys to read comics.':['enjoys'],
    'He denied to steal the money.':['denied'],'He suggested to go to the cinema.':['suggested'],
    'I wish I can speak Chinese.':['wish'],'Have you ever eat sushi?':['Have'],'I have never drive a car.':['have'],
    'She is used to work late.':['used','is'],'If she had studied, she would pass the exam yesterday.':['had','yesterday'],
    'If it rains tomorrow, we would stay at home.':['rains'],'He has lived here since three years.':['years'],'Despite of the rain, we went for a walk.':['Despite'],
    'He made me to clean my room.':['made'],'She avoided to answer my question yesterday.':['avoided'],'Would you mind to open the window?':['mind'],
    'She is the more intelligent student in the class.':['the'],
    // melding Sander 27-12: ook een woord dat je kunt WEGHALEN maakt de zin goed (She can swims -> She swims)
    'She can swims very well.':['can'],'He can plays the guitar.':['can'],'I was read when the phone rang.':['was'],
    'Yesterday I go to the beach.':['Yesterday'],'I have seen him yesterday.':['yesterday'],'When we arrived, the film already started.':['already'],
    'Little he knew what was waiting for him.':['Little'],'Not until the next morning she realised what had happened.':['Not'],
    // keuring 16 27-12: doesn't/didn't weghalen geeft ook een goede zin (He plays tennis)
    'He doesn\'t plays tennis.':['doesn\'t'],'The shop doesn\'t opens on Sunday.':['doesn\'t'],'He didn\'t came to school.':['didn\'t'],
    'We didn\'t played outside.':['didn\'t'],'They didn\'t went to the party.':['didn\'t'],
    // het onderwerp vervangen maakt de zin ook goed (She don't -> They don't)
    'She don\'t like fish.':['She'],'I likes reading comics.':['I'],'We doesn\'t have a dog.':['We'],'She don\'t like horror films.':['She'],
    'We have visited London last year.':['last'],'The new school will be build next year.':['be'],
    // keuring 16 r2: wish -> hope/think maakt de zin ook goed
    'I wish I have a bigger bedroom.':['wish'],'I wish I didn\'t say that last night.':['wish']};
  // keuring 27-12: een vaste afleider waar de lengte anders steeds het goede antwoord verraadt
  const EXTRA_KIEZEN={'If it rains tomorrow, we would stay at home.':['tomorrow']};
  globalThis.FOUTWOORD_NIET=NIET_KIEZEN; globalThis.NIET_KIEZEN_TIK=v=>!!NIET_KIEZEN[v.zin];
  globalThis.FOUTWOORD_PLAN=plan; globalThis.FOUTWOORD_ISWW=isWW;
  LDS.filter(l=>/^G\d+\.foutwoord$/.test(l.id)).forEach(ld=>{
    const oudVraag=ld.vraag; ld._oudVraag=oudVraag;
    // dubbele zinnen maar één keer (gen kiest uit dezelfde lijst)
    { const gezien=new Set(); for(let i=ld.pool.length-1;i>=0;i--){ const k=ld.pool[i].zin; if(gezien.has(k)) ld.pool.splice(i,1); else gezien.add(k) } }
    // na een fout zegt de app "Dit klopt niet: …" (foutZoek); bij de vervangvraag is het juiste antwoord een goede vorm: dan "Het goede antwoord is …"
    Object.defineProperty(ld,'foutZoek',{configurable:true,get(){ const it=typeof Q!=='undefined'&&Q&&Q.it; return !(it&&it.ld===ld.id&&it.vorm==='mc'&&it.v&&plan(it.v).soort==='vervang') }});
    ld.vraag=v=>{ const p=plan(v); return p.soort==='vervang'?`In deze zin klopt ${E('<b>'+esc(p.fout)+'</b>')} niet.<br>${E('<i>'+esc(v.zin)+'</i>')}<br>Wat moet er staan in plaats van ${E(esc(p.fout))}?`:oudVraag(v) };
    ld.opties=v=>{ const p=plan(v);
      if(p.soort==='vervang') return p.opties.map((x,i)=>[E(esc(x)),i===0,i===0?'':`Je koos ${E(esc(x))}. Dat past hier niet.`,v.tag||ld.tag||'']);
      return p.opties.map((x,i)=>[E(esc(x)),i===0,i===0?'':`Dit woord klopt wel: ${E(esc(x))}.`,v.tag||ld.tag||'']) };
  });
  // de vervangvraag alleen bij meerkeuze; bij aantikken (en in meldingen en de docentweergave) de gewone vraag
  if(typeof maakItem==='function'){ const _mi=maakItem;
    maakItem=function(id,opt){ let it=_mi(id,opt); const ld=it&&LD[it.ld];
      if(ld&&ld._oudVraag&&it&&it.vorm==='tik'&&it.v&&NIET_KIEZEN_TIK(it.v)){ let n=null;
        for(let k=1;k<12&&!n;k++){ const o=Object.assign({},opt||{}); if(o.seed!=null) o.seed=o.seed+k*104729; const m=_mi(id,o); if(m&&!(m.vorm==='tik'&&m.v&&NIET_KIEZEN_TIK(m.v))) n=m }
        it=n||_mi(id,Object.assign({},opt||{},{vorm:'mc'})) }
      if(ld&&ld._oudVraag&&it&&it.vorm!=='mc'&&it.v) it.vraag=ld._oudVraag(it.v); return it } }
})();
