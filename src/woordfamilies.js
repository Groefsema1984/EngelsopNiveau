// ===== Woordenschat: woordfamilies, woordenschatmeter en de teller "Jouw woordenschat" (verbeterronde 4, 11-12-2026) =====
// Woordfamilies (src/inhoud/h4-woordfamilies.js): welke vorm past in de zin? decide, decision of decisive. Examenteksten vragen
// steeds vaker naar afleidingen; wie de familie kent, kent met één woord er drie of vier (Nation 2006, Schmitt & Zimmerman 2002).
// Woordenschatmeter: 40 woorden (8 per band A1 tot C1), ongeveer 5 minuten. Geeft een schatting "je kent ± N woorden" en zet
// de woordtrainer op de band waar je nog woorden mist. Opslag alleen getallen: S.wtMeter = {n, band, d, b:{A1:..}}.
// Woordfamilies: S.wf = {kernwoord:[keer goed, keer gedaan]}. Geen namen, alleen woorden en getallen.
const WF_SOORT={ww:'werkwoord',zn:'zelfstandig naamwoord',bn:'bijvoeglijk naamwoord',bw:'bijwoord'};
const wfSoort=s=>String(s||'').split(/\s*,\s*/).map(x=>WF_SOORT[x]||x).join(' of ');
const WT_BANDEN=['A1','A2','B1','B2','C1'];
const WT_BAND_NIV={A1:6,A2:9,B1:10,B2:11,C1:12};
// examendoel per niveau: zoveel woorden heb je nodig om examenteksten op je niveau te lezen (Nation 2006; Laufer & Ravenhorst-Kalovski 2010)
const wtDoel=niv=>niv<=6?600:niv<=9?1500:niv===10?2000:niv===11?3000:3500;
const wtDoelNaam=niv=>niv<=6?'eind groep 8':niv<=9?'eind onderbouw':niv===10?'examen vmbo-gt':niv===11?'examen havo':'examen vwo';

// ---------- frequentiebanden: hoeveel van de 1000, 2000 en 3000 meest gebruikte woorden ken je? ----------
// Schatting: het deel van de trainerwoorden in die band dat je kent, keer 1000. Na de woordenschatmeter tellen woorden uit
// een lagere ERK-band dan je meterband ook als gekend. De eerste 1000 woordfamilies dekken ongeveer 75-80% van de woorden
// in geschreven tekst (Nation 2006, How large a vocabulary is needed for reading and listening?). Alleen een schatting; het eerlijke groeidoel is de band afmaken.
let _wtFreq=null;
function wtFreqBand(w){
  if(!_wtFreq){ _wtFreq={}; if(typeof WT_FREQ_BANDEN!=='undefined') Object.keys(WT_FREQ_BANDEN).forEach(n=>WT_FREQ_BANDEN[n].split(' ').forEach(x=>{ if(x) _wtFreq[x]=+n })) }
  return _wtFreq[String(w||'').toLowerCase()]||0;
}
function wtFreqTelling(){
  const st=S&&S.wt||{}, mb=typeof wtMeterBand==='function'?wtMeterBand():-1, t={1:{n:0,k:0},2:{n:0,k:0},3:{n:0,k:0}};
  wtAlle().forEach(e=>{ const b=wtFreqBand(e.w); if(!b) return; t[b].n++; const x=st[e.w.toLowerCase()];
    if((x&&x[0]>=3)||(mb>0&&WT_BANDEN.indexOf(e.band)<mb)) t[b].k++ });
  return [1,2,3].map(b=>({b,n:t[b].n,k:t[b].k,schat:t[b].n?Math.round(1000*t[b].k/t[b].n/10)*10:0}));
}
function wtFreqHtml(){
  const r=wtFreqTelling().filter(x=>x.b<3||(S&&S.niv||1)>6); if(!r.some(x=>x.n)) return '';
  // keuring 16: in het basisonderwijs (niveau 1-6) alleen de eerste 2000; de band 2000-3000 zou daar altijd ± 0 tonen
  const naam=['','woord 1-1000','1000-2000','2000-3000'];
  return `<div class="wtfreq" style="margin-top:10px"><span class="eyebrow">Hoeveel ken je van de meest gebruikte woorden? (per 1000)</span>
   ${r.map(x=>`<div class="minirij"><span>${naam[x.b]}</span>${balk(Math.round(x.schat/10),'#2f7d6d')}<b>± ${x.schat}</b></div>`).join('')}
   <p class="zacht klein">De eerste 1000 woorden zijn samen al driekwart van een gewone tekst. Elke band erbij helpt je verder. Het is een schatting. Die komt uit de woorden die je in de trainer oefent.</p>
   <p class="zacht klein">Bron van de woordlijst: wordfreq van Robyn Speer (CC BY-SA 4.0).</p></div>`;
}

