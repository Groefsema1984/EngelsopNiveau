// ===== Ronde 10 (11-12-2026): groep 5 en 6 (niveau 3 en 4) krijgen naast meerkeuze een tweede vorm =====
// Jonge leerlingen typen hier niet (geenTypen), dus kregen veel woordenschat-, grammatica- en spreekdoelen alleen
// meerkeuze. Kiezen uit vier is herkennen; zelf iets maken onthoud je beter (generation effect, Slamecka & Graf 1978;
// testing effect, Roediger & Karpicke 2006). Daarom, zonder te typen:
// - woorden vertalen en spelling: zet de letters van het Engelse woord in de goede volgorde;
// - woord in een zin: de zin staat erbij met een open plek, je zet de letters van het ontbrekende woord in volgorde;
// - grammatica: zet de woorden van de goede zin in de goede volgorde (alleen de zin met de open plek; het eerste
//   woord heeft een hoofdletter, het laatste het leesteken, geen komma: zo is er één goede volgorde);
// - a of an: tik de woorden aan waar an voor hoort; meervoud: koppel enkelvoud en meervoud;
// - foutje zoeken: tik het foute woord in de zin aan;
// - spreken en cultuur: koppel wat iemand zegt aan je antwoord, of een situatie aan wat je zegt.
// Luisteren en lezen blijven meerkeuze: daar kies je een antwoord bij een tekst die je hoort of leest.
(function(){
  const kaal=s=>String(s==null?'':s).replace(/^@/,'').replace(/<[^>]+>/g,'').replace(/\[\[|\]\]/g,'').replace(/\s+/g,' ').trim();
  const gen=(ld,n=300)=>{ const uit=[]; for(let s=1;s<=n;s++){ try{ const v=ld.gen(RNG(s*31+7)); if(v) uit.push(v) }catch(e){ break } } return uit };
  // alle volgordes die dezelfde tekst geven (twee keer dezelfde letter of hetzelfde woord mag je omwisselen)
  const zelfdeVolgordes=delen=>{
    let rijen=[delen.map((d,i)=>i)];
    const groepen={}; delen.forEach((d,i)=>{ (groepen[d]=groepen[d]||[]).push(i) });
    Object.values(groepen).filter(g=>g.length>1).forEach(g=>{
      const perms=[]; const p=(a,r)=>{ if(!a.length){ perms.push(r); return } a.forEach((x,i)=>p(a.slice(0,i).concat(a.slice(i+1)),r.concat(x))) }; p(g,[]);
      const nieuw=[]; rijen.forEach(rij=>perms.forEach(pm=>{ const k=rij.slice(); g.forEach((pos,j)=>{ k[rij.indexOf(pos)]=pm[j] }); nieuw.push(k) })); rijen=nieuw });
    const ref=rijen[0].join(','); return rijen.filter(r=>r.join(',')!==ref).slice(0,24) };
  const letters=(w,vraag)=>{ const ls=[...w]; if(ls.length<3||ls.length>11||/[^A-Za-z]/.test(w)) return null;
    return {vraag,delen:ls.map(l=>E(esc(l))),ook:zelfdeVolgordes(ls)} };
  const woorden=(zin,vraag)=>{ const ws=zin.split(' '); if(ws.length<3||ws.length>9) return null;
    return {vraag,delen:ws.map(w=>E(esc(w))),ook:zelfdeVolgordes(ws)} };
  const vierParen=(alle,huidig,r)=>{ const rest=r.shuffle(alle.filter(p=>p!==huidig)).slice(0,huidig?3:4); return r.shuffle((huidig?[huidig]:[]).concat(rest)).map(p=>[p[0],p[1]]) };
  // koppelparen die links én rechts uniek zijn
  const uniekeParen=lijst=>{ const l=new Set(), rr=new Set(), uit=[]; lijst.forEach(p=>{ const a=kaal(p[0]).toLowerCase(), b=kaal(p[1]).toLowerCase(); if(!a||!b||l.has(a)||rr.has(b)) return; l.add(a); rr.add(b); uit.push(p) }); return uit };
  // één korte zin: begint met een hoofdletter, eindigt met . ? of ! en heeft geen tweede zin of komma (dan kan een andere volgorde ook goed zijn)
  const eenZin=z=>/^[A-Z]/.test(z)&&/[.?!]$/.test(z)&&!/[.?!,] /.test(z);
  const jong=ld=>ld.niv>=3&&ld.niv<=4;
  let n=0;
  for(const ld of LDS){
    if(!jong(ld)||ld.koppel||ld.volg||ld.tik||!vormen(ld).every(x=>x==='mc')) continue;
    // woordenschat: vertalen → zet de letters van het Engelse woord in de goede volgorde
    if(ld.dom==='W'&&/\.vertalen$/.test(ld.id)&&ld.gen){
      ld.volg=v=>v&&v.e?letters(v.e.w,`Wat is <b>${esc(v.e.bet)}</b> in het Engels? ${v.e.pic||''}<br><i>Zet de letters in de goede volgorde.</i>`):null;
      ld.jongVolg=true; n++; continue }
    // woord in een zin: de zin staat er met een open plek; zet de letters van het ontbrekende woord in de goede volgorde
    if(ld.dom==='W'&&/\.context$/.test(ld.id)&&ld.gen){
      ld.volg=v=>v&&v.e?letters(v.e.w,`Het betekent: <b>${esc(v.e.bet)}</b> ${v.e.pic||''}<br>${E(esc(String(v.e.zin).replace('~','___')))}<br><i>Zet de letters van het Engelse woord in de goede volgorde.</i>`):null;
      ld.jongVolg=true; n++; continue }
    // spelling: letters in de goede volgorde
    if(ld.dom==='G'&&ld.sub==='spelling'&&ld.gen){
      ld.volg=v=>v&&v.w&&v.zin?letters(v.w,`${E(esc(String(v.zin).replace('~','___')))}<br><i>Zet de letters in de goede volgorde. Dan staat het woord goed geschreven.</i>`):null;
      ld.jongVolg=true; n++; continue }
    const pool=ld.pool; if(!pool||!pool.length) continue;
    // a of an: tik de woorden aan waar an voor hoort
    if(ld.id==='G3.aan'){
      const zn=[]; pool.forEach(q=>{ const m=kaal(q.goed).match(/^(an?) ([a-z ]+)$/i); if(m&&!zn.some(z=>z.w===m[2])) zn.push({an:m[1].toLowerCase()==='an',w:m[2]}) });
      if(zn.filter(z=>z.an).length>=2&&zn.filter(z=>!z.an).length>=2){
        ld.tik=v=>{ const r=RNG([...kaal(v&&v.goed)].reduce((h,c)=>h*31+c.charCodeAt(0)>>>0,7)); let k;
          do{ k=r.shuffle(zn).slice(0,6) }while(!(k.some(z=>z.an)&&k.some(z=>!z.an)));
          return {vraag:'Voor welke woorden zet je <b>an</b>? Tik ze allemaal aan.',woorden:k.map(z=>z.w),goed:k.map((z,i)=>z.an?i:-1).filter(i=>i>=0),en:true,
            uitleg:'Begint een woord met een klinkerklank (a, e, i, o, u)? Dan zet je er an voor: an apple, an egg. Bij de andere woorden zet je a: a banana, a house.',tag:''} };
        n++ }
      continue }
    // meervoud: koppel enkelvoud en meervoud
    if(ld.id==='G3.meervoud'){
      const paren=uniekeParen(pool.map(q=>{ const m=kaal(q.vraag).match(/one ([a-z]+), two ___/i); return m?[E(esc(m[1])),E(esc(kaal(q.goed))),m[1]]:null }).filter(Boolean));
      if(paren.length>=6){ ld.koppel=(v,r)=>{ const m=kaal(v&&v.vraag).match(/one ([a-z]+),/i); return {vraag:'Koppel één ding aan twee dingen (het meervoud).',paren:vierParen(paren,m&&paren.find(p=>p[2]===m[1]),r)} }; n++ }
      continue }
    // foutje zoeken: tik het foute woord aan
    if(ld.id==='G4.saboteur'&&ld.gen){
      ld.tik=v=>{ if(!v||!Array.isArray(v.zinnen)||v.fout==null||!v.fw) return null;
        const ws=kaal(v.zinnen[v.fout]).split(' '); const hits=ws.map((w,i)=>w.replace(/[.,!?]/g,'')===v.fw?i:-1).filter(i=>i>=0);
        if(hits.length!==1) return null;
        return {vraag:`${esc(v.intro||'')}<br>In deze zin staat een foutje. Tik het foute woord aan.`,woorden:ws,goed:hits,en:true,uitleg:`${v.uitleg||''} Goed is: <b>${E(esc(v.juist))}</b>.`,tag:''} };
      ld.jongTik=true; n++; continue }
    // grammatica met een open plek: zet de woorden van de goede zin in volgorde
    if(ld.dom==='G'&&pool.every(q=>/___/.test(q.vraag))){
      ld.volg=v=>{ if(!v||!/___/.test(String(v.vraag))) return null; const deel=kaal(v.vraag).replace(/([.?!]) /g,'$1\u0001').split('\u0001').find(z=>z.includes('___'))||''; const zin=deel.replace('___',kaal(v.goed));
        if(!eenZin(zin)) return null;
        return woorden(zin,'Zet de woorden in de goede volgorde. Dan maak je een goede Engelse zin.') };
      ld.jongVolg=true; n++; continue }
    // spreken: koppel wat iemand zegt aan je antwoord, of de situatie aan wat je zegt
    if(ld.dom==='M'&&/\.reageren$/.test(ld.id)){
      const paren=uniekeParen(pool.map(q=>{ const m=String(q.vraag).match(/\[\[([^\]]+)\]\]/); return m?[E(esc(m[1])),E(esc(kaal(q.goed))),m[1]]:null }).filter(Boolean));
      if(paren.length>=6){ ld.koppel=(v,r)=>{ const m=String(v&&v.vraag).match(/\[\[([^\]]+)\]\]/); return {vraag:'Koppel wat iemand zegt aan een goed antwoord.',paren:vierParen(paren,m&&paren.find(p=>p[2]===m[1]),r)} }; n++ }
      continue }
    if(ld.dom==='M'&&/\.(situaties|cultuur)$/.test(ld.id)){
      const en=/situaties$/.test(ld.id);
      const paren=uniekeParen(pool.map(q=>[esc(kaal(q.vraag)),en?E(esc(kaal(q.goed))):esc(kaal(q.goed)),kaal(q.vraag)]));
      if(paren.length>=6){ ld.koppel=(v,r)=>({vraag:en?'Koppel elke situatie aan wat je zegt.':'Koppel elke vraag aan het goede antwoord.',paren:vierParen(paren,paren.find(p=>p[2]===kaal(v&&v.vraag)),r)}); n++ }
      continue }
  }
  // spreken (nazeggen): koppel de Engelse zin aan de betekenis
  for(const ld of LDS){ if(!jong(ld)||ld.dom!=='M'||ld.sub!=='nazeggen'||ld.koppel||!ld.gen||!vormen(ld).every(x=>x==='mc')) continue;
    const map=new Map(); gen(ld).forEach(v=>[v.e].concat(v.f||[]).forEach(e=>{ if(e&&e.en&&!map.has(e.en)) map.set(e.en,e.nl) }));
    const paren=uniekeParen([...map].map(([a,b])=>[E(esc(a)),esc(b),a]));
    if(paren.length>=6){ ld.koppel=(v,r)=>({vraag:'Koppel elke Engelse zin aan wat hij betekent.',paren:vierParen(paren,paren.find(p=>v&&v.e&&p[2]===v.e.en),r)}); n++ } }
  // lukt de nieuwe vorm bij deze vraag niet (te lang woord, dubbel woord), dan meerkeuze met hetzelfde zaadje
  const _maakItemJong=maakItem;
  maakItem=function(id,opt={}){ let it=_maakItemJong(id,opt); const ld=LD[id];
    if(ld&&((it.vorm==='volgorde'&&ld.jongVolg&&!(it.stappen&&it.stappen.length))||(it.vorm==='tik'&&ld.jongTik&&!it.tik)))
      it=_maakItemJong(id,Object.assign({},opt,{seed:it.seed,vorm:'mc'}));
    return it };
  // volgorde: geeft ld.volg null, dan geen stappen (maakItem valt daarna terug op meerkeuze)
  for(const ld of LDS){ if(!ld.jongVolg) continue; const f=ld.volg; ld.volg=v=>f(v)||{vraag:'',delen:[]} }
})();
