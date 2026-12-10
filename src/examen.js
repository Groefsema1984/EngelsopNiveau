// ===== Examentraining leesvaardigheid, literatuur en leesdossier (stap 5 van "Engels volledig") =====
// Examentraining: lange teksten met examen:true (src/inhoud/f7-examenteksten.js). Twee manieren:
//  - Oefenen: één tekst, na elke vraag meteen nakijken met uitleg per foute keuze.
//  - Oefenexamen: drie teksten achter elkaar, met een richttijd; pas aan het eind zie je wat goed was.
// Het is oefenen, geen cijfer: de uitslag is een percentage met tips per soort vraag.
// Literatuur: tijdlijn, beroemde openingszinnen (src/inhoud/g1-literatuur.js) en het leesdossier.
// Leesdossier: titels en reflecties blijven alleen op dit apparaat (localStorage), in de voortgang staat alleen het aantal boeken.
const EX_SOORT={letterlijk:'Informatie zoeken',afleiden:'Betekenis uit de context',hoofdzaak:'Hoofdgedachte en onderwerp',verbanden:'Verbanden en functie van alinea\'s',kritisch:'Bedoeling en mening van de schrijver',fictie:'Literaire tekst'};
const EX_TIP={letterlijk:'Zoek eerst het kernwoord uit de vraag op in de tekst en lees dan de zinnen eromheen precies.',
 afleiden:'Lees de zin vóór en na het woord of de zin uit de vraag. Kies wat je met de tekst kunt bewijzen, niet wat je zelf denkt.',
 hoofdzaak:'Lees de titel, de eerste en de laatste alinea. Een antwoord dat alleen bij één alinea past, is een detail.',
 verbanden:'Let op signaalwoorden (however, moreover, therefore, yet) aan het begin van een alinea. Vraag je af: wat doet deze alinea ten opzichte van de vorige?',
 kritisch:'Let op woorden die een mening laten zien (should, I believe, unfortunately). Kijk of de schrijver ook een tegenargument noemt.',
 fictie:'Let op wat personages doen en zeggen, niet alleen op wat de verteller zegt. Vraag je af: waarom eindigt het verhaal zo?'};
const EX_NIVEAUS=[{niv:9,naam:'vmbo-basis en vmbo-kader',ref:'A2'},{niv:10,naam:'vmbo-gt/mavo en havo 3',ref:'B1'},{niv:11,naam:'havo 4-5',ref:'B2'},{niv:12,naam:'vwo 5-6',ref:'C1'}];
const exTeksten=niv=>(typeof TEKSTEN_EN!=='undefined'?TEKSTEN_EN:[]).filter(t=>t.examen&&t.niv===niv);
const exStaat=()=>{ if(!S.examtr||typeof S.examtr!=='object') S.examtr={}; return S.examtr };
function exVraag(q){ const [s,vraag,goed,...fout]=q; return {s,vraag,opts:[{t:goed,goed:true,fb:''}].concat(fout.filter(x=>!/^uitleg:/.test(x)).map(x=>{ const [t,fb]=x.split('§'); return {t,goed:false,fb:fb||''} }))} }
function exVoorNiveau(){ const n=S&&S.niv||10; return n<=9?9:n===10?10:n===11?11:12 }

