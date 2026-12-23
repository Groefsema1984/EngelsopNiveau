// ===== Klassikaal oefenen op het digibord, voor groep 3 t/m 6 (grote ronde 22-12, "Wat kan erbij" punt 5) =====
// De klas luistert en antwoordt samen; de leerkracht bedient het bord. Veel leerkrachten in de onderbouw zijn onzeker over hun
// eigen uitspraak: daarom spreekt de app elk woord uit met de Britse stem (Aoede), zo vaak als nodig en ook langzaam.
// Twee vormen: "Woorden leren" (plaatje, woord, horen en in koor nazeggen) en "Wat hoor je?" (de app zegt een woord, de klas
// wijst het plaatje aan). Er wordt niets bewaard en er is geen inlog nodig: engelsopniveau.nl/#klassikaal of via Docent.
const KL_NIV_MAX=4;
let KL=null;
// Wat hoor je? werkt alleen als het plaatje het woord echt laat zien. Niet bij woorden met een plaatje dat ook bij een ander
// woord in het thema hoort (alle dagen 📅), bij plaatjes die alleen iets oproepen (eleven ⚽, twelve 🥚) en bij de maanden.
const KL_RAAD_NIET=['weather','eleven','twelve','cheap','team','game','park','win','nurse','vet','shop assistant','go shopping','money','marbles','playground','cold'];
const KL_RAAD_THEMA_NIET=['De maanden van het jaar'];
// keuring 16: woorden waarvan de plaatjes op het bord op elkaar lijken. Die komen nooit samen in één ronde van Wat hoor je?
const KL_SAMEN=[['mother','aunt'],['father','uncle'],['grandma','grandparents'],['grandpa','grandparents'],['sister','twins'],['family','grandparents','twins'],
  ['bed','bedroom'],['hand','finger'],['foot','leg'],['eye','face','head','mouth','nose','hair'],['rain','cloud','wind'],['bird','chicken','duck'],['bread','sandwich'],['train','tram','underground','station'],['boat','ferry'],['car','taxi'],['bike','motorbike','scooter'],
  ['baker','cook'],['cold','snow'],['sun','cold'],['yellow','gold','orange'],['shoes','boots'],['hat','cap'],['pen','pencil','crayon'],['book','notebook'],['draw','paint'],['doll','teddy bear'],['street','bus stop']];
const klSamen=(a,b)=>KL_SAMEN.some(g=>g.includes(a)&&g.includes(b));
// bij Woorden leren geen plaatje als het plaatje alleen iets oproept en het woord niet laat zien (eleven ⚽, twelve 🥚, jump 🦘)
const KL_GEEN_PLAATJE=['eleven','twelve','jump','marbles','cheap','vet','nurse','win','team','playground','shop assistant'];
function klRaadPool(t){ if(KL_RAAD_THEMA_NIET.includes(t.naam)) return []; const tel={}; t.lijst.forEach(e=>{ tel[e.pic]=(tel[e.pic]||0)+1 });
  return t.lijst.filter(e=>tel[e.pic]===1&&!KL_RAAD_NIET.includes(e.w)&&!KL_GEEN_PLAATJE.includes(e.w)) }
function klThemas(){ return (typeof WT_BESTAAND!=='undefined'?WT_BESTAAND:[]).filter(t=>t.niv<=KL_NIV_MAX).map(t=>({naam:t.naam,niv:t.niv,lijst:t.lijst.filter(e=>e&&e.w&&e.pic)})).filter(t=>t.lijst.length>=6).sort((a,b)=>a.niv-b.niv) }
const klGroep=niv=>niv<=2?'groep 3-4':'groep 5-6';
function klSpreek(w,langzaam){ try{ stopVoorlezen(); ontgrendelAudio() }catch(e){} speelStukken([{taal:'en',t:w}],langzaam?.7:.9,false) }
function klMeng(a){ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]] } return b }

SCHERMEN.klassikaal=function(){
  const th=klThemas(), groep=g=>th.filter(t=>klGroep(t.niv)===g);
  const knop=t=>{ const i=th.indexOf(t); return `<div class="klthema"><b>${esc(t.naam)}</b><span class="zacht klein">${t.lijst.length} woorden</span>
    <div class="voet" style="justify-content:flex-start;margin-top:6px"><button class="knop klein" onclick="klStart(${i},'leer')">Woorden leren</button>${klRaadPool(t).length>=6?`<button class="knop zacht klein" onclick="klStart(${i},'raad')">Wat hoor je?</button>`:''}</div></div>` };
  return `<div class="wrap"><div class="top"><h1>Klassikaal oefenen</h1></div>
   <div class="kaart"><p>Voor het digibord in groep 3 tot en met 6. De klas luistert en antwoordt samen. U hoeft de woorden niet zelf voor te zeggen: de app spreekt ze uit met een Britse stem, zo vaak als u wilt.</p>
    <ul class="klein"><li><b>Woorden leren</b>: laat het woord horen en zeg het in koor na.</li><li><b>Wat hoor je?</b>: de app zegt een woord. De klas wijst het goede plaatje aan, en u tikt het aan.</li></ul>
    <p class="zacht klein">Er wordt niets bewaard en er zijn geen namen nodig.</p></div>
   ${['groep 3-4','groep 5-6'].map(g=>`<div class="kaart" style="margin-top:14px"><h3 class="kaartkop">${g}</h3><div class="klthemas">${groep(g).map(knop).join('')}</div></div>`).join('')}
   <div class="voet" style="justify-content:flex-start"><button class="terug" onclick="KL=null;go(S&&S.naam?'home':'welkom')">← Terug</button></div></div>`;
};
function klStart(i,vorm){ const t=klThemas()[i]; if(!t) return; if(vorm==='raad'&&klRaadPool(t).length<6) vorm='leer'; KL={t,vorm,rij:klMeng(vorm==='raad'?klRaadPool(t):t.lijst),pos:0,goed:0,keus:null,opties:null}; klZet(); go('klassikaalBord'); if(vorm==='raad') klSpreek(KL.rij[0].w) }
function klZet(){ if(!KL) return; KL.keus=null;
  if(KL.vorm==='raad'){ const e=KL.rij[KL.pos], gebruikt=new Set([e.pic]), ander=[];
    klMeng(klRaadPool(KL.t)).forEach(x=>{ if(ander.length<3&&x.w!==e.w&&!gebruikt.has(x.pic)&&!klSamen(x.w,e.w)&&!ander.some(y=>klSamen(x.w,y.w))){ gebruikt.add(x.pic); ander.push(x) } }); KL.opties=klMeng([e].concat(ander)) } }
