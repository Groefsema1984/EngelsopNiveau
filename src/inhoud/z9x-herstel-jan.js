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
    ld.alt=v=>{ const e=v&&v.e||{}; return [...new Set((oud(v)||[]).concat(woordExtra(e.w,e.bet)))] } }) })();
