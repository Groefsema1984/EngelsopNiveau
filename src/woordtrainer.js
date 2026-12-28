// Woordjestijd telt mee in de totale tijd, de week, de dag en de tijd per apparaat (23-12-2026; daarvoor alleen in S.tijd,
// waardoor "deze week" en de oefendagen te laag waren bij kinderen die woordjes oefenen).
function woordTijd(sec){
  if(!S||!(sec>0)) return;
  S.tijd=(S.tijd||0)+sec; const w=weekId(), d=vandaag();
  S.week=S.week||{}; S.week[w]=(S.week[w]||0)+sec; S.dag=S.dag||{}; S.dag[d]=(S.dag[d]||0)+sec;
  if(typeof tijdPerApparaat==='function') tijdPerApparaat(d,sec);
}
// ===== Woordtrainer: Engelse woorden leren met slim herhalen per woord (stap 2 van "Engels volledig", 10-12-2026) =====
// Alle woorden uit de leerdoelen (WT_BESTAAND) plus de extra A1- en A2-woorden (WT_THEMAS, src/inhoud/f2 en f3).
// Elk woord zit in een vakje (0-6). Goed = een vakje verder en later pas terug (1, 3, 7, 14, 30, 60 dagen); fout = terug naar vakje 1
// en vandaag nog een keer. Zo herhaal je precies op tijd (gespreid herhalen en jezelf overhoren: de twee sterkste leerstrategieën).
// Vragen per vakje: eerst herkennen (wat betekent het?), dan zelf het Engelse woord kiezen, daarna zelf typen.
// Opslag: S.wt = {woord:[vakje, dag waarop het terugkomt]}. Geen namen, alleen woorden en getallen.
const WT_DAGEN=[0,1,3,7,14,30,60];
const WT_NIEUW=8, WT_MAX=20;    // per ronde hooguit 8 nieuwe woorden en 20 kaartjes
const wtDag=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
const wtBand=n=>n<=6?'A1':n<=9?'A2':n===10?'B1':n===11?'B2':'C1';
let _wtAlle=null;
function wtAlle(){
  if(_wtAlle) return _wtAlle;
  const m=new Map(), voeg=(e,niv,thema)=>{ if(!e||!e.w) return; const k=e.w.toLowerCase(); if(m.has(k)) return; m.set(k,{w:e.w,bet:e.bet,zin:e.zin||'',pic:e.pic||'',syn:e.syn||'',niv,band:wtBand(niv),thema}) };
  (typeof WT_BESTAAND!=='undefined'?WT_BESTAAND:[]).slice().sort((a,b)=>a.niv-b.niv).forEach(t=>t.lijst.forEach(e=>voeg(e,Math.max(3,t.niv),t.naam)));
  (typeof WT_THEMAS!=='undefined'?WT_THEMAS:[]).slice().sort((a,b)=>a.niv-b.niv).forEach(t=>t.w.forEach(r=>{ const [w,bet,zin]=r.split('|').map(x=>(x||'').trim()); voeg({w,bet,zin},t.niv,t.naam) }));
  return _wtAlle=[...m.values()];
}
const wtStaat=()=>{ if(!S.wt||typeof S.wt!=='object') S.wt={}; return S.wt };
const wtGekend=w=>{ const x=(S&&S.wt||{})[w.toLowerCase()]; return x&&x[0]>=3 };
// woorden die nu aan de beurt zijn: eerst herhalen, dan nieuw (laagste niveau eerst, op volgorde van de thema's)
function wtTeHerhalen(){ const st=wtStaat(), d=wtDag(); return wtAlle().filter(e=>{ const x=st[e.w.toLowerCase()]; return x&&x[0]<6&&x[1]<=d }) }
function wtNieuweWoorden(){ const st=wtStaat(), ex=wtExLijst(), mb=typeof wtMeterBand==='function'?wtMeterBand():-1;
  // na de woordenschatmeter: begin bij de band waar je nog woorden mist (lagere banden ken je al), ook als die boven je niveau ligt
  const max=Math.max(3,S.niv||3,mb>=0?WT_BAND_NIV[WT_BANDEN[mb]]:0);
  // woorden uit een examentekst die je net las, komen eerst (ook als ze boven je niveau liggen)
  const voor=ex.map(k=>wtAlle().find(e=>e.w.toLowerCase()===k)).filter(e=>e&&!st[e.w.toLowerCase()]);
  const rest=wtAlle().filter(e=>!st[e.w.toLowerCase()]&&e.niv<=max&&!ex.includes(e.w.toLowerCase())), vanaf=mb>=0?rest.filter(e=>WT_BANDEN.indexOf(e.band)>=mb):rest;
  return voor.concat(vanaf.length?vanaf:rest) }
