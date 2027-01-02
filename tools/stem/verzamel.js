// Engels op Niveau © 2026 Op Niveau. Verzamelt alle Engelse zinnen die de app kan voorlezen (voor de opgenomen stem).
// Maakt in de echte app (browser) van elk leerdoel veel opgaven in alle vraagvormen, en haalt de zinnen eruit precies
// zoals het voorlezen ze opknipt (voorleesStukken + zinnen + zinSleutel uit src/steun.js). Zo klopt de sleutel altijd.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/stem/verzamel.js
// Uitvoer: tools/stem/zinnen.json  [{k: sleutel, t: zin, niv: laagste niveau waarop de zin voorkomt}]
const {chromium}=require('playwright'); const fs=require('fs'), path=require('path');
const URL='http://127.0.0.1:8765/index.html', MAX=Number(process.env.MAX||600), RUST=Number(process.env.RUST||150);
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext();
  await c.addInitScript(()=>{ window.EON_ENDPOINT=''; localStorage.setItem('engniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now(),mic:true})); });
  await c.route(/unsplash|script\.google|elevenlabs|supabase/,r=>r.abort());
  const p=await c.newPage(); const fouten=[]; p.on('pageerror',e=>fouten.push(e.message));
  await p.goto(URL); await p.waitForTimeout(800);
  const uit=await p.evaluate(({MAX,RUST})=>{
    const maak=m=>(t,niv)=>{ zinnen(t).forEach(z=>{ z=z.replace(/\s+/g,' ').trim(); if(!/[A-Za-zÀ-ÿ0-9]/.test(z)) return; const k=zinSleutel(z); const o=m.get(k); if(!o) m.set(k,{k,t:z,niv}); else if(niv<o.niv) o.niv=niv }) };
    const zinMap=new Map(), nlMap=new Map(); const voeg=maak(zinMap), voegNL=maak(nlMap);
    const vak=document.createElement('div'); document.body.append(vak);
    const fout=[];
    for(const ld of LDS){
      let vs=[...new Set(vormen(ld).concat(ld.opties?['mc']:[]))]; if(ld.zeg) vs.push('zeg');
      for(const vorm of vs){ let leeg=0;
        for(let s=1;s<=MAX&&leeg<RUST;s++){
          let it; try{ it=maakItem(ld.id,{seed:s*7919+13,vorm,trede:3,bron:'oefen'}) }catch(e){ if(s===1) fout.push(ld.id+' '+vorm+': '+e.message); break }
          const voor=zinMap.size+nlMap.size;
          try{ vak.innerHTML=itemHtml(it) }catch(e){ if(s===1) fout.push(ld.id+' '+vorm+' html: '+e.message); break }
          voorleesStukken(vak,it.dom).forEach(x=>(x.taal==="en"?voeg:voegNL)(x.t,ld.niv));
          if(it.dictee) voeg(it.dictee,ld.niv);
          // kaart "Zeg het hardop": de knop leest de zin voor die het kind moet zeggen (tweede controle 2-1-2027)
          if(ld.zeg){ try{ const z=ld.zeg(it.v); if(z&&z.doel) voeg(z.doel,ld.niv) }catch(e){} }
          leeg=zinMap.size+nlMap.size>voor?0:leeg+1;
        }
      }
    }
    // woordtrainer: elk woord en elke voorbeeldzin (met het woord ingevuld)
    if(typeof wtAlle==='function') wtAlle().forEach(e=>{ voeg(e.w,e.niv); if(e.zin) voeg(vulZinEN(e.zin,e.w),e.niv) });
    const sorteer=m=>[...m.values()].sort((a,b)=>a.niv-b.niv||a.t.localeCompare(b.t));
    return {zinnen:sorteer(zinMap),nl:sorteer(nlMap),fout};
  },{MAX,RUST});
  await b.close();
  const tekens=uit.zinnen.reduce((a,z)=>a+z.t.length,0);
  fs.writeFileSync(path.join(__dirname,'zinnen.json'),JSON.stringify(uit.zinnen,null,0).replace(/\},\{/g,'},\n{')+'\n');
  fs.writeFileSync(path.join(__dirname,'zinnen-nl.json'),JSON.stringify(uit.nl,null,0).replace(/\},\{/g,'},\n{')+'\n');
  console.log(`${uit.zinnen.length} Engelse zinnen, ${tekens} tekens`);
  console.log(`${uit.nl.length} Nederlandse zinnen, ${uit.nl.reduce((a,z)=>a+z.t.length,0)} tekens`);
  if(uit.fout.length) console.log('Opgaven die niet lukten:\n'+uit.fout.slice(0,20).join('\n'));
  if(fouten.length) console.log('Paginafouten:\n'+fouten.slice(0,10).join('\n'));
})();