// ----- overzicht -----
SCHERMEN.examen=function(){
  const n=S&&S.niv||0, st=exStaat();
  if(n<9) return `<div class="wrap smal"><div class="top"><h1>Examentraining</h1></div><div class="kaart"><p>De examentraining is voor de bovenbouw: vanaf klas 3 van het vmbo, havo en vwo. Oefen tot die tijd met de leesteksten op je dashboard en bij Woorden leren.</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="go('home')">Naar het dashboard</button></div></div></div>`;
  const eigen=exVoorNiveau();
  const blok=e=>{ const tt=exTeksten(e.niv); return `<div class="kaart${e.niv===eigen?' ltkaart eigen':''}" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">${esc(e.ref)} · ${esc(e.naam)}</span>
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="exStart(${e.niv},'examen')">Oefenexamen: 3 teksten</button></div>
    ${tt.map(t=>{ const r=st[t.id]; return `<button class="verder" onclick="exStart(${e.niv},'oefen','${t.id}')"><b>${esc(t.titel)}</b><small>${t.fictie?'verhaal of gedicht · ':''}${t.vragen.length} vragen${r?` · beste ${r.b}%`:''}</small><span>›</span></button>` }).join('')}</div>` };
  return `<div class="wrap smal"><div class="top"><h1>Examentraining</h1></div>
   <p>Oefen voor het centraal examen leesvaardigheid Engels: lange Engelse teksten met vragen in het Nederlands, net als op het examen. Elke foute keuze krijgt uitleg, zodat je leert waarom.</p>
   <div class="kaart"><h3 class="kaartkop">Zo pak je een examentekst aan</h3><ol class="klein">
    <li>Lees eerst de titel en de vragen. Dan weet je waar je op moet letten.</li>
    <li>Lees de tekst globaal: waar gaat elke alinea over?</li>
    <li>Zoek bij elke vraag de goede alinea en lees die precies.</li>
    <li>Let op signaalwoorden: however (maar), moreover (bovendien), therefore (daarom), yet (toch).</li>
    <li>Streep antwoorden weg die niet in de tekst staan of te stellig zijn (always, never, all).</li>
    <li>Op het examen heb je ongeveer 3 minuten per vraag. Blijf niet te lang bij één vraag.</li></ol></div>
   <div class="kaart"><h3 class="kaartkop">🔊 Voorlezen</h3><p class="klein">Bij elke examentekst kun je de hele tekst, één alinea of één vraag laten voorlezen. Heb je dyslexie? Vraag op school of je op het echte examen voorleessoftware mag gebruiken. Oefen er dan nu al mee, dan ben je eraan gewend.</p></div>
   ${EX_NIVEAUS.filter(e=>e.niv>=Math.min(eigen,10)).map(blok).join('')}
   <div class="voet" style="justify-content:flex-start;margin-top:14px"><button class="knop zacht" onclick="go('literatuur')">Literatuur en leesdossier</button></div></div>`;
};

