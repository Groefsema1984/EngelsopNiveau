// ===== Luistervraag overslaan als het geluid niet werkt (kwaliteitscontrole 1-1-2027) =====
// Lukt voorlezen niet, dan kan het kind een luistervraag overslaan. Die telt niet mee: niet goed, niet fout,
// niet in de foutenbank. In de instaptoets en de niveautoets komt er een vraag zonder luisteren van hetzelfde niveau voor in de plaats.
function isLuistervraag(it){ if(!it) return false; const ld=LD[it.ld]||{};
  return !!it.dictee||ld.dom==='K'||/\.horen$/.test(it.ld)||/^\s*(Luister|Je hoort)/i.test(String(it.vraag||'').replace(/<[^>]+>/g,'')) }
function stemMislukt(){
  try{ if(typeof scherm==='undefined'||scherm!=='quiz'||!Q||!Q.it||Q.klaar||!isLuistervraag(Q.it)) return;
    if($('#luisterOver')) return; const k=$('#qknoppen'); if(!k) return;
    const b=document.createElement('button'); b.type='button'; b.id='luisterOver'; b.className='knop zacht'; b.textContent='Ik hoor niets: sla over';
    b.onclick=luisterOverslaan;
    const uit=document.createElement('p'); uit.className='zacht klein'; uit.id='luisterOverTekst'; uit.textContent='Het geluid werkt nu niet. Sla deze vraag over. Hij telt niet mee.';
    // tweede controle 2-1-2027: de knop staat direct onder "Luister nog een keer", waar het kind zoekt
    const dk=document.querySelector('.dicteeknop');
    if(dk&&dk.parentNode){ dk.after(b); b.after(uit) } else { k.prepend(b); k.after(uit) } }catch(e){}
}
// Niet wachten tot alle pogingen om voor te lezen op zijn (dat kan bijna een halve minuut duren): is er na 8 seconden
// nog niets te horen geweest bij een luistervraag, dan komt de knop er al (tweede controle 2-1-2027).
const LUISTER_WACHT=8000; let luisterGespeeld=0, luisterTimer=null;
try{ document.addEventListener('playing',()=>{ luisterGespeeld=Date.now() },true) }catch(e){}
function luisterWacht(it){ clearTimeout(luisterTimer); const t0=Date.now();
  luisterTimer=setTimeout(()=>{ try{ if(!Q||Q.it!==it||Q.klaar) return; if(luisterGespeeld>=t0) return;
    // de opnames spelen via new Audio() buiten de pagina: hun playing-event komt niet bij document aan (keuring 16)
    if(typeof STEM!=='undefined'&&STEM&&((STEM.gespeeld||0)>=t0||(STEM.audio&&!STEM.audio.paused))) return;
    if('speechSynthesis' in window&&speechSynthesis.speaking) return; stemMislukt() }catch(e){} },LUISTER_WACHT) }
if(typeof toonItem==='function'){ const _toonItemLO=toonItem;
  toonItem=function(it){ const r=_toonItemLO.apply(this,arguments); try{ if(isLuistervraag(it)) luisterWacht(it) }catch(e){} return r } }
function luisterOverslaan(){
  const it=Q&&Q.it; if(!it||!SES) return; try{ stopVoorlezen() }catch(e){}
  // instaptoets: twee keer geen geluid = de rest van de instaptoets zonder Luisteren, en geen niveau voor Luisteren
  if(SES.soort==='instap'){ SES.luisterSkip=(SES.luisterSkip||0)+1; if(SES.luisterSkip>=2) SES.geenLuister=true }
  // onthoud welk domein niet te maken was (niveautoets: dat domein telt dan niet als 0%, tweede controle 2-1-2027)
  SES.luisterOver=Array.from(new Set((SES.luisterOver||[]).concat([it.dom||(LD[it.ld]||{}).dom])));
  try{ event({t:'item',sj:it.ld+'|'+it.vorm,ld:it.ld,vorm:it.vorm,niv:it.niv,skip:true,geluid:false}) }catch(e){}
  if(SES.soort==='oefen'){ if(SES.vormen&&SES.vormen.length) SES.vormen.pop(); if(SES.tw&&SES.tw.length) SES.tw.pop(); return setTimeout(volgendeItem,0) }
  // instap of toets: een vraag zonder luisteren van hetzelfde niveau, liefst hetzelfde domein
  const niv=it.niv||(LD[it.ld]||{}).niv; const zonder=l=>l.niv===niv&&l.id!==it.ld&&l.dom!=='K'&&!/\.horen$/.test(l.id);
  // vervanger volgens de regels van de toets (tweede controle 2-1-2027): alleen leerdoelen die in een toets mogen (toetsLds),
  // met de vaste toetsvorm; eerst hetzelfde domein als de overgeslagen vraag
  let kand=[]; try{ kand=domsVan(niv).map(d=>d.id).filter(d=>d!=='K').flatMap(d=>toetsLds(niv,d)).filter(zonder) }catch(e){}
  if(!kand.length) kand=LDS.filter(l=>zonder(l)&&!l.oefen);
  const dom=it.dom||(LD[it.ld]||{}).dom; kand=shuffle(kand).sort((a,b)=>(a.dom===dom?0:1)-(b.dom===dom?0:1));
  let nieuw=null; for(const l of kand){ try{ let x=maakItem(l.id,{trede:3,bron:it.bron}); if(!['open','mc'].includes(x.vorm)&&typeof VAST==='function') x=maakItem(l.id,{trede:3,vorm:VAST(x),bron:it.bron}); if(!isLuistervraag(x)){ nieuw=x; break } }catch(e){} }
  if(!nieuw){ melding('Deze vraag telt niet mee.',3000); if(SES.soort==='instap'){ SES.geluidOver=(SES.geluidOver||0)+1;
    if(SES.geluidOver>=3){ melding('Het geluid werkt nu niet. Doe de instaptoets later nog een keer.',6000); SES=null; return go('home') }
    try{ instapVraag() }catch(e){} return setTimeout(volgendeItem,0) } if(SES.items){ SES.items.splice(SES.i,1); SES.n=SES.items.length; if(SES.i>=SES.n) return go('home'); return setTimeout(()=>toonItem(SES.items[SES.i]),0) } return go('home') }
  if(SES.soort==='instap') SES.blok[SES.bi]=nieuw; else if(SES.items) SES.items[SES.i]=nieuw;
  setTimeout(()=>toonItem(nieuw),0);
}

