// ===== Leerdoelen, opgaven maken, tonen en nakijken (taal) =====
// Een leerdoel heeft een generator gen(r) die met een seed een opgave kiest uit een vragenbank (woordenlijst,
// zinnen, teksten) of hem opbouwt met een regel (werkwoordspelling). Elke opgave, spiegelvraag en toetsvraag
// wordt daaruit gemaakt; tools/controleer.js maakt elk leerdoel honderden keren en controleert het resultaat.
//
// Velden van een leerdoel (alle optioneel behalve id, niv, dom, sub, naam, uitleg, gen, vraag):
//   opties(v)  → [[tekst, goed, feedback, denkfout]]       meerkeuze
//   antw(v)    → 'tekst'  (+ alt(v) → andere goede antwoorden, hoofd:true = hoofdletters tellen mee,
//                leesteken:true = leestekens tellen mee) open vraag; fouten(v) → [[fout antwoord, feedback, denkfout]]
//   stappen(v) → [[tekst met {?}, invulwaarde of null]]  uitgewerkt voorbeeld (fase 1) en invulstap (fase 2)
//   waarom     → {vraag, opties:[goed, fout, fout]}       checkvraag bij het uitgewerkte voorbeeld
//   sab(v)     → {intro, stappen:[zinnen], fout, juist, vraag, uitleg}   De Saboteur: zoek de foute zin en verbeter
//   volg(v)    → {vraag, delen:[in goede volgorde], ook:[[andere goede volgorde als indexen]]}
//   tik(v)     → {vraag, woorden:[...], goed:[indexen]}   tik de goede woorden in een zin
//   koppel(v,r)→ {vraag, paren:[[links, rechts]]}
//   v3(v)      → {vraag, goed, bijna, fout, kijkwijzer:[...]}   drie antwoorden vergelijken (schrijven)
//   tekst(v)   → leestekst (html) die boven de vraag staat
//   dictee(v)  → woord of zin die de app voorleest (dictee); de leerling schrijft het op
//   schema(v)  → [{vraag, opties:[[tekst, goed, uitleg bij fout]], vast}]  (vast: opties niet husselen)   beslisschema: eerst de stappen aantikken, dan zelf het
//                antwoord schrijven (werkwoordspelling: tijd, onderwerp, stam, regel). Alleen bij oefenen, niet in toetsen.
const LD = {}; const LDS = [];
function L(def){
  def.rm = false;
  def.verwar = def.verwar||[];
  if(LD[def.id]) throw new Error('Dubbel leerdoel '+def.id);
  LD[def.id]=def; LDS.push(def); return def;
}
const ldsVan = (niv,dom,sub) => LDS.filter(l=>l.niv===niv&&(!dom||l.dom===dom)&&(!sub||l.sub===sub));
// in de instaptoets en de niveautoets: geen leerdoelen die alleen voor oefenen zijn (luisteren: niet elke klas heeft koptelefoons)
const toetsLds = (niv,dom) => { const l=ldsVan(niv,dom).filter(x=>!x.oefen); return l.length?l:ldsVan(niv,dom) };
const subVan = (dom,id) => (SUBDOMEINEN[dom]||[]).find(s=>s.id===id)||{id,naam:id};
const eenheidVan = () => '';
const antwTekst = (ld,v,x=ld.antw?ld.antw(v):'') => String(x);
// stap in een uitwerking: [tekst, invulwaarde]
const st = (t,x=null) => [t,x];

// Groep 3 t/m 6 (niveau 1-4) typen nog geen Engels: herkennen, aantikken, slepen en koppelen wel. Zelf Engelse woorden
// typen komt pas vanaf groep 7 (niveau 5). Reden: in groep 3-6 automatiseren kinderen nog de Nederlandse spelling,
// en Engelse woordbeelden zelf schrijven zit pas in de kerndoelen voor eind groep 8.
const geenTypen = ld => !!(ld && ld.niv<=4 && ld.opties);
// welke vraagvormen kan dit leerdoel op trede 3 (zelf doen)?
function vormen(ld){
  const v=[];
  if(ld.opties){ v.push('mc'); if(!ld.antw) v.push('mc') }
  if(ld.antw) v.push('open','open');
  if(ld.sab) v.push('sab'); if(ld.volg) v.push('volgorde'); if(ld.tik) v.push('tik','tik');
  if(ld.koppel) v.push('koppel'); if(ld.v3) v.push('v3');
  if(ld.schema&&ld.antw) v.push('schema');   // keuring 16: hooguit één op de vijf, en alleen zolang het leerdoel nog niet beheerst is (zie maakItem)
  let u=geenTypen(ld)?v.filter(x=>x!=='open'):v;
  // De Saboteur (foute zin zoeken en verbeteren) pas vanaf de brugklas en niet in de dyslexiemodus, als er een andere vorm is
  if((ld.niv<7||(typeof leesSteun==='function'&&leesSteun()))&&u.some(x=>x!=='sab')) u=u.filter(x=>x!=='sab');
  return u;
}

