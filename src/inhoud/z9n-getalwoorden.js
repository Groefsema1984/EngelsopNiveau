// ===== Nakijken (25-12-2026, vraag Sander): een getal uitgeschreven is ook goed =====
// Bij "Typ het getal" toetsen we of je het getal hebt verstaan of gelezen, niet hoe je het schrijft.
// Wie "five" of "vijf" typt in plaats van "5", heeft het begrip. Dat rekenen we goed, in elk leerdoel met zelf typen
// en in de luistertoetsen. Andersom (het antwoord is een woord, zoals bij het gatdictee) verandert er niets.
// Past de gedeelde motor niet aan: alleen alt(v) per leerdoel en de antwoordlijst van de luistertoetsen.
(function(){
  const EN0=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const ENT=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const NL0=['nul','een','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf','dertien','veertien','vijftien','zestien','zeventien','achttien','negentien'];
  const NLT=['','','twintig','dertig','veertig','vijftig','zestig','zeventig','tachtig','negentig'];
  // onder de 100: alle gangbare schrijfwijzen
  const en99=n=>n<20?[EN0[n]]:n%10===0?[ENT[n/10]]:[ENT[Math.floor(n/10)]+'-'+EN0[n%10],ENT[Math.floor(n/10)]+' '+EN0[n%10]];
  const nl99=n=>{ if(n<20) return n===1?['een','één']:[NL0[n]]; if(n%10===0) return [NLT[n/10]];
    const e=n%10, t=NLT[Math.floor(n/10)];
    return /[ae]$/.test(NL0[e])?[NL0[e]+'ën'+t,NL0[e]+'en'+t]:[NL0[e]+'en'+t] };
  const woorden=n=>{
    if(n<100) return en99(n).concat(nl99(n));
    if(n>999) return [];
    const h=Math.floor(n/100), r=n%100, uit=[];
    const enH=EN0[h]+' hundred', nlH=(h===1?'':NL0[h])+'honderd';
    if(!r) return [enH,nlH].concat(h===1?['a hundred','one hundred']:[]);
    en99(r).forEach(x=>{ uit.push(enH+' and '+x, enH+' '+x) });
    nl99(r).forEach(x=>{ uit.push(nlH+x, nlH+' '+x) });
    return uit };
  // "5", "£300" of "gangpad 5" → de uitgeschreven vormen van dat getal
  const getalOok=lijst=>{ const uit=[];
    (lijst||[]).forEach(a=>{ const m=String(a==null?'':a).trim().match(/^£?(\d{1,3})$/); if(m) woorden(+m[1]).forEach(w=>{ if(!uit.includes(w)) uit.push(w) }) });
    return uit };
  if(typeof globalThis!=='undefined') globalThis.getalOokEN=getalOok;
  for(const ld of LDS){
    if(typeof ld.antw!=='function') continue;
    const oud=ld.alt;
    // alleen als het goede antwoord zelf een getal in cijfers is (bij het gatdictee is het antwoord een woord: daar blijft alles zo)
    ld.alt=function(v){ const al=oud?oud.call(this,v)||[]:[]; let a=''; try{ a=ld.antw(v) }catch(e){}
      if(!/^£?\d{1,3}$/.test(String(a).trim())) return al;
      const n=String(a).trim().replace(/^£/,''), extra=getalOok([a]);
      // "71 procent" is ook goed als 71% of 71 %
      if(al.some(x=>String(x).trim()===n+' procent')) extra.push(n+'%',n+' %');
      return al.concat(extra.filter(w=>!al.includes(w))) };
  }
  if(typeof LUISTERTOETSEN!=='undefined') LUISTERTOETSEN.forEach(t=>(t.fragmenten||[]).forEach(f=>(f.vragen||[]).forEach(q=>{
    if(!Array.isArray(q.a)) return;
    getalOok(q.a).forEach(w=>{ if(!q.a.includes(w)) q.a.push(w) });
    // de eenheid uit de vraag mag erbij: "Hoeveel dagen …?" → ook "3 dagen"
    const m=String(q.v||'').match(/^Hoeveel (pond|dollar|euro|dagen|nachten|weken|minuten|uur|milliliter|liter|kilometer|meter|jaar|keer)\b/i);
    if(m) q.a.filter(x=>/^\d+$/.test(String(x).trim())).forEach(x=>{ const w=x.trim()+' '+m[1].toLowerCase(); if(!q.a.includes(w)) q.a.push(w) }) })));
  // "Zo zit het" bij luistervragen (Leer van je fouten, Andere uitleg): de uitleg van déze vraag met wat je hoorde,
  // in plaats van de algemene luistertip van het leerdoel.
  for(const ld of LDS){
    if(ld.dom!=='K'||ld.anders||typeof ld.goedUitleg!=='function') continue;
    // Bij oefenen staat "Je hoorde …" al in het vak erboven: dan alleen een verwijzing, geen tweede keer dezelfde tekst.
    ld.anders=function(v){ let u=''; try{ u=ld.goedUitleg(v)||'' }catch(e){} if(!String(u).trim()) return ld.uitleg;
      const oefen=typeof Q!=='undefined'&&Q&&Q.it&&Q.it.v===v&&!(typeof SES!=='undefined'&&SES&&SES.soort&&SES.soort!=='oefen');
      return oefen?'Lees hierboven wat je hoorde. Zoek het stukje dat bij de vraag past: daar staat het antwoord.':u };
  }
})();