// Niveautoets: een domein waarvan alle vragen zijn overgeslagen omdat het geluid niet werkte, telt niet als 0%.
// Zijn de andere domeinen gehaald, dan krijgt het kind het niveau nog niet: eerst Luisteren met geluid. Er gaat niets terug.
if(typeof eindeToets==='function'){ const _eindeToetsLO=eindeToets;
  eindeToets=function(){
    if(!SES||SES.soort!=='toets'||!SES.luisterOver||!SES.luisterOver.length) return _eindeToetsLO.apply(this,arguments);
    const doms=SES.herk||domsVan(SES.niv).map(d=>d.id);
    const leeg=doms.filter(d=>SES.luisterOver.includes(d)&&!SES.antw.some(a=>a.it.dom===d));
    if(!leeg.length) return _eindeToetsLO.apply(this,arguments);
    const rest=doms.filter(d=>!leeg.includes(d)); if(!rest.length){ SES.antw.forEach(a=>verwerkStil(a.it,a.res)); bewaar(); return luisterToetsOpen(leeg,[]) }
    SES.herk=rest;
    if(toetsVerlengen()) return _volgendeItem();
    const fout=rest.filter(d=>!toetsDomeinUitslag(d).gehaald);
    // andere domeinen niet gehaald: de gewone uitslag voor die domeinen (Luisteren blijft zoals het was)
    if(fout.length){ SES.verlengd=SES.verlengd||[]; const v=toetsVerlengen; toetsVerlengen=()=>false; try{ return _eindeToetsLO.apply(this,arguments) } finally { toetsVerlengen=v } }
    // alles wat te maken was, is gehaald: nog geen niveau, eerst Luisteren met geluid
    SES.antw.forEach(a=>verwerkStil(a.it,a.res)); bewaar();
    return luisterToetsOpen(leeg,rest) } }
function luisterToetsOpen(leeg,gehaald){ oefenActief=false; const n=SES.niv;
  try{ event({t:'toets',soort:'Niveautoets',niveau:n,geslaagd:false,open:leeg,geluid:false}) }catch(e){}
  const namen=leeg.map(d=>DOM[d].naam).join(' en ');
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Niveautoets Niveau ${n}</span>
   <h2>${gehaald.length?'De rest is gehaald!':'Deze toets telt nog niet.'}</h2>
   <p>${esc(namen)} kon je niet maken, want het geluid werkte niet. Dat telt niet als fout.</p>
   <p>Maak de toets nog een keer als het geluid weer werkt. Dan kun je verder.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="go('home')">Naar dashboard</button></div></div></div>`}) }

// Instaptoets zonder geluid (na twee keer overslaan): geen luistervragen meer, en Luisteren krijgt geen niveau in het profiel.
if(typeof instapVraag==='function'){ const _instapVraagLO=instapVraag;
  instapVraag=function(){ if(!SES||!SES.geenLuister) return _instapVraagLO.apply(this,arguments);
    // domsVan is een const: zet Luisteren even op een niveau dat niet bestaat, zolang deze vraag gekozen wordt
    const K=DOMEINEN.find(d=>d.id==='K'); if(!K) return _instapVraagLO.apply(this,arguments); const v=K.vanaf; K.vanaf=99;
    try{ return _instapVraagLO.apply(this,arguments) } finally { K.vanaf=v } } }
if(typeof instapKlaar==='function'){ const _instapKlaarLO=instapKlaar;
  instapKlaar=function(){ const geen=!!(SES&&SES.geenLuister); const r=_instapKlaarLO.apply(this,arguments);
    if(geen){ try{ if(S.plaatsing&&S.plaatsing.profiel){ delete S.plaatsing.profiel.K; S.plaatsing.zonderGeluid=true; bewaar() } melding('Luisteren kon je zonder geluid niet doen. Dat telt niet mee.',6000) }catch(e){} }
    return r } }
