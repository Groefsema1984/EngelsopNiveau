// ===== Beslisschema bij werkwoordsvormen (vraag Sander 27-12, voorbeeld: Taal wwSchemaVD) =====
// Het kind loopt stap voor stap door een vast schema: welke tijd (signaalwoord), wie doet het, hoe schrijf je het.
// Daarna schrijft het zelf de vorm op. De motor (thread 20) toont ld.schema(v) als vorm 'schema', ook als
// spiegelvraag na een fout. Formaat zoals Taal: [{vraag, opties:[[tekst, goed, uitleg bij fout]], vast}].
// Elke stap wordt per vraag uit de zin en het goede antwoord afgeleid; tools/schematest.js controleert dat
// elke stap precies één goed antwoord heeft en dat de goede route ook echt bij het antwoord uitkomt.
(function(){
  const kaal=s=>String(s==null?'':s).replace(/^@/,'').replace(/<[^>]+>/g,'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
  const en=s=>`<span lang="en">${esc(s)}</span>`;
  const IRR={be:['was / were','been'],go:['went','gone'],see:['saw','seen'],have:['had','had'],buy:['bought','bought'],eat:['ate','eaten'],
    write:['wrote','written'],fall:['fell','fallen'],lose:['lost','lost'],sit:['sat','sat'],know:['knew','known'],break:['broke','broken'],
    read:['read','read'],sing:['sang','sung'],do:['did','done'],make:['made','made'],take:['took','taken'],come:['came','come'],
    get:['got','got'],give:['gave','given'],run:['ran','run'],swim:['swam','swum'],drink:['drank','drunk'],sleep:['slept','slept'],
    teach:['taught','taught'],bring:['brought','brought'],think:['thought','thought'],find:['found','found'],tell:['told','told'],
    say:['said','said'],leave:['left','left'],meet:['met','met'],speak:['spoke','spoken'],steal:['stole','stolen'],ride:['rode','ridden'],
    fly:['flew','flown'],forget:['forgot','forgotten'],begin:['began','begun'],win:['won','won'],build:['built','built'],send:['sent','sent']};
  const KLINKER=/[aeiou]/;
  // spelling van -ed, -s en -ing (regelmatig)
  const edVorm=w=>/e$/.test(w)?'d':/[^aeiou]y$/.test(w)?'ied':/^[^aeiou]*[aeiou][bdgmnpt]$/.test(w)?'dubbel':'ed';
  const maakEd=w=>{ const s=edVorm(w); return s==='d'?w+'d':s==='ied'?w.slice(0,-1)+'ied':s==='dubbel'?w+w.slice(-1)+'ed':w+'ed' };
  const sVorm=w=>w==='have'?'has':/(s|sh|ch|x|o)$/.test(w)?'es':/[^aeiou]y$/.test(w)?'ies':'s';
  const maakS=w=>{ const s=sVorm(w); return s==='has'?'has':s==='es'?w+'es':s==='ies'?w.slice(0,-1)+'ies':w+'s' };
  const ingVorm=w=>/ie$/.test(w)?'ie':/[^e]e$/.test(w)?'e':/^[^aeiou]*[aeiou][bdgmnpt]$/.test(w)?'dubbel':'ing';
  const maakIng=w=>{ const s=ingVorm(w); return s==='ie'?w.slice(0,-2)+'ying':s==='e'?w.slice(0,-1)+'ing':s==='dubbel'?w+w.slice(-1)+'ing':w+'ing' };

  // zin, werkwoord tussen haakjes en onderwerp
  function ontleed(v){
    const zin=kaal(v.vraag), m=zin.match(/\(([^)]+)\)/), haak=m?m[1].split('/').map(x=>x.trim()):[];
    const ww=haak.length?haak[haak.length-1]:'', bijwoord=haak.length>1?haak[0]:'';
    // onderwerp: het stukje vóór het (eerste) gat, na het laatste leesteken, zonder tijdsbepaling vooraan en zonder bijwoord achteraan
    let voor=zin.split('___')[0];
    voor=voor.split(/[.!?,–]\s/).pop().split(/\b(?:while|when)\b/i).pop().trim();
    voor=voor.replace(/^(yesterday|last (summer|night|week|saturday|year)|this (week|morning)|at (ten o'clock last night|this time yesterday)|when [^,]+|while [^,]+)\s*/i,'');
    voor=voor.replace(/^(oh|now|well|so|look|listen)\s+/i,'').replace(/\s+(always|usually|often|never|sometimes)$/i,'').trim();
    let ond=/^(what|where|who|how|why|have|has|did|do|does|was|were)\b/i.test(voor)?'':voor;
    if(!ond){ const na=zin.split('___')[1]||''; const n=na.trim().match(/^(you|it|he|she|we|they|I)\b/i); ond=n?n[1]:'' }   // vraag: ___ you finished?
    return {zin,ww,bijwoord,ond};
  }
  const DERDE=/^(he|she|it)$/i, MEER=/^(i|you|we|they)$/i;
  // he/she/it, of I/you/we/they: afgeleid van het onderwerp; bij twijfel van het goede antwoord
  function persoon(ond,derdeVolgensAntw){
    if(DERDE.test(ond)) return 'hij'; if(/^i$/i.test(ond)) return 'ik'; if(MEER.test(ond)) return 'mv';
    if(/\b(and)\b/i.test(ond)||/(s|children|people)$/i.test(ond.split(' ').pop())&&!/(bus|class)$/i.test(ond)) return derdeVolgensAntw===true?'hij':'mv';
    return derdeVolgensAntw===false?'mv':'hij';
  }
  const wieStap=(ond,p,keuze)=>({vraag:`Wie doet het? Het onderwerp is ${en(ond||'…')}.`,vast:true,opties:keuze(p)});
  const wieS=p=>[['he, she of it (één persoon of ding): er komt een -s achter',p==='hij','Het onderwerp is I, you, we of they (of meer dan één): dan komt er geen -s achter.'],
    ['I, you, we of they (of meer dan één): geen -s',p!=='hij','Eén persoon of ding is he, she of it: dan komt er een -s achter.']];
  const wieBe=p=>[['I: am',p==='ik','Het onderwerp is niet I.'],['he, she of it (één persoon of ding): is',p==='hij','Het onderwerp is niet he, she of it.'],
    ['you, we of they (of meer dan één): are',p==='mv','Het onderwerp is niet you, we of they.']];
  const wieWas=p=>[['I, he, she of it: was',p!=='mv','Bij you, we en they (en meer dan één) hoort were.'],['you, we of they (of meer dan één): were',p==='mv','Bij I, he, she en it hoort was.']];
  const wieHave=p=>[['he, she of it (één persoon of ding): has',p==='hij','Bij I, you, we en they (en meer dan één) hoort have.'],['I, you, we of they (of meer dan één): have',p!=='hij','Bij he, she en it (één persoon of ding) hoort has.']];

  // signaalwoord in de zin → welke tijd
  const SIGNAAL=[
    [/\b(at the moment|right now|now|this week)\b|^(look|listen|be quiet)!/i,'nu'],
    [/\b(yesterday|last (summer|night|week|weekend|month|saturday|sunday|monday|year|time)|(\w+ \w+ )?ago|in (19|20)\d\d)\b/i,'vroeger'],
    [/\b(since|ever|never|just|already|yet|so far|how long)\b/i,'perfect'],
    [/\b(every \w+|always|usually|often|never|sometimes)\b/i,'gewoonte']];
  // alleen de signaalwoorden die bij de keuze in dit leerdoel horen
  function signaal(zin,soorten){ for(const [re,s] of SIGNAAL){ if(soorten&&!soorten.includes(s)) continue; const m=zin.match(re); if(m) return {w:m[0],soort:s} } return null }
  const tijdVraag=(zin,zonder,soorten)=>{ const s=signaal(zin,soorten); const tweeTijden=s&&/^(never|ever)$/i.test(s.w)?' Dit woord past bij twee tijden. Gaat het om een gewoonte, of om iets wat je tot nu toe (n)ooit hebt meegemaakt?':'';
    return s?`Welke tijd is het? Kijk naar het signaalwoord: ${en(s.w)}${/!$/.test(s.w)?'':'.'}${tweeTijden}`:`Welke tijd is het? Er staat geen signaalwoord: ${zonder}` };
  const SOORT={ps:'gewoonte',pc:'nu',past:'vroeger',pp:'perfect'};
  const tijdStap=(zin,goed,zonder,fbs)=>({vraag:tijdVraag(zin,zonder,[SOORT[goed]].concat(goed==='ps'?['nu']:goed==='pc'?['gewoonte']:[])),vast:true,opties:[
    ['Present simple: een gewoonte of een feit',goed==='ps',fbs.ps],
    ['Present continuous: nu of tijdelijk bezig',goed==='pc',fbs.pc],
    ['Past simple: in het verleden gebeurd en klaar',goed==='past',fbs.past]].concat(goed==='pp'||fbs.pp?[['Present perfect: in het verleden begonnen of gebeurd, nu nog belangrijk',goed==='pp',fbs.pp]]:[])});
  const sSpelling=w=>{ const s=sVorm(w); return {vraag:`Hoe schrijf je ${en(w)} met de -s?`,vast:true,opties:[
    ['Gewoon -s erachter',s==='s',`Na s, sh, ch, x of o komt -es. Medeklinker + y wordt -ies. Hier: ${esc(maakS(w))}.`],
    ['-es erachter (na s, sh, ch, x of o)',s==='es',`${esc(w)} eindigt niet op s, sh, ch, x of o.`],
    ['Medeklinker + y wordt -ies',s==='ies',`${esc(w)} eindigt niet op medeklinker + y.`],
    ['Uitzondering: have wordt has',s==='has',`${esc(w)} is geen uitzondering. Alleen have wordt has.`]]} };
  const ingSpelling=w=>{ const s=ingVorm(w); return {vraag:`Hoe schrijf je ${en(w)} met -ing?`,vast:true,opties:[
    ['Gewoon -ing erachter',s==='ing',`Hier verandert er iets: ${esc(maakIng(w))}.`],
    ['De e aan het eind valt weg',s==='e',`${esc(w)} eindigt niet op een e die wegvalt.`],
    ['De laatste medeklinker wordt dubbel (korte klank)',s==='dubbel',`Bij ${esc(w)} wordt de laatste letter niet dubbel.`],
    ['ie wordt y',s==='ie',`${esc(w)} eindigt niet op ie.`]].filter(o=>o[1]||o[0]!=='ie wordt y')} };
  const edSpelling=w=>{ const s=edVorm(w); return {vraag:`Hoe schrijf je ${en(w)} in de verleden tijd? Het is een regelmatig werkwoord.`,vast:true,opties:[
    ['Gewoon -ed erachter',s==='ed',`Hier verandert er iets: ${esc(maakEd(w))}.`],
    ['Alleen -d (het werkwoord eindigt op e)',s==='d',`${esc(w)} eindigt niet op een e.`],
    ['Medeklinker + y wordt -ied',s==='ied',`${esc(w)} eindigt niet op medeklinker + y.`],
    ['Laatste medeklinker dubbel + -ed (korte klank)',s==='dubbel',`Bij ${esc(w)} wordt de laatste letter niet dubbel.`]]} };
  const regStap=(w,regelmatig)=>({vraag:`Is ${en(w)} regelmatig of onregelmatig?`,vast:true,opties:[
    ['Regelmatig: er komt -ed achter',regelmatig,`${esc(w)} is onregelmatig. Die vormen leer je uit je hoofd.`],
    ['Onregelmatig: een eigen vorm die je uit je hoofd leert',!regelmatig,`${esc(w)} is regelmatig: er komt -ed achter.`]]});
  const irrStap=(w,welke,goed)=>{ const f=IRR[w]; const andere=welke===0?f[1]:f[0];
    const opts=[[goed,true]]; if(andere!==goed&&!/\//.test(andere)) opts.push([andere,false,welke===0?`${esc(andere)} is het voltooid deelwoord (na have). De verleden tijd is ${esc(goed)}.`:`${esc(andere)} is de verleden tijd. Na have/has komt het voltooid deelwoord: ${esc(goed)}.`]);
    if(w==='be'&&welke===1) opts.push(['was',false,'was is de verleden tijd. Na have of has komt het voltooid deelwoord: been.'],['be',false,'be is het hele werkwoord. Na have of has komt het voltooid deelwoord: been.']);
    if(maakEd(w)!==goed&&w!=='be') opts.push([maakEd(w),false,`${esc(w)} is onregelmatig: geen -ed.`]);
    return {vraag:welke===0?`Wat is de verleden tijd van ${en(w)}?`:`Wat is het voltooid deelwoord van ${en(w)}?`,opties:opts.map(o=>[en(o[0]),o[1],o[2]])} };
  const zet=(ld,f)=>{ if(LD[ld]&&LD[ld].antw) LD[ld].schema=v=>{ try{ return f(v) }catch(e){ return null } } };

  // ---------- G5.simple: present simple ----------
  zet('G5.simple',v=>{ const o=ontleed(v), g=kaal(v.goed), derde=g!==o.ww, p=persoon(o.ond,derde);
    const st=[tijdStap(o.zin,'ps','het is een gewoonte of een feit.',{pc:'Er gebeurt niets op dit moment: het is een gewoonte of een feit.',past:'Het gaat niet over vroeger.'}),wieStap(o.ond,p,wieS)];
    if(p==='hij') st.push(sSpelling(o.ww)); return st });

  // ---------- G5.ontkennen: don't / doesn't ----------
  zet('G5.ontkennen',v=>{ const o=ontleed(v), g=kaal(v.goed), na=(o.zin.split('___')[1]||'').trim().split(/\s+/)[0].replace(/[.,!?]/g,'');
    const p=persoon(o.ond,/doesn/.test(g));
    const zo=s=>en(s), fb='Bij een gewoon werkwoord zet je don\'t of doesn\'t vóór het werkwoord.';
    return [{vraag:`Hoe zeg je 'niet' bij een gewoon werkwoord, zoals ${en(na)}?`,vast:true,opties:[
        ['Met don\'t of doesn\'t vóór het werkwoord',true],
        [`Met not vóór het werkwoord: ${zo(o.ond+' not '+na)}`,false,fb+' Je zegt niet: '+esc(o.ond)+' not '+esc(na)+'.'],
        [`Met not achter het werkwoord: ${zo(o.ond+' '+na+' not')}`,false,fb+' Not achter het werkwoord is oud Engels.']]},
      wieStap(o.ond,p,q=>[['he, she of it (één persoon of ding): doesn\'t',q==='hij','Bij I, you, we en they (en meer dan één) hoort don\'t.'],['I, you, we of they (of meer dan één): don\'t',q!=='hij','Bij he, she en it (één persoon of ding) hoort doesn\'t.']]),
      {vraag:`Wat komt er na don't of doesn't?`,vast:true,opties:[[`Het hele werkwoord, zonder -s: ${na}`,true],[`Het werkwoord met -s: ${maakS(na)}`,false,`Na doesn't komt nooit een -s: doesn't ${esc(na)}.`]].map(x=>[x[0].replace(/: (.+)$/,(m,w)=>': '+en(w)),x[1],x[2]])}] });

  // ---------- G5.continuous: present continuous ----------
  zet('G5.continuous',v=>{ const o=ontleed(v), g=kaal(v.goed), be=g.split(' ')[0].toLowerCase(), p=be==='am'?'ik':be==='is'?'hij':'mv';
    return [tijdStap(o.zin,'pc','het gebeurt op dit moment.',{ps:'Het gebeurt nu, op dit moment. Geen gewoonte.',past:'Het gaat niet over vroeger: het gebeurt nu.'}),
      wieStap(o.ond,p,wieBe),ingSpelling(o.ww)] });

  // ---------- G6.past: past simple ----------
  zet('G6.past',v=>{ const o=ontleed(v), g=kaal(v.goed), reg=!IRR[o.ww];
    return [tijdStap(o.zin,'past','het gebeurde al en is klaar.',{ps:'Het is geen gewoonte nu: het gebeurde in het verleden.',pc:'Het is niet nu bezig: het gebeurde in het verleden.'}),
      regStap(o.ww,reg),reg?edSpelling(o.ww):irrStap(o.ww,0,g)] });

  // ---------- G7.simplecont: present simple of continuous ----------
  // melding Sander 27-12 (want): bij want, know, like, love, need eerst de vraag of het een actie is
  const STATIEF=/^(know|want|like|love|need|hate|understand|believe|prefer|mean)$/;
  const statiefStap=(ww,ond)=>({vraag:`Is ${en(ww)} een actie, of iets wat je wilt, weet, vindt of voelt?`,vast:true,opties:[
    ['Een actie: iets wat je doet, zoals lopen of eten',false,`${esc(ww)} is geen actie. Het is iets wat je wilt, weet, vindt of voelt.`],
    ['Iets wat je wilt, weet, vindt of voelt: geen -ing, ook niet bij now',true,'']]});
  zet('G7.simplecont',v=>{ const o=ontleed(v), g=kaal(v.goed), cont=/ing$/.test(g);
    if(!cont&&STATIEF.test(o.ww)){ const p=persoon(o.ond,g!==o.ww); const st=[statiefStap(o.ww,o.ond),wieStap(o.ond,p,wieS)]; if(p==='hij') st.push(sSpelling(o.ww)); return st }
    const zonder=cont?'het gebeurt op dit moment.':(/^(know|want|like|love|need)$/.test(o.ww)?`${o.ww} staat bijna nooit in de -ing-vorm.`:'het is een feit.');
    const fb={ps:'Het gebeurt nu of tijdelijk: present continuous.',pc:/^(know|want|like|love|need)$/.test(o.ww)?`${o.ww} staat bijna nooit in de -ing-vorm: present simple.`:'Het is een gewoonte of een feit: present simple.',past:'Het gaat niet over vroeger.'};
    const st=[tijdStap(o.zin,cont?'pc':'ps',zonder.replace(/^(\w+) staat/,(m,w)=>w+' staat'),fb)];
    if(cont){ const be=g.split(' ')[0].toLowerCase(); st.push(wieStap(o.ond,be==='am'?'ik':be==='is'?'hij':'mv',wieBe),ingSpelling(o.ww)) }
    else { const p=persoon(o.ond,g!==o.ww); st.push(wieStap(o.ond,p,wieS)); if(p==='hij') st.push(sSpelling(o.ww)) }
    return st });

  // ---------- G8.pastcont: past simple of past continuous ----------
  zet('G8.pastcont',v=>{ const o=ontleed(v), g=kaal(v.goed), cont=/ing$/.test(g)||/^(was|were)$/i.test(g);
    const st=[{vraag:'Was het in het verleden een tijdje bezig, of was het een korte actie?',vast:true,opties:[
      ['Een tijdje bezig (toen er iets anders gebeurde): past continuous, was / were + -ing',cont,'Het is een korte actie die gebeurde: past simple.'],
      ['Een korte actie die gebeurde: past simple',!cont,'Het was een tijdje bezig toen er iets anders gebeurde: past continuous.']]}];
    if(cont){ const be=g.split(' ')[0].toLowerCase(); st.push(wieStap(o.ond,be==='was'?'hij':'mv',wieWas)); if(/ing$/.test(g)) st.push(ingSpelling(o.ww)) }
    else { const reg=!IRR[o.ww]; st.push(regStap(o.ww,reg),reg?edSpelling(o.ww):irrStap(o.ww,0,g)) }
    return st });

  // ---------- G9.perfect: present perfect ----------
  zet('G9.perfect',v=>{ const o=ontleed(v), g=kaal(v.goed), woorden=g.replace(/…/g,' ').split(/\s+/).filter(Boolean);
    // alleen het voltooid deelwoord gevraagd (have/has staat al in de zin): dan geen stap voor have/has
    const alleenDeel=woorden.length===1&&!/^(have|has)(n't)?$/i.test(woorden[0]);
    const aux=woorden[0].toLowerCase().replace(/n't$/,''), deel=alleenDeel?woorden[0]:woorden.length>1?woorden[woorden.length-1]:'';
    const sinds=/\b(since|how long)\b/i.test(o.zin), ooit=/\b(never|ever)\b/i.test(o.zin);
    const fbPast=sinds?'Met since of how long gaat het om iets wat tot nu toe duurt. Dan gebruik je present perfect.':ooit?'Het gaat om iets wat je tot nu toe (n)ooit hebt meegemaakt. Dan gebruik je present perfect.':'Er staat geen tijdstip in het verleden bij. Het gevolg is nu nog belangrijk: present perfect.';
    const fbPs=ooit?'Het gaat niet om een gewoonte, maar om iets wat je tot nu toe (n)ooit hebt meegemaakt: present perfect.':sinds?'Het duurt van toen tot nu. Dan gebruik je present perfect.':'Het gaat over iets wat al gebeurd is: present perfect.';
    const st=[tijdStap(o.zin,'pp','het gebeurde in het verleden en het gevolg is nu nog belangrijk.',{ps:fbPs,pc:'Het is niet nu bezig: present perfect.',past:fbPast,pp:''}),
      wieStap(o.ond,aux==='has'?'hij':'mv',wieHave)].slice(0,alleenDeel?1:2);
    if(deel&&o.ww){ const reg=!IRR[o.ww]; st.push(regStap(o.ww,reg)); st.push(reg?Object.assign(edSpelling(o.ww),{vraag:`Hoe schrijf je het voltooid deelwoord van ${en(o.ww)}? Het is een regelmatig werkwoord.`}):irrStap(o.ww,1,deel)) }
    // never, already, just, ever: tussen have/has en het voltooid deelwoord
    // (niet bij already: "have seen this film already" is ook goed Engels)
    if(/^(never|just|ever)$/.test(o.bijwoord)&&!alleenDeel&&deel){ const h=woorden[0].toLowerCase(), b=o.bijwoord, O=o.ond||'I', uitl=`${esc(b)} staat tussen ${h} en het voltooid deelwoord: ${esc(h)} ${esc(b)} ${esc(deel)}.`;
      st.push({vraag:`Waar komt ${en(b)}?`,vast:true,opties:[[`Tussen ${h} en het voltooid deelwoord: ${O} ${h} ${b} ${deel}`,true],[`Na het voltooid deelwoord: ${O} ${h} ${deel} ${b}`,false,uitl]].map(x=>[x[0].replace(/: (.+)$/,(m,w)=>': '+en(w)),x[1],x[2]])}) }
    // not: have/has + n't
    if(o.bijwoord==='not'&&deel){ const h=woorden[0].toLowerCase().replace(/n't$/,'');
      st.push({vraag:'Hoe maak je het ontkennend?',vast:true,opties:[[`${h}n't + voltooid deelwoord: ${h}n't ${deel}`,true],[`didn't + werkwoord: didn't ${o.ww}`,false,'Dit is present perfect: je ontkent met haven\'t of hasn\'t.']].map(x=>[x[0].replace(/: (.+)$/,(m,w)=>': '+en(w)),x[1],x[2]])}) }
    return st });

  // ---------- G7.goingto: am / is / are + going to (keuring 16, 27-12) ----------
  const goingStap=()=>({vraag:'Uit welke delen bestaat de toekomst met going to?',vast:true,opties:[
    ['am, is of are + going to + werkwoord',true],
    ['going to + werkwoord, zonder am, is of are',false,'Je mist am, is of are: I am going to, she is going to.'],
    ['am, is of are + going + werkwoord, zonder to',false,'Je mist to: going to.']]});
  const beVan=g=>{ const b=g.split(' ')[0].toLowerCase(); return b==='am'?'ik':b==='is'?'hij':'mv' };
  zet('G7.goingto',v=>{ const o=ontleed(v), g=kaal(v.goed);
    if(/^(am|is|are)$/i.test(g)) return [{vraag:'Het is een vraag met going to. Wat komt er vooraan?',vast:true,opties:[
        ['am, is of are, vóór het onderwerp',true],['do of does',false,'Bij going to maak je de vraag met am, is of are: Are you going to…?']]},
      wieStap(o.ond,beVan(g),wieBe)];
    return [goingStap(),wieStap(o.ond,beVan(g),wieBe)] });

  // ---------- G8.toekomst: will of going to? ----------
  zet('G8.toekomst',v=>{ const o=ontleed(v), g=kaal(v.goed), going=/going to/i.test(g);
    const na=((o.zin.split('___')[1]||'').trim().split(/\s+/)[0]||'').replace(/[.,!?]/g,'');
    const st=[{vraag:'Waarom praat je hier over de toekomst?',vast:true,opties:[
      ['Een plan dat al vaststond, of iets wat je al ziet aankomen: going to',going,'Het is een besluit op het moment zelf, een belofte, een aanbod of een voorspelling met I think: will.'],
      ['Een besluit op het moment zelf, een belofte, een aanbod of een voorspelling met I think: will',!going,'Het plan stond al vast, of je ziet het al aankomen: going to.']]}];
    if(going){ st.push(wieStap(o.ond,beVan(g),wieBe)); return st }
    const vorm=/won't/i.test(g)?'w':/^'ll$/.test(g)?'k':'v';
    st.push({vraag:'Hoe schrijf je will hier?',vast:true,opties:[
      ["Kort, na een voornaamwoord (I, you, we, they…): 'll",vorm==='k',vorm==='w'?"Het is ontkennend: won't.":`Na ${esc(o.ond||'een zelfstandig naamwoord')} schrijf je will voluit.`],
      ['Voluit: will',vorm==='v',"Het is ontkennend: won't."],
      ["Ontkennend (will not): won't",vorm==='w','De zin is niet ontkennend.']].filter(x=>!(vorm==='k'&&/^Voluit/.test(x[0]))).map(x=>[x[0].replace(/: (.+)$/,(m,w)=>': '+en(w)),x[1],x[2]])});
    if(na) st.push({vraag:`Wat komt er na will?`,vast:true,opties:[[`Het hele werkwoord, zonder to: ${en('will '+na)}`,true],[`to + werkwoord: ${en('will to '+na)}`,false,'Na will komt geen to.']]});
    return st });

  // 'm / 're / 's going to: bij typen ook goed (keuring 16 r1)
  ['G7.goingto','G8.toekomst'].forEach(id=>{ const ld=LD[id]; if(!ld) return; const oud=ld.alt;
    ld.alt=v=>{ const r=(oud?oud(v):[])||[], m=kaal(v.goed).match(/^(am|are|is)( not)? going to$/i); if(m) r.push(({am:"'m",are:"'re",is:"'s"})[m[1].toLowerCase()]+(m[2]||'')+' going to'); return r } });
  // I'll = I will, won't = will not: bij typen allebei goed
  if(LD['G8.toekomst']){ const ld=LD['G8.toekomst'], oud=ld.alt;
    ld.alt=v=>{ const r=(oud?oud(v):[])||[], g=kaal(v.goed); if(g==="'ll") r.push('will'); if(/^won't$/i.test(g)) r.push('will not'); return r } }

  // keuring 16 27-12: "had been cooking" (past perfect continuous) is in G8.pastcont ook goed Engels
  if(LD['G8.pastcont']){ const ld=LD['G8.pastcont'], oud=ld.alt;
    ld.alt=v=>{ const r=(oud?oud(v):[])||[], m=kaal(v.goed).match(/^(was|were) (\w+ing)$/i), z=kaal(v.vraag);
      // alleen bij when + onderbreking, niet bij while of een vast tijdstip (at this time yesterday, at ten o'clock)
      if(m&&/\bwhen\b/i.test(z)&&!/\bwhile\b|\bat (this time|\w+ o'clock)/i.test(z)) r.push('had been '+m[2]); return r } }

  // ---------- G9.perfectpast: present perfect of past simple? for, since, ago ----------
  // keuring 16 r1: lived gaf "liv". Kies de basisvorm die als Engels woord bestaat (woordenlijst van de woordenschatmeter)
  let WOORD=null; const bestaat=w=>{ if(!WOORD) WOORD=new Set(typeof WT_FREQ_BANDEN!=='undefined'?Object.values(WT_FREQ_BANDEN).join(' ').split(/\s+/):[]); return WOORD.has(w) };
  const basisVan=g=>{ g=g.toLowerCase(); for(const w in IRR){ if(IRR[w][0]===g||IRR[w][1]===g) return w }
    const zd=g.replace(/d$/,''), k=[g.replace(/ied$/,'y'),g.replace(/(.)\1ed$/,'$1'),g.replace(/ed$/,''),zd].filter(b=>b!==g&&maakEd(b)===g);
    // niet in de lijst: alleen -d weghalen als er dan -ve, -ce, -ge, -ze of -ue overblijft (lived, danced)
    return k.find(bestaat)||k.find(b=>b!==zd||/[vcgzu]e$/.test(b))||k[0]||'' };
  zet('G9.perfectpast',v=>{ const o=ontleed(v), g=kaal(v.goed), gl=g.toLowerCase();
    if(/^(for|since|ago)$/.test(gl)){ const [voor,na0]=o.zin.split('___'); const na=(na0||'').trim().replace(/[.!?]+$/,'');
      const stuk=na||voor.trim().split(/\s+/).slice(-2).join(' ');
      const s1={vraag:`Wat zegt ${en(stuk)} hier?`,vast:true,opties:[
          ['Een periode, hoe lang het duurt: for',gl==='for',gl==='since'?'Het is een beginpunt, vanaf wanneer: since.':'Het gaat om hoe lang geleden: ago.'],
          ['Een beginpunt, vanaf wanneer: since',gl==='since',gl==='for'?'Het is een periode, hoe lang: for.':'Het gaat om hoe lang geleden: ago.'],
          ['Hoe lang geleden het gebeurde: ago',gl==='ago',gl==='for'?'Het is een periode, hoe lang: for.':'Het is een beginpunt, vanaf wanneer: since.']].map(x=>[x[0].replace(/: (\w+)$/,(m,w)=>': '+en(w)),x[1],x[2]])};
      // keuring 16 r1: for hoort niet vast bij de present perfect (I lived there for five years). Kijk of het nog duurt.
      if(gl==='for'){ const nog=/\b(have|has|haven't|hasn't)\b/i.test(o.zin);
        return [s1,{vraag:'Duurt het nog?',vast:true,opties:[
          ['Ja, het duurt nog: present perfect + for',nog,'In de zin staat geen have of has: het is voorbij. Dan past simple + for.'],
          ['Nee, het is voorbij: past simple + for',!nog,`In de zin staat ${nog?(o.zin.match(/\b(have|has)\b/i)||['have'])[0]:'have'}: het duurt nog. Dan present perfect + for.`]]}] }
      return [s1,{vraag:`Bij welke tijd hoort ${en(gl)}?`,vast:true,opties:[
          [gl==='since'?'Present perfect: van een beginpunt tot nu':'Present perfect: tot nu toe',gl==='since','Ago gaat over een afgelopen moment: past simple.'],
          ['Past simple: een afgelopen moment',gl==='ago','Since betekent: van toen tot nu. Dan gebruik je de present perfect.']]}] }
    const pp=/^(have|has)\b/.test(gl), sig=/^when\b/i.test(o.zin)?{w:'When'}:signaal(o.zin,['vroeger','perfect']);
    const zonder=/shakespeare/i.test(o.zin)?'leeft Shakespeare nog?':'gaat het om een ervaring tot nu toe, of om iets wat voorbij is?';
    const st=[{vraag:sig?`Welke tijd is het? Kijk naar het signaalwoord: ${en(sig.w)}.`:`Welke tijd is het? Er staat geen signaalwoord. Denk na: ${zonder}`,vast:true,opties:[
      ['Past simple: een afgelopen tijdstip, of de periode is voorbij',!pp,'Er staat geen afgelopen tijdstip. Het gaat om tot nu toe of om een ervaring: present perfect.'],
      ['Present perfect: tot nu toe, een ervaring, of nu nog belangrijk',pp,sig&&sig.w==='When'?'Met when vraag je naar een tijdstip: past simple.':'Er staat een afgelopen tijdstip, of de periode is voorbij: past simple.']]}];
    if(pp){ const w=gl.split(' '); st.push(wieStap(o.ond,w[0]==='has'?'hij':'mv',wieHave));
      if(w[1]){ const b=basisVan(w[1]); if(b){ const reg=!IRR[b]; st.push(regStap(b,reg)); st.push(reg?Object.assign(edSpelling(b),{vraag:`Hoe schrijf je het voltooid deelwoord van ${en(b)}? Het is een regelmatig werkwoord.`}):irrStap(b,1,w[1])) } }
      return st }
    if(gl==='did'){ st.push({vraag:'Hoe maak je een vraag in de past simple?',vast:true,opties:[['did + het hele werkwoord',true],['have + voltooid deelwoord',false,'Dat is de present perfect. Bij een tijdstip vraag je met did.']]}); return st }
    const b=basisVan(gl); if(b){ const reg=!IRR[b]; st.push(regStap(b,reg),reg?edSpelling(b):irrStap(b,0,g)) }
    return st });

  globalThis.SCHEMA_EN={ontleed,maakEd,maakS,maakIng,IRR,basisVan};
})();
