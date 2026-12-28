// Melding Sander 27-12: "Wat is winnen in het Engels?" -> "Winning" kreeg alleen een spellingsuitleg.
// Typt een kind het goede woord in een andere vorm, dan zegt de feedback dat het woord klopt en dat de vorm uit de
// woordenlijst gevraagd is. Tag 'woordvorm': de motor (Platform) geeft dan bij oefenen nog één poging, telt het niet als
// zekere fout en laat in de dyslexiemodus één letter verschil goed.
// Keuring 27-12 (r1): -ing/-ed alleen bij werkwoorden; meervoud in twee richtingen; geen extra -s achter een woord op -s;
// een langere lijst onregelmatige vormen; "Andere uitleg" over de vorm alleen na een woordvorm.
(function(){
  if(typeof LDS==='undefined'||typeof SCHEMA_EN==='undefined') return;
  const {maakEd,maakS,maakIng,IRR}=SCHEMA_EN;
  const MEER_IRR={throw:['threw','thrown'],catch:['caught','caught'],teach:['taught','taught'],bring:['brought','brought'],think:['thought','thought'],
    fight:['fought','fought'],build:['built','built'],send:['sent','sent'],lend:['lent','lent'],sleep:['slept','slept'],leave:['left','left'],
    meet:['met','met'],find:['found','found'],tell:['told','told'],say:['said','said'],make:['made','made'],take:['took','taken'],give:['gave','given'],
    get:['got','got'],come:['came','come'],run:['ran','run'],begin:['began','begun'],drink:['drank','drunk'],sing:['sang','sung'],swim:['swam','swum'],
    ride:['rode','ridden'],speak:['spoke','spoken'],choose:['chose','chosen'],forget:['forgot','forgotten'],hide:['hid','hidden'],bite:['bit','bitten'],
    shake:['shook','shaken'],steal:['stole','stolen'],grow:['grew','grown'],blow:['blew','blown'],fly:['flew','flown'],wake:['woke','woken'],
    understand:['understood','understood'],hold:['held','held'],feed:['fed','fed'],lead:['led','led'],forgive:['forgave','forgiven'],
    cost:['cost','cost'],cut:['cut','cut'],hit:['hit','hit'],hurt:['hurt','hurt'],put:['put','put'],shut:['shut','shut'],let:['let','let']};
  Object.keys(MEER_IRR).forEach(k=>{ if(!IRR[k]) IRR[k]=MEER_IRR[k] });
  const MEERV_IRR={foot:'feet',tooth:'teeth',child:'children',man:'men',woman:'women',mouse:'mice',person:'people',goose:'geese',
    knife:'knives',leaf:'leaves',wife:'wives',life:'lives',shelf:'shelves',wolf:'wolves',half:'halves'};
  const ENKV_IRR={}; Object.keys(MEERV_IRR).forEach(k=>ENKV_IRR[MEERV_IRR[k]]=k);
  const LIDW=/^(the|a|an|my|your|his|her|its|our|their|this|that|these|those|some|any|every|no|of|very|so|too|more|most)$/i;
  // werkwoord: onregelmatig, of de Nederlandse betekenis is een hele werkwoordsvorm (op -en) en in de zin staat
  // geen lidwoord of bezittelijk woord vóór het woord (the ~ = een zelfstandig naamwoord, zoals kitchen = keuken)
  function isWerkwoord(e){ const w=String(e.w||'').toLowerCase(); if(IRR[w]) return true;
    const bet=String(e.bet||'').split(/[,;(]/)[0].trim().toLowerCase(); if(!/^[a-zë]+en$/.test(bet)) return false;
    const zin=String(e.zin||''); const i=zin.indexOf('~'); if(i<0) return false;
    const voor=zin.slice(0,i).trim().split(/\s+/).pop()||''; return !LIDW.test(voor.replace(/[^a-z']/gi,'')) }
  function meervoud(w){ if(MEERV_IRR[w]) return MEERV_IRR[w]; if(/(s|sh|ch|x|z)$/.test(w)) return w+'es'; if(/[^aeiou]y$/.test(w)) return w.slice(0,-1)+'ies'; return w+'s' }
  function enkelvoud(w){ if(ENKV_IRR[w]) return ENKV_IRR[w]; if(/ies$/.test(w)) return w.slice(0,-3)+'y'; if(/(ss|sh|ch|x|z)es$/.test(w)) return w.slice(0,-2);
    if(/s$/.test(w)&&!/ss$/.test(w)) return w.slice(0,-1); return '' }
  function andereVormen(e){ const w=String(e.w||'').trim().toLowerCase();
    if(!/^[a-z]+$/.test(w)||w.length<2) return [];
    // een woord op -ing in de lijst (swimming = zwemmen, als sport) is zelf het zelfstandig naamwoord: geen andere vormen
    if(/ing$/.test(w)&&w.length>5) return [];
    const uit=[];
    if(isWerkwoord(e)){ uit.push(maakS(w),maakIng(w)); if(IRR[w]) IRR[w].forEach(x=>String(x).split(' / ').forEach(y=>uit.push(y))); else uit.push(maakEd(w)) }
    else { const m=meervoud(w), k=enkelvoud(w); if(/s$/.test(w)){ if(k) uit.push(k) } else uit.push(m) }
    return [...new Set(uit)].filter(x=>x&&x!==w) }
  globalThis.WOORD_ANDERE_VORMEN=andereVormen; globalThis.WOORD_IS_WERKWOORD=isWerkwoord;
  const VORM_ANDERS='Schrijf het woord zoals in de woordenlijst. Dus zonder -s, -ing of -ed. Twijfel je over de spelling? Zeg het woord zacht. Schrijf het dan stukje voor stukje.';
  LDS.filter(l=>l.dom==='W'&&/\.vertalen$/.test(l.id)).forEach(ld=>{
    const oudF=ld.fouten, oudA=ld.anders; let bezig=false;
    ld.fouten=v=>{ const f=oudF?oudF(v)||[]:[], e=v&&v.e||{}, w=String(e.w||'');
      if(bezig) return f;
      bezig=true; let alt=[]; try{ alt=ld.alt?ld.alt(v)||[]:[] } finally { bezig=false }
      const goed=new Set([w].concat(alt).map(x=>String(x).toLowerCase()));
      const al=new Set(f.map(x=>String(x[0]).toLowerCase()));
      const extra=andereVormen(e).filter(x=>!goed.has(x)&&!al.has(x))
        .map(x=>[x,`Het woord klopt, maar de vorm niet. Schrijf het zoals in de woordenlijst: ${E('<b>'+esc(w)+'</b>')}.`,'woordvorm']);
      return f.concat(extra) };
    // Andere uitleg over de vorm alleen direct na een woordvorm; anders de gewone uitleg
    ld.anders=v=>(typeof Q!=='undefined'&&Q&&Q.woordvormFout)?VORM_ANDERS:(oudA?oudA(v):ld.uitleg);
  });
  if(typeof nakijk==='function'){ const _nk=nakijk;
    nakijk=function(){ const r=_nk.apply(this,arguments); try{ if(typeof Q!=='undefined'&&Q) Q.woordvormFout=!!(r&&!r.goed&&r.mis==='woordvorm') }catch(e){} return r } }
})();
