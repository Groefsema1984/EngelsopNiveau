// "Welk woord klopt niet?" (G3-G12.foutwoord, melding Sander 27-12): in de meerkeuzevorm is het foute woord nooit het enige
// werkwoord tussen de keuzes. Heeft de zin geen ander werkwoord, dan vraagt de app "Wat moet er staan in plaats van …?":
// het foute woord staat dan niet tussen de keuzes, er is precies één goed antwoord en na een fout staat er "Het goede antwoord is".
// Draai na het bouwen: node tools/foutwoordtest.js
const fs=require('fs'),vm=require('vm'),pad=require('path').join(__dirname,'..');
const html=fs.readFileSync(pad+'/index.html','utf8'); const app=html.match(/app\.[0-9a-f]+\.js/)[0];
const leeg={classList:{add(){},remove(){},contains(){return false}},style:{},setAttribute(){},appendChild(){}};
const ctx={console,Math,Date,JSON,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},navigator:{},location:{search:'',hash:'',href:''},history:{replaceState(){}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{addEventListener(){},querySelector(){return null},querySelectorAll(){return []},getElementById(){return null},
    createElement(){return leeg},body:leeg,documentElement:leeg,visibilityState:'visible'}};
ctx.globalThis=ctx; vm.createContext(ctx);
try{ vm.runInContext(fs.readFileSync(pad+'/'+app,'utf8'),ctx) }catch(e){}
const r=vm.runInContext(`(function(){
  if(typeof Q==='undefined'||!Q) Q={};
  const fout=[]; let n=0, vervang=0, items=0;
  const HULP=/^(do|does|did|don't|doesn't|didn't|have|has|had|haven't|hasn't|hadn't|am|is|are|isn't|aren't|was|were|wasn't|weren't|be|will|won't|can|can't|could|may|might|must|mustn't|should|would)$/;
  // nagekeken (keuring 16, 27-12): zonder het hulpwerkwoord is de zin fout of alleen spreektaal (vraag zonder do/does/did)
  const HULP_NAGEKEKEN={'Do you likes music?':'spreektaalvraag','Does she likes cats?':'spreektaalvraag','Does she has a phone?':'spreektaalvraag',
    'Do you wants some cake?':'spreektaalvraag','Did you saw the match?':'spreektaalvraag','Did she went to school?':'spreektaalvraag','Did you used to play the piano?':'spreektaalvraag',
    'Look! The baby is sleep.':'The baby sleep','Listen! They are sing a song.':'na Listen! geen present simple','Be quiet! Dad is work.':'Dad work',
    'We were play football when it started to rain.':'tijd past niet','We were sit in the garden when it started to rain.':'tijd past niet',
    "She hasn't went home yet.":'went … yet',"They haven't went to the beach yet.":'went … yet',
    'He has flew to Spain three times since May.':'since vraagt present perfect','She has wrote three books since 2020.':'since vraagt present perfect',
    'He has broke his arm twice since January.':'since vraagt present perfect','The museum was build in 1890.':'The museum build',
    'The letter was wrote by my grandmother.':'The letter wrote by',"You mustn't to shout in the library.":'You to shout',
    'Had I knew about the problem, I would have helped.':'komma tussen twee zinnen','Should you needed any help, please contact us.':'komma tussen twee zinnen'};
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').trim();
  const lds=LDS.filter(l=>/^G[0-9]+[.]foutwoord$/.test(l.id)); if(lds.length<10) fout.push('maar '+lds.length+' foutwoord-leerdoelen');
  for(const ld of lds){ const dubbel=new Set(); for(const v of ld.pool){ n++; const p=FOUTWOORD_PLAN(v), naam=ld.id+' | '+v.zin;
      if(new Set(p.opties.map(x=>x.toLowerCase())).size!==p.opties.length) fout.push(naam+': dubbele keuze');
      if(p.opties.length<3) fout.push(naam+': maar '+p.opties.length+' keuzes');
      if(p.soort==='kies'){ const vorig=x=>{ const i=v.woorden.findIndex(y=>y.replace(/[.,!?:;"]+$/,'')===x); return i>0?v.woorden[i-1].replace(/[.,!?:;"]+$/,'').toLowerCase():'' };
        if(FOUTWOORD_ISWW(p.opties[0])&&!p.opties.slice(1).some(x=>FOUTWOORD_ISWW(x,vorig(x)))) fout.push(naam+': het foute woord is het enige werkwoord tussen de keuzes') }
      else { vervang++; if(p.opties.some(x=>x.toLowerCase()===p.fout.toLowerCase())) fout.push(naam+': het foute woord '+p.fout+' staat tussen de keuzes');
        if(p.opties.length<4) fout.push(naam+': vervangvraag met maar '+(p.opties.length-1)+' foute vormen');
        const gs=' '+p.opties[0].toLowerCase()+' '; if(p.opties.slice(1).some(x=>(' '+x.toLowerCase()+' ').includes(gs))) fout.push(naam+': het goede antwoord staat als los woord in een afleider') }
      const gw=p.opties[0].toLowerCase().split(' ');
      if(p.soort==='kies'){ if(p.opties.slice(1).some(x=>gw.length>1&&gw.includes(x.toLowerCase()))) fout.push(naam+': een keuze is een deel van het goede antwoord');
        const enkel=p.opties.slice(1).filter(x=>!x.includes(' ')).map(x=>x.toLowerCase());
        if(p.opties.slice(1).some(x=>x.includes(' ')&&x.toLowerCase().split(' ').some(y=>enkel.includes(y)))) fout.push(naam+': een keuze is een deel van een andere keuze');
        if(gw.length===2&&!p.opties.slice(1).some(x=>x.includes(' '))) fout.push(naam+': goed antwoord van twee woorden is de enige keuze van twee woorden') }
      if(dubbel.has(v.zin)) fout.push(naam+': zin staat dubbel in de lijst'); dubbel.add(v.zin);
      // Andere uitleg: precies de regel bij deze fout, niet de hele lijst regels van het niveau en niet dezelfde tekst als de feedback
      if(/\\bI wish\\b/.test(v.zin)&&!(FOUTWOORD_NIET[v.zin]||[]).includes('wish')) fout.push(naam+': zin met I wish zonder wish in NIET_KIEZEN (wish -> hope/think)');
      const rg=FOUTWOORD_REGEL(v); if(!rg) fout.push(naam+': geen passende regel voor Andere uitleg');
      else if(kaal(LD[ld.id].anders(v))===kaal(LD[ld.id].uitleg)) fout.push(naam+': Andere uitleg is de hele niveauregel');
      // melding Sander 27-12 + keuring 16: haal je het hulpwerkwoord vóór de fout weg (They have went, He doesn't plays), dan kan de zin
      // ook goed zijn. Dat woord staat in NIET_KIEZEN, of de zin staat hieronder in HULP_NAGEKEKEN (weghalen geeft geen goede zin).
      { const ws=v.woorden.map(x=>x.replace(/[.,!?:;"]+$/,'')), i=v.goed[0], niet=(FOUTWOORD_NIET[v.zin]||[]).map(x=>x.toLowerCase()), kand=[];
        if(i>0&&HULP.test(ws[i-1].toLowerCase())) kand.push(ws[i-1]); if(i===2&&HULP.test(ws[0].toLowerCase())) kand.push(ws[0]);
        for(const k of kand) if(!niet.includes(k.toLowerCase())&&!HULP_NAGEKEKEN[v.zin]) fout.push(naam+': zonder '+k+' kan de zin ook goed zijn; zet '+k+' bij NIET_KIEZEN of controleer en zet de zin in HULP_NAGEKEKEN') } }
    for(let s=1;s<80;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'mc'}) }catch(e){ continue } if(!it||it.vorm!=='mc'||!it.opties) continue; items++;
      const p=FOUTWOORD_PLAN(it.v), g=it.opties.filter(o=>o.goed);
      if(g.length!==1) fout.push(ld.id+': '+g.length+' goede keuzes'); else if(kaal(g[0].t)!==p.opties[0]) fout.push(ld.id+': goede keuze '+kaal(g[0].t)+' is niet '+p.opties[0]);
      Q.it=it; const fz=LD[ld.id].foutZoek; if(fz!==(p.soort!=='vervang')) fout.push(ld.id+': na een fout verkeerde zin (foutZoek '+fz+')');
      if(p.soort==='vervang'&&!/Wat moet er staan in plaats van/.test(kaal(it.vraag))) fout.push(ld.id+': vervangvraag zonder opdracht') }
    for(let s=1;s<40;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'tik'}) }catch(e){ continue } if(!it||it.vorm==='mc') continue;
      if(/Wat moet er staan in plaats van/.test(kaal(it.vraag))) fout.push(ld.id+': vervangopdracht bij '+it.vorm);
      if(it.vorm==='tik'&&FOUTWOORD_NIET[it.v.zin]) fout.push(ld.id+': aantikken met een tweede verdedigbaar woord: '+it.v.zin) } }
  Q.it=null;
  if(vervang<20) fout.push('te weinig vervangvragen: '+vervang);
  return {n,vervang,items,fout};
})()`,ctx);
if(r.fout.length){ console.log('FOUT foutwoord ('+r.fout.length+'):\n'+r.fout.slice(0,30).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' zinnen ('+r.vervang+' met "Wat moet er staan?"), '+r.items+' meerkeuzevragen; het foute woord is nooit het enige werkwoord tussen de keuzes.');