// ----- oefenen en oefenexamen -----
let EX=null;
function exStart(niv,modus,tid){
  let tt=exTeksten(niv); if(!tt.length) return;
  if(tid) tt=tt.filter(t=>t.id===tid); else { const nf=shuffle(tt.filter(t=>!t.fictie)), f=shuffle(tt.filter(t=>t.fictie)); tt=f.length?nf.slice(0,2).concat(f.slice(0,1)):nf.slice(0,3) }
  EX={niv,modus,teksten:tt,ti:0,antw:{},klaar:{},start:Date.now(),minuten:Math.round(tt.reduce((n,t)=>n+t.vragen.length,0)*3)};
  EX.vragen=tt.map(t=>t.vragen.map(q=>{ const v=exVraag(q); v.volg=shuffle(v.opts.map((o,i)=>i)); return v }));
  go('exTekst');
}
const exSl=(ti,qi)=>ti+'-'+qi;
function exKies(ti,qi,i){
  if(!EX) return; const k=exSl(ti,qi); if(EX.modus==='oefen'&&EX.klaar[k]) return;
  EX.antw[k]=i; if(EX.modus==='oefen') EX.klaar[k]=true;
  const el=document.getElementById('exq-'+k); if(el) el.outerHTML=exVraagHtml(ti,qi);
}
// ----- voorlezen (ook voor leerlingen met dyslexie): hele tekst, één alinea of één vraag, met de Aoede-stem en de meeloopbalk -----
function exTekstHtml(t,ti){
  const nr=t.tekst.length>2;
  return `<div class="exlees-rij nietvoorlezen"><button type="button" class="knop zacht klein" onclick="exLees('ext-${ti}')">🔊 Lees de hele tekst voor</button><button type="button" class="knop zacht klein" onclick="stopVoorlezen()">■ Stop</button></div>
   <div class="luisterbalk" role="progressbar" aria-label="Voorlezen" aria-valuemin="0" aria-valuemax="100"><span></span></div>
   <div lang="en" id="ext-${ti}"><h4>${esc(t.titel)}</h4>${t.tekst.map((a,i)=>`<p id="exa-${ti}-${i}" lang="en">${nr?`<span class="nr nietvoorlezen">${i+1}</span>`:''}${a} <button type="button" class="exlees nietvoorlezen" aria-label="Lees alinea ${i+1} voor" onclick="exLees('exa-${ti}-${i}')">🔊</button></p>`).join('')}</div>${t.bron?`<p class="zacht klein">${esc(t.bron)}</p>`:''}`;
}
function exLees(id){
  const el=document.getElementById(id); if(!el) return;
  if(typeof bezigMetVoorlezen==='function'&&bezigMetVoorlezen()&&EX&&EX.leest===id){ stopVoorlezen(); EX.leest=null; return }
  stopVoorlezen(); const st=voorleesStukken(el,''); if(!st.length) return;
  if(EX) EX.leest=id; try{ ontgrendelAudio() }catch(e){} speelStukken(st,undefined,true);
}
function exVraagHtml(ti,qi){
  const v=EX.vragen[ti][qi], k=exSl(ti,qi), a=EX.antw[k], na=EX.modus==='oefen'&&EX.klaar[k]||EX.na;
  const gekozen=a!=null?v.opts[a]:null;
  return `<li class="ltvraag${na&&gekozen?(gekozen.goed?' goed':' fout'):''}" id="exq-${k}"><button type="button" class="exlees nietvoorlezen" aria-label="Lees deze vraag voor" onclick="exLees('exq-${k}')">🔊</button><p>${esc(v.vraag).replace(/\[\[(.+?)\]\]/g,'<i lang="en">$1</i>')}</p>
   <div class="opties">${v.volg.map((i,pos)=>{ const o=v.opts[i]; const cls=na?(o.goed?' goed':(a===i?' fout':'')):(a===i?' kies':''); return `<button type="button" class="optie${cls}" ${na?'disabled':''} onclick="exKies(${ti},${qi},${i})"><span class="l">${'ABCD'[pos]}</span><span>${esc(o.t).replace(/\[\[(.+?)\]\]/g,'<i lang="en">$1</i>')}</span></button>` }).join('')}</div>
   ${na&&gekozen?`<div class="fb ${gekozen.goed?'goed':'fout'}">${gekozen.goed?'<b>Goed.</b>':`<b>Niet goed.</b> ${esc(gekozen.fb)} Het goede antwoord: <b>${esc(v.opts[0].t.replace(/[.?!]$/,''))}</b>.`} <small>${esc(EX_SOORT[v.s]||'')}</small></div>`:''}</li>`;
}
function exVolgende(){
  if(!EX) return; const ti=EX.ti, open=EX.vragen[ti].filter((v,qi)=>EX.antw[exSl(ti,qi)]==null).length;
  if(open&&EX.modus==='examen'&&!confirm(`Je hebt nog ${open} vraag${open>1?'en':''} open. Toch verder?`)) return;
  try{ stopVoorlezen() }catch(e){} if(ti+1<EX.teksten.length){ EX.ti++; go('exTekst') } else exKlaar();
}
function exKlaar(){
  const per={}; let goed=0,n=0;
  EX.vragen.forEach((vv,ti)=>vv.forEach((v,qi)=>{ const a=EX.antw[exSl(ti,qi)], g=a!=null&&v.opts[a].goed; n++; if(g) goed++; per[v.s]=per[v.s]||[0,0]; per[v.s][1]++; if(g) per[v.s][0]++ }));
  EX.uitslag={goed,n,totaal:Math.round(100*goed/Math.max(1,n)),per}; EX.na=true;
  try{ const st=exStaat(), sl=(id,b)=>{ const o=st[id]; st[id]={u:Date.now(),b:Math.max(b,o&&o.b||0)} };
    EX.teksten.forEach((t,ti)=>{ const g=EX.vragen[ti].filter((v,qi)=>{ const a=EX.antw[exSl(ti,qi)]; return a!=null&&v.opts[a].goed }).length; sl(t.id,Math.round(100*g/EX.vragen[ti].length)) });
    if(EX.modus==='examen') sl('examen'+EX.niv,EX.uitslag.totaal);
    // examenwoorden: per tekst tot 10 woorden klaarzetten in Woorden leren (bij een oefenexamen samen hooguit 20)
    EX.woorden=[]; if(typeof wtExKlaarzetten==='function') EX.teksten.forEach(t=>{ const n=Math.min(10,20-EX.woorden.length); if(n>0) EX.woorden=EX.woorden.concat(wtExKlaarzetten(t.titel,n)) });
    bewaar() }catch(e){}
  go('exUitslag');
}
function exStoppen(){ try{ stopVoorlezen() }catch(e){} EX=null; go('examen') }
SCHERMEN.exTekst=function(){
  if(!EX) return SCHERMEN.examen();
  const t=EX.teksten[EX.ti], ti=EX.ti, open=EX.vragen[ti].filter((v,qi)=>EX.antw[exSl(ti,qi)]==null).length;
  const klaarOefen=EX.modus==='oefen'&&!open;
  return `<div class="wrap"><div class="top"><button class="terug" onclick="exStoppen()">← Stoppen</button><h1>${EX.modus==='examen'?`Oefenexamen · tekst ${ti+1} van ${EX.teksten.length}`:'Examentekst oefenen'}</h1></div>
   ${EX.modus==='examen'&&ti===0?`<p class="zacht">Richttijd: ongeveer ${EX.minuten} minuten voor de ${EX.vragen.reduce((n,v)=>n+v.length,0)} vragen. Je ziet pas aan het eind wat goed was.</p>`:''}
   <div class="exnaast"><div class="kaart extekst">${exTekstHtml(t,ti)}</div>
    <div class="kaart"><span class="eyebrow">Vragen</span> <span class="zacht klein nietvoorlezen">Tik op 🔊 bij een vraag om hem te laten voorlezen.</span><ol class="ltvragen">${EX.vragen[ti].map((v,qi)=>exVraagHtml(ti,qi)).join('')}</ol>
     <div class="voet" style="justify-content:flex-start">${EX.modus==='oefen'?(klaarOefen?`<button class="knop" onclick="exKlaar()">Klaar</button>`:`<p class="zacht klein">Kies bij elke vraag een antwoord. Je ziet meteen of het goed is.</p>`):`<button class="knop" onclick="exVolgende()">${ti+1<EX.teksten.length?'Volgende tekst':'Inleveren'}</button>`}</div></div></div></div>`;
};
SCHERMEN.exUitslag=function(){
  if(!EX||!EX.uitslag) return SCHERMEN.examen();
  const u=EX.uitslag, zwak=Object.keys(u.per).filter(s=>u.per[s][0]/u.per[s][1]<.7).sort((a,b)=>u.per[a][0]/u.per[a][1]-u.per[b][0]/u.per[b][1]);
  return `<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">${EX.modus==='examen'?'Oefenexamen':'Examentekst'} · ${esc((EX_NIVEAUS.find(e=>e.niv===EX.niv)||{}).ref||'')}</span>
   <div class="cijfer ${u.totaal>=70?'vold':''}">${u.totaal}%</div><h2>${u.totaal>=80?'Sterk gelezen!':u.totaal>=60?'Goed op weg.':'Hier valt nog veel te winnen.'}</h2><p class="zacht">${u.goed} van de ${u.n} vragen goed.</p>
   <div style="text-align:left;margin:16px auto;max-width:460px"><span class="eyebrow">Per soort vraag</span>${Object.keys(u.per).map(s=>{ const p=Math.round(100*u.per[s][0]/u.per[s][1]); return `<div class="minirij"><span>${esc(EX_SOORT[s]||s)}</span>${balk(p,'#1b8fb0')}<b>${u.per[s][0]}/${u.per[s][1]}</b></div>` }).join('')}</div>
   ${zwak.length?`<div class="kaart lttip" style="text-align:left"><b>Zo word je beter</b>${zwak.slice(0,2).map(s=>`<p class="klein"><b>${esc(EX_SOORT[s]||s)}:</b> ${esc(EX_TIP[s]||'')}</p>`).join('')}</div>`:''}
   <p class="zacht klein">Een oefening, geen cijfer. Op het echte examen tellen ook de normering en de andere teksten mee.</p>
   ${EX.woorden&&EX.woorden.length?`<div class="kaart exwoorden" style="text-align:left"><b>${EX.woorden.length} woorden uit ${EX.teksten.length>1?'deze teksten':'deze tekst'} staan klaar</b><p class="klein">Ze komen als eerste nieuwe woorden in Woorden leren. Zo leer je de woorden die je net in de tekst tegenkwam.</p><p class="klein" lang="en">${EX.woorden.map(e=>`<b>${esc(e.w)}</b> <span class="zacht" lang="nl">${esc(e.bet)}</span>`).join(' · ')}</p><button class="knop zacht" onclick="EX=null;go('woorden')">Leer deze woorden</button></div>`:''}
   <div class="voet" style="justify-content:center;flex-wrap:wrap">${EX.modus==='examen'?`<button class="knop" onclick="EX.ti=0;go('exTerug')">Bekijk alle vragen met uitleg</button>`:''}<button class="knop zacht" onclick="EX=null;go('examen')">Naar de examentraining</button></div></div></div>`;
};
SCHERMEN.exTerug=function(){
  if(!EX) return SCHERMEN.examen();
  return `<div class="wrap"><div class="top"><button class="terug" onclick="go('exUitslag')">← Uitslag</button><h1>Vragen met uitleg</h1></div>
   ${EX.teksten.map((t,ti)=>`<div class="exnaast" style="margin-top:14px"><div class="kaart extekst">${tekstHtmlEN(t,true)}</div><div class="kaart"><ol class="ltvragen">${EX.vragen[ti].map((v,qi)=>exVraagHtml(ti,qi)).join('')}</ol></div></div>`).join('')}
   <div class="voet" style="justify-content:center"><button class="knop" onclick="EX=null;go('examen')">Naar de examentraining</button></div></div>`;
};

