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
  for(const ld of lds){
    for(let s=1;s<30;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'open'}) }catch(e){ continue } if(!it||!it.v||!it.v.e) continue; n++;
      const w=String(it.v.e.w), goed=[it.antw].concat(ld.alt?ld.alt(it.v):[]), f=ld.fouten(it.v);
      for(const x of WOORD_ANDERE_VORMEN(it.v.e)){ if(goed.some(g=>tekstGelijk(x,g,ld))) continue; const m=f.find(y=>tekstGelijk(x,y[0],ld));
        if(!m) fout.push(ld.id+' | '+w+': geen uitleg bij '+x); else if(m[2]==='woordvorm') vormen++ } } }
  // keuring 27-12: negatieve gevallen
  const V=e=>WOORD_ANDERE_VORMEN(e);
  const neg=[[{w:'kitchen',bet:'keuken',zin:'Mum is cooking in the ~.'},['kitchening','kitchened']],[{w:'stairs',bet:'trap',zin:'Go up the ~.'},['stairss']],
    [{w:'glasses',bet:'bril',zin:'I wear ~.'},['glassess']],[{w:'news',bet:'nieuws',zin:'I watch the ~.'},['newss']],[{w:'shop',bet:'winkel',zin:'I buy bread at the ~.'},['shopping','shopped']],
    [{w:'train',bet:'trein',zin:'The ~ is late.'},['training']],[{w:'house',bet:'huis',zin:'I live in a big ~.'},['housing']],[{w:'swimming',bet:'zwemmen',zin:'~ is fun in summer.'},['swimmings','swim']],
    [{w:'win',bet:'winnen',zin:'I hope we ~ today.'},['winned','wining']]];
  neg.forEach(([e,niet])=>{ const vs=V(e); niet.forEach(x=>{ if(vs.includes(x)) fout.push('vorm '+x+' bij '+e.w+' hoort er niet bij') }) });
  const pos=[[{w:'win',bet:'winnen',zin:'I hope we ~ today.'},['winning','wins','won']],[{w:'throw',bet:'gooien',zin:'~ the ball!'},['threw','thrown']],
    [{w:'catch',bet:'vangen',zin:'Can you ~ it?'},['caught']],[{w:'foot',bet:'voet',zin:'My ~ hurts.'},['feet']],[{w:'shoes',bet:'schoenen',zin:'My ~ are new.'},['shoe']],
    [{w:'tooth',bet:'tand',zin:'I lost a ~.'},['teeth']],[{w:'house',bet:'huis',zin:'I live in a big ~.'},['houses']]];
  pos.forEach(([e,wel])=>{ const vs=V(e); wel.forEach(x=>{ if(!vs.includes(x)) fout.push('vorm '+x+' bij '+e.w+' ontbreekt') }) });
  // Andere uitleg over de vorm alleen direct na een woordvorm
  { const ld=lds[0]; Q={woordvormFout:false}; if(/zonder -s, -ing of -ed/.test(kaal(ld.anders({})))) fout.push('vorm-uitleg ook zonder woordvorm');
    Q={woordvormFout:true}; if(!/zonder -s, -ing of -ed/.test(kaal(ld.anders({})))) fout.push('geen vorm-uitleg na een woordvorm'); Q=null }
  const ww=LDS.find(l=>l.id==='W3.sport.vertalen'); if(ww){ const it={v:{e:{w:'win',bet:'winnen',zin:'I hope we ~ today.'},f:[]}};
    const m=ww.fouten(it.v).find(y=>tekstGelijk('Winning',y[0],ww)); if(!m||m[2]!=='woordvorm') fout.push('Winning bij winnen krijgt geen vorm-uitleg');
    if(ww.fouten(it.v).some(y=>/^winned$/i.test(y[0]))) fout.push('winned is geen Engels woord') }
  return {n,vormen,fout} })()`,ctx);
if(r.fout.length){ console.log('FOUT woordvorm ('+r.fout.length+'):\n'+r.fout.slice(0,30).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' vertaalvragen; '+r.vormen+' andere vormen van het goede woord krijgen de uitleg over de vorm, Andere uitleg over de vorm alleen na een woordvorm.');
