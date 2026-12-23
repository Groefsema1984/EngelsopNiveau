// ===== Leesboekjes: veel en makkelijk lezen, met voorlezen en een woordenteller (grote ronde 22-12, "Wat kan erbij" punt 4) =====
// Inhoud: src/inhoud/h5-leesboekjes.js (LEESBOEKJES). Per ERK-band korte verhalen. Je kiest zelf een boekje dat makkelijk voelt;
// na het lezen zeg je hoe het ging (makkelijk, goed te doen, te moeilijk). Geen vragen en geen cijfer: het gaat om veel lezen.
// Opslag alleen getallen: S.lb = {id:[keer gelezen, laatste oordeel 0-2]}, S.lbW = totaal aantal gelezen Engelse woorden,
// S.lbBand = de band die openstaat (na een oordeel van de leerling).
const LB_BANDEN=['A1','A2','B1','B2'];
const lbBandVoor=niv=>niv<=6?'A1':niv<=9?'A2':niv===10?'B1':'B2';
// de band die nu openstaat. S.lbNiv = het niveau toen de band werd gekozen.
// Is het niveau daarna gestegen, dan de hoogste van die band en de band van het niveau.
const lbBandNu=()=>{ const niv=S&&S.niv||5, v=lbBandVoor(niv); if(!LB_BANDEN.includes(S&&S.lbBand)) return v;
  if((+S.lbNiv||0)>=niv) return S.lbBand;
  return LB_BANDEN[Math.max(LB_BANDEN.indexOf(v),LB_BANDEN.indexOf(S.lbBand))] };
const lbZetBand=i=>{ S.lbBand=LB_BANDEN[i]; S.lbNiv=S.niv||5 };
const lbStaat=()=>{ if(!S.lb||typeof S.lb!=='object') S.lb={}; return S.lb };
const lbWoorden=b=>b.alineas.join(' ').split(/\s+/).filter(w=>/[A-Za-z]/.test(w)).length;
const lbOordeel=['makkelijk','goed te doen','te moeilijk'];
let LB=null;

