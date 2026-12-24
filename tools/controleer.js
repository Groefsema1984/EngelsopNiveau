// Engels op Niveau © 2026 Op Niveau. Controleert alle leerdoelen: per leerdoel en per vraagvorm 300 opgaven maken en nagaan
// of alles klopt (geen lege of dubbele opties, precies één goed antwoord, saboteur met echte fout, enzovoort).
// Gebruik: node tools/controleer.js   (stopt met exitcode 1 bij een fout)
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;globalThis.vormen=vormen;globalThis.SUBDOMEINEN=SUBDOMEINEN;globalThis.LD=LD;globalThis.NIVEAUS=NIVEAUS;globalThis.DOMEINEN=DOMEINEN;globalThis.normTekst=normTekst;globalThis.TEKSTEN=TEKSTEN_EN;',ctx,{filename:'alles.js'});
const {LDS,maakItem,vormen,SUBDOMEINEN,LD,NIVEAUS,DOMEINEN,normTekst,TEKSTEN}=ctx; let fouten=0, waarsch=0; const meld=(ld,m)=>{ if(fouten<80) console.log('✗',ld.id,m); fouten++ };
const tekst=s=>String(s).replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,'x');
const N=+process.env.N||300;
// afspraak onderwijskwaliteit: bij deze leerdoelen krijgt elke foute keuze een eigen uitleg
// afspraak onderwijskwaliteit (11-12): het goede antwoord mag niet vaak duidelijk het langst zijn ("kies de langste" werkt dan).
// Langst = uniek langst en minstens 1,25 x de langste foute keuze (alleen als een optie 12+ tekens heeft). Grens per leerdoel: 40%.
// Uitgezonderd: woordbetekenissen die automatisch uit woordenlijsten komen (W) en losse winkelzinnen (M4.winkel).
const VARIANT_MIN=15, VARIANT_MIN_58=12;
// Kwaliteitsronde 14-12: geen uitzonderingen meer, ook woordenlijsten en winkelzinnen moeten onder de grens blijven.
const LANG_GRENS=0.4, LANG_UIT=ld=>false;
// keuring 16 (23-12): ook "net het langst" meten (uniek langst en meer dan 1,1 x de langste foute keuze), grens 40% per leerdoel.
// Uitgezonderd: keuzes die uit namen, losse woorden of de eerste woorden van een zin bestaan. Die kun je niet natuurlijk langer maken.
const LANG2_UIT=new Set(['W4.vrijetijd.vertalen','W4.vrijetijd.context','M3.cultuur','K8.gatdictee','L11.citeren']);
// rang = 1 + aantal keuzes dat strikt langer is dan het goede antwoord. Geen enkele rang mag vaker dan 40% voorkomen,
// anders leert een kind "kies de langste" of "kies de op één na langste" (keuring 16, PR 103).
// leerdoelen die al boven de grens zaten toen de meting erbij kwam (23-12-2026): mogen niet slechter worden, en gaan in rondes omlaag.
// RANG_METING: versie van de meetmethode. 1 = eerste meting (PR 103). 2 = gelijke lengte naar rato en korte keuzes
// buiten de norm (keuring 16, 24-12). Bij een nieuwe meetmethode wordt de lijst opnieuw vastgelegd met --rang-herijken;
// lengterang-daalt.js laat dat één keer toe (versie precies 1 hoger) en de keuring kijkt de nieuwe lijst na.
const RANG_METING=2;
const RANG_LIJST=JSON.parse(fs.readFileSync(path.join(__dirname,'lengterang-bekend.json'),'utf8'));
const RANG_BEKEND=Object.fromEntries(Object.entries(RANG_LIJST).filter(([k])=>!k.startsWith('_'))); let rangBekend=0; const rangOpgelost=[], rangNieuw={}, rangAlles={};
const lengteRang=(L,g)=>1+L.filter((y,j)=>j!==g&&y>L[g]).length;
// keuring 16 (24-12, norm A): bij gelijke lengte telt het goede antwoord naar rato mee over de gedeelde rangen.
// Wie op lengte gokt, kan bij een gelijkspel niet kiezen. Uitkomst: [[rang, deel], ...], samen 1.
const rangDelen=(L,g)=>{ const s=lengteRang(L,g), k=L.filter(y=>y===L[g]).length, uit=[]; for(let r=s;r<s+k;r++) uit.push([r,1/k]); return uit };
// keuring 16 (24-12, norm B): een vraag met alleen heel korte keuzes (hoogstens 3 woorden en 20 tekens, en hoogstens
// 8 tekens verschil tussen de langste en de kortste) valt buiten de rangnorm: daar valt lengte niet op.
// "Duidelijk langst" (1,25 x) blijft wel gelden. Boven 80% van zo'n leerdoel volgt een melding voor de keuring.
const KORT_UIT=t=>t.every(x=>x.length<=20&&x.split(/\s+/).filter(Boolean).length<=3)&&Math.max(...t.map(x=>x.length))-Math.min(...t.map(x=>x.length))<=8;
// keuring 16 (PR 104 r1/r2): de vrijstelling geldt alleen als de verdeling over ALLE vragen (ook de korte) nergens boven
// 40% komt en er minstens 6 andere vragen zijn. Anders telt het hele leerdoel mee, ook voor de kortste en de langste.
const KORT_VLAK=40;
// Met grens 40% verandert de vrijstelling de uitkomst nooit meer van fout naar goed: ze wordt alleen gebruikt als
// de verdeling zonder korte vragen niet slechter is dan die over alle vragen.
const rangKeuze=(al,nAl,zonder,nZonder)=>{ const mx=(r,n)=>Math.max(...rangPct(r,n));
  return (nAl>=6&&nZonder>=6&&mx(al,nAl)<=KORT_VLAK&&mx(zonder,nZonder)<=mx(al,nAl))?{rang:zonder,n:nZonder}:{rang:al,n:nAl} };
