// Aanpakvragen ("Wat is slim?", "Wat doe je?") meten geen Engels. Ze mogen alleen bij het oefenen staan,
// nooit in de instaptoets, de niveautoets, de oefentoets of de meting (melding Sander 25-12).
// Draai: node tools/aanpaktest.js  (na het bouwen; leest het app-bestand uit index.html)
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
  const aanpak=l=>/\\.(strategie|aanpak)$/.test(l.id)||/wat doe je\\?|slim (luisteren|lezen)/i.test(l.naam||'');
  const fout=[]; const lds=LDS.filter(aanpak);
  if(lds.length<2) fout.push('aanpakleerdoelen niet gevonden ('+lds.length+')');
  lds.forEach(l=>{ if(!l.oefen) fout.push(l.id+' heeft geen vlag oefen'); });
  const nivs=[...new Set(LDS.map(l=>l.niv))];
  nivs.forEach(n=>domsVan(n).forEach(d=>{ const t=toetsLds(n,d.id); if(t.some(aanpak)) fout.push('toetsLds('+n+','+d.id+') bevat een aanpakleerdoel');
    if(!t.length) fout.push('toetsLds('+n+','+d.id+') is leeg'); }));
  return {n:lds.length,fout};
})()`,ctx);
if(r.fout.length){ console.log('FOUT aanpakvragen in toetsen:\n'+r.fout.join('\n')); process.exit(1) }
console.log('OK: '+r.n+' aanpakleerdoelen alleen bij oefenen, geen enkele toets kiest ze.');
