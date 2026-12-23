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
const LANG2_UIT=new Set(['W4.vrijetijd.vertalen','W4.vrijetijd.context','M3.cultuur','M8.cultuur','M9.cultuur','K8.gatdictee','L11.citeren']); let totMc=0, totLang=0, maxLang=0;   // lengte-cue totaal (kwaliteitsnorm 6)
const UITLEG_PER_KEUZE=ld=>/^L\d+\.(hoofdzaak|verbanden|kritisch|fictie)$|^G\d+\.foutwoord$|^M\d+\.cultuur$/.test(ld.id);
for(const ld of LDS){
  if(!SUBDOMEINEN[ld.dom]||!SUBDOMEINEN[ld.dom].some(s=>s.id===ld.sub)) meld(ld,'onbekend subdomein '+ld.sub);
  if(!(ld.niv>=1&&ld.niv<=12)) meld(ld,'niveau '+ld.niv);
  if(!ld.opties&&!ld.antw) meld(ld,'geen meerkeuze en geen open vorm (instaptoets en toets hebben er één nodig)');
  if(typeof ld.uitleg!=='string'||!ld.uitleg) meld(ld,'geen uitleg (tekst)');
  (ld.verwar||[]).forEach(id=>{ if(!LD[id]) meld(ld,'verwar naar onbekend leerdoel '+id) });
  const vs=[...new Set(vormen(ld).concat(ld.stappen?['faded1','faded2']:[]))];
  let gezien=new Set(), verschil=new Set(), lmc=0, llang=0, llang2=0;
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
            if(L[g]===m&&L.filter(y=>y===m).length===1&&m>1.1*Math.max(...L.filter((y,j)=>j!==g))) llang2++ } }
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
console.log('lengte-cue (norm 6): goede antwoord duidelijk het langst in '+(totMc?Math.round(100*totLang/totMc):0)+'% van '+totMc+' meerkeuzevragen; hoogste per leerdoel '+Math.round(100*maxLang)+'% (grens '+100*LANG_GRENS+'%)');
console.log(LDS.length+' leerdoelen ('+perNiv+'), '+TEKSTEN.length+' leesteksten gecontroleerd: '+fouten+' fouten, '+waarsch+' waarschuwingen');
process.exit(fouten?1:0);