// ----- literatuur en leesdossier -----
const LD_SLEUTEL='engniveau-leesdossier';
function ldLijst(){ try{ return JSON.parse(localStorage.getItem(LD_SLEUTEL)||'[]') }catch(e){ return [] } }
function ldBewaar(l){ try{ localStorage.setItem(LD_SLEUTEL,JSON.stringify(l)) }catch(e){} try{ S.leesdossier=l.length; bewaar(false) }catch(e){} }
const LD_VRAGEN=['Waar gaat het boek over? Vertel het in drie zinnen.','Wie is de hoofdpersoon en hoe verandert die in het verhaal?','Wat is volgens jou het thema?','Welk fragment vond je het sterkst, en waarom?','Wat vond je van het boek? Geef twee argumenten.'];
function ldToevoegen(){
  const v=id=>(($('#'+id)||{}).value||'').trim(); const titel=v('ldTitel'), schrijver=v('ldSchrijver');
  if(!titel){ melding('Vul in elk geval de titel in.'); return }
  const l=ldLijst(); l.unshift({titel,schrijver,niveau:v('ldNiveau'),soort:v('ldSoort'),oordeel:+v('ldOordeel')||0,ref:LD_VRAGEN.map((q,i)=>v('ldR'+i)),datum:new Date().toISOString().slice(0,10)});
  ldBewaar(l); melding('Toegevoegd aan je leesdossier.'); go('literatuur');
}
function ldWeg(i){ const l=ldLijst(); if(!l[i]||!confirm(`"${l[i].titel}" uit je leesdossier halen?`)) return; l.splice(i,1); ldBewaar(l); go('literatuur') }
function ldKopieer(){
  const l=ldLijst(); if(!l.length) return;
  const t=l.map(b=>`${b.titel}${b.schrijver?' – '+b.schrijver:''} (${b.soort||'boek'}, ${b.niveau||'?'}, ${b.datum})\n`+LD_VRAGEN.map((q,i)=>b.ref[i]?`  ${q}\n  ${b.ref[i]}`:'').filter(Boolean).join('\n')).join('\n\n');
  try{ navigator.clipboard.writeText(t).then(()=>melding('Je leesdossier staat op het klembord. Plak het in een document voor je docent.')) }catch(e){ melding('Kopiëren lukt niet op dit apparaat.') }
}
SCHERMEN.literatuur=function(){
  const l=ldLijst();
  return `<div class="wrap smal"><div class="top"><h1>Literatuur</h1></div>
   <p>Voor het schoolexamen literatuur (havo en vwo) lees je Engelstalige boeken en leer je erover praten met literaire begrippen. Oefen de begrippen bij Lezen op je dashboard (niveau 11 en 12).</p>
   <div class="kaart"><h3 class="kaartkop">Tijdlijn van de Engelstalige literatuur</h3>${LIT_PERIODES.map(p=>`<details class="ltdetails"><summary><b>${esc(p.p)}</b> <span class="zacht">${esc(p.j)}</span></summary><p class="klein">${esc(p.t)}</p><ul class="klein">${p.w.map(([a,w])=>`<li><b>${esc(a)}</b>: ${esc(w)}</li>`).join('')}</ul></details>`).join('')}</div>
   <div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Beroemde openingszinnen</h3>${LIT_OPENINGEN.map(o=>`<blockquote class="litzin" lang="en">${esc(o.z)}</blockquote><p class="zacht klein">${esc(o.b)}</p><details class="ltdetails"><summary>Wat valt op?</summary><p class="klein">${esc(o.u)}</p></details>`).join('')}</div>
   <div class="kaart" style="margin-top:14px"><h3 class="kaartkop">Mijn leesdossier</h3><p class="zacht klein">Houd bij welke boeken je las, met een korte reflectie. Dit blijft alleen op dit apparaat; met Kopieer zet je het in een document voor je docent.</p>
    ${l.length?`<ul class="ldlijst">${l.map((b,i)=>`<li><b>${esc(b.titel)}</b>${b.schrijver?` <span class="zacht">– ${esc(b.schrijver)}</span>`:''}<small>${esc(b.soort||'boek')} · ${esc(b.niveau||'niveau onbekend')} · ${'★'.repeat(b.oordeel||0)}${'☆'.repeat(5-(b.oordeel||0))} · ${esc(b.datum)}</small><button class="knop zacht klein" onclick="ldWeg(${i})">Weghalen</button></li>`).join('')}</ul>
      <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="ldKopieer()">Kopieer voor je docent</button></div>`:'<p class="zacht">Nog geen boeken.</p>'}
    <details class="ltdetails"><summary><b>Boek toevoegen</b></summary>
     <label class="label" for="ldTitel">Titel</label><input id="ldTitel" class="invoer" lang="en">
     <label class="label" for="ldSchrijver">Schrijver</label><input id="ldSchrijver" class="invoer">
     <label class="label" for="ldSoort">Soort</label><select id="ldSoort" class="invoer"><option>roman</option><option>verhalenbundel</option><option>gedichten</option><option>toneelstuk</option><option>non-fictie</option><option>graphic novel</option></select>
     <label class="label" for="ldNiveau">Hoe moeilijk vond je het Engels?</label><select id="ldNiveau" class="invoer"><option>A2: goed te volgen</option><option>B1: soms woorden opzoeken</option><option>B2: pittig, maar te doen</option><option>C1: echt moeilijk</option></select>
     <label class="label" for="ldOordeel">Hoeveel sterren geef je het?</label><select id="ldOordeel" class="invoer"><option value="5">5</option><option value="4">4</option><option value="3" selected>3</option><option value="2">2</option><option value="1">1</option></select>
     ${LD_VRAGEN.map((q,i)=>`<label class="label" for="ldR${i}">${esc(q)}</label><textarea id="ldR${i}" class="invoer" rows="2"></textarea>`).join('')}
     <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="ldToevoegen()">Toevoegen</button></div></details></div>
   <div class="voet" style="justify-content:flex-start;margin-top:14px"><button class="knop zacht" onclick="go('examen')">Naar de examentraining</button></div></div>`;
};