const KORT_MELD=0.8; const rangDump={}; const kortVeel=[], kortPer=[]; let kortTot=0, rangTot=0;
// verdeling in procenten per rang: [rang 1, rang 2, rang 3, rang 4, rang 5+]
// exact, zonder afronden: 40,3% valt boven de grens. Opslaan gebeurt naar boven afgerond op 0,1% (rangOpslag).
const rangPct=(rang,n)=>rang.slice(1).map(k=>100*k/n);
const rangOpslag=p=>p.map(x=>Math.ceil(10*x-1e-9)/10);
// oordeel: elke rang mag hoogstens 40% zijn. Een bekend leerdoel mag per rang niet boven zijn opgeslagen waarde komen.
const rangOordeel=(rang,n,bekend)=>{ if(n<6) return null; const p=rangPct(rang,n);
  for(let i=0;i<p.length;i++){ if(p[i]>100*LANG_GRENS&&(!bekend||p[i]>(bekend[i]||0))) return {rang:i+1,pct:Math.round(10*p[i])/10,bekend:bekend?(bekend[i]||0):null} }
  return null };
const rangBoven=(rang,n)=>n>=6&&rangPct(rang,n).some(x=>x>100*LANG_GRENS);
// zelftest van de meting (keuring 16: elke rang, de bekend-lijst, een nieuw leerdoel)
{ const t=(c,v)=>{ if(!c) throw new Error('zelftest lengterang: '+v) };
  { const d=rangDelen([20,20,10,5],0); t(d.length===2&&d[0][0]===1&&d[1][0]===2&&d[0][1]===0.5,'1 gelijke: half rang 1, half rang 2') }
  { const d=rangDelen([30,20,20,20],1); t(d.length===3&&d[0][0]===2&&d[2][0]===4&&Math.abs(d[0][1]-1/3)<1e-9,'2 gelijken: een derde over rang 2, 3 en 4') }
  { const d=rangDelen([30,10,20,25],0); t(d.length===1&&d[0][0]===1&&d[0][1]===1,'geen gelijke: hele vraag op rang 1') }
  t(KORT_UIT(['red','blue','green','yellow']),'korte keuzes vallen buiten de norm');
  { const k=rangKeuze([0,2,3,3,2,0],10,[0,2,2,2,2,0],8); t(k.n===8,'vlak over alles: korte vragen vrijgesteld') }
  { const k=rangKeuze([0,2,3,3,2,0],10,[0,1,4,1,0,0],6); t(k.n===10,'vrijstelling mag de verdeling niet slechter maken') }
  { const k=rangKeuze([0,5,2,2,1,0],10,[0,2,2,2,0,0],6); t(k.n===10,'50% over alles: geen vrijstelling') }
  { const k=rangKeuze([0,0,0,10,0,0],10,[0,3,3,0,0,0],6); t(k.n===10,'100% kortste over alles: geen vrijstelling') }
  { const k=rangKeuze([0,2,3,3,2,0],10,[0,1,1,1,0,0],3); t(k.n===10,'minder dan 6 andere vragen: alles telt') }
  t(!KORT_UIT(['sinaasappelsap','een ei','melk']),'meer dan 8 tekens verschil telt wel mee');
  t(!KORT_UIT(['in the big house','at home','here']),'meer dan 3 woorden telt wel mee');
  t(!KORT_UIT(['een heel lange keuzetekst','kort','iets']),'meer dan 20 tekens telt wel mee');
  t(lengteRang([30,10,20,25],0)===1,'langst = 1'); t(lengteRang([25,10,30,20],0)===2,'op één na = 2'); t(lengteRang([10,10,30,20],0)===3,'gelijk telt niet als langer'); t(lengteRang([5,10,30,20],0)===4,'kortst = 4');
  for(let r=1;r<=5;r++){ const a=[0,1,1,1,1,1]; a[r]=6; const o=rangOordeel(a,10,null); t(o&&o.rang===r,'nieuw leerdoel, rang '+r+' te vaak') }
  t(rangOordeel([0,3,3,2,2,0],10,null)===null,'gespreid is goed');
  t(rangOordeel([0,9,0,0,0,0],5,null)===null,'te weinig vragen');
  t(rangOordeel([0,6,2,1,1,0],10,[60,20,10,10,0])===null,'bekend en gelijk is goed');
  t(rangOordeel([0,5,3,1,1,0],10,[60,20,10,10,0])===null,'bekend en gedaald is goed');
  { const o=rangOordeel([0,7,1,1,1,0],10,[60,20,10,10,0]); t(o&&o.rang===1,'bekend, rang 1 gestegen') }
  { const o=rangOordeel([0,1,5,2,2,0],10,[60,20,10,10,0]); t(o&&o.rang===2,'bekend, rang 2 nu boven 40 en boven bekend') }
  { const o=rangOordeel([0,1,1,2,6,0],10,[60,20,10,10,0]); t(o&&o.rang===4,'bekend, rang 4 nu boven 40') }
  t(rangOordeel([0,1,4,3,2,0],10,[60,20,10,10,0])===null,'bekend, rang stijgt maar blijft onder 40');
  { const o=rangOordeel([0,121,60,60,59,0],300,null); t(o&&o.rang===1&&o.pct===40.3,'40,3% is boven de grens') }
  t(rangOordeel([0,120,60,60,60,0],300,null)===null,'precies 40% mag'); } let totMc=0, totLang=0, maxLang=0;   // lengte-cue totaal (kwaliteitsnorm 6)
