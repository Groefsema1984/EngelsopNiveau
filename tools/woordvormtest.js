// Woordenschat "Zeg het in het Engels" (melding Sander 27-12, winning bij winnen): een andere vorm van het goede woord
// krijgt de uitleg dat het woord klopt maar de vorm uit de woordenlijst gevraagd is, en "Andere uitleg" is nooit
// dezelfde tekst als de regel bovenaan. Draai na het bouwen: node tools/woordvormtest.js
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
  const fout=[]; let n=0, vormen=0;
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').trim();
  const lds=LDS.filter(l=>l.dom==='W'&&/[.]vertalen$/.test(l.id)); if(lds.length<20) fout.push('maar '+lds.length+' vertaalleerdoelen');
  for(const ld of lds){ const a=ld.anders?kaal(typeof ld.anders({})==='string'?ld.anders({}):ld.anders({}).tekst):kaal(ld.uitleg);
    if(a===kaal(ld.uitleg)) fout.push(ld.id+': Andere uitleg is dezelfde tekst als de uitleg');
    for(let s=1;s<30;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'open'}) }catch(e){ continue } if(!it||!it.v||!it.v.e) continue; n++;
      const w=String(it.v.e.w), goed=[it.antw].concat(ld.alt?ld.alt(it.v):[]), f=ld.fouten(it.v);
      for(const x of WOORD_ANDERE_VORMEN(w)){ if(goed.some(g=>tekstGelijk(x,g,ld))) continue; const m=f.find(y=>tekstGelijk(x,y[0],ld));
        if(!m) fout.push(ld.id+' | '+w+': geen uitleg bij '+x); else if(m[2]==='woordvorm') vormen++ } } }
  const ww=LDS.find(l=>l.id==='W3.sport.vertalen'); if(ww){ const it={v:{e:{w:'win',bet:'winnen'},f:[]}};
    const m=ww.fouten(it.v).find(y=>tekstGelijk('Winning',y[0],ww)); if(!m||m[2]!=='woordvorm') fout.push('Winning bij winnen krijgt geen vorm-uitleg');
    if(ww.fouten(it.v).some(y=>/^winned$/i.test(y[0]))) fout.push('winned is geen Engels woord') }
  return {n,vormen,fout} })()`,ctx);
if(r.fout.length){ console.log('FOUT woordvorm ('+r.fout.length+'):\n'+r.fout.slice(0,30).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' vertaalvragen; '+r.vormen+' andere vormen van het goede woord krijgen de uitleg over de vorm, Andere uitleg is steeds een eigen tekst.');
