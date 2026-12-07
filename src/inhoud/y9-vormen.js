// ===== Meer vraagvormen (standaardroutine Op Niveau, 3-12-2026) =====
// Onderzoek naar toetsend leren: gemengde vormen werken het best, en wat een kind later zelf moet schrijven
// (grammaticavormen, meervoud, vaste combinaties) oefent het ook door het zelf te typen.
// 1) Zelf typen: grammaticavragen met een open plek (___). De mogelijke antwoorden staan erbij als hint, omdat
//    er buiten de opties soms nog een goed antwoord is (who/that). Spelling telt mee, zoals bij een toets Engels.
// 2) Zin verbeteren: bij "Welke zin is goed?" ziet de leerling een foute zin en typt hem goed over. Pas vanaf Niveau 7
//    (brugklas) en niet in de dyslexiemodus: jonge en dyslectische leerlingen onthouden een fout woordbeeld soms juist.
// 3) Koppelen: valse vrienden, idioom, Brits/Amerikaans en synoniemen/tegenstellingen.
// Gesprekssituaties (spreken), lezen en luisteren blijven meerkeuze: daar kies je de passende reactie of het antwoord uit een tekst.
(function(){
  const kaal=s=>enKaal(String(s==null?'':s)).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const kortWoord=g=>{ const t=kaal(g); return t.length>0&&t.length<=25&&t.split(' ').length<=3&&!/[.?!]$/.test(t) };
  const SAMEN=[["There is","There's"],["do not","don't"],["does not","doesn't"],["did not","didn't"],["must not","mustn't"],["is not","isn't"],["are not","aren't"],["was not","wasn't"],["were not","weren't"],["have not","haven't"],["has not","hasn't"],["will not","won't"],["cannot","can't"],["would not","wouldn't"]];
  const varianten=g=>{ const o=[]; SAMEN.forEach(([a,b])=>{ if(g.includes(a)) o.push(g.replace(a,b)); if(g.includes(b)) o.push(g.replace(b,a)) }); return o };
  const lev=(a,b)=>{ if(Math.abs(a.length-b.length)>6) return 99; const d=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){ let p=d[0]; d[0]=i; for(let j=1;j<=b.length;j++){ const t=d[j]; d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t } } return d[b.length] };
  const gatOk=(ld,q)=>/___/.test(q.vraag)&&kortWoord(q.goed)&&q.fout.length>=1&&q.fout.every(f=>kortWoord(f[0]))&&(ld.dom==='G'||ld.sub==='collocaties'||ld.sub==='valkuilen'||ld.sub==='nuance');
  const ZIN_VRAAG=/^Welke? (zin )?is (goed|correct)\??$/i;
  const bijnaZin=v=>{ const g=kaal(v.goed); let best=null, bd=5; v.fout.forEach(f=>{ const t=kaal(f[0]); const d=lev(t,g); if(d>0&&d<bd){ bd=d; best=t } }); return best };
  const term=q=>{ const s=String(q.vraag); const b=s.match(/<b>([^<]{2,60})<\/b>/)||s.match(/\[\[([^\]]{2,60})\]\]/); return b?b[1].trim():'' };
  const BETEKENIS=/\bWat (betekent|bedoelt|zegt een)\b|^@.*<b>/i;
  let open=0, verb=0, kp=0;
  for(const ld of LDS){
    const pool=ld.pool; if(!pool||!pool.length||['L','K','M'].includes(ld.dom)||ld.antw) continue;
    // 1) zelf typen bij een open plek
    const ok=pool.filter(q=>gatOk(ld,q));
    if(ld.niv>=3&&ok.length>=4&&ok.length>=pool.length/2){
      ld.typGat=true; ld.openOk=v=>gatOk(ld,v);
      ld.antw=v=>kaal(v.goed); ld.alt=v=>varianten(kaal(v.goed));
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']);
      open++; continue;
    }
    // 2) zin verbeteren
    const zin=pool.filter(q=>ZIN_VRAAG.test(kaal(q.vraag))&&kaal(q.goed).length<=90&&bijnaZin(q));
    if(ld.niv>=7&&zin.length>=4&&zin.length>=pool.length/2){
      ld.verbeter=true; ld.hoofd=true; ld.leesteken=true;
      ld.openOk=v=>ZIN_VRAAG.test(kaal(v.vraag))&&!!bijnaZin(v);
      ld.antw=v=>kaal(v.goed); ld.alt=v=>varianten(kaal(v.goed));
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'Deze zin is nog niet goed. Kijk naar de woordvolgorde en de spelling.',f[2]||ld.tag||'']);
      verb++; continue;
    }
    // 3) koppelen
    if(ld.koppel) continue;
    const paren=[], links=new Set(), rechts=new Set();
    pool.forEach(q=>{ const t=term(q), g=kaal(q.goed); if(!t||!g||g.length>50||/___/.test(q.vraag)||!BETEKENIS.test(String(q.vraag))) return;
      const lk=t.toLowerCase(), rk=g.toLowerCase(); if(links.has(lk)||rechts.has(rk)) return; links.add(lk); rechts.add(rk);
      paren.push([E(esc(t)),/^@/.test(q.goed)?E(esc(g)):esc(g)]) });
    if(paren.length>=5){ ld.koppel=(v,r)=>({vraag:'Koppel wat bij elkaar hoort.',paren:r.shuffle(paren).slice(0,4)}); kp++ }
  }
  // synoniemen en tegenstellingen: koppelen met de woordenlijst van het thema (verzameld uit de generator)
  for(const ld of LDS){ if(ld.sub!=='relaties'||ld.koppel||!/\.relaties$/.test(ld.id)) continue;
    const syn=new Map(), teg=new Map();
    for(let s=1;s<=400;s++){ let v; try{ v=ld.gen(RNG(s*31+7)) }catch(e){ break } if(!v||!v.e) break;
      if(v.e.syn&&!syn.has(v.e.w)) syn.set(v.e.w,v.e.syn); if(v.e.teg&&!teg.has(v.e.w)) teg.set(v.e.w,v.e.teg) }
    const uniek=m=>{ const r=new Set(), out=[]; m.forEach((b,w)=>{ const k=b.toLowerCase(); if(!r.has(k)&&!m.has(b)){ r.add(k); out.push([E(esc(w)),E(esc(b))]) } }); return out };
    const ps=uniek(syn), pt=uniek(teg);
    if(ps.length>=5) ld.koppel=(v,r)=>({vraag:'Koppel elk woord aan een woord dat (bijna) hetzelfde betekent.',paren:r.shuffle(ps).slice(0,4)});
    else if(pt.length>=5) ld.koppel=(v,r)=>({vraag:'Koppel elk woord aan het tegenovergestelde.',paren:r.shuffle(pt).slice(0,4)});
    if(ld.koppel) kp++ }
  // open vorm bij een vraag die er niet geschikt voor is → meerkeuze met hetzelfde zaadje; hint en foute zin in beeld
  const _maakItemVorm=maakItem;
  maakItem=function(id,opt={}){ let it=_maakItemVorm(id,opt); const ld=LD[id];
    if(ld&&ld.openOk&&(it.vorm==='open'||it.vorm==='faded2')&&(!ld.openOk(it.v)||(ld.verbeter&&typeof leesSteun==='function'&&leesSteun()))) it=_maakItemVorm(id,Object.assign({},opt,{seed:it.seed,vorm:'mc'}));
    if(ld&&ld.typGat&&it.vorm==='open'){ const keus=[kaal(it.v.goed)].concat(it.v.fout.map(f=>kaal(f[0]))).sort((a,b)=>a.localeCompare(b,'en'));
      it.vraag=`Typ het goede antwoord.<br>${String(it.vraag).replace(/^Kies [^<]*<br>/,'')}<br><i>Kies uit: ${keus.map(k=>E(esc(k))).join(' · ')}</i>` }
    if(ld&&ld.verbeter&&it.vorm==='open') it.vraag=`Deze zin bevat een fout. Typ de zin goed over.<span class="breedvak"></span><br><i>${E(esc(bijnaZin(it.v)))}</i>`;
    return it };
})();
