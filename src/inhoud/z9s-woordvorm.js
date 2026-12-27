// Melding Sander 27-12: "Wat is winnen in het Engels?" -> "Winning" kreeg alleen een spellingsuitleg.
// Typt een kind het goede woord in een andere vorm (-s, -ing, -ed, onregelmatige verleden tijd),
// dan zegt de feedback dat het woord klopt en dat de vorm uit de woordenlijst gevraagd is.
// "Andere uitleg" krijgt een eigen tekst, zodat er niet twee keer hetzelfde staat als bij "Vorige keer ging het mis".
(function(){
  if(typeof LDS==='undefined'||typeof SCHEMA_EN==='undefined') return;
  const {maakEd,maakS,maakIng,IRR}=SCHEMA_EN;
  function andereVormen(w){ w=String(w||'').trim().toLowerCase();
    if(!/^[a-z]+$/.test(w)||w.length<2) return [];
    const uit=[maakS(w),w+'s',maakIng(w)];
    if(IRR[w]) IRR[w].forEach(x=>String(x).split(' / ').forEach(y=>uit.push(y))); else uit.push(maakEd(w));
    return [...new Set(uit)].filter(x=>x&&x!==w) }
  globalThis.WOORD_ANDERE_VORMEN=andereVormen;
  const VORM_ANDERS='Schrijf het woord zoals in de woordenlijst. Dus zonder -s, -ing of -ed. Twijfel je over de spelling? Zeg het woord zacht. Schrijf het dan stukje voor stukje.';
  LDS.filter(l=>l.dom==='W'&&/\.vertalen$/.test(l.id)).forEach(ld=>{
    const oudF=ld.fouten;
    let bezig=false;
    ld.fouten=v=>{ const f=oudF?oudF(v)||[]:[], e=v&&v.e||{}, w=String(e.w||'');
      if(bezig) return f;
      bezig=true; let alt=[]; try{ alt=ld.alt?ld.alt(v)||[]:[] } finally { bezig=false }
      const goed=new Set([w].concat(alt).map(x=>String(x).toLowerCase()));
      const al=new Set(f.map(x=>String(x[0]).toLowerCase()));
      const extra=andereVormen(w).filter(x=>!goed.has(x)&&!al.has(x))
        .map(x=>[x,`Het woord klopt, maar de vorm niet. Schrijf het zoals in de woordenlijst: ${E('<b>'+esc(w)+'</b>')}.`,'woordvorm']);
      return f.concat(extra) };
    if(!ld.anders) ld.anders=()=>VORM_ANDERS;
  });
})();
