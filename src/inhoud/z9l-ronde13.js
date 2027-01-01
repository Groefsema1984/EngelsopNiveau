// ===== Verbeterronde 13 (14-12-2026, akkoord Sander) =====
// 1) Luisterberichten en -gesprekken K3-K12 (h12-luisteren.js): is het antwoord kort (een getal, een gate, een spoor,
//    een dag), dan typ je het zelf in plaats van te kiezen. Bij langere antwoorden blijft het meerkeuze.
// 2) M5-M12 cultuur: ook koppelen (vraag aan antwoord).
// 3) L3.woordlezen: uitleg bij elke foute keuze.
// Past de gedeelde motor niet aan: alleen eigenschappen per leerdoel en een omhulsel om maakItem.
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
  const DAG={maandag:'monday',dinsdag:'tuesday',woensdag:'wednesday',donderdag:'thursday',vrijdag:'friday',zaterdag:'saturday',zondag:'sunday'};
  // kort antwoord → {a: wat je typt, soort, ook: andere goede vormen}
  const kort=goed=>{ const g=kaal(goed); let m;
    if(m=g.match(/^(?:om )?(\d+)( pond| pence| euro| weken| dagen| minuten| uur| jaar| kilometer| meter| keer| boeken| procent)?$/)) return {a:m[1],soort:'getal',ook:[g].concat(m[2]===' pence'?[m[1]+'p',m[1]+' p']:m[2]===' pond'?['£'+m[1],m[1]+' pounds']:[])};
    if(m=g.match(/^(gate|spoor|gangpad) (\d+)$/)) return {a:m[2],soort:'getal',ook:[g]};
    if(m=g.match(/^(?:op )?(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)$/)) return {a:m[1],soort:'dag',ook:[g,DAG[m[1]]]};
    return null };
  const OPEN13=new Set();
  for(const ld of LDS){
    if(!/^K\d+\.(bericht|gesprek)$/.test(ld.id)||ld.antw||!ld.pool) continue;
    if(ld.pool.filter(p=>kort(p.goed)).length<6) continue;   // te weinig korte antwoorden: blijft meerkeuze
    if(ld.niv<=4&&ld.pool.some(p=>{ const k=kort(p.goed); return k&&k.soort==='dag' })) continue; // groep 5-6: geen dagen spellen
    ld.antw=v=>{ const k=kort(v.goed); return k?k.a:kaal(v.goed) };
    // keuring 16 (25-12): bij een dag telt ook 'on Sunday', en de kale dag (het getoonde antwoord is 'zondag (Sunday)')
    ld.alt=v=>{ const k=kort(v.goed); return k?k.ook.concat(k.soort==='dag'?[k.a,'on '+DAG[k.a],'next '+DAG[k.a],'this '+DAG[k.a],'on '+DAG[k.a]+' next week','next week '+DAG[k.a],'volgende '+k.a,'aanstaande '+k.a,'deze '+k.a,'komende '+k.a,'volgende week '+k.a,'op '+k.a]:[]):[] };
    ld.fouten=v=>v.fout.map(f=>{ const k=kort(f[0]); return k?[k.a,f[1]||'Luister nog een keer.',f[2]||'luisteren']:null }).filter(Boolean);
    OPEN13.add(ld.id);
  }
  // M5-M12 cultuur: koppel vier vragen aan hun antwoord (naast meerkeuze). Alleen korte antwoorden (max 6 woorden),
  // en nooit twee keer hetzelfde antwoord of dezelfde vraag in één opgave.
  for(const ld of LDS){
    if(ld.dom!=='M'||ld.niv<5||!/\.cultuur$/.test(ld.id)||ld.koppel||!ld.pool) continue;
    const gezienL=new Set(), gezienR=new Set(), paren=[];
    ld.pool.forEach(q=>{ const a=kaal(q.vraag), b=kaal(q.goed); if(!a||!b||b.split(/\s+/).length>6||gezienL.has(a)||gezienR.has(b.toLowerCase())) return;
      gezienL.add(a); gezienR.add(b.toLowerCase()); paren.push([enM(q.vraag),enM(q.goed),a]) });
    if(paren.length<6) continue;
    ld.koppel=(v,r)=>{ const nu=paren.find(p=>p[2]===kaal(v&&v.vraag)); const rest=r.shuffle(paren.filter(p=>p!==nu)).slice(0,nu?3:4);
      return {vraag:'Koppel elke vraag aan het goede antwoord.',paren:r.shuffle((nu?[nu]:[]).concat(rest)).map(p=>[p[0],p[1]])} };
  }
  // L3.woordlezen: foute keuze zonder uitleg krijgt uitleg met de zin zelf
  const ZONDER=new Set(LDS.filter(l=>l.dom==='L'&&/\.woordlezen$/.test(l.id)).map(l=>l.id));
  const _maakItem13=maakItem;
  maakItem=function(id,opt={}){
    let it=_maakItem13(id,opt);
    if(!it) return it;
    if(OPEN13.has(id)&&it.vorm==='open'){
      const k=kort(it.v&&it.v.goed);
      if(!k) return _maakItem13(id,Object.assign({},opt,{vorm:'mc'}));   // lang antwoord: meerkeuze met hetzelfde zaadje
      it.vraag+=k.soort==='getal'?'<br><i>Typ alleen het getal.</i>':'<br><i>Typ de dag, in het Nederlands of in het Engels.</i>';
      // keuring 16 (25-12): Nederlands en Engels mogen allebei, dus het getoonde antwoord noemt ze ook allebei
      if(k.soort==='dag') it.antw=k.a+' ('+DAG[k.a].charAt(0).toUpperCase()+DAG[k.a].slice(1)+')';
    }
    if(ZONDER.has(id)&&it.vorm==='mc'&&it.opties&&it.v&&it.v.q){
      const m=String(it.v.q.vraag).match(/\[\[(.+?)\]\]/);
      if(m) it.opties.forEach(o=>{ if(!o.goed&&!o.fb) o.fb=`Lees het nog eens woord voor woord: ${E(esc(m[1]))}${/[.!?]$/.test(m[1])?'':'.'} Welk antwoord past daar precies bij?` });
    }
    return it };
})();
