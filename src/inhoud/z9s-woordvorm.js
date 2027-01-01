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
    cost:['cost','cost'],draw:['drew','drawn'],pay:['paid','paid'],wear:['wore','worn'],spend:['spent','spent'],buy:['bought','bought'],
    lay:['laid','laid'],stand:['stood','stood'],sit:['sat','sat'],lose:['lost','lost'],sell:['sold','sold'],cut:['cut','cut'],hit:['hit','hit'],hurt:['hurt','hurt'],put:['put','put'],shut:['shut','shut'],let:['let','let']};
  Object.keys(MEER_IRR).forEach(k=>{ if(!IRR[k]) IRR[k]=MEER_IRR[k] });
  const MEERV_IRR={foot:'feet',tooth:'teeth',child:'children',man:'men',woman:'women',mouse:'mice',person:'people',goose:'geese',
    knife:'knives',leaf:'leaves',wife:'wives',life:'lives',shelf:'shelves',wolf:'wolves',half:'halves'};
  const ENKV_IRR={}; Object.keys(MEERV_IRR).forEach(k=>ENKV_IRR[MEERV_IRR[k]]=k);
  const LIDW=/^(the|a|an|my|your|his|her|its|our|their|this|that|these|those|some|any|every|no|of|very|so|too|more|most)$/i;
  // werkwoord: onregelmatig, of de Nederlandse betekenis is een hele werkwoordsvorm (op -en) en in de zin staat
  // geen lidwoord of bezittelijk woord vóór het woord (the ~ = een zelfstandig naamwoord, zoals kitchen = keuken)
  // keuring 28-12 r2: de woordsoort volgt uit de Engelse zin, niet uit de Nederlandse uitgang (inkomen, examens).
  // Werkwoord alleen als er een onderwerp, to of een hulpwerkwoord vóór staat, of als de zin ermee begint als opdracht.
  const WW_VOOR=/^(to|can|can't|cannot|will|won't|must|should|could|would|let's|don't|didn't|do|please|not)$/i, BIJW=/^(never|always|often|usually|sometimes|now|also|just|still|really)$/i;
  const ONDW=/^(i|you|we|they)$/i, NA_ZN=/^(is|are|was|were|has|have|of|'s)$/i, NA_OPDR=/^(the|a|an|my|your|it|me|him|her|us|them|this|that|some)$/i;
  function isWerkwoord(e){ const zin=String(e.zin||''); const i=zin.indexOf('~'); if(i<0) return false;
    const achter=(zin.slice(i+1).match(/^[a-z]+/i)||[''])[0];
    const vw=zin.slice(0,i).trim().split(/\s+/).map(x=>x.replace(/[^a-z']/gi,'')).filter(Boolean);
    let voor=vw.pop()||'', voor2=vw.pop()||'';
    // een bijwoord ertussen (We always ~, will slowly ~): kijk naar het woord daarvoor
    if((/ly$/i.test(voor)||BIJW.test(voor))&&voor2){ voor=voor2; voor2=vw.pop()||'' }
    const na=(zin.slice(i+1+achter.length).trim().split(/\s+/)[0]||'').replace(/[^a-z']/gi,'');
    if(/^(ed|ing|d|led|ped|ted)$/i.test(achter)) return true;
    // ~s: werkwoord na he/she/it of een zelfstandig naamwoord (She ~s, The author ~s), meervoud na een lidwoord of getal (four ~s)
    if(/^e?s$/i.test(achter)) return /^(he|she|it)$/i.test(voor)||(!!na&&!NA_ZN.test(na)&&LIDW.test(voor2)&&!/^(\d+|thousand|hundred|right|final)$/i.test(voor)&&!LIDW.test(voor));
    if(achter) return false;
    if(LIDW.test(voor)||NA_ZN.test(na)) return false;
    if(WW_VOOR.test(voor)) return true;
    // na I/you/we/they: als er nog iets volgt, of als het onderwerp vooraan staat (We always ~!; niet: gives you ~)
    if(ONDW.test(voor)) return !!na||!voor2;
    // make me ~, help me ~, let me ~
    if(/^(me|you|us|them|him|her)$/i.test(voor)&&/^(make|makes|help|helps|let|lets)$/i.test(voor2)) return true;
    // meervoudig onderwerp: Cats ~ trees, Laws ~ wild animals, Vaccines ~ disease
    if(/[a-z]{2,}s$/i.test(voor)&&!/^(it|he|she|this|that|who|what)$/i.test(voor2)&&!/^(is|was|has|this|its|his|us|yes|bus|always|sometimes|less|class|grass|glass)$/i.test(voor)&&!/ss$/i.test(voor)&&na&&!NA_ZN.test(na)) return true;
    // opdracht: de zin begint ermee en er volgt een lidwoord of voornaamwoord, of de zin eindigt op !
    return !voor&&(NA_OPDR.test(na)||/!\s*$/.test(zin)) }
  // keuring 28-12 r2: een meervoud alleen bij een zelfstandig naamwoord (the ~, a big ~, two ~), niet bij sweet, kind, tight
  const TELW=/^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|many|some|any|no|every|each|first|last|new|old|big|small|little|good|best|favourite|own)$/i;
  function isZelfstNw(e){ const w=String(e.w||''); if(/^[A-Z]/.test(w)) return false;
    const zin=String(e.zin||''); const i=zin.indexOf('~'); if(i<0) return false;
    const vw=zin.slice(0,i).trim().split(/\s+/).map(x=>x.replace(/[^a-z'0-9]/gi,'')).filter(Boolean), voor=vw.pop()||'', voor2=vw.pop()||'';
    const geenLidw=/^(very|so|too|more|most|of)$/i;
    if(/^[a-z]/.test(zin.slice(i+1))) return true;
    // a ~ man: er volgt nog een zelfstandig naamwoord, dus ~ is een bijvoeglijk naamwoord
    const na=(zin.slice(i+1).match(/^\s+([a-z']+)/i)||['',''])[1];
    if(na&&!(/[^s]s$/.test(na)&&na.length>3)&&!/^(is|are|was|were|has|have|had|of|in|on|at|for|with|to|and|or|but|from|that|will|can|could|should|would|must|by|into|under|over|near|after|before|today|now|every|again|too|here|there|takes|makes|comes|goes|gives|looks|needs|helps|starts|said|says)$/i.test(na)) return false;
    if(LIDW.test(voor)&&!geenLidw.test(voor)||TELW.test(voor)) return true;
    return LIDW.test(voor2)&&!geenLidw.test(voor2)&&!/^(is|are|was|were|very|so|too|look|looks|feel|feels|be)$/i.test(voor) }
  // ronde 28-12: als de zin geen uitsluitsel geeft, kijk ook naar de Nederlandse betekenis (hoesten = werkwoord, tandarts =
  // zelfstandig naamwoord), maar nooit tegen de zin in: een lidwoord of getal ervoor, of is/very/too ervoor (bijvoeglijk).
  function context(e){ const zin=String(e.zin||''); const i=zin.indexOf('~'); if(i<0) return null;
    const achter=(zin.slice(i+1).match(/^[a-z]+/i)||[''])[0];
    const vw=zin.slice(0,i).trim().split(/\s+/).map(x=>x.replace(/[^a-z'0-9]/gi,'')).filter(Boolean);
    let voor=vw.pop()||'', voor2=vw.pop()||''; if((/ly$/i.test(voor)||BIJW.test(voor))&&voor2){ voor=voor2; voor2=vw.pop()||'' }
    const na=(zin.slice(i+1+achter.length).match(/^\s+([a-z']+)/i)||['',''])[1];
    const bnw=/^(is|are|was|were|be|been|am|'m|very|so|too|quite|look|looks|looked|feel|feels|felt|seem|seems|get|gets|got|became|become|stay|keep|really|pretty)$/i.test(voor)&&!achter&&!/^there$/i.test(voor2);
    const w=String(e.w||'').toLowerCase(), bet=String(e.bet||'').split(/[,;(]/)[0].trim().toLowerCase(), bnwWoord=NL_BNW.test(bet)||EN_BNW.test(w);
    // a ~ lunch: er volgt nog een zelfstandig naamwoord, dus ~ is bijvoeglijk; is long and ~: ook bijvoeglijk
    const naZn=!!na&&!(/[^s]s$/.test(na)&&na.length>3)&&!/^(is|are|was|were|has|have|had|of|in|on|at|for|with|to|and|or|but|from|that|will|can|could|should|would|must|by|into|under|over|near|after|before|today|now|every|again|too|here|there|takes|makes|comes|goes|gives|looks|needs|helps|starts|said|says|the|a|an|my|your|this|is)$/i.test(na);
    const enBnw=voor.toLowerCase()==='and'&&vw.concat([voor2]).some(x=>/^(is|are|was|were)$/i.test(x));
    const zn=!naZn&&(LIDW.test(voor)&&!/^(very|so|too|more|most|of)$/i.test(voor)||TELW.test(voor)||/^e?s$/i.test(achter)||NA_ZN.test(na)&&!voor);
    return {bnw:bnw||enBnw||naZn&&!achter&&bnwWoord,zn:zn||naZn&&!bnwWoord&&LIDW.test(voor),achter} }
  const NL_BNW=/(ig|lijk|isch|baar|zaam|loos|end|ief|eel|aal)$/, EN_BNW=/(ful|ous|ive|ic|able|ible|ish|less|ed|ing|al)$/;
  function nlWerkwoord(e){ const c=context(e); if(!c||c.bnw||c.zn||c.achter) return false;
    const w=String(e.w||'').toLowerCase(), bet=String(e.bet||'').split(/[,;(]/)[0].trim().toLowerCase();
    return !/s$/.test(w)&&/^[a-zë]+en$/.test(bet)&&!/(tion|sion|ment|ness|ity|er|or|ist|ure|ance|ence|ship|hood|dom)$/.test(w)&&!EN_BNW.test(w) }
  // geen meervoud: richting, rangtelwoord en woorden die je niet telt
  const GEEN_MV=/^(left|right|far|second|third|first|money|homework|advice|furniture|luggage|rubbish|research|evidence|weather|information|music|news|traffic|equipment|knowledge|accommodation|health|sleep|heat|thunder|lightning|snow|rain|fur|hair|welfare|unemployment|pollution|tolerance|surveillance|legislation|summer|autumn|winter|spring|science|maths|history|geography|football|live|change|today|tomorrow|yesterday|enter|raw|busy|strong|rural|quick|huge|fresh|clean|brave|dark|straight|cheap|easy|hard|fast|slow|tall|short|long|old|new|young|ancient|temporary|reliable|paid|experienced|significant|profound|plausible|substantial|popular|rich|poor|kind|sweet|tight|safe|cold|warm|hot|big|small|nice|good|bad|great|sad|happy|angry|patient|proud|calm|wild|wet|dry|full|empty)$/;
  globalThis.WOORD_GEEN_MV=GEEN_MV;
  function nlZelfstNw(e){ const w=String(e.w||'').toLowerCase(), bet=String(e.bet||'').split(/[,;(]/)[0].trim().toLowerCase();
    if(GEEN_MV.test(w)) return false;
    const c=context(e); if(!c||c.bnw) return false; if(c.zn&&!EN_BNW.test(w)&&!NL_BNW.test(bet)) return true;
    if(!bet||/\s/.test(bet)&&!/^(de|het|een) [a-zë]+$/.test(bet)) return false;
    return !NL_BNW.test(bet)&&!/en$/.test(bet)&&!EN_BNW.test(w)&&!/y$/.test(w) }
  globalThis.WOORD_NL_WW=nlWerkwoord; globalThis.WOORD_NL_ZN=nlZelfstNw;
  function meervoud(w){ if(MEERV_IRR[w]) return MEERV_IRR[w]; if(/(s|sh|ch|x|z)$/.test(w)) return w+'es'; if(/[^aeiou]y$/.test(w)) return w.slice(0,-1)+'ies'; return w+'s' }
  function enkelvoud(w){ if(ENKV_IRR[w]) return ENKV_IRR[w];
    if(/(ous|ss|us|is|news|mas|maths|stairs|physics)$/.test(w)) return ''; if(/ies$/.test(w)) return w.slice(0,-3)+'y'; if(/(ss|sh|ch|x|z)es$/.test(w)) return w.slice(0,-2);
    if(/s$/.test(w)&&!/ss$/.test(w)) return w.slice(0,-1); return '' }
  function andereVormen(e){ const w=String(e.w||'').trim().toLowerCase();
    if(!/^[a-z]+$/.test(w)||w.length<2) return [];
    // een woord op -ing in de lijst (swimming = zwemmen, als sport) is zelf het zelfstandig naamwoord: geen andere vormen
    if(/ing$/.test(w)&&w.length>5) return [];
    const uit=[];
    const ww=isWerkwoord(e)||!isZelfstNw(e)&&nlWerkwoord(e);
    // kwaliteitscontrole 1-1-2027: staat er ook een Nederlands werkwoord in de betekenis (hoesten, hoest; afname, afnemen), dan is -ing ook dezelfde woordvorm
    if(!ww&&String(e.bet||'').split(/[,;]/).slice(1).some(x=>/^[a-zë]{3,}en$/.test(x.trim().toLowerCase()))) uit.push(/^[^aeiou]*[aeiou]r$/.test(w)?w+'ring':maakIng(w));
    if(ww){ const r1=/^[^aeiou]*[aeiou]r$/.test(w);
      // stir, star: één lettergreep op klinker + r krijgt een dubbele r (stirred, stirring)
      uit.push(maakS(w),r1?w+'ring':maakIng(w)); if(IRR[w]) IRR[w].forEach(x=>String(x).split(' / ').forEach(y=>uit.push(y))); else uit.push(r1?w+'red':maakEd(w)) }
    else { const m=meervoud(w), bet=String(e.bet||'').split(/[,;(]/)[0].trim().toLowerCase();
      // enkelvoud alleen als ook de Nederlandse betekenis meervoud is (shoes = schoenen; niet glasses = bril, news = nieuws)
      if(/s$/.test(w)){ const k=/(en|'s|ers|els|jes)$/.test(bet)?enkelvoud(w):''; if(k) uit.push(k) } else if(!GEEN_MV.test(w)&&(isZelfstNw(e)||nlZelfstNw(e))) uit.push(m) }
    return [...new Set(uit)].filter(x=>x&&x!==w) }
  globalThis.WOORD_ANDERE_VORMEN=andereVormen; globalThis.WOORD_IS_WERKWOORD=isWerkwoord;
  const VORM_ANDERS='Schrijf het woord zoals in de woordenlijst. Dus zonder -s, -ing of -ed. Twijfel je over de spelling? Zeg het woord zacht. Schrijf het dan stukje voor stukje.';
  LDS.filter(l=>l.dom==='W'&&/\.vertalen$/.test(l.id)).forEach(ld=>{
    const oudF=ld.fouten, oudA=ld.anders, oudAlt=ld.alt; let bezig=false;
    // keuring 28-12: zwemmen = swim of swimming (de sport), allebei goed
    ld.alt=v=>{ const r=(oudAlt?oudAlt(v):[])||[], w=String(v&&v.e&&v.e.w||'').toLowerCase(); return w==='swim'?r.concat(['swimming']):w==='swimming'?r.concat(['swim']):r };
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
