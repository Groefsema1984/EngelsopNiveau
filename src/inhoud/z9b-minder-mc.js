// ===== Minder meerkeuze op havo/vwo, niveau 10-12 (verbeterronde 5, stap 2) =====
// Waarom: op niveau 10-12 was 66-76% van de vragen meerkeuze. Herkennen is makkelijker dan zelf ophalen;
// op dit niveau moet een leerling woorden, formuleringen en reacties actief kunnen gebruiken. Doel: hooguit 60%.
// 1) Koppelen bij spreken (situatie ↔ reactie, cultuurvragen), register (informeel ↔ formeel), hedging en literatuurbegrippen.
// 2) Zelf typen bij nuance (het woord met de juiste betekenis), met de keuzes als hint.
// 3) Heeft een leerdoel op niveau 10-12 naast meerkeuze een andere vorm, dan krijgt meerkeuze niet langer dubbel gewicht;
//    is die andere vorm koppelen (en verder niets), dan komt koppelen twee keer zo vaak als meerkeuze.
// Luisteren blijft meerkeuze: daar hoor je de tekst en kies je het antwoord; koppelen zou de tekst in beeld zetten.
// Laadt na z9-slot (daar worden de leesleerdoelen gemaakt) en past de motor niet aan: alleen eigenschappen per leerdoel.
(function(){
  const kaal=s=>enKaal(String(s==null?'':s)).replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const zonderHaken=s=>String(s).replace(/\[\[|\]\]/g,'');
  // linksVan(q) → [tekst om te meten, html om te tonen]; rEN: rechterkant is Engels
  function maakKoppel(ld,vraag,linksVan,max,rEN,apart){
    if(!ld||ld.koppel||!ld.pool) return false;
    const paren=[], l=new Set(), r=new Set();
    for(const q of ld.pool){ const [links,html]=linksVan(q)||[]; const g=kaal(q.goed);
      if(!links||!g||links.length>max[0]||g.length>max[1]) continue;
      const lk=links.toLowerCase(), rk=g.toLowerCase(); if(l.has(lk)||r.has(rk)) continue; l.add(lk); r.add(rk);
      paren.push([html, (rEN===true||/^@/.test(String(q.goed)))?E(esc(g)):esc(g)]) }
    if(paren.length<5) return false;
    // apart: situaties die op elkaar lijken (twee keer 'verband') komen nooit samen in één koppelset
    ld.koppel=(v,rng)=>{ let al=false; const set=rng.shuffle(paren).filter(p=>{ if(!apart||!apart.test(p[0])) return true; if(al) return false; al=true; return true });
      return {vraag,paren:set.slice(0,4)} }; ld.koppelParen=paren; return true;
  }
  let kp=0, ty=0;
  // 1a) spreken: welke reactie past bij welke situatie?
  // Alleen situaties (elke situatie is uniek) en cultuur (feiten). Bij 'reageren' en 'presenteren' is de vraag
  // 'welke formulering past het best?': die heeft de foute keuzes nodig, anders passen er soms twee.
  for(const ld of LDS){ if(ld.dom!=='M'||ld.niv<10||!['situaties','cultuur'].includes(ld.sub)) continue;
    const vr=ld.sub==='cultuur'?'Koppel elke vraag aan het goede antwoord.':'Koppel elke situatie aan wat je zegt.';
    if(maakKoppel(ld,vr,q=>[zonderHaken(kaal(q.vraag)),enM(String(q.vraag))],[120,90],ld.sub==='situaties')) kp++ }
  // 1b) register: informeel ↔ formeel
  if(maakKoppel(LD['W12.register'],'Koppel elke informele zin aan de formele versie.',q=>{ const m=String(q.vraag).match(/\[\[([^\]]+)\]\]/); return m?[m[1],E(esc(m[1]))]:null },[60,80],true)) kp++;
  // 1c) hedging: wat wil je zeggen ↔ de academische formulering
  if(maakKoppel(LD['G12.hedging'],'Koppel elke bedoeling aan de academische formulering.',q=>[kaal(q.vraag),esc(kaal(q.vraag))],[90,90],true,/verband/i)) kp++;
  // 1d) literatuur: beschrijving ↔ begrip, schrijver of stroming
  for(const id of ['L11.begrippen','L12.begrippen']) if(maakKoppel(LD[id],'Koppel elke beschrijving aan het goede antwoord.',q=>[kaal(q.vraag),enM(String(q.vraag))],[130,45],false)) kp++;
  // 2) nuance: zelf het woord typen, met de keuzes erbij (typGat-routine uit y9-vormen)
  const nu=LD['W12.nuance'];
  if(nu&&!nu.antw&&nu.pool&&nu.pool.every(q=>/___/.test(q.vraag))){
    nu.typGat=true; nu.antw=v=>kaal(v.goed); nu.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||nu.tag||'woord']); ty++ }
  // 3) op niveau 10-12: meerkeuze niet dubbel als er een andere vorm is
  const _vormen=vormen;
  vormen=function(ld){ const v=_vormen(ld);
    if(ld.niv>=10&&v.some(x=>x!=='mc')){ const i=v.indexOf('mc'), j=v.lastIndexOf('mc'); if(i!==j) v.splice(j,1);
      if(v.length===2&&v.includes('koppel')) v.push('koppel') }
    return v };
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__minderMcEN={koppel:kp,typen:ty};
})();
