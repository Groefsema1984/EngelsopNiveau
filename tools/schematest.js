// Beslisschema's Engels (z9p-schema.js): elke stap heeft precies één goed antwoord, elke foute keuze heeft uitleg,
// en de goede route door het schema komt echt uit bij het goede antwoord van de vraag.
// Draai na het bouwen: node tools/schematest.js   (--dump schrijft alle schema's als tekst naar stdout)
const fs=require('fs'),vm=require('vm'),pad=require('path').join(__dirname,'..');
const html=fs.readFileSync(pad+'/index.html','utf8'); const app=html.match(/app\.[0-9a-f]+\.js/)[0];
const leeg={classList:{add(){},remove(){},contains(){return false}},style:{},setAttribute(){},appendChild(){}};
const ctx={console,Math,Date,JSON,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},navigator:{},location:{search:'',hash:'',href:''},history:{replaceState(){}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{addEventListener(){},querySelector(){return null},querySelectorAll(){return []},getElementById(){return null},
    createElement(){return leeg},body:leeg,documentElement:leeg,visibilityState:'visible'}};
ctx.globalThis=ctx; ctx.DUMP=process.argv.includes('--dump'); vm.createContext(ctx);
try{ vm.runInContext(fs.readFileSync(pad+'/'+app,'utf8'),ctx) }catch(e){}
const r=vm.runInContext(`(function(){
  const k=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\\s+/g,' ').trim();
  const {ontleed,maakEd,maakS,maakIng,IRR}=SCHEMA_EN;
  const VERWACHT=['G5.simple','G5.ontkennen','G5.continuous','G6.past','G7.simplecont','G8.pastcont','G9.perfect'];
  const fout=[], uit=[]; let n=0;
  VERWACHT.forEach(id=>{ if(!LD[id]||!LD[id].schema) fout.push(id+': geen schema') });
  for(const ld of LDS.filter(l=>l.schema)){
    for(const v of ld.pool){ n++; const naam=ld.id+' | '+k(v.vraag).replace(/^@/,'');
      const sc=ld.schema(v); if(!Array.isArray(sc)||sc.length<2){ fout.push(naam+': schema ontbreekt of te kort'); continue }
      if(DUMP){ uit.push('### '+naam+' => '+k(v.goed)); }
      const goedTekst=[];
      sc.forEach((st,i)=>{ const g=st.opties.filter(o=>o[1]);
        if(g.length!==1) fout.push(naam+': stap '+(i+1)+' heeft '+g.length+' goede antwoorden');
        if(st.opties.length<2) fout.push(naam+': stap '+(i+1)+' heeft maar één keuze');
        st.opties.filter(o=>!o[1]&&!k(o[2])).forEach(o=>fout.push(naam+': stap '+(i+1)+' foute keuze zonder uitleg: '+k(o[0])));
        const teksten=st.opties.map(o=>k(o[0]).toLowerCase()); if(new Set(teksten).size!==teksten.length) fout.push(naam+': stap '+(i+1)+' heeft twee gelijke keuzes');
        // leesnorm groep 7-8 (niveau 5-6): hoogstens 15 woorden per zin
        if(ld.niv<=6) [st.vraag].concat(...st.opties.map(o=>[o[0],o[2]])).forEach(x=>k(x).split(/(?<=[.!?])\s+/).forEach(z=>{ if(z.split(/\s+/).filter(Boolean).length>15) fout.push(naam+': zin te lang voor niveau '+ld.niv+': '+z) }));
        goedTekst.push(k(g[0]&&g[0][0]));
        if(DUMP) uit.push('  '+(i+1)+'. '+k(st.vraag)+'\\n     ✓ '+k(g[0]&&g[0][0])+st.opties.filter(o=>!o[1]).map(o=>'\\n     ✗ '+k(o[0])+'  ('+k(o[2])+')').join('')) });
      // route nabouwen uit de goede keuzes
      const o=ontleed(v), g=k(v.goed).replace(/\\s*…\\s*/g,' ').toLowerCase(), t=goedTekst.join(' | ').toLowerCase();
      const persoonWoord=(t.match(/: (am|is|are|was|were|has|have|doesn't|don't)\\b/)||[])[1];
      const sKomt=/er komt een -s achter/.test(t), geenS=/geen -s$|geen -s \\|/.test(t);
      const spel=/gewoon -s|-es erachter|-ies|have wordt has/.test(t)?'s':/gewoon -ing|e aan het eind valt weg|laatste medeklinker wordt dubbel|ie wordt y/.test(t)?'ing':/gewoon -ed|alleen -d|-ied|dubbel \\+ -ed/.test(t)?'ed':'';
      const irr=/onregelmatig: een eigen vorm/.test(t)?goedTekst[goedTekst.length-1-(/waar komt|ontkennend/.test(k(sc[sc.length-1].vraag).toLowerCase())?1:0)].toLowerCase():'';
      let bouw='';
      if(ld.id==='G5.ontkennen') bouw=persoonWoord;
      else if(/^G(5\\.simple|7\\.simplecont)$/.test(ld.id)&&!/present continuous/.test(goedTekst[0].toLowerCase())) bouw=sKomt?maakS(o.ww):geenS?o.ww:'?';
      else if(/^G(5\\.continuous|7\\.simplecont)$/.test(ld.id)) bouw=persoonWoord+' '+maakIng(o.ww);
      else if(ld.id==='G6.past') bouw=irr||maakEd(o.ww);
      else if(ld.id==='G8.pastcont') bouw=/past continuous/.test(goedTekst[0].toLowerCase())?(o.ww?persoonWoord+' '+maakIng(o.ww):persoonWoord):(irr||maakEd(o.ww));
      else if(ld.id==='G9.perfect'){ const deel=irr||(o.ww?maakEd(o.ww):''); const h=persoonWoord?(o.bijwoord==='not'?persoonWoord+"n't":persoonWoord):'';
        bouw=[h,o.bijwoord&&o.bijwoord!=='not'&&h?o.bijwoord:'',deel].filter(Boolean).join(' ') }
      if(bouw.toLowerCase()!==g) fout.push(naam+': goede route geeft "'+bouw+'", antwoord is "'+g+'"');
    } }
  return {n,fout,uit};
})()`,ctx);
if(ctx.DUMP) console.log(r.uit.join('\n'));
if(r.fout.length){ console.log('FOUT beslisschema:\n'+r.fout.slice(0,40).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' beslisschema\'s; elke stap één goed antwoord met uitleg bij fout, goede route = goede antwoord.');