const UITLEG_PER_KEUZE=ld=>/^L\d+\.(hoofdzaak|verbanden|kritisch|fictie)$|^G\d+\.foutwoord$|^M\d+\.cultuur$/.test(ld.id);
for(const ld of LDS){
  if(!SUBDOMEINEN[ld.dom]||!SUBDOMEINEN[ld.dom].some(s=>s.id===ld.sub)) meld(ld,'onbekend subdomein '+ld.sub);
  if(!(ld.niv>=1&&ld.niv<=12)) meld(ld,'niveau '+ld.niv);
  if(!ld.opties&&!ld.antw) meld(ld,'geen meerkeuze en geen open vorm (instaptoets en toets hebben er één nodig)');
  if(typeof ld.uitleg!=='string'||!ld.uitleg) meld(ld,'geen uitleg (tekst)');
  (ld.verwar||[]).forEach(id=>{ if(!LD[id]) meld(ld,'verwar naar onbekend leerdoel '+id) });
  const vs=[...new Set(vormen(ld).concat(ld.stappen?['faded1','faded2']:[]))];
  let gezien=new Set(), verschil=new Set(), lmc=0, llang=0, llang2=0, rang=[0,0,0,0,0,0], rn=0, rkort=0, rangAl=[0,0,0,0,0,0];
  for(let s=1;s<=N;s++){
    for(const gevraagd of vs){
      let it; try{ it=maakItem(ld.id,{seed:s*7919+13,vorm:gevraagd,trede:gevraagd==='faded1'?1:gevraagd==='faded2'?2:3}) }catch(e){ meld(ld,gevraagd+' seed '+s+': '+e.message); break }
      // een vorm die bij deze vraag niet lukt, valt terug op meerkeuze: controleer dan de vorm die de leerling echt krijgt
      const vorm=it.vorm||gevraagd;
      const alles=[it.vraag,it.tekst,(it.opties||[]).map(o=>o.t).join(' ')].join(' ');
      if(/undefined|NaN|\[object|null|§/.test(tekst(alles))){ meld(ld,vorm+': tekst bevat undefined/null: '+tekst(it.vraag).slice(0,140)); break }
      if(vorm==='open'){ if(typeof it.antw!=='string'||!it.antw.trim()){ meld(ld,'open: geen antwoord'); break }
        const fl=(ld.fouten?ld.fouten(it.v):[]); if(fl.some(f=>normTekst(f[0],ld)===normTekst(it.antw,ld))){ meld(ld,'een "fout" antwoord is gelijk aan het goede: '+it.antw); break } }
      if(vorm==='mc'){ if(it.opties.length<3){ meld(ld,'mc heeft maar '+it.opties.length+' opties: '+tekst(it.vraag).slice(0,100)); break }
        const t=it.opties.map(o=>tekst(o.t).trim()); // hoofdletters tellen mee (leestekenvragen)
        if(new Set(t.map(x=>x.toLowerCase())).size!==t.length){ meld(ld,'dubbele mc-opties: '+t.join(' | ')); break }
        if(t.some(x=>!x)){ meld(ld,'lege mc-optie'); break }
        if(t.some(x=>x.includes('§'))){ meld(ld,'§ in een optie (feedback op de verkeerde plek): '+t.join(' | ')); break }
        if(it.opties.filter(o=>o.goed).length!==1){ meld(ld,'mc niet precies 1 goed'); break }
        if(UITLEG_PER_KEUZE(ld)&&it.opties.some(o=>!o.goed&&!String(o.fb||'').trim())){ meld(ld,'foute keuze zonder uitleg: '+tekst(it.vraag).slice(0,100)+' → '+it.opties.filter(o=>!o.goed&&!o.fb).map(o=>tekst(o.t)).join(' | ')); break }
        { const L=it.opties.map(o=>tekst(o.t).trim().length), g=it.opties.findIndex(o=>o.goed), m=Math.max(...L);
          if(m>=12){ lmc++; if(L[g]===m&&L.filter(y=>y===m).length===1&&m>=1.25*Math.max(...L.filter((y,j)=>j!==g))) llang++;
            if(L[g]===m&&L.filter(y=>y===m).length===1&&m>1.1*Math.max(...L.filter((y,j)=>j!==g))) llang2++;
            rangDelen(L,g).forEach(([r,d])=>{ rangAl[Math.min(5,r)]+=d });
            if(KORT_UIT(t)) rkort++; else { rn++; rangDelen(L,g).forEach(([r,d])=>{ rang[Math.min(5,r)]+=d }) } } }
        gezien.add(tekst(it.vraag)+'|'+t.sort().join('|'));
        verschil.add([tekst(it.vraag),tekst(it.tekst||''),tekst((it.opties.find(o=>o.goed)||{}).t||'')].join('|')) }
      if(vorm==='faded1'||vorm==='faded2'){ if(it.stappen.some(x=>/undefined|NaN/.test(tekst(x[0])))){ meld(ld,'staptekst'); break }
        if(vorm==='faded2'&&it.leeg==null){ meld(ld,'geen lege stap'); break }
        if(vorm==='faded1'&&(!it.check||it.check.opties.length<2)){ meld(ld,'geen checkvraag'); break } }
      if(vorm==='sab'){ const sb=it.sab; if(!(sb.fout>=0&&sb.fout<sb.stappen.length)){ meld(ld,'sab zonder fout: '+sb.stappen.join(' / ')); break }
        if(!String(sb.juist).trim()){ meld(ld,'sab zonder verbetering'); break }
        if(sb.stappen.length<3||sb.stappen.length>7){ meld(ld,'sab aantal zinnen '+sb.stappen.length); break } }
      if(vorm==='tik'){ const t=it.tik; if(!t.goed.length||t.goed.some(i=>i<0||i>=t.woorden.length)){ meld(ld,'tik zonder doelwoord: '+t.woorden.join(' ')); break }
        if(t.goed.length===t.woorden.length){ meld(ld,'tik: alle woorden zijn goed'); break } }
      if(vorm==='volgorde'){ if(it.stappen.length<3){ meld(ld,'volgorde met < 3 delen'); break }
        // ronde 12E (12-12): twee gelijke delen zonder alternatieve volgorde (it.ook) = een goede zin die fout gerekend wordt
        const dl=it.stappen.map(x=>tekst(x[0]).trim()); if(new Set(dl).size<dl.length&&!(it.ook&&it.ook.length)){ meld(ld,'volgorde met gelijke delen zonder alternatief: '+dl.join(' / ')); break } }
      if(vorm==='koppel'){ const l=it.paren.map(p=>p[0]),r=it.paren.map(p=>p[1]); if(new Set(l).size!==l.length||new Set(r).size!==r.length){ meld(ld,'koppel niet uniek '+JSON.stringify(it.paren)); break } }
    }
  }
  totMc+=lmc; totLang+=llang; if(lmc>=6) maxLang=Math.max(maxLang,llang/lmc);
  kortTot+=rkort; rangTot+=rn; if(rkort) kortPer.push(ld.id+' '+rkort+'/'+lmc);
  if(lmc>=6&&rkort/lmc>KORT_MELD) kortVeel.push(ld.id+' ('+Math.round(100*rkort/lmc)+'%)');
  { const k=rangKeuze(rangAl,lmc,rang,rn); rang=k.rang; rn=k.n }
  if(rn>=6&&!LANG2_UIT.has(ld.id)) rangDump[ld.id]=rangOpslag(rangPct(rang,rn));
  if(!LANG2_UIT.has(ld.id)&&rangBoven(rang,rn)) rangAlles[ld.id]=rangOpslag(rangPct(rang,rn));
  { const b=RANG_BEKEND[ld.id], r=LANG2_UIT.has(ld.id)?null:rangOordeel(rang,rn,b);
    if(r) meld(ld,'goede antwoord te vaak op lengterang '+r.rang+' (1 = langst): '+r.pct+'% (grens '+100*LANG_GRENS+'%'+(r.bekend!==null?', bekend '+r.bekend+'%':'')+')');
    else if(b&&rangBoven(rang,rn)){ rangBekend++; const p=rangOpslag(rangPct(rang,rn)); if(p.some((x,i)=>x<(b[i]||0))) rangNieuw[ld.id]=p.map((x,i)=>Math.min(x,b[i]||0)) }
    else if(b) rangOpgelost.push(ld.id) }
  if(lmc>=6&&llang2/lmc>LANG_GRENS&&!LANG2_UIT.has(ld.id)) meld(ld,'goede antwoord te vaak net het langst (meer dan 1,1 x): '+Math.round(100*llang2/lmc)+'% (grens '+100*LANG_GRENS+'%)');
  if(lmc>=6&&llang/lmc>LANG_GRENS){ if(LANG_UIT(ld)){ console.log('⚠',ld.id,'goede antwoord vaak het langst ('+Math.round(100*llang/lmc)+'%, woordenlijst)'); waarsch++ } else meld(ld,'goede antwoord te vaak duidelijk het langst: '+Math.round(100*llang/lmc)+'% (grens '+100*LANG_GRENS+'%)') }
  // afspraak verbeterronde 5 (11-12): op havo/vwo (niveau 9-12) heeft elk leerdoel minstens 15 verschillende vragen,
  // anders onthoudt een leerling bij herhalen het antwoord in plaats van de stof. Verschillend = andere vraag, tekst of goed antwoord.
  if(ld.niv>=9&&ld.opties&&N>=200&&verschil.size<VARIANT_MIN) meld(ld,'maar '+verschil.size+' verschillende vragen (minimum '+VARIANT_MIN+' op niveau 9-12)');
  // afspraak verbeterronde 9 (11-12): op niveau 5-8 (groep 7 tot en met klas 2) minstens 12 verschillende vragen per leerdoel.
  if(ld.niv>=5&&ld.niv<=8&&ld.opties&&N>=200&&verschil.size<VARIANT_MIN_58) meld(ld,'maar '+verschil.size+' verschillende vragen (minimum '+VARIANT_MIN_58+' op niveau 5-8)');
  // afspraak verbeterronde 10 (11-12): ook op niveau 1-4 (groep 3 tot en met 6) minstens 12 verschillende vragen per leerdoel.
  if(ld.niv<=4&&ld.opties&&N>=200&&verschil.size<VARIANT_MIN_58) meld(ld,'maar '+verschil.size+' verschillende vragen (minimum '+VARIANT_MIN_58+' op niveau 1-4)');
  if(ld.opties&&gezien.size<4){ console.log('⚠',ld.id,'weinig verschillende meerkeuzevragen ('+gezien.size+')'); waarsch++ }
}
// dekking: elk niveau elk domein minstens 3 leerdoelen (anders toets en instaptoets te eentonig)
const tel={}; LDS.forEach(l=>{ const k=l.niv+'.'+l.dom; tel[k]=(tel[k]||0)+1 });
for(let n=1;n<=NIVEAUS.length;n++) for(const d of DOMEINEN.filter(x=>n>=(x.vanaf||1)).map(x=>x.id)){ const k=tel[n+'.'+d]||0; if(k<1){ console.log('✗ Niveau '+n+' '+d+': geen leerdoelen'); fouten++ } else if(k<3){ console.log('⚠ Niveau '+n+' '+d+': '+k+' leerdoelen'); waarsch++ } }
const perNiv=NIVEAUS.map(x=>LDS.filter(l=>l.niv===x.n).length).join(' · ');
// --rang-bijwerken: zet de bekend-lijst lager waar het beter is geworden (nooit hoger) en haal opgeloste leerdoelen weg
const rangSchrijf=nw=>fs.writeFileSync(path.join(__dirname,'lengterang-bekend.json'),'{\n"_meting":'+RANG_METING+',\n'+JSON.stringify(nw,null,0).slice(1).replace(/\],/g,'],\n')+'\n');
if((RANG_LIJST._meting||1)!==RANG_METING&&!process.argv.includes('--rang-herijken')){ console.log('✗ lengterang-bekend.json is gemeten met methode '+(RANG_LIJST._meting||1)+', controleer.js meet met methode '+RANG_METING+': draai node tools/controleer.js --rang-herijken'); fouten++ }
// --rang-herijken: alleen bij een nieuwe meetmethode. Legt elk leerdoel boven 40% opnieuw vast (zonder meldingen).
if(process.argv.includes('--rang-herijken')){ const nw={}; Object.keys(rangAlles).sort().forEach(k=>nw[k]=rangAlles[k]); rangSchrijf(nw); console.log('lengterang-bekend.json herijkt: '+Object.keys(nw).length+' leerdoelen (meting '+RANG_METING+')') }
// --rang-dump <bestand>: de verdeling van elk leerdoel (ook onder 40%), voor lengterang-daalt.js bij een nieuwe meting
{ const i=process.argv.indexOf('--rang-dump'); if(i>0) fs.writeFileSync(process.argv[i+1],JSON.stringify(rangDump)) }
if(process.argv.includes('--rang-bijwerken')){ const nw={}; for(const id of Object.keys(RANG_BEKEND)) if(!rangOpgelost.includes(id)) nw[id]=rangNieuw[id]||RANG_BEKEND[id];
  rangSchrijf(nw); console.log('lengterang-bekend.json bijgewerkt') }
