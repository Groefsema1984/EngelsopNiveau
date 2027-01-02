// Spreken met de microfoon: zeg je een foute keuze, dan telt dat nooit als goed, ook niet als die veel op het doel lijkt (tweede controle 2-1-2027).
// Draai: node tools/zeggrenstest.js  (na het bouwen)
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
  const kaal=t=>String(t==null?'':t).replace(/<[^>]+>/g,'').replace(/^@/,'').replace(/\\[\\[|\\]\\]/g,'');
  S=nieuweStaat(); const f=[]; let n=0, doelGoed=0, doelN=0;
  for(const ld of LDS.filter(l=>l.zeg&&l.opties)){ for(let s=1;s<=12;s++){ let it; try{ it=maakItem(ld.id,{seed:s*13+5,trede:3,vorm:'mc'}) }catch(e){ break }
    const z=ld.zeg(it.v); if(!z||!z.doel) continue; const zi=Object.assign({},it,{vorm:'zeg',zeg:z});
    const doelen=[z.doel].concat(z.ook||[]).map(d=>zegNorm(d));
    const fs=ld.opties(it.v).filter(o=>o&&!o[1]).map(o=>kaal(o[0])).filter(x=>!doelen.includes(zegNorm(x)));
    fs.forEach(x=>{ n++; Q={it:zi,zegTekst:x}; const r=nakijk(); if(r.goed) f.push(ld.id+': "'+x+'" telt goed, doel "'+z.doel+'"') });
    doelN++; Q={it:zi,zegTekst:z.doel}; if(nakijk().goed) doelGoed++ } }
  return {f,n,doelGoed,doelN} })()`,ctx);
if(r.n<200){ console.error('FOUT: maar '+r.n+' foute keuzes getest'); process.exit(1) }
if(r.doelGoed<r.doelN){ console.error('FOUT: het doel zelf telt '+(r.doelN-r.doelGoed)+' keer niet goed'); process.exit(1) }
if(r.f.length){ console.error('FOUT: '+r.f.length+' foute keuzes tellen goed als je ze zegt:\n'+r.f.slice(0,10).join('\n')); process.exit(1) }
console.log('OK: spreken: '+r.n+' foute keuzes gezegd, geen enkele telt goed; het doel telt altijd goed ('+r.doelN+').');
