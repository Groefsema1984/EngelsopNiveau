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
  // keuring 28-12 r2: echte lijstitems. Woordsoort uit de Engelse zin, geen spelfouten als "het woord klopt"
  const ECHT={}; for(const ld of lds) for(let s=1;s<80;s++){ let it; try{ it=maakItem(ld.id,{seed:s,trede:3,vorm:'open'}) }catch(e){ continue } const e=it&&it.v&&it.v.e; if(e&&!ECHT[e.w]) ECHT[e.w]={e,ld,v:it.v} }
  const echt=(w,f)=>{ if(!ECHT[w]) return; f(ECHT[w].e,ECHT[w].ld,ECHT[w].v) };
  ['earring','earrings','degree','degrees','skill','skills','ingredient','ingredients','trainer','trainers','freckle','freckles','maths','exam','leg','lorry','Easter','income','break','famous','nervous','dangerous','delicious','Christmas','glasses','news','kitchen','pupil','energy','crime','scientist','cheerful','messy','cloudy','straight','courage','follower','qualification']
    .forEach(w=>echt(w,e=>{ const vs=V(e);
      if(WOORD_IS_WERKWOORD(e)||vs.some(x=>/ed$/.test(x)||x===w+'ing')) fout.push('geen werkwoord: '+w+' ('+e.zin+')');
      else if(/^(famous|nervous|dangerous|delicious|christmas|glasses|news|maths)$/i.test(w)&&vs.length) fout.push('geen enkelvoud bij '+w+' ('+e.bet+'): '+vs.join('/')) }));
  // r2: geen meervoud bij een bijvoeglijk naamwoord (sweets bij zoet), wel bij een zelfstandig naamwoord
  // echte items (alleen als de betekenis een bijvoeglijk naamwoord is) en vaste gevallen
  [['sweet','sweets','zoet'],['kind','kinds','aardig'],['tight','tights','strak'],['rich','riches','rijk'],['right','rights','rechts'],['second','seconds','tweede'],['safe','safes','veilig'],['patient','patients','geduldig'],['cold','colds','koud'],['Easter','Easters',''],['Easter','easters','']]
    .forEach(([w,x,bnw])=>echt(w,e=>{ if((!bnw||String(e.bet).startsWith(bnw))&&V(e).includes(x)) fout.push(x+' bij '+w+' ('+e.zin+') is een ander woord') }));
  [[{w:'patient',bet:'geduldig',zin:'Be ~ with your little sister.'},'patients'],[{w:'cold',bet:'koud',zin:'It is very ~ today.'},'colds'],[{w:'safe',bet:'veilig',zin:'I feel ~ at home.'},'safes'],
   [{w:'second',bet:'tweede',zin:'She came ~ in the race.'},'seconds'],[{w:'rich',bet:'rijk',zin:'He is a ~ man.'},'riches']]
    .forEach(([e,x])=>{ if(V(e).includes(x)) fout.push(x+' bij '+e.w+' ('+e.zin+') is een ander woord') });
  [['house','houses'],['dog','dogs']].forEach(([w,x])=>echt(w,e=>{ if(!V(e).includes(x)) fout.push(x+' ontbreekt bij '+w+' ('+e.zin+')') }));
  // ronde 28-12: meer zelfstandige naamwoorden krijgen het meervoud als woordvorm; niet-telbare woorden niet
  [['dentist','dentists'],['crime','crimes'],['danger','dangers'],['interview','interviews'],['referee','referees'],['concern','concerns'],['customer','customers']]
    .forEach(([w,x])=>echt(w,e=>{ if(!V(e).includes(x)) fout.push(x+' ontbreekt bij '+w+' ('+e.zin+')') }));
  [['money','moneys'],['advice','advices'],['homework','homeworks'],['quick','quicks'],['huge','huges'],['right','rights'],['left','lefts']]
    .forEach(([w,x])=>echt(w,e=>{ if(V(e).includes(x)) fout.push(x+' bij '+w+' ('+e.zin+') hoort er niet bij') }));
  echt('marbles',e=>{ if(!V(e).includes('marble')) fout.push('marble ontbreekt bij marbles') });
  echt('swimming',(e,ld,v)=>{ if(!(ld.alt?ld.alt(v):[]).some(x=>/^swim$/i.test(x))) fout.push('swim bij swimming (zwemmen) is niet goed') });
  // meervoud in de lijst met een Nederlands meervoud: het enkelvoud is een woordvorm (earrings: earring)
  [['earrings','earring'],['degrees','degree'],['skills','skill'],['trainers','trainer']].forEach(([w,k])=>echt(w,e=>{ if(!V(e).includes(k)) fout.push(k+' ontbreekt bij '+w) }));
  ['win','swim','draw','pay','wear','spend','catch','climb','protect','argue','relax'].forEach(w=>echt(w,e=>{ if(!WOORD_IS_WERKWOORD(e)) fout.push('wel werkwoord: '+w+' ('+e.zin+')') }));
  [['draw','drawed'],['pay','payed'],['wear','weared'],['spend','spended'],['stir','stired']].forEach(([w,x])=>{ if(V({w,bet:'',zin:'I ~ it.'}).includes(x)) fout.push(x+' is een spelfout, geen woordvorm') });
  [['draw','drew'],['pay','paid'],['wear','worn'],['spend','spent'],['stir','stirred']].forEach(([w,x])=>{ if(!V({w,bet:'',zin:'I ~ it.'}).includes(x)) fout.push(x+' ontbreekt bij '+w) });
  echt('swim',(e,ld,v)=>{ if(!(ld.alt?ld.alt(v):[]).some(x=>/^swimming$/i.test(x))) fout.push('swimming bij zwemmen is niet goed') });
  // Andere uitleg over de vorm alleen direct na een woordvorm
  { const ld=lds[0]; Q={woordvormFout:false}; if(/zonder -s, -ing of -ed/.test(kaal(ld.anders({})))) fout.push('vorm-uitleg ook zonder woordvorm');
    Q={woordvormFout:true}; if(!/zonder -s, -ing of -ed/.test(kaal(ld.anders({})))) fout.push('geen vorm-uitleg na een woordvorm'); Q=null }
  const ww=LDS.find(l=>l.id==='W3.sport.vertalen'); if(ww){ const it={v:{e:{w:'win',bet:'winnen',zin:'I hope we ~ today.'},f:[]}};
    const m=ww.fouten(it.v).find(y=>tekstGelijk('Winning',y[0],ww)); if(!m||m[2]!=='woordvorm') fout.push('Winning bij winnen krijgt geen vorm-uitleg');
    if(ww.fouten(it.v).some(y=>/^winned$/i.test(y[0]))) fout.push('winned is geen Engels woord') }
  return {n,vormen,fout} })()`,ctx);
if(r.fout.length){ console.log('FOUT woordvorm ('+r.fout.length+'):\n'+r.fout.slice(0,30).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' vertaalvragen; '+r.vormen+' andere vormen van het goede woord krijgen de uitleg over de vorm, Andere uitleg over de vorm alleen na een woordvorm.');
