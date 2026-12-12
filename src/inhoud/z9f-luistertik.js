// ===== Ronde 11 (11-12-2026): groep 3 en 4 (niveau 1-2) luisteren en tikken =====
// Op niveau 1-2 luistert een kind alleen en kiest het één plaatje. Nu komt er een tweede vorm bij: het kind hoort
// twee korte Engelse zinnen achter elkaar en tikt alle plaatjes aan die erbij horen (twee goede uit zes). Zo luistert
// het naar meer dan één ding tegelijk, zoals bij "luister en wijs aan" in de klas (Total Physical Response).
// Er komt geen Engels in beeld; de zinnen zijn dezelfde als in de gewone vragen, dus de opgenomen stem bestaat al.
// De korte verhaaltjes blijven meerkeuze: daar gaan de vragen over één verhaal.
(function(){
  const eind=s=>/[.!?]$/.test(String(s||'').trim());
  const hash=s=>{ let h=7; for(const c of String(s)) h=(Math.imul(h,31)+c.charCodeAt(0))>>>0; return h };
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const VRAAG={W:'Je hoort twee Engelse zinnen. Tik de twee plaatjes aan die erbij horen.',
    K:'Je hoort twee Engelse zinnen. Tik aan wat je hoort.',M:'Je hoort twee Engelse zinnen. Tik aan wat ze betekenen.'};
  const knop='<br><button type="button" class="knop zacht dicteeknop" onclick="spreekDictee()">🔊 Luister nog een keer</button>';
  let n=0;
  for(const ld of LDS){
    if((ld.niv>2&&!(ld.niv<=4&&ld.dom==='K'))||ld.tik||ld.koppel||ld.volg||/verhaal$/.test(ld.id)||!vormen(ld).every(x=>x==='mc')) continue;
    // paren (zin die je hoort, plaatje met betekenis) uit de gewone meerkeuzevragen
    const paren=[], zinnen=new Set(), labels=new Set();
    for(let s=1;s<=120;s++){ let it; try{ it=maakItem(ld.id,{seed:s*7919+13,vorm:'mc',trede:3}) }catch(e){ break }
      const g=(it.opties||[]).find(o=>o.goed); if(!g) continue;
      let zin=kaal(it.dictee); if(!eind(zin)&&it.v&&it.v.e&&it.v.e.zin&&it.v.e.w) zin=kaal(String(it.v.e.zin).replace('~',it.v.e.w));
      const lab=kaal(g.t); if(!eind(zin)||!lab||zinnen.has(zin)||labels.has(lab.toLowerCase())) continue;
      zin=zin.charAt(0).toUpperCase()+zin.slice(1);
      zinnen.add(zin); labels.add(lab.toLowerCase()); paren.push({zin,lab,w:it.v&&it.v.e&&it.v.e.w||''}) }
    if(paren.length<6) continue;
    ld.tik=v=>{ const r=RNG(hash(JSON.stringify(v))); const alle=r.shuffle(paren), twee=alle.slice(0,2), audio=twee[0].zin+' '+twee[1].zin;
      // een ander plaatje mag niet ook in de zinnen voorkomen (bijvoorbeeld kaas in "bread with cheese")
      const komtVoor=p=>p.w&&new RegExp('\\b'+p.w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(audio);
      // en geen ander plaatje met hetzelfde plaatje-teken (been en benen, oog en ogen)
      const teken=p=>{ const m=p.lab.match(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)/u); return m?m[1]:'' };
      const ENKEL={ogen:'oog',oren:'oor',benen:'been',handen:'hand',voeten:'voet',vingers:'vinger',tanden:'tand'};
      const woord=p=>{ const w=p.lab.replace(/^[^a-zà-ÿ0-9]+/i,'').toLowerCase()||p.lab; return ENKEL[w]||w };
      const zelfdeTeken=p=>(teken(p)&&twee.some(t=>teken(t)===teken(p)))||twee.some(t=>woord(t)===woord(p));
      const k=twee.concat(alle.slice(2).filter(p=>!komtVoor(p)&&!zelfdeTeken(p)).slice(0,4)); const goed=[0,1];
      const volg=r.shuffle(k.map((x,i)=>i));
      return {vraag:'<span class="eigenhint"></span>🎧 '+(VRAAG[ld.dom]||VRAAG.K)+knop,woorden:volg.map(i=>k[i].lab),goed:volg.map((i,j)=>goed.includes(i)?j:-1).filter(j=>j>=0),
        audio,uitleg:'Luister nog een keer goed. Je hoort twee zinnen, dus er horen twee plaatjes bij.',tag:''} };
    ld.luisterTik=true; n++;
  }
  // de twee zinnen worden voorgelezen (dictee), niet de plaatjes
  const _maakItemLT=maakItem;
  maakItem=function(id,opt={}){ const it=_maakItemLT(id,opt); const ld=LD[id];
    if(ld&&ld.luisterTik&&it.vorm==='tik'&&it.tik){ it.dictee=it.tik.audio; it.vraag=it.tik.vraag }
    return it };
})();
