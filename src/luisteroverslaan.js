// ===== Luistervraag overslaan als het geluid niet werkt (kwaliteitscontrole 1-1-2027) =====
// Lukt voorlezen niet, dan kan het kind een luistervraag overslaan. Die telt niet mee: niet goed, niet fout,
// niet in de foutenbank. In de instaptoets en de niveautoets komt er een vraag zonder luisteren van hetzelfde niveau voor in de plaats.
function isLuistervraag(it){ if(!it) return false; const ld=LD[it.ld]||{};
  return !!it.dictee||ld.dom==='K'||/\.horen$/.test(it.ld)||/^\s*(Luister|Je hoort)/i.test(String(it.vraag||'').replace(/<[^>]+>/g,'')) }
function stemMislukt(){
  try{ if(typeof scherm==='undefined'||scherm!=='quiz'||!Q||!Q.it||Q.klaar||!isLuistervraag(Q.it)) return;
    if($('#luisterOver')) return; const k=$('#qknoppen'); if(!k) return;
    const b=document.createElement('button'); b.type='button'; b.id='luisterOver'; b.className='knop zacht'; b.textContent='Ik hoor niets: sla over';
    b.onclick=luisterOverslaan; k.prepend(b);
    const uit=document.createElement('p'); uit.className='zacht klein'; uit.id='luisterOverTekst'; uit.textContent='Het geluid werkt nu niet. Sla deze vraag over. Hij telt niet mee.'; k.after(uit) }catch(e){}
}
function luisterOverslaan(){
  const it=Q&&Q.it; if(!it||!SES) return; try{ stopVoorlezen() }catch(e){}
  // onthoud welk domein niet te maken was (niveautoets: dat domein telt dan niet als 0%, tweede controle 2-1-2027)
  SES.luisterOver=Array.from(new Set((SES.luisterOver||[]).concat([it.dom||(LD[it.ld]||{}).dom])));
  try{ event({t:'item',sj:it.ld+'|'+it.vorm,ld:it.ld,vorm:it.vorm,niv:it.niv,skip:true,geluid:false}) }catch(e){}
  if(SES.soort==='oefen'){ if(SES.vormen&&SES.vormen.length) SES.vormen.pop(); if(SES.tw&&SES.tw.length) SES.tw.pop(); return setTimeout(volgendeItem,0) }
  // instap of toets: een vraag zonder luisteren van hetzelfde niveau, liefst hetzelfde domein
  const niv=it.niv||(LD[it.ld]||{}).niv; const zonder=l=>l.niv===niv&&l.id!==it.ld&&l.dom!=='K'&&!/\.horen$/.test(l.id);
  const kand=LDS.filter(zonder);
  let nieuw=null; for(const l of shuffle(kand)){ try{ const x=maakItem(l.id,{trede:3,vorm:l.antw?'open':'mc',bron:it.bron}); if(!isLuistervraag(x)){ nieuw=x; break } }catch(e){} }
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
