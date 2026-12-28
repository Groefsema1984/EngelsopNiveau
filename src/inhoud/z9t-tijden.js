// Melding Sander 27-12: "Het wordt bijna niet duidelijk welke tijd het nu is" en "bij fout mag de uitleg uitgebreider".
// 1) Andere uitleg na een fout = de stappen van het beslisschema (signaalwoord, welke tijd, wie, vorm) met het goede antwoord per stap.
// 2) Een knop "Tijden" bij werkwoordstijden tijdens het oefenen: signaalwoorden, wanneer, vorm en voorbeeld per tijd,
//    alleen de tijden tot en met het niveau van de vraag. Niet bij toetsen.
(function(){
  if(typeof LDS==='undefined') return;
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  // ---------- 1) uitleg in stappen ----------
  LDS.filter(l=>typeof l.schema==='function').forEach(ld=>{
    const oud=ld.anders;
    ld.anders=v=>{ let st=null; try{ st=ld.schema(v) }catch(e){}
      if(!Array.isArray(st)||!st.length) return oud?oud(v):ld.uitleg;
      const r=st.map((x,i)=>{ const g=(x.opties||[]).find(o=>o[1]); return `<b>${i+1}.</b> ${x.vraag} → <b>${g?g[0]:''}</b>` });
      return `<b>Zo vind je de goede vorm:</b><br>${r.join('<br>')}` };
  });
  // ---------- 2) tijdenkaart ----------
  const TIJDEN=[
    {niv:5,naam:'Present simple',wanneer:'Een gewoonte of een feit.',sig:'every day, usually, often, always, never',vorm:'I play, he plays (met -s bij he, she, it)',vb:'She plays tennis every Monday.'},
    {niv:5,naam:'Present continuous',wanneer:'Nu bezig, of even tijdelijk.',sig:'now, right now, at the moment, Look!, Listen!, this week',vorm:'am / is / are + -ing',vb:'She is playing tennis now.'},
    {niv:5,naam:'Let op',wanneer:'want, like, know, need en love zijn geen acties. Ze krijgen geen -ing, ook niet bij now.',sig:'',vorm:'',vb:'I want a drink now.'},
    {niv:6,naam:'Past simple',wanneer:'Gebeurd en klaar, op een moment in het verleden.',sig:'yesterday, last week, two days ago, in 2010',vorm:'-ed (played) of onregelmatig (went, saw)',vb:'We visited the castle last Saturday.'},
    {niv:8,naam:'Past continuous',wanneer:'Even bezig in het verleden, toen er iets anders gebeurde.',sig:'when, while, at eight o\'clock last night',vorm:'was / were + -ing',vb:'I was reading when the lights went out.'},
    {niv:8,naam:'Toekomst',wanneer:'will: je besluit het nu, belooft het of denkt het. going to: een plan, of je ziet het al aankomen.',sig:'I think, I promise, tomorrow, next week, Look!',vorm:'will + werkwoord / am, is, are going to + werkwoord',vb:'Look at the clouds! It is going to rain.'},
    {niv:9,naam:'Present perfect',wanneer:'Gebeurd zonder tijdstip, of het duurt tot nu.',sig:'ever, never, just, already, yet, since, so far (for alleen als het nog duurt)',vorm:'have / has + voltooid deelwoord',vb:'I have never been to London.'}];
  const TIJD_LDS=new Set(LDS.filter(l=>l.dom==='G'&&l.sub==='werkwoorden'&&l.niv>=5&&l.niv<=9&&!/modaal/.test(l.id)).map(l=>l.id));
  globalThis.TIJDEN_EN=TIJDEN; globalThis.TIJD_LDS=TIJD_LDS;
  globalThis.tijdenKaartHtml=niv=>`<div class="kaart tafelkaart regelkaart tijdenkaart"><div class="mkop"><b>De tijden</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div><ul>${
    TIJDEN.filter(t=>t.niv<=niv).map(t=>`<li><b>${esc(t.naam)}</b>: ${esc(t.wanneer)}${t.sig?`<br>Signaalwoorden: ${E(esc(t.sig))}`:''}${t.vorm?`<br>Vorm: ${esc(t.vorm)}`:''}<br>Voorbeeld: ${E(esc(t.vb))}</li>`).join('')}</ul></div>`;
  globalThis.toonTijdenkaart=function(){ const el=$('#rekenmachine'); if(!el) return; if(!el.hidden&&el.dataset.soort==='tk'){ el.hidden=true; return }
    const it=Q&&Q.it; if(!it) return; it.rkGebruikt=true; el.dataset.soort='tk'; el.hidden=false; el.innerHTML=tijdenKaartHtml(Math.max(5,it.niv)) };
  if(typeof regelkaartKnop==='function'){ const _rk=regelkaartKnop;
    regelkaartKnop=function(it){ if(it&&TIJD_LDS.has(it.ld)&&typeof SES!=='undefined'&&SES&&SES.soort==='oefen') return `<button class="rmknop" onclick="toonTijdenkaart()" title="Overzicht van de tijden">📋 Tijden</button>`; return _rk(it) } }
})();
