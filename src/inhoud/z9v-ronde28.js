// ===== Kwaliteitsronde 28-12 (scan, speelronde en panel van Onderwijskwaliteit; akkoord Sander 28-12 08:12) =====
// De 80%-regel en de niveautoets blijven zoals ze zijn (Sander koos geen optie C).
(function(){
  if(typeof LDS==='undefined') return;
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/\[\[|\]\]/g,'').replace(/\s+/g,' ').trim();
  const cap=w=>w.charAt(0).toUpperCase()+w.slice(1);
  const amV=w=>typeof amENVarianten==='function'?amENVarianten(w):[];
  if(typeof AM_LOS!=='undefined'){ AM_LOS.maths='math' }

  // 1. Dictee (spelling): een hoofdletter vooraan is goed als het woord zelf geen hoofdletter heeft
  //    (Listen aan het begin van de zin). Een woord met een hoofdletter (Wednesday) blijft streng.
  //    De Amerikaanse spelling telt ook goed; de tip noemt die al (favourite, Amerikaans: favorite).
  LDS.filter(l=>l.dom==='G'&&l.sub==='spelling'&&l.lijst).forEach(ld=>{ const oud=ld.alt;
    ld.alt=v=>{ const w=String(v&&v.w||''), r=(oud?oud(v):[])||[], extra=[];
      if(w&&!/[A-Z]/.test(w)){ extra.push(cap(w)); amV(w).forEach(a=>{ extra.push(a,cap(a)) }) }
      return [...new Set(r.concat(extra))].filter(x=>x!==w) } });

  // 2. Amerikaanse spelling: overal dezelfde regel bij luisteren en woordenschat (kilometers, center, canceled, math).
  //    Niet bij de leerdoelen die juist het verschil oefenen.
  const AM_NIET=/^(W6\.britsamerikaans|W7\.spelling|G\d+\.spelling)/;
  LDS.filter(l=>(l.dom==='K'||l.dom==='W')&&typeof l.antw==='function'&&!AM_NIET.test(l.id)&&!/\.vertalen$/.test(l.id)).forEach(ld=>{ const oud=ld.alt;
    ld.alt=v=>{ const r=(oud?oud(v):[])||[]; let a=''; try{ a=String(ld.antw(v)||'') }catch(e){}
      const extra=a&&/^[a-z' -]+$/i.test(a)?amV(a):[]; return extra.length?[...new Set(r.concat(extra))]:r } });

  // 3. Groep 3-4: na een fout bij een luistervraag niet drie keer dezelfde zin
  //    ("Luister nog een keer. Het betekent: X" + "Het goede antwoord is X" + "Het betekent: X").
  LDS.filter(l=>l.niv<=2&&typeof l.opties==='function').forEach(ld=>{
    const oudO=ld.opties, oudG=ld.goedUitleg;
    ld.opties=v=>{ const o=oudO(v); const g=o.find(x=>x&&x[1]); const juist=kaal(g&&g[0]).replace(/[.!?]+$/,'').toLowerCase();
      return o.map(x=>{ if(!x||x[1]||!juist) return x; const fb=kaal(x[2]);
        return /^luister nog een keer\./i.test(fb)&&fb.toLowerCase().includes(juist)?[x[0],x[1],'Luister nog een keer.',x[3]]:x }) };
    if(oudG) ld.goedUitleg=v=>{ const t=oudG(v); const k=kaal(t).toLowerCase();
      // "Het betekent: X" of "Goed: X" herhaalt alleen het goede antwoord
      return /^(het betekent|het woord betekent|goed|het zinnetje ging over):/.test(k)&&k.split(' ').length<=10?'':t };
  });

  // 4. Hele goede zin getypt bij een zin met ___: dat is ook goed ("Where did you go on holiday?")
  function zinMetGat(vraag){ const delen=String(vraag||'').split(/<br\s*\/?>|\n/).map(kaal).filter(x=>x.includes('___'));
    if(delen.length!==1) return ''; let z=delen[0].split(/ [–-] /).find(x=>x.includes('___'))||'';
    if((z.match(/___/g)||[]).length!==1) return '';
    z=z.replace(/\s*Kies uit:.*$/i,'').replace(/^[^A-Za-z_]*(?=[A-Za-z_])/,'');
    return z.trim() }
  LDS.forEach(ld=>{ if(typeof ld.antw!=='function'||typeof ld.vraag!=='function'||ld.dom==='G'&&ld.sub==='spelling') return; const oud=ld.alt;
    ld.alt=v=>{ const r=(oud?oud(v):[])||[]; let z='', a='';
      try{ z=zinMetGat(ld.vraag(v)); a=String(ld.antw(v)||'') }catch(e){}
      if(!z||!a||/[()]/.test(a)) return r;
      // een werkwoord tussen haakjes na het gat hoort niet in de zin: He ___ (do) his homework
      const zin=z.replace(/___\s*\([^)]*\)/,'___');
      const vol=zin.replace('___',a), vol2=/^___/.test(zin)?vol.charAt(0).toUpperCase()+vol.slice(1):vol;
      return [...new Set(r.concat([vol2]))] } });
  globalThis.ZIN_MET_GAT=zinMetGat;

  // 6. Woordenschat: "to" alleen bij een werkwoord, a/an alleen bij een zelfstandig naamwoord en dan het goede lidwoord
  //    ("to guest", "an timetable" en "a excited" tellen niet meer goed)
  const anKlank=w=>/^(hour|honest|honour|heir)/i.test(w)||/^[aeiou]/i.test(w)&&!/^(uni|use|usu|eu|one|once|ewe)/i.test(w);
  LDS.filter(l=>l.dom==='W'&&/\.vertalen$/.test(l.id)&&typeof l.alt==='function').forEach(ld=>{ const oud=ld.alt;
    ld.alt=v=>{ const r=(oud(v)||[]), e=v&&v.e||{};
      let ww=false; try{ ww=typeof WOORD_IS_WERKWOORD==='function'&&(WOORD_IS_WERKWOORD(e)||WOORD_NL_WW(e)) }catch(x){}
      const w0=String(e.w||'').toLowerCase();
      // bijvoeglijk naamwoord: sterke Engelse uitgang, of een zwakke uitgang (-ed, -ing, -ish, -ic) met een Nederlandse
      // betekenis die er ook zo uitziet; swing = schommel, wing = vleugel en fish = vis blijven zo zelfstandig naamwoord
      const bet0=String(e.bet||'').split(/[,;(]/)[0].trim().toLowerCase();
      const nlBnw=/(ig|lijk|isch|baar|loos|zaam|ief|eus|end|d|t|en|lands)$/.test(bet0)&&!/\d/.test(String(e.bet||''))||/^(saai|moe|bang|gul|duur|druk|ruim|vol)$/.test(bet0);
      let bnw=(/(ful|ous|ive|able|ible|less)$/.test(w0)&&!/(table|cable)$/.test(w0)||/(ed|ic|ish|ing)$/.test(w0)&&nlBnw)&&!/(thing|ring|ceiling|building|meeting|evening|morning|painting|wedding)$/.test(w0)&&!/(music|traffic|topic|clinic|picnic|republic|public|attic)$/.test(w0);
      try{ if(typeof WOORD_GEEN_MV!=='undefined'&&WOORD_GEEN_MV.test(w0)&&!/^(today|tomorrow|money|homework|advice|furniture|luggage|rubbish|research|evidence|weather|information|music|news|traffic|left|right|science|maths|history|geography|football|summer|autumn|winter|spring|sleep|heat|thunder|lightning|snow|rain|fur|hair|health|knowledge|equipment|accommodation|change|live|enter|second|third|first|welfare|unemployment|pollution|tolerance|surveillance|legislation)$/.test(w0)) bnw=true }catch(x){}
      return r.filter(x=>{ const m=String(x).match(/^(to|a|an|the) (.+)$/i); if(!m) return true;
        // staat het woord zelf al met to of een lidwoord in de lijst, dan laten we het staan
        if(new RegExp('^'+m[1]+' ','i').test(String(e.w||''))) return true;
        if(m[1].toLowerCase()==='to') return ww;
        if(ww||bnw) return false;
        if(m[1].toLowerCase()==='the') return true;
        return (m[1].toLowerCase()==='an')===anKlank(m[2]) }) } });

  // 5. Andere uitleg moet echt anders zijn dan de regel boven de vraag: nog een uitgewerkt voorbeeld van hetzelfde leerdoel
  const woorden=s=>new Set(kaal(s).toLowerCase().split(/[^a-zà-ÿ']+/).filter(w=>w.length>2));
  function lijktOp(a,b){ const A=woorden(a), B=woorden(b); if(!A.size||!B.size) return false; let n=0; A.forEach(w=>{ if(B.has(w)) n++ });
    return n/Math.min(A.size,B.size)>=0.6 }
  function voorbeeld(ld,v){
    // leesvragen gaan over een tekst die het kind niet ziet: geen los voorbeeld
    if(ld.dom==='L'&&/woordlezen/.test(ld.id)) return 'Lees het woord of zinnetje nog een keer, woord voor woord. Welke woorden ken je al? Kijk dan welk antwoord daarbij past.';
    if(ld.dom==='L') return /citeren/.test(ld.id)?'Zoek eerst in de tekst de zin met het antwoord. Lees hem nog een keer. Neem dan precies de eerste twee woorden van die zin over.'
      :'Zoek in de tekst de zin waar de vraag over gaat. Lees die zin en de zinnen ervoor en erna nog een keer. Welk antwoord zegt hetzelfde, maar in andere woorden?';
    let seed=0; const s=JSON.stringify(v||{}); for(let i=0;i<s.length;i++) seed=(seed*31+s.charCodeAt(i))>>>0;
    for(let p=1;p<=6;p++){ let it=null; try{ it=maakItem(ld.id,{seed:seed+p,trede:3,vorm:'mc'}) }catch(e){} if(!it||!it.v) continue;
      if(JSON.stringify(it.v)===s) continue;
      const g=(it.opties||[]).find(o=>o.goed); let ant=g?g.t:''; try{ if(!ant&&ld.antw) ant=ld.antw(it.v) }catch(e){}
      // zinsbouw (delen in volgorde): laat de hele goede zin zien
      if(Array.isArray(it.v.delen)&&it.v.delen.length>1){ let z=it.v.delen.join(' '); if(!/[.?!]$/.test(z)) z+='.';
        return 'Nog een voorbeeld:<br><b>'+(typeof E==='function'?E(esc(z)):esc(z))+'</b>' }
      let q=String(it.vraag||'').split(/<br\s*\/?>/).map(x=>x.trim()).filter(Boolean); const q0=q.slice();
      // de opdrachtregel ("Kies het goede woord.") laten we weg: alleen de zin of het woord zelf
      if(q.length>1) q=q.filter(x=>!/^(🎧|💡)/.test(kaal(x))&&!/[?]$/.test(kaal(x))||/___/.test(x));
      let zin=q.find(x=>x.includes('___')||x.includes('gat'))||q[q.length-1]||'';
      // luistervraag: laat zien wat je hoorde
      if(it.dictee&&(!kaal(zin)||/^🎧/.test(kaal(zin))||/^luister/i.test(kaal(zin)))) zin=typeof E==='function'?E(esc(String(it.dictee))):esc(String(it.dictee));
      if(!kaal(ant)) continue;
      // alleen een opdracht (Kies a of an. Welke is goed?): dan alleen het goede antwoord
      if(q.every(x=>kaal(x)===kaal(ld.opdracht)||/goed\?$/i.test(kaal(x))||/^(kies|welke|tik)\b/i.test(kaal(x)))) zin='';
      // luistervraag zonder zin in de vraag: de zin die je hoorde (Where do you live? → Je zegt waar je woont.)
      if((!kaal(zin)||/^🎧/.test(kaal(zin)))&&it.v.zin&&typeof it.v.zin==='string') zin=typeof E==='function'?E(esc(it.v.zin)):esc(it.v.zin);
      // kennisvraag: de vraag zelf hoort erbij (Wat is een kilt? → een geruite rok)
      if(!kaal(zin)||/^🎧/.test(kaal(zin))){ const vr=q0.filter(x=>/[?]$/.test(kaal(x))&&!/^(🎧|💡)/.test(kaal(x))&&kaal(x)!==kaal(ld.opdracht)&&!/goed\?$/i.test(kaal(x))&&!/^(kies|welke|tik)\b/i.test(kaal(x))).pop(); zin=vr||'' }
      // zonder zin of vraag is alleen een heel goed zinnetje een voorbeeld (The sun is hot.); een los antwoord (New York) zegt niets
      if(!kaal(zin)){ const k=kaal(ant); if(k.split(' ').length>=3&&/[.?!]$/.test(k)||/^(a|an|one) /i.test(k)&&/,/.test(k)) return 'Nog een voorbeeld: <b>'+String(ant).replace(/^((?:<[^>]+>)*)([a-z])/,(m,p,c)=>p+c.toUpperCase())+'</b>'; continue }
      const gat='<span class="gat"></span>';
      zin=zin.includes(gat)?zin.replace(gat,'<b>'+ant+'</b>'):zin.includes('___')?zin.replace('___','<b>'+ant+'</b>'):zin+'<br>→ <b>'+ant+'</b>';
      if(kaal(zin).split(' ').length>40) continue;
      let gu=''; try{ gu=ld.goedUitleg?ld.goedUitleg(it.v)||'':'' }catch(e){}
      if(gu&&(lijktOp(gu,ld.uitleg)||kaal(gu).split(' ').length>20)) gu='';
      return 'Nog een voorbeeld:<br>'+zin+(gu?'<br>'+gu:'') }
    return null }
  // a/an: de regel staat al boven de vraag; de andere uitleg gaat over de klank
  if(LD['G3.aan']) LD['G3.aan'].anders=()=>enM('Luister naar de klank, niet naar de letter. [[an hour]]: de h hoor je niet. [[a uniform]]: je hoort eerst "joe".');
  LDS.forEach(ld=>{ if(ld.dom==='K'&&!ld.antw||ld.id==='G3.aan') return; const oud=ld.anders;
    if(oud){
      // eigen andere uitleg die bijna gelijk is aan de regel: vervangen door een voorbeeld
      ld.anders=v=>{ const a=oud(v); const t=a==null?'':typeof a==='string'?a:a.tekst; if(t&&!lijktOp(t,ld.uitleg)) return a; return voorbeeld(ld,v)||a };
      return }
    ld.anders=v=>voorbeeld(ld,v)||ld.uitleg });
})();