// ---------- teller ----------
function wtWoordenschat(){
  const banden=wtTelling(), m=S&&S.wtMeter&&S.wtMeter.b||null;
  let n=0; WT_BANDEN.forEach(b=>{ const x=banden[b]||{gekend:0,n:0}; n+=Math.min(x.n,Math.max(x.gekend,m&&m[b]||0)) });
  return n;
}
function wtTellerKaart(){
  const n=wtWoordenschat(), doel=wtDoel(S.niv), p=Math.round(100*n/doel), m=S.wtMeter;
  return `<div class="kaart wtteller"><h3 class="kaartkop">Jouw woordenschat</h3>
   <p class="wtgetal"><b>± ${n.toLocaleString('nl-NL')}</b> woorden</p>${balk(p,'#c8651a')}
   <p class="klein">Doel ${wtDoelNaam(S.niv)}: <b>${doel.toLocaleString('nl-NL')}</b> woorden${n>=doel?'. Gehaald, knap!':` (nog ${(doel-n).toLocaleString('nl-NL')} te gaan).`}</p>
   ${S.niv>=10?`<p class="zacht klein">Dit doel is de basis. Dan ken je de meeste woorden in een examentekst. Wie bijna elk woord wil kennen, heeft er nog duizenden meer nodig. Die leer je het snelst door veel Engels te lezen en kijken.</p>`:''}
   ${wtFreqHtml()}
   <p class="zacht klein">${m?`Gemeten met de woordenschatmeter. De woorden uit de trainer tellen ook mee.`:`Nu tellen alleen de woorden die je in de trainer leerde. Doe de woordenschatmeter, dan tellen ook de woorden die je al kende.`}</p>
   <div class="voet" style="justify-content:flex-start">${S.niv>=5?`<button class="knop ${m?'zacht':''}" onclick="wmStart()">${m?'Meter opnieuw doen':'Doe de woordenschatmeter (± 5 minuten)'}</button>`:''}</div></div>`;
}
// laagste band waar je nog woorden mist volgens de meter (index in WT_BANDEN); -1 = geen meting
function wtMeterBand(){ const m=S&&S.wtMeter; return m&&WT_BANDEN.includes(m.band)?WT_BANDEN.indexOf(m.band):-1 }

