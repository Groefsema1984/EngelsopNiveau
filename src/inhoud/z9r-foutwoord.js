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
  const BASIS=new Set(('play like swim watch go work sing sleep snow want open eat read drive sit visit rain live know move finish meet see '+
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
    return {fout:v.goed.map(i=>kaal(v.woorden[i])).join(' '),goed:goed.join(' '),voor:f[P-1]||''} }
  // vormen van hetzelfde werkwoord die in deze zin fout zijn (geen andere tijd die ook zou kunnen)
  function vormen(r){ const c=r.goed, w=r.fout.toLowerCase(), uit=new Set();
    const zet=a=>a.forEach(x=>{ if(x&&x!==c&&x!==w&&!x.includes(' undefined')) uit.add(x) });
    if(/^(am|is|are)$/.test(c)) zet(['am','is','are','be','being']);
    else if(/^(was|were)$/.test(c)) zet(['was','were','be','been','being']);
    else if(/^(have|has)$/.test(c)) zet(['have','has','having','to have']);
    else if(/^(don't|doesn't)$/.test(c)) zet(['don\'t','doesn\'t','not','isn\'t','aren\'t']);
    else if(/^(have|has) \w+$/.test(c)){ const [h,x]=c.split(' '), b=basis(x); if(!b) return [];
      const ver=IRR[b]?IRR[b][0].split(' / ')[0]:maakEd(b);
      zet([(h==='have'?'has':'have')+' '+x,ver===x?'':ver,maakIng(b),(h==='have'?'has':'have')+' '+b]) }
    else if(/^(is|are|was|were|be) \w+$/.test(c)){ const [h,x]=c.split(' '), b=basis(x); if(!b) return [];
      const ver=IRR[b]?IRR[b][0].split(' / ')[0]:maakEd(b);
      zet([h+' '+b,ver!==x?h+' '+ver:'',maakIng(b),IRR[b]?h+' '+maakEd(b):'']) }
    else if(c.split(' ').length===1){ const b=basis(c); if(!b) return [];
      const ver=(IRR[b]?IRR[b][0].split(' / ')[0]:maakEd(b)), dl=(IRR[b]?IRR[b][1]:maakEd(b));
      const naHulp=/^(have|has|had|was|were|be|been|is|are|am)$/.test(r.voor);
      if(c===dl&&naHulp&&c!==b) zet([b,maakS(b),maakIng(b)].concat(ver!==dl?[ver]:[]));
      else if(c===ver&&c!==b) zet([maakS(b),maakIng(b)].concat(dl!==ver?[dl]:[]));
      else if(c===maakIng(b)) zet([b,maakS(b),'to '+b]);
      else zet([b,maakS(b),maakIng(b),'to '+b]) }
    return [...uit] }
  function plan(v){
    const g=v.goed.map(i=>kaal(v.woorden[i])).join(' ');
    const rest=[...new Set(v.woorden.filter((x,i)=>!v.goed.includes(i)).map(kaal))].filter(x=>x&&x.toLowerCase()!==g.toLowerCase());
    const vorig=x=>{ const i=v.woorden.findIndex(y=>kaal(y)===x); return i>0?kaal(v.woorden[i-1]).toLowerCase():'' };
    const ww=rest.filter(x=>isWW(x,vorig(x))), anders=rest.filter(x=>!isWW(x,vorig(x)));
    const r=RNG(v.woorden.length*7+v.goed[0]);
    if(ww.length) return {soort:'kies',opties:[g].concat(r.shuffle(ww).slice(0,Math.min(2,ww.length)),r.shuffle(anders)).slice(0,4)};
    const vv=vervanging(v), vs=vv?vormen(vv):[];
    if(vv&&vs.length>=2) return {soort:'vervang',fout:vv.fout,goed:vv.goed,opties:[vv.goed].concat(r.shuffle(vs).slice(0,3))};
    return {soort:'kies',opties:[g].concat(r.shuffle(rest).slice(0,3))} }
  globalThis.FOUTWOORD_PLAN=plan; globalThis.FOUTWOORD_ISWW=isWW;
  LDS.filter(l=>/^G\d+\.foutwoord$/.test(l.id)).forEach(ld=>{
    const oudVraag=ld.vraag;
    // na een fout zegt de app "Dit klopt niet: …" (foutZoek); bij de vervangvraag is het juiste antwoord een goede vorm: dan "Het goede antwoord is …"
    Object.defineProperty(ld,'foutZoek',{configurable:true,get(){ const it=typeof Q!=='undefined'&&Q&&Q.it; return !(it&&it.ld===ld.id&&it.vorm==='mc'&&it.v&&plan(it.v).soort==='vervang') }});
    ld.vraag=v=>{ const p=plan(v); return p.soort==='vervang'?`In deze zin klopt ${E('<b>'+esc(p.fout)+'</b>')} niet.<br>${E('<i>'+esc(v.zin)+'</i>')}<br>Wat moet er staan in plaats van ${E(esc(p.fout))}?`:oudVraag(v) };
    ld.opties=v=>{ const p=plan(v);
      if(p.soort==='vervang') return p.opties.map((x,i)=>[E(esc(x)),i===0,i===0?'':`${E(esc(x))} past hier niet. ${enM(v.uitleg)}`,v.tag||ld.tag||'']);
      return p.opties.map((x,i)=>[E(esc(x)),i===0,i===0?'':`Dit woord klopt wel: ${E(esc(x))}.`,v.tag||ld.tag||'']) };
  });
})();