// ---------- tekst vergelijken ----------
const NORM_QUOTES = s => String(s==null?'':s).replace(/[’‘`´]/g,"'").replace(/[“”„]/g,'"');
function normTekst(s,ld={}){
  let t=NORM_QUOTES(s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  if(!ld.hoofd) t=t.toLowerCase();
  if(!ld.leesteken) t=t.replace(/[.!?;:,]+$/,'').trim();
  return t;
}
function tekstGelijk(x,goed,ld){ const a=normTekst(x,ld); return [].concat(goed).some(g=>a===normTekst(g,ld)) }
const zonderHtml = s => String(s==null?'':s).replace(/<[^>]+>/g,'');

// ---------- opgave maken ----------
// opt: {vorm, trede, seed, bron:'oefen'|'spiegel'|'herhaal'|'toets'|'instap'}
/* Verbetervraag (sab): het foute stuk van de foute zin mag tussen [ ] staan, bijv. "*Het idee met de [minste] stemmen won."
   Dan telt naast de lijst met goede antwoorden ook een goede woordgroep of de hele verbeterde zin goed: elk stuk van de
   verbeterde zin waar het goede antwoord helemaal in staat ("de meeste stemmen", "Het idee met de meeste stemmen won.").
   Zonder [ ] blijft alleen de lijst gelden: de plek van de fout raden is niet betrouwbaar genoeg (keuring 16, 25-12). */
// Eigen vraag (bijv. Geschiedenis: "Bij welk tijdvak hoort die zin wel?"): geen verbetering van de zin zelf. Burgerschap vraagt
// "Hoe moet het wel?": dat is wel een verbetering (keuring 16 B1, 27-12).
const sabEigen = sb => !!(sb&&sb.vraag&&!/^(hoe moet\b[^?]*\bwel\?|herschrijf\b)/i.test(String(sb.vraag).trim()));   // ook 'Hoe moet "snuffeld" wel?' (Taal, Engels)
function sabMetStuk(sb){
  if(!sb||typeof sb.fw!=='string') return sb;
  /* [stuk]{alt1/alt2}: alleen die antwoorden passen op de plek van het stuk (keuring 16 batch J). Zonder {…} past
     alleen sb.juist in de zin; de andere alts tellen dan alleen als los antwoord. */
  const m=/\[([^\]]+)\](?:\{([^}]*)\})?/.exec(sb.fw); const weg=x=>typeof x==='string'?x.replace(/\[([^\]]+)\](?:\{[^}]*\})?/g,'$1'):x;
  const uit=Object.assign({},sb,{fw:weg(sb.fw)});
  if(Array.isArray(sb.stappen)) uit.stappen=sb.stappen.map(weg);
  if(m){ const voor=weg(sb.fw.slice(0,m.index)); uit.stuk={voor,fout:m[1],inZin:m[2]!=null?m[2].split('/').map(x=>x.trim()).filter(Boolean):[sb.juist]} }
  return uit }
function sabWoorden(s){ return (typeof soepelTekst==='function'?soepelTekst:x=>x)(normTekst(String(s||'').replace(/<[^>]+>/g,' '),{})).split(/[^\p{L}\p{N}]+/u).filter(Boolean) }
function sabZinGoed(getypt,sb){
  if(!sb||!sb.stuk) return false;
  const T=sabWoorden(getypt), F=sabWoorden(sb.fw), s=sabWoorden(sb.stuk.voor).length, k=sabWoorden(sb.stuk.fout).length;
  if(!T.length||!k) return false;
  return (sb.stuk.inZin||[sb.juist]).map(sabWoorden).filter(a=>a.length).some(a=>{
    /* de rest van de zin blijft gelijk aan de foute zin: staat een woord van het goede antwoord al voor of na het
       gemarkeerde stuk ('de meeste' na 'de'), dan telt dat woord maar één keer (keuring 16: geen 'de de meeste') */
    let pre=F.slice(0,s), post=F.slice(s+k);
    /* alleen als het antwoord meer is dan de overlap: 'Ik weet [wat] dat waar is.' met 'dat' blijft 'dat dat' */
    for(let n=Math.min(a.length-1,pre.length);n>0;n--) if(a.slice(0,n).join(' ')===pre.slice(pre.length-n).join(' ')){ pre=pre.slice(0,pre.length-n); break }
    for(let n=Math.min(a.length-1,post.length);n>0;n--) if(a.slice(a.length-n).join(' ')===post.slice(0,n).join(' ')){ post=post.slice(n); break }
    const C=pre.concat(a,post), b=pre.length, e=b+a.length;
    for(let i=0;i<=b;i++){ const j=i+T.length; if(j<e||j>C.length) continue; if(T.every((x,n)=>C[i+n]===x)) return true }
    return false }) }
function maakItem(ldId,opt={}){
  const ld=LD[ldId]; const seed=opt.seed||nieuweSeed(); const r=RNG(seed); const v=ld.gen(r);
  const trede=opt.trede||3;
  let vorm=opt.vorm;
  if(!vorm){
    const blok=k=>typeof sjGeblokkeerd==='function'&&sjGeblokkeerd(ldId+'|'+k);
    if(trede===1&&ld.stappen&&!blok('faded1')) vorm='faded1';
    else if(trede<=2&&ld.stappen&&heeftInvulstap(ld,v)&&!blok('faded2')) vorm='faded2';
    else if(ld.schema&&ld.antw&&opt.bron==='nieuw'&&!blok('schema')) vorm='schema';   // nieuw leerdoel: eerst met het beslisschema
    else if(typeof invoerStap==='function'&&invoerStap(ld)==='tik'&&ld.opties&&!blok('mc')) vorm='mc';   // jonge leerlingen: eerst tikken, later typen
    else { let vs=vormen(ld); if(typeof sjabloonFilter==='function') vs=sjabloonFilter(ld,vs);
      if(['onderhoud','herhaal'].includes(opt.bron)||(typeof S!=='undefined'&&S&&S.ld&&ldS(ldId).b>=DREMPEL)) vs=(f=>f.length?f:vs)(vs.filter(x=>x!=='schema'));   // het schema bouwt af: niet bij onderhoud of als het leerdoel beheerst is (keuring 16)
      vorm=vs[Math.floor(RNG(seed+7).f()*vs.length)] }
  }
  if(vorm==='faded2'&&!heeftInvulstap(ld,v)) vorm=ld.antw?'open':'mc';
  // het beslisschema hoort bij oefenen; in een toets of instaptoets wordt het een open vraag
  if(vorm==='schema'&&(!ld.schema||!ld.antw||!['oefen','nieuw','onderhoud','herhaal','spiegel'].includes(opt.bron||'oefen'))) vorm=ld.antw?'open':'mc';
  if(geenTypen(ld)&&(vorm==='open'||vorm==='faded2')) vorm='mc';   // groep 3-6: niet typen
  const it={ key:ldId+'#'+seed, ld:ldId, niv:ld.niv, dom:ld.dom, sub:ld.sub, seed, v, vorm, trede, bron:opt.bron||'oefen', rm:false, r:RNG(seed+99) };
  if(ld.proef&&typeof proefGroep==='function'){ const a=proefGroep(ldId,ld.proef); if(a){ it.proef={[ld.proef]:a}; it.pi=v&&v.proefItem&&vorm!=='volgorde'&&vorm!=='koppel'?1:0 } }   /* werkvormen meten; bij volgorde of koppel geen plaatje */
  it.vraag = ld.vraag?ld.vraag(v):'';
  it.tekst = ld.tekst?ld.tekst(v):'';
  it.fig = ld.fig&&vorm!=='volgorde'&&vorm!=='koppel'?ld.fig(v):'';   // het plaatje hoort bij de vraag zelf, niet bij een tijdlijn of koppelvraag (25-12)
  it.dictee = ld.dictee?ld.dictee(v):'';
  if(ld.antw) it.antw = ld.antw(v);
  it.eenheid = '';
  if(vorm==='mc'){
    if(ld.opties) it.opties=it.r.shuffle(ld.opties(v).map((o,n)=>({n,t:o[0],goed:!!o[1],fb:o[2]||'',tag:o[3]||''})));
    else { // meerkeuze uit het goede antwoord en de bekende fouten
      const f=(ld.fouten?ld.fouten(v):[]).filter(x=>!tekstGelijk(x[0],it.antw,ld));
      const uniek=[]; f.forEach(x=>{ if(!uniek.some(u=>normTekst(u[0],ld)===normTekst(x[0],ld))) uniek.push(x) });
      it.opties=it.r.shuffle([{n:0,t:esc(it.antw),goed:true}].concat(uniek.slice(0,3).map((x,j)=>({n:j+1,t:esc(x[0]),goed:false,fb:x[1]||'',tag:x[2]||''}))));
    }
  }
  if(vorm==='faded1'||vorm==='faded2'){ it.stappen=ld.stappen(v) }
  if(vorm==='faded1'){ const w=ld.waarom?(typeof ld.waarom==='function'?ld.waarom(v):ld.waarom):foutAnalyseVraag(ld,v,it.r);
    it.check={vraag:w.vraag,opties:it.r.shuffle(w.opties.map((t,i)=>({t,goed:i===0})))} }
  if(vorm==='faded2'){ const kand=it.stappen.map((s,i)=>i).filter(i=>typeof it.stappen[i][1]==='string'&&it.stappen[i][1]!=='');
    const midden=kand.filter(i=>i<it.stappen.length-1);
    it.leeg=(midden.length&&it.r.f()<.6)?it.r.pick(midden):kand[kand.length-1] }
  if(vorm==='volgorde'){ const g=ld.volg(v); it.vvraag=g.vraag; it.stappen=g.delen.map(d=>[d]); it.ook=g.ook||[]; it.kring=!!g.kring;
    it.volg=it.r.shuffle(it.stappen.map((s,i)=>i)); if(it.volg.every((x,i)=>x===i)) it.volg.reverse() }
  if(vorm==='sab') it.sab=sabMetStuk(ld.sab(v));
  if(vorm==='tik') it.tik=schudTik(ld.tik(v),it.r);
  if(vorm==='koppel'){ const k=ld.koppel(v,it.r); it.kvraag=k.vraag; it.paren=k.paren; it.rechts=it.r.shuffle(k.paren.map((p,i)=>i)) }
  if(vorm==='v3'){ const k=ld.v3(v); it.v3=k; it.v3volg=it.r.shuffle([0,1,2]) }
  if(vorm==='schema'){ const sc=ld.schema(v); if(!sc||!sc.length) it.vorm=ld.antw?'open':'mc'; }   // geen schema voor deze opgave: gewone vraag
  if(it.vorm==='schema') it.schema=ld.schema(v).map(x=>{ const o=x.opties.map(o=>({t:o[0],goed:!!o[1],fb:o[2]||''})); return {vraag:x.vraag,opties:x.vast?o:it.r.shuffle(o)} });
  return it;
}
function heeftInvulstap(ld,v){ try{ return !!ld.stappen&&ld.stappen(v).some(s=>typeof s[1]==='string'&&s[1]!=='') }catch(e){ return false } }
// spiegelvraag na een fout: met het beslisschema als het leerdoel er een heeft (stap voor stap de regel nog eens doorlopen)
const spiegelVan = (it,bron='spiegel') => maakItem(it.ld,{trede:3,vorm:LD[it.ld].schema&&LD[it.ld].antw&&bron==='spiegel'?'schema':LD[it.ld].antw?'open':(LD[it.ld].opties?'mc':null),bron});

// ---------- tonen ----------
const TREDE_LABEL={faded1:'Voorbeeld',faded2:'Invuloefening',open:'Zelf doen',mc:'Kies het goede antwoord',sab:'De Saboteur',volgorde:'Zet in de goede volgorde',koppel:'Koppel',v3:'Drie antwoorden vergelijken',tik:'Tik de goede woorden aan',schema:'Stap voor stap met het schema'};
/* Kopje boven de vraag. Bij een tikvraag volgt het kopje de keuzes: hele zinnen geven 'zinnen', losse woorden 'woorden', woordgroepen 'antwoorden' (keuring 16, 25-12). */
function tikLosseWoorden(t){ return ((t&&t.woorden)||[]).every(x=>!/\s/.test(String(x).replace(/<[^>]+>/g,' ').trim())) }   /* woordgroepen ('je schoolfoto') geven 'antwoorden' */
/* een keuze is een zin als hij met een hoofdletter begint en op een leesteken eindigt (keuring 16): 'op je telefoon kijken' is geen zin */
function tikKeuzeIsZin(x){ const s=String(x).replace(/<[^>]+>/g,' ').trim().replace(/^["'‘“(]+/,''); const c=s.charAt(0);
  return s.split(/\s+/).length>=2&&c!==c.toLowerCase()&&/[.!?]["'’”)]*$/.test(s) }
function tikZijnZinnen(t){ if(t&&t.kopZinnen===true) return true;   /* kopZinnen = kopje 'zinnen' vastleggen; los van zin (= niet schudden, tikIsZin) */ const w=((t&&t.woorden)||[]).map(x=>String(x).replace(/<[^>]+>/g,' ').trim()).filter(Boolean);
  return w.length>0&&w.filter(tikKeuzeIsZin).length*2>w.length }
function vormLabel(it){ if(it&&it.vorm==='tik'&&it.tik&&!it.tik.alineas) return tikZijnZinnen(it.tik)?'Tik de goede zinnen aan':tikLosseWoorden(it.tik)?'Tik de goede woorden aan':'Tik de goede antwoorden aan';
  return TREDE_LABEL[it.vorm] }

// Contrast bij het uitgewerkte voorbeeld: naast de goede vorm ook de meest gemaakte fout laten zien.
function contrastHtml(it){
  try{ const ld=LD[it.ld]; if(!ld.fouten||it.antw==null) return ''; const f=ld.fouten(it.v).find(x=>x&&x[1]&&!tekstGelijk(x[0],it.antw,ld)); if(!f) return '';
    return `<div class="contrast"><span class="eyebrow">Zo gaat het vaak mis</span><p>Iemand anders schrijft <b>${esc(f[0])}</b>. ${f[1]}</p></div>` }catch(e){ return '' }
}
function invoerVak(id,extra=''){
  return `<div class="reken taalin"><input type="text" id="${id}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Jouw antwoord" ${extra}></div>`;
}
const tekstBlok = it => it.tekst?`<div class="leestekst" tabindex="0">${it.tekst}</div>`:'';
const dicteeKnop = it => it.dictee?`<button type="button" class="knop zacht dicteeknop" onclick="spreekDictee()">🔊 ${it.dom==='L'?'Luister (nog een keer)':'Luister nog een keer'}</button>${String(it.dictee).length>40?'<div class="luisterbalk" role="progressbar" aria-label="Hoe ver het fragment is" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>':''}`:'';
// Korte leeropdracht bij een nieuw leerdoel: uitleg + uitgewerkt voorbeeld (als het leerdoel stappen heeft), daarna zelf proberen.
function leeropdrachtHtml(it){
  if(!it.leeropdracht||it.vorm==='faded1') return ''; const ld=LD[it.ld]; let vb='';
  try{ if(ld.stappen){ const ex=maakItem(it.ld,{seed:it.seed+101,trede:1,bron:'voorbeeld'});
      if(ex.vorm==='faded1'&&String(ex.vraag||'').trim()&&!ex.tekst&&!ex.dictee&&ex.stappen&&ex.stappen.length)
        vb=`<p class="zacht klein">Kijk naar dit voorbeeld:</p><div class="vraag">${ex.vraag}</div><ol class="stappen">${ex.stappen.map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>` } }catch(e){ vb='' }
  return `<div class="uitlegblok leeropdracht"><span class="eyebrow">Nieuw! Zo werkt het</span><p>${ld.uitleg}</p>${vb}</div><p class="eyebrow">Nu jij!</p>`;
}
function itemHtml(it){
  const ld=LD[it.ld]; let h='';
  const vraag=`${tekstBlok(it)}<div class="vraag">${it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}${dicteeKnop(it)}`;
  switch(it.vorm){
    case 'open': h=vraag+invoerVak('antw'); break;
    case 'mc':
      h=vraag+`<div class="opties">${it.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${keuzeLabels(vraag,it.opties)[i]}</span><span>${o.t}</span></button>`).join('')}</div>`;
      break;
    case 'faded1':
      h=`<div class="uitlegblok"><span class="eyebrow">Zo werkt het</span><p>${ld.uitleg}</p></div>`+vraag+
        `<ol class="stappen">${it.stappen.map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`+contrastHtml(it)+
        `<div class="checkvraag"><b>Checkvraag:</b> ${esc(it.check.vraag)}</div><div class="opties">${it.check.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABC'[i]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
      break;
    case 'faded2':
      h=vraag+`<ol class="stappen">${it.stappen.map((s,i)=>i===it.leeg?`<li class="leegstap">${s[0].replace(/\{\?\}/,'<b>…</b>')}<div style="margin-top:8px">${invoerVak('antw')}</div></li>`:`<li>${vulIn(s)}</li>`).join('')}</ol><p class="zacht klein">Vul de lege stap in.</p>`;
      break;
    case 'sab':
      h=`${tekstBlok(it)}<div class="vraag">${it.sab.intro||it.vraag}</div><p class="zacht">In één zin zit een fout. Tik op die zin en schrijf het goede woord of de goede woordgroep op.</p>`+
        `<div class="sabstappen">${it.sab.stappen.map((s,i)=>`<button class="sabstap" data-i="${i}" onclick="kiesSab(${i})"><span class="nr">${i+1}</span><span>${s}</span></button>`).join('')}</div>`+
        `<div id="sabverb" hidden><label class="label">${esc(it.sab.vraag||'Hoe moet het wel?')}</label>${invoerVak('antw')}</div>`;
      break;
    case 'volgorde':
      h=`${tekstBlok(it)}<div class="vraag">${it.vvraag||it.vraag}</div><p class="zacht">Tik de delen aan in de goede volgorde.</p><div class="volgorde" id="volgBron">${it.volg.map(i=>`<button class="vstap" data-i="${i}" onclick="tikVolg(${i})">${it.stappen[i][0]}</button>`).join('')}</div><ol class="stappen" id="volgDoel"></ol><button class="knop zacht klein" onclick="wisVolg()">Opnieuw</button>`;
      break;
    case 'tik':
      h=`${tekstBlok(it)}<div class="vraag">${tikVraagMetAantal(it.tik)}</div><div class="tikzin"${it.tik.en?' lang="en"':''}>${it.tik.woorden.map((w,i)=>`<button type="button" class="tikwoord" data-i="${i}" onclick="tikWoord(${i})">${esc(w)}</button>`).join(' ')}</div><p class="zacht klein">${it.tik.goed.length>1?'Tik nog een keer om het weg te halen.':'Tik het woord aan. Tik nog een keer om het weg te halen.'}</p>`;
      break;
    case 'koppel':
      h=`${tekstBlok(it)}<div class="vraag">${it.kvraag}</div><p class="zacht">${koppelUitleg(koppelKoppen(it))}</p><div class="koppelgrid"><div><div class="kopkop">${koppelKoppen(it)[0]}</div>${it.paren.map((p,i)=>`<button class="kp links" data-i="${i}" onclick="tikKop('l',${i})">${p[0]}</button>`).join('')}</div><div><div class="kopkop">${koppelKoppen(it)[1]}</div>${it.rechts.map(i=>`<button class="kp rechts" data-i="${i}" onclick="tikKop('r',${i})">${it.paren[i][1]}</button>`).join('')}</div></div>`;
      break;
    case 'schema':
      h=vraag+`<div class="wwschema"><p class="zacht klein">Werk het schema stap voor stap af. Tik bij elke stap het goede antwoord aan.</p>${it.schema.map((x,s)=>`<div class="wwstap" data-s="${s}" ${s?'hidden':''}><p class="label"><span class="nr">${s+1}</span> ${x.vraag}</p><div class="opties">${x.opties.map((o,i)=>`<button type="button" class="optie sopt" data-i="${i}" onclick="tikSchema(${s},${i})"><span class="l">${'ABCD'[i]}</span><span>${o.t}</span></button>`).join('')}</div><p class="wwfb klein" hidden></p></div>`).join('')}<div class="wwstap" id="wwslot" hidden><p class="label"><span class="nr">${it.schema.length+1}</span> Schrijf nu het woord op.</p>${invoerVak('antw')}</div></div>`;
      break;
    case 'v3':
      h=`${tekstBlok(it)}<div class="vraag">${it.v3.vraag}</div><label class="label">Stap 1 · Schrijf eerst zelf je antwoord</label><textarea id="eigen" rows="3" placeholder="Mijn antwoord…" autocapitalize="sentences"></textarea><div id="v3deel2" hidden></div>`;
      break;
  }
  return h;
}
const vulIn = s => String(s[0]).replace(/\{\?\}/,s[1]!=null?`<b>${esc(s[1])}</b>`:'');
// ---------- Tikwoorden schudden (keuring 16, 24-12) ----------
// Een lijst met keuzes komt elke keer in een andere volgorde, zodat de goede woorden niet steeds vooraan staan
// en een kind niet kan raden. Een echte zin (alleen losse woorden, met een leesteken aan het eind of een
// hoofdletter vooraan) blijft in de volgorde van de zin, en de zinnen van een tekst in de volgorde van de tekst.
// Bron kan het vastleggen met zin:true of schud:false (nooit schudden) of zin:false of schud:true (altijd schudden).
function tikIsZin(t){
  if(t.zin===true||t.schud===false) return true;
  if(t.zin===false||t.schud===true) return false;
  const w=(t.woorden||[]).map(x=>String(x).trim());
  // een zin in losse woorden: leesteken aan het eind, of een hoofdletter vooraan en verder vooral kleine letters (geen lijst als "AOW | WW | WIA")
  if(w.length>0&&w.every(x=>x&&!/\s/.test(x))&&(/[.?!…]$/.test(w[w.length-1])||(/^\p{Lu}/u.test(w[0])&&w.slice(1).filter(x=>/^\p{Ll}/u.test(x)).length*2>=w.length-1))) return true;
  // de zinnen van een tekst ("Tik op de zin met het antwoord", "Zoek het bewijs in de tekst") blijven in de volgorde van de tekst
  const vr=String(t.vraag||'').replace(/<[^>]+>/g,' ');
  return /\b(?:op|naar) de zin\b|\bde zin(?:nen)? (?:met|waarin|waarmee|waaruit|die|dat|uit)\b|\b(?:in|uit|van) de tekst\b|\bde (?:eerste|laatste|volgende) zin\b/i.test(vr) }
function schudTik(t,r){
  if(!t||!Array.isArray(t.woorden)||t.woorden.length<2||tikIsZin(t)) return t;
  const goed=new Set([].concat(t.goed==null?[]:t.goed)), idx=t.woorden.map((_,i)=>i);
  const volg=r&&typeof r.shuffle==='function'?r.shuffle(idx):shuffle(idx);
  return Object.assign({},t,{woorden:volg.map(i=>t.woorden[i]),goed:volg.map((i,j)=>goed.has(i)?j:-1).filter(j=>j>=0)}) }


// ---------- interactie per vorm (houdt de keuze bij in Q) ----------
let Q=null;
function kiesOptie(i){ if(Q.klaar) return; Q.keuze=i; $$('.optie').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)) }
function kiesSab(i){ if(Q.klaar) return; Q.sabStap=i; $$('.sabstap').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); const v=$('#sabverb'); v.hidden=false; setTimeout(()=>$('#antw').focus(),50) }
function tikVolg(i){ if(Q.klaar) return; Q.volg=Q.volg||[]; if(Q.volg.includes(i)) return; Q.volg.push(i); $(`.vstap[data-i="${i}"]`).disabled=true; $('#volgDoel').insertAdjacentHTML('beforeend',`<li>${Q.it.stappen[i][0]}</li>`) }
function wisVolg(){ if(Q.klaar) return; Q.volg=[]; $$('.vstap').forEach(b=>b.disabled=false); $('#volgDoel').innerHTML='' }
// beslisschema: per stap één keer tikken. Fout? Dan zie je meteen wat goed is en ga je verder.
function tikSchema(s,i){ if(Q.klaar) return; Q.sch=Q.sch||[]; if(Q.sch[s]!=null||Q.sch.length!==s) return; Q.sch[s]=i;
  const x=Q.it.schema[s], stap=$(`.wwstap[data-s="${s}"]`), o=x.opties[i];
  stap.querySelectorAll('.sopt').forEach(b=>{ const k=+b.dataset.i; if(x.opties[k].goed) b.classList.add('goed'); else if(k===i) b.classList.add('fout'); else b.style.display='none'; b.disabled=true });   // klaar: alleen het goede (en je eigen foute) antwoord blijft staan, zo blijft het schema kort op een telefoon (keuring 16)
  const fb=stap.querySelector('.wwfb'); if(!o.goed){ fb.innerHTML=`<b>Kijk goed:</b> ${o.fb||'het goede antwoord is groen.'}`; fb.hidden=false }
  const volgende=s+1<Q.it.schema.length?$(`.wwstap[data-s="${s+1}"]`):$('#wwslot'); if(volgende){ volgende.hidden=false; if(volgende.id==='wwslot'){ const a=$('#antw'); if(a) setTimeout(()=>a.focus(),50) } }
}
function tikWoord(i){ if(Q.klaar) return; Q.tik=Q.tik||[]; const j=Q.tik.indexOf(i);
  if(j>=0) Q.tik.splice(j,1); else { if(Q.tik.length>=Q.it.tik.goed.length) Q.tik.shift(); Q.tik.push(i) }
  $$('.tikwoord').forEach(b=>b.classList.toggle('kies',Q.tik.includes(+b.dataset.i))) }
// Vaste regel Sander (21-12): vraagt een vraag om 2 of 3 goede antwoorden, dan staat dat aantal in de vraag en kan het kind
// precies zoveel aantikken, niet meer (een nieuwe tik haalt de eerste keuze weg). Nakijken kan pas als dat aantal is aangetikt.
const AANTAL_WOORD=['nul','één','twee','drie','vier','vijf','zes','zeven','acht','negen','tien'];
// het aantal staat in de opdracht zelf ("Tik de twee plaatjes aan", "Kies 3 zinnen"), niet alleen ergens anders ("Je hoort twee zinnen")
function noemtAantal(v,n){ const t=String(v).replace(/<[^>]+>/g,' ').toLowerCase(); return new RegExp('(tik|kies|klik)[^.?!]*?(^|[^0-9a-zà-ÿ])('+n+'|'+AANTAL_WOORD[n]+')([^0-9a-zà-ÿ]|$)').test(t) }
function tikVraagMetAantal(t){ const n=t.goed.length; if(n<2||noemtAantal(t.vraag,n)) return t.vraag;
  const N=AANTAL_WOORD[n];
  // "alle"/"allemaal"/"het woord of de woorden" botst met een vast aantal: zeg dan meteen hoeveel
  let v=String(t.vraag).replace(/het woord of de woorden/,'de '+N+' woorden').replace(/Tik ze allemaal aan\./,'Tik er '+N+' aan.')
    .replace(/Tik alle (\p{L}+) aan\b/u,'Tik de '+N+' $1 aan').replace(/Tik alle (\p{L}+) (die|met|waar|dat)\b/u,'Tik de '+N+' $1 aan $2');
  if(noemtAantal(v,n)) return v;
  const k=v.search(/(<br>\s*)?<button/), los=t.woorden.every(w=>{ const x=String(w).trim(); return x.length>1&&!/\s/.test(x)&&!/\p{Extended_Pictographic}/u.test(x) }), z=` Tik er ${N}${los?' woorden':''} aan.`;   // vóór een luisterknop in de vraag
  return k>=0?v.slice(0,k).replace(/\s+$/,'')+z+v.slice(k):v+z }
function leegMelding(){ const it=Q&&Q.it; if(it&&it.vorm==='tik'){ const n=it.tik.goed.length, k=(Q.tik||[]).length; if(n>1) return `Tik er ${AANTAL_WOORD[n]} aan. Je hebt er nu ${k}.` } return 'Vul eerst je antwoord in.' }
function tikKop(kant,i){
  if(Q.klaar) return; Q.paar=Q.paar||{};
  if(kant==='l'){ Q.links=i; $$('.kp.links').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); return }
  if(Q.links==null) return;
  for(const k in Q.paar) if(Q.paar[k]===i) delete Q.paar[k];
  Q.paar[Q.links]=i; Q.links=null; tekenKoppel();
}
// Koppelvragen (Sander 25-12): op een telefoon staan de twee rijtjes onder elkaar, dus elk rijtje krijgt een kopje
// ("Oorzaak" / "Gevolg"), gehaald uit de vraag "Koppel elke oorzaak aan het gevolg." Lukt dat niet, dan algemene kopjes.
function kopUitVraag(v){ const s=String(v||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  /* de laatste zin die met Koppel begint, ook midden in de vraag (keuring 16 SR31) */
  const m=[...s.matchAll(/(?:^|[.!?] )Koppel (?:elke?|iedere?|het|de|alle) (.+?) aan (?:het |de |een |haar |zijn |hun )?(.+?)(?=[.(?]|$)/gi)].pop(); if(!m) return null;
  const kort=x=>{ x=x.replace(/^(?:goede|juiste|bijbehorende) /i,'').split(/ (?:die|dat|waar|waarin|over|op|in|van|met|bij|voor|om|en) /)[0].trim();
    return x&&x.split(' ').length<=3&&!/^(?:wat|wie|hoe|waar|welke?)\b/i.test(x)?x[0].toUpperCase()+x.slice(1):null };
  const l=kort(m[1]), r=kort(m[2]); return l?[l,r||'Hoort erbij']:null }
function koppelKoppen(it){ if(it.kop) return it.kop; return (typeof kopTitels==='function'?kopTitels(it):null)||kopUitVraag(it.kvraag)||['Kies eerst','Hoort erbij'] }
function koppelUitleg(k){ return k[0]==='Kies eerst'?'Tik eerst iets aan. Tik dan wat erbij hoort.':`Tik eerst iets aan bij <b>${k[0]}</b>. Tik dan wat erbij hoort.` }
// elk paar: eigen kleur én hetzelfde cijfer in beide vakjes (ook voor wie kleuren slecht ziet); geen groen of rood, dat is goed/fout
const KOPPEL_KLEUR=['#B35F00','#1B6FB0','#6F4FC9','#B0287A','#7A4E22','#0C1D48'];
function zonderHtmlKp(b){ const c=b.cloneNode(true); c.querySelectorAll('.kb').forEach(x=>x.remove()); return c.textContent.trim() }   /* alleen het paarcijfer weg, niet de getallen van het antwoord (keuring 16 SR30) */
function tekenKoppel(){
  const kl=KOPPEL_KLEUR;
  $$('.kp').forEach(b=>{b.style.borderColor='';b.classList.remove('kies');b.querySelector('.kb')?.remove();b.removeAttribute('aria-label')});
  Object.entries(Q.paar).forEach(([l,r])=>{ const c=kl[+l%kl.length]; const bl=$(`.kp.links[data-i="${l}"]`), br=$(`.kp.rechts[data-i="${r}"]`); [bl,br].forEach(b=>{b.style.borderColor=c;b.insertAdjacentHTML('afterbegin',`<i class="kb" style="background:${c}" aria-hidden="true">${+l+1}</i>`)}); bl.setAttribute('aria-label',zonderHtmlKp(bl)+', paar '+(+l+1)); br.setAttribute('aria-label',zonderHtmlKp(br)+', paar '+(+l+1)) });
}

// is er iets ingevuld? (voordat Zeker/Twijfel werkt)
function heeftAntwoord(){
  const it=Q.it;
  switch(it.vorm){
    case 'mc': case 'faded1': return Q.keuze!=null;
    case 'open': case 'faded2': return $('#antw').value.trim()!=='';
    case 'sab': return Q.sabStap!=null && $('#antw').value.trim()!=='';
    case 'volgorde': return (Q.volg||[]).length===it.stappen.length;
    case 'tik': return (Q.tik||[]).length===it.tik.goed.length;
    case 'koppel': return Object.keys(Q.paar||{}).length===it.paren.length;
    case 'v3': return true;
    case 'schema': return (Q.sch||[]).length===it.schema.length&&$('#antw').value.trim()!=='';
  }
  return true;
}
const zelfde = (a,b) => a===b;

// nakijken → {goed, gegeven, juist, fb (html), mis (denkfout)}
function nakijk(){
  const it=Q.it, ld=LD[it.ld]; let goed=false, gegeven='', fb='', mis='', juist='';
  switch(it.vorm){
    case 'open': case 'schema': {
      gegeven=$('#antw').value.trim(); const alle=[it.antw].concat(ld.alt?ld.alt(it.v):[]);
      goed=tekstGelijk(gegeven,alle,ld)||getalGelijk(gegeven,alle,ld,it.vraag); juist=it.antw;
      if(!goed&&ld.fouten){ const m=ld.fouten(it.v).find(f=>tekstGelijk(gegeven,f[0],ld)); if(m){ fb=m[1]; mis=m[2]||'misconceptie' } }
      if(!goed&&!fb&&normTekst(gegeven,Object.assign({},ld,{hoofd:false}))===normTekst(it.antw,Object.assign({},ld,{hoofd:false}))) fb='Bijna: let op de hoofdletter.';
      if(!goed&&!fb&&bijnaGoed(gegeven,it.antw)) fb='Je zit er dichtbij. Kijk letter voor letter.';
      // dyslexiemodus: bij Lezen en Woordenschat telt een kleine spelfout (één letter) niet mee; bij Spelling en Grammatica wel
      if(!goed&&(!mis||mis==='woordvorm')&&leesSteun()&&['L','W','K'].includes(it.dom)&&normTekst(it.antw).length>=5&&bijnaGoed(gegeven,it.antw)){ goed=true; fb=''; Q.spelHint=`Goed! Let op de spelling: <b>${esc(it.antw)}</b>.` }
      break; }
    case 'mc': case 'faded1': {
      const l=it.vorm==='mc'?it.opties:it.check.opties; const o=l[Q.keuze]; goed=o.goed; gegeven=zonderHtml(o.t);
      if(!goed){ fb=o.fb||''; mis=o.tag||(o.fb?'misconceptie':'') }
      $$('.optie').forEach((b,i)=>{ if(l[i].goed) b.classList.add('goed'); else if(i===Q.keuze) b.classList.add('fout') });
      juist=zonderHtml(l.find(o=>o.goed).t);
      break; }
    case 'faded2': {
      const s=it.stappen[it.leeg]; gegeven=$('#antw').value.trim(); goed=tekstGelijk(gegeven,s[1],ld)||getalGelijk(gegeven,s[1],ld,it.vraag); juist=s[1];
      if(!goed) fb=`In deze stap hoort <b>${esc(s[1])}</b>.`;
      break; }
    case 'sab': {
      const sb=it.sab; gegeven='zin '+(Q.sabStap+1)+': '+$('#antw').value.trim(); const stapGoed=Q.sabStap===sb.fout; Q.sabStapGoed=stapGoed;
      const goedTxt=sabEigen(sb)?'Het goede antwoord':'Een goede verbetering';   /* eigen vraag (bijv. tijdvak): geen 'verbetering' (keuring 16 batch J) */
      const getypt=$('#antw').value, valGoed=tekstGelijk(getypt,[sb.juist].concat(sb.alt||[]),Object.assign({},ld,{hoofd:false}))||(sb.vrij&&getypt.trim().length>2&&normTekst(getypt,{})!==normTekst(sb.fw,{})&&!normTekst(sb.fw,{}).includes(normTekst(getypt,{})))||sabZinGoed(getypt,sb);
      goed=stapGoed&&valGoed; juist=sb.juist;
      $$('.sabstap').forEach((b,i)=>{ if(i===sb.fout) b.classList.add('goed'); else if(i===Q.sabStap) b.classList.add('fout') });
      if(!stapGoed) fb=`De fout zit in zin ${sb.fout+1}. ${sb.uitleg} ${goedTxt}: <b>${esc(sb.juist)}</b>.`;
      else if(!valGoed) fb=`Goed gezien: zin ${sb.fout+1} is fout. ${sb.uitleg} Maar je ${sabEigen(sb)?'antwoord':'verbetering'} klopt nog niet. ${goedTxt}: <b>${esc(sb.juist)}</b>.`;   /* keuring 16, 25-12: altijd het goede antwoord laten zien */
      else fb=sb.uitleg+(sb.vrij?` Een mogelijke verbetering: <b>${esc(sb.juist)}</b>.`:'');
      if(!goed) mis=sb.tag||'';
      break; }
    case 'volgorde': {
      const ok=[it.stappen.map((s,i)=>i)].concat(it.ook||[]).concat(it.kring?kringRotaties(it.stappen.length):[]);   /* kringloop: elke draaiing goed */ goed=ok.some(o=>o.length===Q.volg.length&&o.every((x,i)=>x===Q.volg[i]));
      gegeven=Q.volg.map(x=>zonderHtml(it.stappen[x][0])).join(' / '); juist=it.stappen.map(s=>zonderHtml(s[0])).join(' / ');
      if(!goed) fb='De goede volgorde staat hieronder.';
      break; }
    case 'tik': {
      const g=it.tik.goed.slice().sort((a,b)=>a-b), k=(Q.tik||[]).slice().sort((a,b)=>a-b);
      goed=g.length===k.length&&g.every((x,i)=>x===k[i]);
      gegeven=k.map(i=>it.tik.woorden[i]).join(' '); juist=g.map(i=>it.tik.woorden[i]).join(' ');
      $$('.tikwoord').forEach(b=>{ const i=+b.dataset.i; if(g.includes(i)) b.classList.add('goed'); else if(k.includes(i)) b.classList.add('fout') });
      if(!goed) fb=it.tik.uitleg||'';
      if(!goed) mis=it.tik.tag||'';
      break; }
    case 'koppel': {
      goed=it.paren.every((p,i)=>Q.paar[i]===i); gegeven=Object.entries(Q.paar).map(([l,r])=>zonderHtml(it.paren[l][0])+' = '+zonderHtml(it.paren[r][1])).join('; ');
      $$('.kp.links').forEach(b=>{ const i=+b.dataset.i; b.classList.add(Q.paar[i]===i?'goed':'fout') });
      juist=it.paren.map(p=>zonderHtml(p[0])+' = '+zonderHtml(p[1])).join('; ');
      if(!goed) fb='Goede paren: '+it.paren.map(p=>`${p[0]} ↔ ${p[1]}`).join(' · ');
      break; }
  }
  return {goed,gegeven,juist:zonderHtml(juist),fb,mis};
}
// één letter anders, erbij of eraf (tikfout of klein spellingprobleem)
function bijnaGoed(a,b){ a=normTekst(a); b=normTekst(b); if(!a||!b||Math.abs(a.length-b.length)>1||a===b) return false;
  let i=0; while(i<a.length&&a[i]===b[i]) i++; return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||(a.length===b.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))   /* twee buurletters verwisseld: affodr (melding Engels 28-12) */ }

// uitwerking van een opgave en andere uitleg
function uitwerkingHtml(it){
  const ld=LD[it.ld];
  if(it.vorm==='sab') return it.sab.goed?`<ol class="stappen klein">${it.sab.goed.map(s=>`<li>${s}</li>`).join('')}</ol>`:'';
  if(it.vorm==='volgorde') return `<ol class="stappen klein">${it.stappen.map(s=>`<li>${s[0]}</li>`).join('')}</ol>`;
  if(!ld.stappen) return '';
  return `<ol class="stappen klein">${ld.stappen(it.v).map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`;
}
function vormModel(){ return '' }
function modelHtml(){ return '' }
function andersHtml(it){
  const ld=LD[it.ld], a=ld.anders?ld.anders(it.v):null, t=a==null?'':typeof a==='string'?a:a.tekst;
  if(!ld.anders||t===ld.uitleg) return typeof document!=='undefined'&&document.querySelector('#qbody .modelsteun')?'':`<p>${ld.uitleg}</p>`;   // de regel staat al boven de vraag: niet twee keer dezelfde tekst (melding Engels 27-12; ook als anders = uitleg, keuring 16 r2)
  return `<p>${t}</p>`;
}
// Zelfuitleg bij het uitgewerkte voorbeeld: "Iemand schrijft X. Welke fout is dat?" (uit fouten(v) van het leerdoel)
function foutAnalyseVraag(ld,v,r){
  let f=[]; try{ f=(ld.fouten?ld.fouten(v):[]).filter(x=>x&&zonderHtml(x[1]).trim()) }catch(e){}
  const juist=ld.antw?ld.antw(v):null;
  f=f.filter((x,i)=>!tekstGelijk(x[0],juist,ld)&&f.findIndex(y=>zonderHtml(y[1])===zonderHtml(x[1]))===i);
  if(!f.length) return {vraag:'Wat is het belangrijkste om te onthouden?',opties:[zonderHtml(ld.uitleg).split('. ')[0].slice(0,140)+'.','Je kiest het woord dat het mooist klinkt.','Je schrijft het op zoals je het hoort.']};
  const k=r.pick(f); const andere=f.filter(x=>x!==k).map(x=>zonderHtml(x[1]));
  const vul=['Er gaat niets mis: zo mag het ook.','Het is alleen een tikfout, de regel klopt wel.','Het woord is te lang, daarom is het fout.'];
  return {vraag:`Stel: iemand schrijft "${zonderHtml(k[0])}". Wat gaat er dan mis?`,opties:[zonderHtml(k[1])].concat(andere.slice(0,2)).concat(vul).slice(0,3)};
}
// dictee: het woord of de zin laten horen (zonder het in beeld te zetten)
function spreekDictee(){ try{ if(Q&&Q.it&&Q.it.dictee) spreek(Q.it.dictee) }catch(e){} }

/* Keuzeletters (keuring 16, 27-12; gelijk in de zes motorvakken). Staan er losse letters in het plaatje (svg-tekst), in een
   tabelcel of in de keuzes zelf ("Toren C", "B", "Land A"), dan krijgen de keuzeknoppen cijfers, zodat knop A nooit "Toren C" is. */
function keuzeLabels(html, opties){
  /* Keuzeletters A-F botsen niet met letters die in de vraag of de keuzes al iets betekenen (keuring 16 punt 6, 27-12):
     een letter in de tekening of een tabel, "woord + losse letter" (Standpunt A, Tekst B, Land C, Spreker A, "A:"),
     of een keuze met een losse letter ("B, want", "Alleen A klopt"). Dan cijfers. Het Engelse lidwoord ("A dog") telt niet. */
  const h=String(html||''), kaal=t=>String(t==null?'':t).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ');
  const los=/^\s*(?:[A-F]|(?![Vv]itamines?\s)[\p{L}]+\s+[A-F])\s*$/u;
  const naamLetter=/(?:^|[^\p{L}])(?![Vv]itamines?\s)[\p{L}]{3,}\s+[A-F](?![\p{L}\p{N}'’-])/u;
  const losInZin=/^\s*(?:[B-F]|A(?=\s*[,.:;)!?]|\s+(?:en|of|klopt|kloppen|is|zijn|want|heeft|zegt)\b))(?=\s*$|[\s,.:;)!?])/u;   // keuze begint met een losse letter
  const dubbelpunt=/(?:^|\s)[A-F]:/;
  if(/<svg[\s\S]*>\s*[A-F]\s*<\/text>/.test(h)) return '123456';
  if(/<t[dh][^>]*>\s*(?:[\p{L}]+\s+)?[A-F]\s*<\/t[dh]>/u.test(h)) return '123456';
  const tekst=kaal(h); if(naamLetter.test(tekst)||dubbelpunt.test(tekst)) return '123456';
  if(Array.isArray(opties)&&opties.some(o=>{ const t=kaal(o&&o.t!==undefined?o.t:o); return los.test(t)||losInZin.test(t)||naamLetter.test(t)||dubbelpunt.test(t) })) return '123456';
  return 'ABCDEF';
}
