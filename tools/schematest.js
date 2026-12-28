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
  const {ontleed,maakEd,maakS,maakIng,IRR,basisVan}=SCHEMA_EN;
  const VERWACHT=['G5.simple','G5.ontkennen','G5.continuous','G6.past','G7.simplecont','G8.pastcont','G9.perfect','G7.goingto','G8.toekomst','G9.perfectpast'];
  const fout=[], uit=[]; let n=0;
  VERWACHT.forEach(id=>{ if(!LD[id]||!LD[id].schema) fout.push(id+': geen schema') });
  // keuring 16 r1: de getoonde basisvorm moet een echt werkwoord zijn (lived gaf "liv")
  [['lived','live'],['visited','visit'],['moved','move'],['closed','close'],['stopped','stop'],['planned','plan'],['studied','study'],['worked','work'],['started','start'],['cried','cry'],['slept','sleep'],['wrote','write'],['saw','see'],['danced','dance'],['arrived','arrive'],['used','use'],['opened','open'],['cried','cry']]
    .forEach(([v,b])=>{ const x=basisVan(v); if(x!==b) fout.push('basisVan('+v+') geeft '+x+', moet '+b+' zijn') });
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
        // leesnorm (KWALITEIT.md): hoogstens 8 woorden per zin tot niveau 2, 12 tot niveau 4, 15 tot niveau 6, daarboven 20
        const max=ld.niv<=2?8:ld.niv<=4?12:ld.niv<=6?15:20;
        [st.vraag].concat(...st.opties.map(o=>[o[0],o[2]])).forEach(x=>k(x).split(/(?<=[.!?])\s+/).forEach(z=>{ if(z.split(/\s+/).filter(Boolean).length>max) fout.push(naam+': zin te lang voor niveau '+ld.niv+' ('+max+'): '+z) }));
        goedTekst.push(k(g[0]&&g[0][0]));
        if(DUMP) uit.push('  '+(i+1)+'. '+k(st.vraag)+'\\n     ✓ '+k(g[0]&&g[0][0])+st.opties.filter(o=>!o[1]).map(o=>'\\n     ✗ '+k(o[0])+'  ('+k(o[2])+')').join('')) });
      // route nabouwen uit de goede keuzes
      const o=ontleed(v), g=k(v.goed).replace(/\\s*…\\s*/g,' ').toLowerCase(), t=goedTekst.join(' | ').toLowerCase();
      const persoonWoord=(t.match(/: (am|is|are|was|were|has|have|doesn't|don't)\\b/)||[])[1];
      const sKomt=/er komt een -s achter/.test(t), geenS=/geen -s$|geen -s \\|/.test(t);
      const spel=/gewoon -s|-es erachter|-ies|have wordt has/.test(t)?'s':/gewoon -ing|e aan het eind valt weg|laatste medeklinker wordt dubbel|ie wordt y/.test(t)?'ing':/gewoon -ed|alleen -d|-ied|dubbel \\+ -ed/.test(t)?'ed':'';
      const irr=/onregelmatig: een eigen vorm/.test(t)?goedTekst[goedTekst.length-1-(/waar komt|ontkennend/.test(k(sc[sc.length-1].vraag).toLowerCase())?1:0)].toLowerCase():'';
      let bouw='';
      if(ld.id==='G5.ontkennen') bouw=((goedTekst[1]||'').toLowerCase().match(/: (doesn't|don't)$/)||[])[1];
      else if(/^G(5\\.simple|7\\.simplecont)$/.test(ld.id)&&!/present continuous/.test(goedTekst[0].toLowerCase())) bouw=sKomt?maakS(o.ww):geenS?o.ww:'?';
      else if(/^G(5\\.continuous|7\\.simplecont)$/.test(ld.id)) bouw=persoonWoord+' '+maakIng(o.ww);
      else if(ld.id==='G6.past') bouw=irr||maakEd(o.ww);
      else if(ld.id==='G8.pastcont') bouw=/past continuous/.test(goedTekst[0].toLowerCase())?(o.ww?persoonWoord+' '+maakIng(o.ww):persoonWoord):(irr||maakEd(o.ww));
      else if(ld.id==='G9.perfect'){ const deel=irr||(o.ww?maakEd(o.ww):''); const h=persoonWoord?(o.bijwoord==='not'?persoonWoord+"n't":persoonWoord):'';
        bouw=[h,o.bijwoord&&o.bijwoord!=='not'&&h?o.bijwoord:'',deel].filter(Boolean).join(' ') }
      else if(ld.id==='G7.goingto') bouw=/^(am|is|are)$/.test(g)?persoonWoord:persoonWoord+' going to';
      else if(ld.id==='G8.toekomst') bouw=/going to$/.test(goedTekst[0].toLowerCase())?persoonWoord+' going to':((goedTekst[1]||'').match(/: ('ll|will|won't)$/i)||[])[1];
      else if(ld.id==='G9.perfectpast'){ const vw=(goedTekst[0].match(/: (for|since|ago)$/i)||[])[1];
        if(vw) bouw=vw; else if(/^present perfect/.test(goedTekst[0].toLowerCase())){ const d=g.split(' ')[1]; bouw=persoonWoord+(d?' '+(irr||maakEd(basisVan(d))):'') }
        else if(/^did \+/.test((goedTekst[1]||'').toLowerCase())) bouw='did'; else bouw=irr||maakEd(basisVan(g)) }
      if(bouw.toLowerCase()!==g) fout.push(naam+': goede route geeft "'+bouw+'", antwoord is "'+g+'"');
    } }
  return {n,fout,uit};
})()`,ctx);
if(ctx.DUMP) console.log(r.uit.join('\n'));
if(r.fout.length){ console.log('FOUT beslisschema:\n'+r.fout.slice(0,40).join('\n')); process.exit(1) }
console.log('OK: '+r.n+' beslisschema\'s; elke stap één goed antwoord met uitleg bij fout, goede route = goede antwoord.');