// Examenwoorden: S.wtEx = lijst woorden (kleine letters) die na een examentekst klaarstaan. Alleen woorden, geen namen.
function wtExLijst(){ if(!Array.isArray(S.wtEx)) S.wtEx=[]; const st=wtStaat(); S.wtEx=S.wtEx.filter(k=>!st[k]); return S.wtEx }
function wtExThema(titel){ return (typeof WT_THEMAS!=='undefined'?WT_THEMAS:[]).find(t=>t.tekst===titel) }
// zet tot n nieuwe woorden uit de woordenlijst bij deze examentekst klaar; geeft de woorden terug
function wtExKlaarzetten(titel,n){
  const th=wtExThema(titel); if(!th) return [];
  const st=wtStaat(), ex=wtExLijst(), uit=[];
  th.w.forEach(r=>{ const w=r.split('|')[0].trim(), k=w.toLowerCase(), e=wtAlle().find(x=>x.w.toLowerCase()===k);
    if(uit.length<n&&e&&e.thema===th.naam&&!st[k]&&!ex.includes(k)){ ex.push(k); uit.push(e) } });
  return uit;
}
function wtTelling(){
  const st=wtStaat(), banden={};
  wtAlle().forEach(e=>{ const b=banden[e.band]=banden[e.band]||{n:0,gekend:0,bezig:0}; b.n++; const x=st[e.w.toLowerCase()]; if(x&&x[0]>=3) b.gekend++; else if(x) b.bezig++ });
  return banden;
}
SCHERMEN.woorden=function(){
  if(!S||!S.niv||S.niv<3) return `<div class="wrap smal"><div class="top"><h1>Woorden leren</h1></div><div class="kaart"><p>De woordtrainer begint vanaf groep 5. In groep 3 en 4 leer je anders. Je luistert naar woorden en zegt ze na. Dat doe je bij Woordenschat op je dashboard.</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="go('home')">Naar het dashboard</button></div></div></div>`;
  const her=wtTeHerhalen().length, nieuw=wtNieuweWoorden().length, banden=wtTelling(), doel=wtBand(S.niv);
  const rij=b=>{ const x=banden[b]; if(!x) return ''; const p=Math.round(100*x.gekend/x.n); return `<div class="minirij"><span>${b}${b===doel?' · jouw doel':''}</span>${balk(p,'#c8651a')}<b>${x.gekend} / ${x.n}</b></div>` };
  return `<div class="wrap smal"><div class="top"><h1>Woorden leren</h1></div>
   <p>Leer de Engelse woorden die je nodig hebt. Ken je een woord goed? Dan komt het pas na een paar dagen terug. Een woord dat je fout had, komt vandaag nog een keer.</p>
   ${wtTellerKaart()}
   <div class="kaart wtstart" style="margin-top:14px"><div class="cijfers"><div><span class="getal">${her}</span><small>te herhalen</small></div><div><span class="getal">${Math.min(nieuw,WT_NIEUW)}</span><small>nieuwe woorden</small></div><div><span class="getal">${Object.values(banden).reduce((n,b)=>n+b.gekend,0)}</span><small>woorden gekend</small></div></div>
    <div class="voet" style="justify-content:flex-start">${her||nieuw?`<button class="knop groot" onclick="wtStart()">Start een ronde</button>`:`<p class="zacht">Alles gedaan voor vandaag. Morgen komen er weer woorden terug.</p>`}</div></div>
   <div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Hoeveel woorden ken je?</h3>${['A1','A2','B1','B2','C1'].map(rij).join('')}
    <p class="zacht klein">Een woord telt als gekend na drie keer goed op rij. Daar zitten dagen tussen. A1 is het eind van de basisschool. A2 is het eind van de onderbouw (Cambridge A2 Key). B1 is het examen vmbo-gt. B2 is havo en C1 is vwo.</p></div>
   ${wfKaart()}
   <div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Zo leer je woorden het best</h3><ul class="klein"><li>Zeg het woord hardop na. Dan onthoud je het beter.</li><li>Bedenk bij elk woord een eigen zinnetje.</li><li>Elke dag kort werkt beter dan één keer per week lang.</li><li>Lijkt het op een Nederlands woord? Kijk goed: soms betekent het iets anders (een valse vriend).</li></ul></div></div>`;
};
let WT=null;
function wtStart(){
  try{ ontgrendelAudio() }catch(e){}
  const her=shuffle(wtTeHerhalen()).sort((a,b)=>wtStaat()[a.w.toLowerCase()][0]-wtStaat()[b.w.toLowerCase()][0]).slice(0,WT_MAX);
  const nieuw=wtNieuweWoorden().slice(0,Math.max(0,Math.min(WT_NIEUW,WT_MAX-her.length)));
  WT={rij:her.map(e=>({e,nieuw:false})).concat(nieuw.map(e=>({e,nieuw:true,intro:true}))),i:0,goed:0,fout:0,klaar:[],start:Date.now()};
  // nieuwe woorden door de herhalingen heen, zodat je niet alleen maar nieuw krijgt
  if(her.length&&nieuw.length){ const r=WT.rij; WT.rij=[]; const h=r.filter(x=>!x.nieuw), n=r.filter(x=>x.nieuw); while(h.length||n.length){ if(h.length) WT.rij.push(h.shift()); if(h.length) WT.rij.push(h.shift()); if(n.length) WT.rij.push(n.shift()) } }
  if(!WT.rij.length){ melding('Er zijn nu geen woorden te oefenen.'); return }
  go('wtKaart');
}
// soort vraag: nieuw of vakje 0-1 = wat betekent het; vakje 2 = kies het Engelse woord; vakje 3+ = typ het (vanaf groep 7; jonger: kiezen)
function wtSoort(k){ const x=wtStaat()[k.e.w.toLowerCase()], v=x?x[0]:0; if(v<=1) return (S.niv>=3&&k.e.w.length<=20&&v===1&&Math.random()<.4)?'hoor':'betekenis'; if(v===2||S.niv<5) return 'kies'; return 'typ' }
function wtAfleiders(e,veld){
  const deel=x=>x.bet.toLowerCase().split(/,\s*|\s*\/\s*|\s*;\s*/).map(y=>y.replace(/\(.*?\)/g,'').trim()).filter(Boolean);
  const mijn=deel(e), syn=typeof synVan==='function'?synVan(e.w):new Set();
  const pool=wtAlle().filter(x=>x!==e&&x.w.toLowerCase()!==e.w.toLowerCase()&&!deel(x).some(y=>mijn.includes(y))&&!syn.has(x.w)&&Math.abs(x.niv-e.niv)<=3);
  const zelfde=pool.filter(x=>x.thema===e.thema), rest=pool.filter(x=>x.thema!==e.thema);
  const gekozen=shuffle(zelfde).slice(0,2).concat(shuffle(rest)).filter((x,i,a)=>a.findIndex(y=>y[veld]===x[veld])===i&&x[veld]!==e[veld]).slice(0,3);
  return gekozen.map(x=>x[veld]);
}
const wtZin=(e,gat)=>e.zin?esc(e.zin).replace('~',gat?'<span class="gat">…</span>':`<b>${esc(hoofdW(e.zin,e.w))}</b>`):'';
SCHERMEN.wtKaart=function(){
  if(!WT) return SCHERMEN.woorden();
  const k=WT.rij[WT.i], e=k.e, n=WT.rij.length;
  const kop=`<div class="wrap smal" id="wtScherm"><div class="top"><button class="terug" onclick="wtStoppen()">← Stoppen</button><h1>Woorden leren</h1><span class="chip">${WT.i+1} van ${n}</span></div>${balk(100*WT.i/n,'#c8651a')}<div class="kaart wtkaart">`;
  if(k.intro) return kop+`<span class="eyebrow" style="color:#c8651a">Nieuw woord · ${esc(e.band)}</span>
    <p class="wtwoord" lang="en">${esc(e.w)} <button type="button" class="knop zacht klein" onclick="wtSpreek()" aria-label="Luister">🔊</button></p>
    <p class="wtbet">${e.pic?`<span aria-hidden="true">${e.pic}</span> `:''}${esc(e.bet)}</p>${e.zin?`<p class="wtzin" lang="en">${wtZin(e)}</p>`:''}
    <p class="zacht klein">Zeg het woord hardop na. Bedenk er een eigen zinnetje bij.</p>
    <div class="voet"><button class="knop" id="wtVerder" onclick="wtIntroKlaar()">Ik heb het bekeken</button></div></div></div>`;
  if(!k.soort){ k.soort=wtSoort(k); k.f=k.soort==='kies'?wtAfleiders(e,'w'):wtAfleiders(e,'bet'); k.volg=shuffle([0,1,2,3].slice(0,k.f.length+1)) }
  const opties=(goed,f,en)=>`<div class="opties">${k.volg.map((i,pos)=>{ const t=i===0?goed:f[i-1]; return `<button type="button" class="optie" onclick="wtAntwoord(${i})"><span class="l">${keuzeLabels('',k.volg.map(n=>n===0?goed:f[n-1]))[pos]}</span><span${en?' lang="en"':''}>${esc(t)}</span></button>` }).join('')}</div>`;
  let body='';
  if(k.soort==='betekenis') body=`<p class="wtvraag">Wat betekent dit woord?</p><p class="wtwoord" lang="en">${esc(e.w)} <button type="button" class="knop zacht klein" onclick="wtSpreek()" aria-label="Luister">🔊</button></p>${e.zin?`<p class="wtzin" lang="en">${wtZin(e)}</p>`:''}${opties(e.bet,k.f)}`;
  else if(k.soort==='hoor') body=`<p class="wtvraag">🎧 Luister. Wat betekent het woord dat je hoort?</p><p><button type="button" class="knop" onclick="wtSpreek()">🔊 Luister</button></p>${opties(e.bet,k.f)}`;
  else if(k.soort==='kies') body=`<p class="wtvraag">Welk Engels woord betekent <b>${esc(e.bet)}</b>?</p>${e.zin?`<p class="wtzin" lang="en">${wtZin(e,true)}</p>`:''}${opties(e.w,k.f,true)}`;
  else body=`<p class="wtvraag">Typ het Engelse woord voor <b>${esc(e.bet)}</b>.</p>${e.zin?`<p class="wtzin" lang="en">${wtZin(e,true)}</p>`:''}
    <div class="reken"><input type="text" id="wtIn" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Het Engelse woord" placeholder="${esc(e.w[0])}…" onkeydown="if(event.key==='Enter'){event.preventDefault();wtTyp()}"></div>
    <div class="voet"><button class="knop zacht" onclick="wtTyp(true)">Weet ik niet</button><button class="knop" onclick="wtTyp()">Controleer</button></div>`;
  return kop+body+`<div id="wtFb"></div></div></div>`;
};
function wtSpreek(){ if(!WT) return; try{ spreek(WT.rij[WT.i].e.w) }catch(e){} }
function wtIntroKlaar(){ const k=WT.rij[WT.i]; k.intro=false; go('wtKaart') }
const wtNorm=x=>String(x||'').toLowerCase().replace(/[’`]/g,"'").replace(/\s+/g,' ').replace(/^to /,'').replace(/[.!?]$/,'').trim();
// keuring 27-12 (r2): ook goed bij zelf typen, alleen waar de betekenis gelijk blijft:
// - the mag weg of erbij (the Netherlands / Netherlands); a of an alleen erbij als het kaartwoord er geen heeft (a cat),
//   nooit weg (a cold is iets anders dan cold, a few iets anders dan few)
// - Amerikaanse spelling (neighbor, apologize)
// - een nagekeken lijst met echte synoniemen per kaart (WT_SYN in z9q-woordgoed.js); geen automatische koppeling op betekenis
const wtZonderThe=x=>wtNorm(x).replace(/^the /,'');
function wtGoedSet(e){
  const w=[e.w].concat(typeof WT_SYN!=='undefined'&&WT_SYN[String(e.w).toLowerCase()]||[]), set=new Set();
  w.forEach(x=>{ const k=wtZonderThe(x); [k].concat(typeof amENVarianten==='function'?amENVarianten(k):[]).forEach(y=>{ set.add(y); if(!/^(a|an) /.test(y)&&!WT_GEEN_LIDWOORD.has(y)) ['a ','an '].forEach(l=>set.add(l+y)) }) });
  return set;
}
function wtIsGoed(e,a){ const k=wtZonderThe(a); return !!k&&wtGoedSet(e).has(k) }
function wtTyp(weetNiet){
  const k=WT.rij[WT.i], el=document.getElementById('wtIn'); if(!el||k.af) return;
  const a=wtNorm(el.value); if(!a&&!weetNiet){ el.focus(); return }
  const goed=!weetNiet&&wtIsGoed(k.e,a), ander=goed&&wtZonderThe(a).replace(/^(a|an) /,'')!==wtZonderThe(k.e.w).replace(/^(a|an) /,'');
  // één letter verschil bij een lang woord: bijna. Net als bij "Zeg het in het Engels" telt dat alleen in de
  // dyslexiemodus als goed (ronde 28-12); anders fout, met de goede spelling erbij.
  const bijna=!goed&&!weetNiet&&a.length>=5&&typeof levenshtein==='function'&&levenshtein(a,wtNorm(k.e.w))===1;
  const steun=bijna&&typeof leesSteun==='function'&&leesSteun();
  wtVerwerk(goed||steun, steun?`Bijna! Let op de spelling: <b lang="en">${esc(k.e.w)}</b>.`:bijna?`Je zit er dichtbij. Kijk letter voor letter: <b lang="en">${esc(k.e.w)}</b>.`:ander?'✓ Goed! Op deze kaart staat:':'');
  el.disabled=true; el.classList.add(goed||steun?'goed':'fout');
}
function wtAntwoord(i){
  const k=WT.rij[WT.i]; if(k.af) return;
  const knoppen=document.querySelectorAll('#wtScherm .optie');
  knoppen.forEach((b,pos)=>{ b.disabled=true; if(k.volg[pos]===0) b.classList.add('goed'); else if(k.volg[pos]===i) b.classList.add('fout') });
  wtVerwerk(i===0,'');
}
function wtVerwerk(goed,extra){
  const k=WT.rij[WT.i], e=k.e, st=wtStaat(), sl=e.w.toLowerCase(), oud=st[sl]?st[sl][0]:0; k.af=true;
  if(goed){ const v=Math.min(6,oud+(k.foutGehad?0:1)); st[sl]=[Math.max(1,v),wtDag()+WT_DAGEN[Math.max(1,v)]]; WT.goed++ }
  else { st[sl]=[1,wtDag()]; WT.fout++; if(!k.foutGehad){ k.foutGehad=true; WT.rij.push({e,nieuw:false,foutGehad:true}) } }
  try{ bewaar(false) }catch(x){}
  const fb=document.getElementById('wtFb');
  if(fb) fb.innerHTML=`<div class="fb ${goed?'goed':'fout'}">${goed?(extra||'✓ Goed!'):'✗ Nog niet.'} <span lang="en"><b>${esc(e.w)}</b></span> = ${esc(e.bet)}${e.zin?`<br><span class="klein" lang="en">${wtZin(e)}</span>`:''}${goed?'':'<br><span class="klein zacht">Dit woord komt zo nog een keer terug.</span>'}</div>
    <div class="voet"><button class="knop" id="wtVerder" onclick="wtVolgende()">${WT.i<WT.rij.length-1?'Volgende':'Klaar'}</button></div>`;
  try{ const v=document.getElementById('wtVerder'); if(v) v.focus() }catch(x){}
  if(!goed) try{ spreek(e.w) }catch(x){}
}
function wtVolgende(){ if(!WT) return; if(WT.i<WT.rij.length-1){ WT.i++; go('wtKaart') } else wtKlaar() }
function wtStoppen(){ WT=null; try{ bewaar() }catch(e){} go('woorden') }
function wtKlaar(){
  const g=WT.goed, f=WT.fout, nieuw=WT.rij.filter(x=>x.nieuw).length, min=Math.max(1,Math.round((Date.now()-WT.start)/60000));
  try{ woordTijd(min*60); bewaar(); event({t:'woorden',goed:g,fout:f,nieuw,min}) }catch(e){}
  WT=null;
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:#c8651a">Woorden leren</span><div class="cijfer vold">${g}</div><h2>${f?`${g} keer goed, ${f} keer nog niet.`:'Alles goed. Top!'}</h2>
   <p class="zacht">${nieuw?`${nieuw} nieuwe woorden geleerd. `:''}De woorden komen terug op het moment dat je ze bijna zou vergeten.</p>
   <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('woorden')">Naar de woordtrainer</button>${wtTeHerhalen().length||wtNieuweWoorden().length?`<button class="knop" onclick="wtStart()">Nog een ronde</button>`:''}</div></div></div>`});
}