// ---------- woordenschatmeter ----------
let WM=null;
const WM_PER=8;
function wmStart(){
  try{ ontgrendelAudio() }catch(e){}
  // elke derde vraag typ je zelf (nooit drie keer achter elkaar kiezen); voor typen een woord met voorbeeldzin
  const rij=[];
  WT_BANDEN.forEach(b=>{ const pool=shuffle(wtAlle().filter(e=>e.band===b&&e.bet&&e.w.length<=20)), typPool=pool.filter(e=>e.zin&&e.w.length<=14), gebruikt=new Set();
    for(let j=0;j<WM_PER;j++){ const typ=rij.length%3===2, e=(typ?typPool:pool).find(x=>!gebruikt.has(x))||pool.find(x=>!gebruikt.has(x)); if(!e) break; gebruikt.add(e);
      const k={e,band:b,soort:typ&&e.zin&&e.w.length<=14?'typ':'kies'}; if(k.soort==='kies'){ k.f=wtAfleiders(e,'bet'); k.volg=shuffle([0,1,2,3].slice(0,k.f.length+1)) } rij.push(k) } });
  WM={rij,i:0,uit:{},start:Date.now()};
  go('wmKaart');
}
SCHERMEN.wmKaart=function(){
  if(!WM) return SCHERMEN.woorden();
  const k=WM.rij[WM.i], e=k.e, n=WM.rij.length;
  let body=`<span class="eyebrow" style="color:#c8651a">Woordenschatmeter</span>`;
  if(k.soort==='kies') body+=`<p class="wtvraag">Wat betekent dit woord?</p><p class="wtwoord" lang="en">${esc(e.w)}</p>
    <div class="opties">${k.volg.map((i,pos)=>`<button type="button" class="optie" onclick="wmAntwoord(${i})"><span class="l">${keuzeLabels('',k.volg.map(n=>n===0?e.bet:k.f[n-1]))[pos]}</span><span>${esc(i===0?e.bet:k.f[i-1])}</span></button>`).join('')}
    <button type="button" class="optie" onclick="wmAntwoord(-1)"><span class="l">?</span><span>Ik weet het niet</span></button></div>`;
  else body+=`<p class="wtvraag">Typ het Engelse woord voor <b>${esc(e.bet)}</b>.</p><p class="wtzin" lang="en">${wtZin(e,true)}</p>
    <div class="reken"><input type="text" id="wmIn" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Het Engelse woord" placeholder="${esc(e.w[0])}…" onkeydown="if(event.key==='Enter'){event.preventDefault();wmTyp()}"></div>
    <div class="voet"><button class="knop zacht" onclick="wmTyp(true)">Weet ik niet</button><button class="knop" onclick="wmTyp()">Volgende</button></div>`;
  return `<div class="wrap smal" id="wmScherm"><div class="top"><button class="terug" onclick="wmStoppen()">← Stoppen</button><h1>Woordenschatmeter</h1><span class="chip">${WM.i+1} van ${n}</span></div>${balk(100*WM.i/n,'#c8651a')}
   <div class="kaart wtkaart">${body}<p class="zacht klein">Gok niet: kies "Ik weet het niet" als je het woord niet kent. Dan klopt de meting het best.</p></div></div>`;
};
// je krijgt bij de meter geen goed of fout te zien: het is een meting, geen oefening
function wmNoteer(goed,weetNiet,typ){
  const k=WM.rij[WM.i], u=WM.uit[k.band]=WM.uit[k.band]||{goed:0,fout:0,typGoed:0,n:0};
  u.n++; if(goed&&typ) u.typGoed++; else if(goed) u.goed++; else if(!weetNiet&&!typ) u.fout++;
  // na elke band: minder dan een kwart goed? Dan slaan we de moeilijkere banden over (die ken je nog niet), zo duurt het niet te lang
  const laatsteVanBand=WM.i===WM.rij.length-1||WM.rij[WM.i+1].band!==k.band;
  if(laatsteVanBand&&wmScore(u)<.25){ wmKlaar(); return }
  if(WM.i<WM.rij.length-1){ WM.i++; go('wmKaart') } else wmKlaar();
}
// deel van de band dat je kent: goed min een correctie voor gokken (bij 4 keuzes is 1 op 3 foute gokken een goede gok)
const wmScore=u=>u&&u.n?Math.max(0,Math.min(1,(u.typGoed+Math.max(0,u.goed-u.fout/3))/u.n)):0;
function wmAntwoord(i){ if(!WM) return; wmNoteer(i===0,i===-1,false) }
function wmTyp(weetNiet){
  const k=WM.rij[WM.i], el=document.getElementById('wmIn'); if(!el) return;
  const a=wtNorm(el.value); if(!a&&!weetNiet){ el.focus(); return }
  const goed=!weetNiet&&(wtIsGoed(k.e,a)||(a.length>=5&&typeof levenshtein==='function'&&levenshtein(a,wtNorm(k.e.w))===1));
  wmNoteer(goed,weetNiet,true);
}
function wmStoppen(){ WM=null; go('woorden') }
function wmKlaar(){
  const telling=wtTelling(), b={}, uit=WM.uit; let n=0, band='C1';
  WT_BANDEN.forEach(x=>{ const p=wmScore(uit[x]); b[x]=Math.round(p*((telling[x]||{n:0}).n)); n+=b[x] });
  for(const x of WT_BANDEN){ if(!uit[x]||wmScore(uit[x])<.8){ band=x; break } }
  const min=Math.max(1,Math.round((Date.now()-WM.start)/60000));
  S.wtMeter={n,band,d:wtDag(),b}; WM=null;
  try{ woordTijd(min*60); bewaar() }catch(e){}
  const tot=wtWoordenschat(), doel=wtDoel(S.niv);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:#c8651a">Woordenschatmeter</span>
   <h2>Je kent ± ${tot.toLocaleString('nl-NL')} Engelse woorden</h2>${balk(Math.round(100*tot/doel),'#c8651a')}
   <p>Doel ${wtDoelNaam(S.niv)}: ${doel.toLocaleString('nl-NL')} woorden.</p>
   <p class="zacht">De woordtrainer begint nu bij de woorden van niveau <b>${band}</b>: daar zitten nog woorden die je niet kent. Woorden van lagere niveaus die je al kent, slaan we over.</p>
   <p class="zacht klein">Dit is een schatting op basis van 40 woorden of minder. Doe de meter over een paar maanden nog eens, dan zie je hoe je groeit.</p>
   <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('woorden')">Naar de woordtrainer</button><button class="knop" onclick="wtStart()">Start een ronde</button></div></div></div>`});
}