function klVolgende(){ if(!KL) return; KL.pos++; if(KL.pos>=KL.rij.length){ KL.klaar=true } else klZet(); go('klassikaalBord');
  if(!KL.klaar&&KL.vorm==='raad') setTimeout(()=>klSpreek(KL.rij[KL.pos].w),400) }
function klKies(j){ if(!KL||KL.keus!=null) return; KL.keus=j; if(KL.opties[j].w===KL.rij[KL.pos].w) KL.goed++; go('klassikaalBord') }
SCHERMEN.klassikaalBord=function(){
  if(!KL) return SCHERMEN.klassikaal();
  const kop=`<div class="top"><button class="terug" onclick="KL=null;go('klassikaal')">← Thema's</button><h1>${esc(KL.t.naam)}</h1><span class="chip">${Math.min(KL.pos+1,KL.rij.length)} / ${KL.rij.length}</span></div>`;
  if(KL.klaar) return `<div class="wrap">${kop}<div class="kaart klbord"><p class="klgroot">Klaar!</p>${KL.vorm==='raad'?`<p>De klas had er <b>${KL.goed}</b> van de ${KL.rij.length} goed.</p>`:'<p>Alle woorden geweest.</p>'}
    <div class="voet" style="justify-content:center"><button class="knop" onclick="klStart(klThemas().findIndex(t=>t.naam===KL.t.naam),KL.vorm)">Nog een keer</button><button class="knop zacht" onclick="KL=null;go('klassikaal')">Ander thema</button></div></div></div>`;
  const e=KL.rij[KL.pos], hoor=`<button class="knop" onclick="klSpreek(${esc(JSON.stringify(e.w))})">🔊 Laat horen</button><button class="knop zacht" onclick="klSpreek(${esc(JSON.stringify(e.w))},true)">🐢 Langzaam</button>`;
  if(KL.vorm==='leer') return `<div class="wrap">${kop}<div class="kaart klbord">${KL_GEEN_PLAATJE.includes(e.w)?'':`<div class="klplaatje" aria-hidden="true">${e.pic}</div>`}<p class="klgroot" lang="en">${esc(e.w)}</p><p class="zacht">${esc(e.bet)}</p>
    <div class="voet" style="justify-content:center;flex-wrap:wrap">${hoor}<button class="knop zacht" onclick="klVolgende()">Volgende ›</button></div>
    <p class="zacht klein">Laat het woord horen. Zeg het daarna samen na, twee keer.</p></div></div>`;
  const na=KL.keus!=null, goedJ=KL.opties.findIndex(x=>x.w===e.w);
  return `<div class="wrap">${kop}<div class="kaart klbord"><p class="klvraag">Welk woord hoor je? Wijs het plaatje aan.</p><div class="voet" style="justify-content:center;flex-wrap:wrap">${hoor}</div>
    <div class="klopties">${KL.opties.map((o,j)=>`<button type="button" class="klop${na?(j===goedJ?' goed':j===KL.keus?' fout':''):''}" onclick="klKies(${j})" aria-label="Plaatje ${j+1}${na?': '+esc(o.w):''}"><span aria-hidden="true">${o.pic}</span>${na?`<small lang="en">${esc(o.w)}</small>`:''}</button>`).join('')}</div>
    ${na?`<p class="klgroot" lang="en">${esc(e.w)}</p><div class="voet" style="justify-content:center"><button class="knop" onclick="klVolgende()">Volgende ›</button></div>`:'<p class="zacht klein">Laat de klas wijzen of het nummer roepen. Tik dan het plaatje aan dat de klas kiest.</p>'}</div></div>`;
};
// toegang: engelsopniveau.nl/#klassikaal (zonder inlog) en een knop op het docentscherm
(function(){
  if(typeof start==='function'){ const _start=start; start=function(){ if(location.hash==='#klassikaal'){ laad(); try{ hulpstandToepassen() }catch(e){} return go('klassikaal') } return _start() } }
  const _dl=SCHERMEN.docentLogin;
  if(_dl) SCHERMEN.docentLogin=function(...a){ const h=_dl.apply(this,a); const k=`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Groep 3 tot en met 6</span><h3 style="margin:6px 0">Klassikaal oefenen op het digibord</h3><p class="klein">Woorden horen en samen nazeggen, zonder inloggen. De app spreekt alles uit.</p><div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="go('klassikaal')">Open klassikaal oefenen</button></div></div>`;
    const i=h.lastIndexOf('</div>'); return i<0?h+k:h.slice(0,i)+k+h.slice(i) };
})();
