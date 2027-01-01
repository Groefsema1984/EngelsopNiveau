// ===== Kwaliteitscontrole 1-1-2027: goede antwoorden die fout telden =====
// Bij typen in de werkwoord-leerdoelen telt de volle vorm net zo goed als de korte (had not said = hadn't said),
// en andersom (would've, 's working). G5.ontkennen en G4.can vragen bewust de korte vorm. Bij de voorwaardelijke
// zinnen tellen could en might ook goed, tenzij een foute keuze zelf could of might is.
(function(){
  const kaal=s=>String(s==null?'':s).replace(/^@/,'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const NT={"won't":'will not',"can't":'cannot',"shan't":'shall not'};
  const KORT={is:"'s",has:"'s",are:"'re",am:"'m",have:"'ve",would:"'d",had:"'d",will:"'ll"};
  function vormen(g,v){ const uit=new Set(); const zet=t=>{ if(t&&t!==g) uit.add(t) };
    // korte vorm -> volle vorm
    zet(g.replace(/\b(\w+)n't\b/gi,(m,w)=>{ const l=m.toLowerCase(); if(NT[l]) return NT[l]; return w+' not' }));
    if(/\bcan't\b/i.test(g)) zet(g.replace(/\bcan't\b/gi,'can not'));
    zet(g.replace(/(^|\s)'ve\b/,'$1have').replace(/^'ve/,'have'));
    // volle vorm -> korte vorm (alleen vooraan, direct na het onderwerp dat in de zin staat)
    const m=g.match(/^(is|has|are|am|have|would|had|will)\s+(.+)$/i); if(m&&/\b(I|you|he|she|it|we|they|[A-Z][a-z]+)\s+___/.test(String(v.vraag||''))) zet(KORT[m[1].toLowerCase()]+' '+m[2]);
    zet(g.replace(/\bwould have\b/i,"would've"));
    return [...uit] }
  const fouten=v=>(Array.isArray(v.fout)?v.fout:[]).map(f=>kaal(Array.isArray(f)?f[0]:f).toLowerCase());
  for(const ld of LDS){ if(!/^G\d/.test(ld.id)||/^G5\.ontkennen$|^G4\.can$/.test(ld.id)) continue;
    const oud=ld.alt; ld.alt=function(v){ const r=(oud?oud.call(this,v):[])||[]; if(!v||typeof v.goed!=='string'||!/___/.test(String(v.vraag||''))) return r; const g=kaal(v.goed); if(!g) return r;
      const fs=fouten(v), extra=vormen(g,v);
      if(/^G1[01]\.(conditionals|third)$/.test(ld.id)&&/\bwould\b/i.test(g)&&!fs.some(f=>/\b(could|might)\b/.test(f))) ['could','might'].forEach(w=>extra.push(g.replace(/\bwould\b/i,w)));
      extra.forEach(x=>{ if(!fs.includes(x.toLowerCase())&&!r.includes(x)) r.push(x) }); return r } }
})();
// woordenschat: volledige of andere goede vorm van het woord (kwaliteitscontrole 1-1-2027)
if(typeof WOORD_EXTRA!=='undefined'){ WOORD_EXTRA.push(['maths','wiskunde',['mathematics']],['mitigate','verzachten',['minimise','minimize']],['degree','graad',['diploma']]) }
// ook bij "vul het woord aan" (context): dezelfde extra goede woorden
(function(){ if(typeof LDS==='undefined'||typeof woordExtra!=='function') return;
  LDS.filter(l=>l.dom==='W'&&/\.context$/.test(l.id)&&typeof l.alt==='function').forEach(ld=>{ const oud=ld.alt;
    ld.alt=v=>{ const e=v&&v.e||{}, w=String(e.w||''), suf=(String(e.zin||'').match(/~([a-z]+)/)||[])[1]||'';
      // de eerste letter staat er al: ook de rest van het woord telt, ook bij 3 letters en bij de vervoegde vorm (cored bij s…d)
      const rest=w.length>=3&&!/\s/.test(w)?[w.slice(1)].concat(suf?[(w+suf).slice(1)]:[]):[];
      return [...new Set((oud(v)||[]).concat(woordExtra(e.w,e.bet),rest))] } }) })();
// synoniem typen (kwaliteitscontrole 1-1-2027): een ander echt synoniem dat bij het patroon past (zelfde beginletter, zelfde lengte), telt ook goed
const SYN_TYP_EXTRA={assume:['suppose','presume','surmise']};
(function(){ if(typeof LDS==='undefined') return;
  LDS.filter(l=>l.typRel).forEach(ld=>{ const oud=ld.alt;
    ld.alt=v=>{ const r=(oud?oud(v):[])||[]; if(!v||!v.e||v.soort!=='syn') return r; const g=String(v.e.syn||''), w=v.e.w;
      const past=x=>x&&x!==g&&x[0]===g[0]&&x.replace(/ /g,'').length===g.replace(/ /g,'').length;
      const kand=[...(typeof synVan==='function'?synVan(w):[])].concat(SYN_TYP_EXTRA[w]||[]);
      return [...new Set(r.concat(kand.filter(past)))] } }) })();
// hele goede zin getypt bij een open plek die pas in de vraag van het item staat (luistergat, K5-K8): ook goed (kwaliteitscontrole 1-1-2027)
(function(){ if(typeof LDS==='undefined'||typeof maakItem!=='function') return;
  const ZG=new WeakMap();
  LDS.forEach(ld=>{ if(typeof ld.antw!=='function') return; const oud=ld.alt;
    ld.alt=v=>{ const r=(oud?oud(v):[])||[]; const z=v&&typeof v==='object'?ZG.get(v):null; return z?[...new Set(r.concat(z))]:r } });
  const _mi=maakItem;
  maakItem=function(id,opt){ const it=_mi.apply(this,arguments);
    try{ if(it&&it.vorm==='open'&&it.v&&typeof it.v==='object'&&typeof ZIN_MET_GAT==='function'){ const a=String(it.antw||''), z=ZIN_MET_GAT(it.vraag);
      if(z&&a&&!/[()]/.test(a)&&!/\(/.test(z)){
        // bij een omzetting (zin → ___) is alleen de tweede zin het antwoord: The teacher told us not to be late.
        const delen=[z].concat(z.includes('→')?[z.split('→').pop().trim()]:[]).filter(x=>x.includes('___'));
        ZG.set(it.v,delen.map(d=>{ const vol=d.replace('___',a); return /^___/.test(d)?vol.charAt(0).toUpperCase()+vol.slice(1):vol })) } } }catch(e){}
    return it };
})();
// bekende verwisselingen van twee echte woorden: een eigen uitleg in plaats van "Kijk letter voor letter" (kwaliteitscontrole 1-1-2027)
const VERWISSEL_EN={
  where:{were:'Were betekent waren. Waar is where, met een h.',wear:'Wear betekent dragen (kleren). Waar is where.'},
  were:{where:'Where betekent waar. Waren is were, zonder h.'},
  whose:{"who's":"Who's is who is. Van wie is whose."},
  "who's":{whose:"Whose betekent van wie. Who is kort je af als who's."}
};
(function(){ if(typeof LDS==='undefined') return;
  LDS.filter(l=>l.dom==='G'&&typeof l.antw==='function').forEach(ld=>{ const oud=ld.fouten;
    ld.fouten=v=>{ const r=(oud?oud(v):[])||[]; let a=''; try{ a=String(ld.antw(v)||'').toLowerCase().trim() }catch(e){}
      const m=VERWISSEL_EN[a]; if(!m) return r;
      const extra=Object.keys(m).filter(w=>!r.some(f=>String(f[0]).toLowerCase()===w)).map(w=>[w,m[w],'woord']);
      return r.concat(extra) } }) })();
// koppelen waarbij alle zinnen rechts gelijk zijn op één woord na: dan zoek je alleen dat woord terug en oefen je de spreekvaardigheid niet
// (kwaliteitscontrole 1-1-2027). Deze leerdoelen houden meerkeuze en volgorde.
(function(){ if(typeof LD==='undefined') return; ['M10.klagen','M11.vragen','M12.verduidelijking'].forEach(id=>{ if(LD[id]) delete LD[id].koppel }) })();
// de uitleg past bij de vorm die het kind krijgt (kwaliteitscontrole 1-1-2027): bij letters op volgorde staat de eerste letter er niet,
// bij meerkeuze typ je niets
(function(){ if(typeof LDS==='undefined') return;
  const VORM_UITLEG={
    volgorde:'Lees de hele Engelse zin. Welk woord past op de open plek? De letters van dat woord staan er al, alleen door elkaar.',
    mc:'Lees de hele Engelse zin. Welk woord past op de open plek? Zoek het woord dat je kent en streep de andere weg.'};
  LDS.filter(l=>l.dom==='W'&&/\.context$/.test(l.id)&&typeof l.uitleg==='string').forEach(ld=>{ const basis=ld.uitleg;
    Object.defineProperty(ld,'uitleg',{configurable:true,enumerable:true,
      get(){ let it=null; try{ it=typeof Q!=='undefined'&&Q?Q.it:null }catch(e){} return it&&it.ld===ld.id&&VORM_UITLEG[it.vorm]||basis },
      set(x){ /* vaste tekst: niet overschrijven */ }}) }) })();
// geen foto's van images.unsplash.com meer in de paginakoppen: geen verzoek naar buiten, en de CSP staat Unsplash niet meer toe
// (kwaliteitscontrole 1-1-2027, keuring 16). De koppen houden hun eigen achtergrondkleur.
(function(){ try{ if(typeof FOTO==='object'&&FOTO) Object.keys(FOTO).forEach(k=>{ delete FOTO[k] }) }catch(e){} })();