console.log('korte keuzes buiten de rangnorm (norm B): '+kortTot+' vragen, '+rangTot+' gemeten; per leerdoel: '+(kortPer.join(', ')||'geen'));
if(kortVeel.length) console.log('⚠ meer dan '+100*KORT_MELD+'% korte keuzes (laten zien aan de keuring): '+kortVeel.join(', '));
console.log('lengterang: '+rangBekend+' bekende leerdoelen nog boven 40% (tools/lengterang-bekend.json, per rang vastgelegd, mag alleen dalen)'+(rangOpgelost.length?'; opgelost: '+rangOpgelost.join(', ')+' (draai met --rang-bijwerken)':'')+(Object.keys(rangNieuw).length?'; '+Object.keys(rangNieuw).length+' gedaald (draai met --rang-bijwerken)':''));
console.log('lengte-cue (norm 6): goede antwoord duidelijk het langst in '+(totMc?Math.round(100*totLang/totMc):0)+'% van '+totMc+' meerkeuzevragen; hoogste per leerdoel '+Math.round(100*maxLang)+'% (grens '+100*LANG_GRENS+'%)');
console.log(LDS.length+' leerdoelen ('+perNiv+'), '+TEKSTEN.length+' leesteksten gecontroleerd: '+fouten+' fouten, '+waarsch+' waarschuwingen');
process.exit(fouten?1:0);
