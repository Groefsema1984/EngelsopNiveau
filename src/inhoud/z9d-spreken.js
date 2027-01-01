// Engels op Niveau © 2026 Op Niveau. Verbeterronde 7 (11-12, akkoord Sander): bij spreken zelf het antwoord bouwen.
// M5-M12 reageren en situaties (en sinds ronde 13 de spreektaken) krijgen de vorm 'volgorde': de delen van het goede antwoord staan door elkaar en de
// leerling zet ze in de goede volgorde. Het eerste deel begint met een hoofdletter en het laatste eindigt met een
// leesteken. Bij een antwoord van meer zinnen staan de eerste zinnen er al en orden je alleen de laatste zin.
(()=>{
  const kaal=s=>String(s).replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&amp;/g,'&').trim();
  // verdeel woorden in stukjes van 2 of 3 woorden: 3-4 woorden = 2 delen, daarna ongeveer 1 deel per 2,5 woorden (max 6)
  const delenVan=(w,min)=>{ const n=w.length; if(n<=min) return w.slice(); const k=Math.min(6,Math.max(min,Math.round(n/2.5)));
    const uit=[]; let i=0; for(let d=0;d<k;d++){ const rest=n-i, over=k-d; const len=Math.round(rest/over); uit.push(w.slice(i,i+len).join(' ')); i+=len } return uit.filter(Boolean) };
  const woorden=z=>z.split(/\s+/).filter(Boolean);
  const volgVan=(vraag,goed)=>{
    const S=kaal(goed).replace(/([.!?])\s+/g,'$1\u0001').split('\u0001').filter(Boolean);
    // meer zinnen: de eerste zin(nen) staan er al, je ordent alleen de laatste zin. Zo is er maar één goede volgorde.
    let voor=[], rest=S;
    if(S.length>1&&woorden(S[S.length-1]).length>=3){ voor=S.slice(0,-1); rest=S.slice(-1) }
    else if(S.length>2){ voor=S.slice(0,-2); rest=S.slice(-2) }
    let delen=[], grens=[];
    rest.forEach(z=>{ const w=woorden(z), ci=w.findIndex((x,i)=>i>=2&&i<w.length-1&&x.toLowerCase()==='because'&&!/,$/.test(w[i-1]));
      // kwaliteitscontrole 1-1-2027: vóór because altijd een nieuw stukje, anders kun je de twee helften omdraaien
      // (I like trying cooking because I love new recipes)
      const d=ci>0?delenVan(w.slice(0,ci),2).concat(delenVan(w.slice(ci),2)):delenVan(w,rest.length>1?2:3); grens.push([delen.length,delen.length+d.length]); delen=delen.concat(d) });
    const ook=[]; const idx=delen.map((d,i)=>i);
    // twee korte zinnen (bijvoorbeeld "It's damaged. I'd like a refund."): beide volgordes van de zinnen zijn goed
    if(rest.length===2){ const [a,b]=grens; ook.push(idx.slice(b[0],b[1]).concat(idx.slice(a[0],a[1]))) }
    for(let i=0;i<delen.length;i++) for(let j=i+1;j<delen.length;j++) if(delen[i]===delen[j]){ const o=idx.slice(); o[i]=j; o[j]=i; ook.push(o) }
    const begin=voor.length?`<br>Je antwoord begint met: <b>${E(esc(voor.join(' ')))}</b>`:'';
    return {vraag:vraag+begin+'<br><i>Zet de stukjes van je antwoord in de goede volgorde.</i>',delen:delen.map(d=>E(esc(d))),ook};
  };
  globalThis.volgAntwoordEN=volgVan;   // ronde 14: ook gebruikt door z9m-ronde14.js voor niveau 4
  // ronde 13 (14-12, akkoord Sander): ook de spreektaken uit h13-spreken.js (bestellen, de weg, mening, klagen enz.)
  const SPREEKTAAK=/^M\d+\.(bestellen|weg|mening|winkel|klagen|voorstel|reserveren|vragen|verduidelijking|presenteren)$/;
  for(const ld of LDS){
    if(ld.dom!=='M'||ld.niv<5||!(/\.(reageren|situaties)$/.test(ld.id)||SPREEKTAAK.test(ld.id))||ld.volg||!ld.opties) continue;
    // alleen als elk goed antwoord in de pool minstens 3 woorden heeft (anders valt er niets te ordenen)
    const goedVan=v=>ld.opties(Object.assign({},v)).find(o=>o[1])[0];
    if(!ld.pool) continue;
    const kort=p=>kaal(goedVan(p)).split(/\s+/).length<3;
    // ronde 13: zijn sommige antwoorden te kort (zoals "Well done!"), dan krijgen alleen de langere de volgorde-vorm;
    // bij de korte geeft volg null en valt maakItem terug op meerkeuze (zie z9e-jong.js, jongVolg)
    const nKort=ld.pool.filter(kort).length; if(nKort>ld.pool.length/2) continue;
    ld.volg=v=>{ const g=ld.opties(Object.assign({},v)).find(o=>o[1]); if(kaal(g[0]).split(/\s+/).length<3) return null; return volgVan(typeof ld.vraag==='function'?ld.vraag(v):String(ld.vraag||''),g[0]) };
    if(nKort) ld.jongVolg=true;
  }
})();
