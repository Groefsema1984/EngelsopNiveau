// Tikvragen bij luisteren (K3, K4 en andere): onder "Je hoorde" staan de zinnen die echt klonken (tweede controle 2-1-2027).
// Draai: node tools/tikhoordetest.js  (na het bouwen)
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
  const kaal=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/&quot;/g,'"');
  let n=0; const f=[];
  for(const l of LDS.filter(l=>l.luisterTik)){ for(let i=0;i<20;i++){ const it=maakItem(l.id,{trede:3,vorm:'tik'}); if(it.vorm!=='tik') break; n++;
    const a=kaal(it.tik.audio), g=kaal(l.goedUitleg(it.v)); if(l.niv>=3?!g.includes(a):g!=='') f.push(l.id+': "'+g.slice(0,70)+'" hoort "'+a.slice(0,70)+'"') } }
  return {n,f} })()`,ctx);
if(r.n<100) { console.error('FOUT: te weinig tikvragen gemeten ('+r.n+')'); process.exit(1) }
if(r.f.length){ console.error('FOUT: bij tikvragen staat onder "Je hoorde" een andere zin dan er klonk:\n'+r.f.slice(0,10).join('\n')); process.exit(1) }
console.log('OK: tikvragen tonen onder "Je hoorde" de zinnen die klonken ('+r.n+' vragen).');