SCHERMEN.leesboekjes=function(){
  const st=lbStaat(), mijn=lbBandNu(), w=+S.lbW||0;
  const kaart=b=>{ const r=st[b.id]; return `<button class="verder" onclick="lbOpen('${b.id}')"><b><span aria-hidden="true">${b.beeld}</span> <span lang="en">${esc(b.titel)}</span></b><small>${esc(b.nl)} · ${lbWoorden(b)} woorden${r?` · ${r[0]===1?'1 keer':r[0]+' keer'} gelezen`:''}</small><span>›</span></button>` };
  const band=x=>{ const lijst=LEESBOEKJES.filter(b=>b.erk===x); if(!lijst.length) return '';
    const open=x===mijn; return `<details class="ltdetails lbband"${open?' open':''}><summary><b>${x}</b>${open?' · hier begin je':''}</summary>${lijst.map(kaart).join('')}</details>` };
  return `<div class="wrap smal"><div class="top"><h1>Leesboekjes</h1></div>
   <p>Korte Engelse verhalen om lekker veel te lezen. Kies een boekje dat makkelijk voelt. Je mag het laten voorlezen terwijl je meeleest.</p>
   <div class="kaart lbteller"><span class="eyebrow">Jouw woordenteller</span><p class="wtgetal"><b>${w.toLocaleString('nl-NL')}</b> Engelse woorden gelezen</p>
    <p class="zacht klein">Wie veel makkelijke tekst leest, leert vanzelf nieuwe woorden. Ken je in een stukje meer dan een paar woorden niet? Kies dan een makkelijker boekje.</p></div>
   <div class="kaart" style="margin-top:14px">${LB_BANDEN.map(band).join('')}</div></div>`;
};
function lbOpen(id){ const b=LEESBOEKJES.find(x=>x.id===id); if(!b) return; LB={b,klaar:false}; go('leesboekje') }
function lbLees(){
  const el=document.getElementById('lbTekst'); if(!el) return;
  if(typeof bezigMetVoorlezen==='function'&&bezigMetVoorlezen()){ stopVoorlezen(); return }
  stopVoorlezen(); try{ ontgrendelAudio() }catch(e){}
  speelStukken(LB.b.alineas.map(t=>({taal:'en',t})),undefined,true);
}
function lbKlaar(o){
  if(!LB) return; const st=lbStaat(), b=LB.b, r=st[b.id]||[0,1];
  st[b.id]=[r[0]+1,o]; S.lbW=(+S.lbW||0)+lbWoorden(b);
  // keuring 16: het oordeel bepaalt welke band de volgende keer openstaat (S.lbBand). Makkelijk is goed; pas als alle
  // boekjes in de band gelezen zijn, staat de band erboven open. Te moeilijk: de band eronder, als die er is.
  const i=LB_BANDEN.indexOf(b.erk), alles=LEESBOEKJES.filter(x=>x.erk===b.erk).every(x=>st[x.id]);
  let tip='';
  // makkelijk: nooit omlaag. te moeilijk: nooit omhoog.
  const nu=LB_BANDEN.indexOf(lbBandNu());
  if(o===0){ const doel=alles&&i<LB_BANDEN.length-1?i+1:i, nieuw=Math.max(nu,doel); lbZetBand(nieuw);
    if(nieuw>nu&&alles&&nieuw===i+1) tip=`Je hebt alle boekjes van ${b.erk} gelezen. Probeer nu ${LB_BANDEN[nieuw]}.`;
    else if(alles&&i===LB_BANDEN.length-1) tip=`Je hebt alle boekjes van ${b.erk} gelezen. Lees ze nog eens, of kies een ander boekje.`;
    else if(nieuw>nu) tip=`Dit boekje ging goed. Lees nu meer boekjes van ${LB_BANDEN[nieuw]}.`;
    else tip='Fijn, zo hoort het. Lees veel boekjes zoals dit.' }
  else if(o===1) tip='Precies goed. Zo leer je de meeste woorden.';
  else { const nieuw=Math.min(nu,Math.max(0,i-1)); lbZetBand(nieuw);
    tip=i>0?`Kies de volgende keer een boekje van ${LB_BANDEN[nieuw]}. Makkelijk lezen werkt het best.`:'Laat het boekje voorlezen en lees mee. Dat helpt.' }
  bewaar(); try{ stopVoorlezen() }catch(e){}
  melding(`${lbWoorden(b)} woorden erbij. ${tip}`); LB=null; go('leesboekjes');
}
SCHERMEN.leesboekje=function(){
  if(!LB) return SCHERMEN.leesboekjes();
  const b=LB.b;
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="LB=null;stopVoorlezen();go('leesboekjes')">← Leesboekjes</button><h1><span aria-hidden="true">${b.beeld}</span> <span lang="en">${esc(b.titel)}</span></h1></div>
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">${esc(b.erk)} · ${lbWoorden(b)} woorden</span>
    <div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="lbLees()">🔊 Lees voor</button></div>
    <div class="lbtekst" id="lbTekst" lang="en">${b.alineas.map(a=>`<p>${esc(a)}</p>`).join('')}</div>
    <details class="ltdetails"><summary>Moeilijke woorden</summary><ul class="klein lbwoordjes">${b.woordjes.map(([w,nl])=>`<li><b lang="en">${esc(w)}</b> = ${esc(nl)}</li>`).join('')}</ul></details></div>
   <div class="kaart" style="margin-top:12px"><fieldset class="schrcrit"><legend><b>Uit! Hoe was het?</b></legend>
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap">${lbOordeel.map((t,i)=>`<button class="knop ${i===1?'':'zacht'}" onclick="lbKlaar(${i})">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div></fieldset></div></div>`;
};
// knop op het dashboard, na Schrijven (vanaf groep 7, zelfde grens als Schrijven)
(function(){
  const _home=SCHERMEN.home;
  SCHERMEN.home=function(...a){ const h=_home.apply(this,a); if(!S||!S.niv||S.niv<5||typeof LEESBOEKJES==='undefined') return h;
    const knop=`<button class="verder" onclick="go('leesboekjes')"><b>Leesboekjes</b><small>Korte Engelse verhalen om veel te lezen, met voorlezen${S.lbW?` · ${(+S.lbW).toLocaleString('nl-NL')} woorden gelezen`:''}</small><span>›</span></button>`;
    const i=h.indexOf(`<button class="verder" onclick="go('schrijven')">`); return i<0?h:h.slice(0,i)+knop+h.slice(i) };
})();