// ---------- woordfamilies: welke vorm past? ----------
let WFR=null;
const wfStaat=()=>{ if(!S.wf||typeof S.wf!=='object') S.wf={}; return S.wf };
const wfKern=f=>f.vormen[0].w.toLowerCase();
function wfPool(){ const max=Math.max(9,S.niv||9); return (typeof WT_FAMILIES!=='undefined'?WT_FAMILIES:[]).filter(f=>f.niv<=max) }
function wfStart(){
  try{ ontgrendelAudio() }catch(e){}
  const st=wfStaat(), pool=wfPool();
  // eerst families die je nog niet deed of fout had, dan de rest; hogere niveaus iets vaker
  const score=f=>{ const x=st[wfKern(f)]; return (x?x[0]/Math.max(1,x[1])+x[1]*.2:-1)+Math.random()*.6-(f.niv>=(S.niv||9)?.2:0) };
  const gekozen=pool.slice().sort((a,b)=>score(a)-score(b)).slice(0,10);
  WFR={rij:shuffle(gekozen).map((f,i)=>{ const z=f.zinnen[Math.floor(Math.random()*f.zinnen.length)], a=z.match(/\{([^}]*)\}/)[1];
    return {f,z,a,soort:i%3===2?'typ':'kies',volg:shuffle(f.vormen.map(v=>v.w))} }),i:0,goed:0,start:Date.now()};
  if(!WFR.rij.length){ melding('Er zijn nu geen woordfamilies te oefenen.'); return }
  go('wfKaart');
}
const wfZin=(z,inv)=>esc(z).replace(/\{([^}]*)\}/,(m,a)=>inv?`<b>${esc(a)}</b>`:'<span class="gat">…</span>');
SCHERMEN.wfKaart=function(){
  if(!WFR) return SCHERMEN.woorden();
  const k=WFR.rij[WFR.i], n=WFR.rij.length, kern=k.f.vormen[0].w;
  let body=`<span class="eyebrow" style="color:#c8651a">Woordfamilie · ${esc(kern)}</span>`;
  if(k.soort==='kies') body+=`<p class="wtvraag">Welke vorm past in de zin?</p><p class="wtzin" lang="en">${wfZin(k.z)}</p>
    <div class="opties">${k.volg.map((w,pos)=>`<button type="button" class="optie" onclick="wfAntwoord(${pos})"><span class="l">${keuzeLabels('',k.volg)[pos]}</span><span lang="en">${esc(w)}</span></button>`).join('')}</div>`;
  else body+=`<p class="wtvraag">Typ de vorm van <b lang="en">${esc(kern)}</b> die in de zin past.</p><p class="wtzin" lang="en">${wfZin(k.z)}</p>
    <div class="reken"><input type="text" id="wfIn" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="De juiste vorm" onkeydown="if(event.key==='Enter'){event.preventDefault();wfTyp()}"></div>
    <div class="voet"><button class="knop zacht" onclick="wfTyp(true)">Weet ik niet</button><button class="knop" onclick="wfTyp()">Controleer</button></div>`;
  return `<div class="wrap smal" id="wfScherm"><div class="top"><button class="terug" onclick="wfStoppen()">← Stoppen</button><h1>Woordfamilies</h1><span class="chip">${WFR.i+1} van ${n}</span></div>${balk(100*WFR.i/n,'#c8651a')}
   <div class="kaart wtkaart">${body}<div id="wfFb"></div></div></div>`;
};
function wfAntwoord(pos){
  const k=WFR.rij[WFR.i]; if(k.af) return;
  const knoppen=document.querySelectorAll('#wfScherm .optie'), gekozen=k.volg[pos];
  knoppen.forEach((b,p)=>{ b.disabled=true; if(k.volg[p].toLowerCase()===k.a.toLowerCase()) b.classList.add('goed'); else if(p===pos) b.classList.add('fout') });
  wfVerwerk(gekozen.toLowerCase()===k.a.toLowerCase(),gekozen);
}
function wfTyp(weetNiet){
  const k=WFR.rij[WFR.i], el=document.getElementById('wfIn'); if(!el||k.af) return;
  const a=wtNorm(el.value); if(!a&&!weetNiet){ el.focus(); return }
  const goed=!weetNiet&&a===wtNorm(k.a);
  el.disabled=true; el.classList.add(goed?'goed':'fout');
  wfVerwerk(goed,weetNiet?'':el.value.trim());
}
function wfVerwerk(goed,gekozen){
  const k=WFR.rij[WFR.i], st=wfStaat(), kern=wfKern(k.f), x=st[kern]||[0,0]; k.af=true;
  st[kern]=[x[0]+(goed?1:0),x[1]+1]; if(goed) WFR.goed++;
  try{ bewaar(false) }catch(e){}
  const v=k.f.vormen.find(v=>v.w.toLowerCase()===k.a.toLowerCase()), g=gekozen&&k.f.vormen.find(v=>v.w.toLowerCase()===String(gekozen).toLowerCase());
  const waarom=!goed&&g?`<br><span class="klein"><b lang="en">${esc(g.w)}</b> is een ${wfSoort(g.s)} (${esc(g.b)}); dat past hier niet.</span>`:'';
  const fam=k.f.vormen.map(x=>`<span lang="en"><b>${esc(x.w)}</b></span> <span class="zacht">(${esc(x.s)}, ${esc(x.b)})</span>`).join(' · ');
  const fb=document.getElementById('wfFb');
  if(fb) fb.innerHTML=`<div class="fb ${goed?'goed':'fout'}">${goed?'✓ Goed!':'✗ Nog niet.'} Hier past <b lang="en">${esc(v.w)}</b>: een ${wfSoort(v.s)} (${esc(v.b)}).${waarom}
    <br><span class="klein" lang="en">${wfZin(k.z,true)}</span><br><span class="klein">De familie: ${fam}</span></div>
    <div class="voet"><button class="knop" id="wfVerder" onclick="wfVolgende()">${WFR.i<WFR.rij.length-1?'Volgende':'Klaar'}</button></div>`;
  try{ const b=document.getElementById('wfVerder'); if(b) b.focus() }catch(e){}
}
function wfVolgende(){ if(!WFR) return; if(WFR.i<WFR.rij.length-1){ WFR.i++; go('wfKaart') } else wfKlaar() }
function wfStoppen(){ WFR=null; try{ bewaar() }catch(e){} go('woorden') }
function wfKlaar(){
  const g=WFR.goed, n=WFR.rij.length, min=Math.max(1,Math.round((Date.now()-WFR.start)/60000)); WFR=null;
  try{ woordTijd(min*60); bewaar() }catch(e){}
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:#c8651a">Woordfamilies</span><div class="cijfer vold">${g}</div><h2>${g} van de ${n} goed</h2>
   <p class="zacht">Tip: kijk naar het woord vóór het gat. Na <i>a</i>, <i>the</i> of <i>my</i> komt vaak een zelfstandig naamwoord, na <i>is</i> of <i>very</i> vaak een bijvoeglijk naamwoord en na een werkwoord vaak een bijwoord op <i>-ly</i>.</p>
   <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('woorden')">Naar de woordtrainer</button><button class="knop" onclick="wfStart()">Nog een ronde</button></div></div></div>`});
}
function wfKaart(){
  if(!S||(S.niv||0)<9) return '';
  const st=wfStaat(), pool=wfPool(), gedaan=pool.filter(f=>{ const x=st[wfKern(f)]; return x&&x[0]>0 }).length;
  return `<div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Woordfamilies: welke vorm past?</h3>
   <p class="klein"><span lang="en">decide, decision, decisive</span>: in het examen moet je vaak de juiste vorm van een woord herkennen. Oefen met ${pool.length} woordfamilies.</p>
   ${balk(Math.round(100*gedaan/Math.max(1,pool.length)),'#c8651a')}<p class="zacht klein">${gedaan} van de ${pool.length} families goed gedaan.</p>
   <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="wfStart()">Oefen 10 zinnen</button></div></div>`;
}
