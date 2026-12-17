// ===== Verbeterronde 14 (14-12-2026, keuze Sander "V1 en V4 nu") =====
// V1. Luisteren naar informatie, bedoeling, opdrachten en gesprekken (niveau 5-12): naast meerkeuze een tweede vorm
//     "luister en vul aan". Je hoort de zin en typt het woord dat op de open plek hoort. De antwoorden van deze
//     leerdoelen zijn bijna nooit één kort woord (ze vragen naar de bedoeling of de hoofdzaak), dus kernwoord typen
//     uit het advies werkt hier niet; het ontbrekende woord uit de zin wel. Bij een lange tekst blijft het meerkeuze.
// V4. Niveau 4: spreektaken ook in volgorde zetten (zie onder).
// Past de gedeelde motor niet aan: alleen eigenschappen per leerdoel en een omhulsel om maakItem.
(function(){
  const STOP=new Set(('about above after again also always another anyone anything around because been before being below between both '+
    'came come could does doing done down during each else even ever every from have having here into just know like made make many '+
    'more most much must never next only other over really said same should some something still such take than that their them then '+
    'there these they thing think this those through very want were what when where which while will with would your yours you\'re '+
    'going gonna today tomorrow please thank thanks sorry okay yeah well right sure').split(' '));
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  // checkronde 17-12: geen getal of rangtelwoord als open plek ("thirtieth" typ je liever als 30th; dat zou fout tellen)
  const GETALWOORD=/^(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|[a-z]+teen|[a-z]+ty|first|second|third|hundred|thousand|million|(four|fif|six|seven|eigh|nin|ten|eleven|twelf|[a-z]+teen|[a-z]+tie|hundred|thousand)th)$/;
  // het woord voor de open plek: het langste gewone woord (4-12 letters) dat maar één keer in de zin staat
  const gatVan=zin=>{ const w=kaal(zin).split(/\s+/).map(x=>x.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g,''));
    const kand=w.filter(x=>/^[a-z]{4,12}$/.test(x)&&!STOP.has(x)&&!GETALWOORD.test(x)&&w.filter(y=>y.toLowerCase()===x).length===1);
    if(!kand.length) return null; return kand.slice().sort((a,b)=>b.length-a.length||w.indexOf(a)-w.indexOf(b))[0] };
  const bruikbaar=p=>p&&p.zin&&(()=>{ const n=kaal(p.zin).split(/\s+/).length; return n>=5&&n<=30 })()&&!/["“”]/.test(p.zin)&&gatVan(p.zin);
  const VUL=new Set();
  for(const ld of LDS){
    if(ld.dom!=='K'||ld.niv<5||!ld.pool||ld.antw||/(gatdictee|strategie|bedoeling)$/.test(ld.id)) continue;   // checkronde 17-12: bedoeling niet als invulwoord (toetst dan geen bedoeling)
    if(ld.pool.filter(bruikbaar).length<ld.pool.length/2) continue;   // vooral lange teksten: blijft meerkeuze
    ld.antw=v=>(bruikbaar(v)&&gatVan(v.zin))||'';
    VUL.add(ld.id);
  }
  // V4. Niveau 4 meer marge: spreektaken en situaties (M4) krijgen naast koppelen ook "zet je antwoord in volgorde".
  // Korte antwoorden (minder dan 3 woorden) blijven meerkeuze (via jongVolg in z9e-jong.js).
  const kaalAntw=s=>kaal(s).replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&amp;/g,'&');
  for(const ld of LDS){
    if(ld.dom!=='M'||ld.niv!==4||ld.volg||!ld.opties||!ld.pool||!/\.(situaties|bestellen|weg|winkel)$/.test(ld.id)) continue;
    const goedVan=v=>{ const g=ld.opties(Object.assign({},v)).find(o=>o[1]); return g?g[0]:'' };
    const lang=v=>kaalAntw(goedVan(v)).split(/\s+/).length>=3;
    if(ld.pool.filter(lang).length<ld.pool.length/2) continue;
    ld.volg=v=>lang(v)?volgAntwoordEN(typeof ld.vraag==='function'?ld.vraag(v):String(ld.vraag||''),goedVan(v)):{vraag:'',delen:[]};
    ld.jongVolg=true;
  }
  const _maakItem14=maakItem;
  maakItem=function(id,opt={}){
    const it=_maakItem14(id,opt);
    if(!it||!VUL.has(id)||it.vorm!=='open') return it;
    const w=bruikbaar(it.v)&&gatVan(it.v.zin);
    if(!w) return _maakItem14(id,Object.assign({},opt,{vorm:'mc'}));   // geen goede open plek: meerkeuze met hetzelfde zaadje
    const gat=kaal(it.v.zin).replace(new RegExp('\\b'+w+'\\b'),'___');
    it.vraag=`🎧 Luister naar de zin. Welk woord hoort op de open plek?<br>${E(esc(gat))}`;
    it.antw=w;
    return it };
})();
