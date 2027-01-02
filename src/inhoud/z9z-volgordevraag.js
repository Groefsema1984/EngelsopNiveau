// Melding vq:8wsg59 (G3.zinnen|mc, 2-1-2027): de keuzevraag bij volgorde-leerdoelen gaf twee opdrachten
// ("Zet de woorden in de goede volgorde." en "Wat komt eerst?"), terwijl je maar één woord kiest.
// Bij keuze staat nu alleen: "Welk woord komt als eerste in de zin?" (of "Welk stukje" bij woordgroepen).
// De sleepvorm (ld.volg) houdt de opdracht "Zet ... in de goede volgorde".
// Maandcontrole 2-1: zonder vraagteken in de delen is ook een vraagzin te maken (can I swim, is the cat black).
// Daarom staat er bij beide vormen "Maak een gewone zin, geen vraag." Zinnen die zelf een vraag zijn, blijven zoals ze zijn.
const VOLG_OPDRACHT=/^(Bouw de zin: )?[Zz]et de (woorden|delen|stukjes) in de goede volgorde\.?$/;
function volgGeenVraag(v){ return !(v.delen||[]).some(d=>/\?/.test(String(d))) }
function volgEersteVraag(v){
  const stukjes=(v.delen||[]).some(d=>/\s/.test(String(d).trim()));
  return (volgGeenVraag(v)?'Maak een gewone zin, geen vraag. ':'')+(stukjes?'Welk stukje komt als eerste in de zin?':'Welk woord komt als eerste in de zin?');
}
LDS.forEach(ld=>{
  if(!ld.volg||typeof ld.vraag!=='function'||!ld.pool||!ld.pool.some(v=>v&&Array.isArray(v.delen))) return;
  const org=ld.vraag;
  ld.vraag=v=>{
    const s=org(v);
    if(!v||!VOLG_OPDRACHT.test(String(v.vraag||'').trim())) return s;
    const i=s.indexOf('<br>'); if(i<0) return s;
    return s.slice(i+4).replace(/<br><b>Wat komt eerst\?<\/b>$/,'')+`<br><b>${volgEersteVraag(v)}</b>`;
  };
  const orgVolg=ld.volg;
  ld.volg=v=>{
    const g=orgVolg(v);
    if(v&&VOLG_OPDRACHT.test(String(v.vraag||'').trim())&&volgGeenVraag(v)&&!/geen vraag/.test(g.vraag)) return Object.assign({},g,{vraag:String(g.vraag).replace(/\.?\s*$/,'.')+' Maak een gewone zin, geen vraag.'});
    return g;
  };
});
