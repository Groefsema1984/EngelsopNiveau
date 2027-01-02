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
    K:'Je hoort twee Engelse zinnen. Tik de twee dingen aan die je hoort.',M:'Je hoort twee Engelse zinnen. Tik aan wat ze betekenen.'};
  const knop='<br><button type="button" class="knop zacht dicteeknop" onclick="spreekDictee()">🔊 Luister nog een keer</button>';
  let n=0;
  // plaatjes die samen kunnen horen: wie het ene hoort, kan het andere ook goed vinden
  const SAMEN_TIK=[[/sneeuw/i,/koud/i],[/regen/i,/bewolkt/i],[/sneeuw/i,/bewolkt/i],[/zon/i,/warm/i],[/waait|wind/i,/koud/i],[/winter/i,/koud/i],[/zomer/i,/warm/i],[/ijs\b|ijzel|bevroren/i,/koud/i],[/onweer|bliksem/i,/regen/i]];
  globalThis.SAMEN_TIK=SAMEN_TIK;
  // herkeuring 17-12: berichten en gesprekken (K3/K4) noemen meer dingen in één zin (tijd, spullen, plek). Een foute keuze mag
  // daarom niet uit een zin komen die een opvallend woord deelt met wat je hoort (six, swimsuit, grapes): dat zou je ook horen.
  const GETALW=/^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)$/;
  for(const ld of LDS){
    if((ld.niv>2&&!(ld.niv<=4&&ld.dom==='K'))||ld.tik||ld.koppel||ld.volg||/verhaal$/.test(ld.id)||!vormen(ld).every(x=>x==='mc')) continue;
    // paren (zin die je hoort, plaatje met betekenis) uit de gewone meerkeuzevragen
    const paren=[], zinnen=new Set(), labels=new Set();
    for(let s=1;s<=120;s++){ let it; try{ it=maakItem(ld.id,{seed:s*7919+13,vorm:'mc',trede:3}) }catch(e){ break }
      const g=(it.opties||[]).find(o=>o.goed); if(!g) continue;
      let zin=kaal(it.dictee); if(!eind(zin)&&it.v&&it.v.e&&it.v.e.zin&&it.v.e.w) zin=kaal(String(it.v.e.zin).replace('~',it.v.e.w));
      const lab=kaal(g.t); if(!eind(zin)||!lab||zinnen.has(zin)||labels.has(lab.toLowerCase())) continue;
      zin=zin.charAt(0).toUpperCase()+zin.slice(1);
      zinnen.add(zin); labels.add(lab.toLowerCase()); // het stukje dat het antwoord geeft, staat in de uitleg bij een foute keuze ("Je hoorde [[the park]]", "Tom zegt: [[I like pears.]]")
      const fb=(it.opties||[]).filter(o=>!o.goed).map(o=>kaal(o.fb||'')).map(f=>(f.match(/(?:Je hoorde|zegt:|vraagt:)\s*(.+)$/)||[])[1]).find(Boolean)||'';
      paren.push({zin,lab,w:it.v&&it.v.e&&it.v.e.w||'',fb}) }
    if(paren.length<6) continue;
    const wrd=z=>new Set(z.toLowerCase().match(/[a-z0-9']+/g)||[]), tel={};
    paren.forEach(p=>wrd(p.zin).forEach(x=>tel[x]=(tel[x]||0)+1));
    const NAMEN=/^(tom|emma|sam|lily|max|mia|jack|zoe|monday|tuesday|wednesday|thursday|friday|hello|class|waiter|please)$/;   // namen en vaste woorden zijn geen antwoord
    // het feit achter een keuze: een getal ('om 6 uur' → six, 6), anders de opvallende woorden uit de zin zonder getallen
    const GET=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
    const feit=p=>{ const d=(p.lab.match(/\d+/)||[])[0]; return d!=null?[d,GET[+d]].filter(Boolean):[...wrd(p.fb||p.zin)].filter(x=>opvallend(x)&&!GETALW.test(x)) };
    const opvallend=x=>!NAMEN.test(x)&&(GETALW.test(x)||(x.length>=3&&tel[x]<=paren.length*0.4));
    const naam=p=>(p.zin.match(/\b(Tom|Emma|Sam|Lily|Max|Mia|Jack|Zoe)\b/)||[])[1]||'';
    const soort=/bericht$/.test(ld.id)?'berichten':/gesprek$/.test(ld.id)?'gesprekjes':'';
    const opdracht=ld.dom==='K'&&soort?'Je hoort twee korte '+soort+'. Tik aan wat je hoort.':(VRAAG[ld.dom]||VRAAG.K);
    const uitleg=soort?'Luister nog een keer goed. Je hoort twee '+soort+'. Bij elk '+(soort==='berichten'?'bericht':'gesprekje')+' hoort één keuze.':'Luister nog een keer goed. Je hoort twee zinnen. Dus kies je er twee.';
    ld.tik=v=>{ const r=RNG(hash(JSON.stringify(v))); const gemengd=r.shuffle(paren), eerste=gemengd[0];
      // herkeuring 17-12: de twee berichten of gesprekjes komen van twee verschillende kinderen
      const tweede=gemengd.slice(1).find(p=>!naam(eerste)||naam(p)!==naam(eerste))||gemengd[1];
      const alle=[eerste,tweede].concat(gemengd.slice(1).filter(p=>p!==tweede)), twee=alle.slice(0,2), audio=twee[0].zin+' '+twee[1].zin;
      // een ander plaatje mag niet ook in de zinnen voorkomen (bijvoorbeeld kaas in "bread with cheese")
      const aw=wrd(audio);
      const komtVoor=p=>(p.w&&new RegExp('\\b'+p.w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(audio))||(ld.dom==='K'&&feit(p).some(x=>aw.has(x)));
      // en geen ander plaatje met hetzelfde plaatje-teken (been en benen, oog en ogen)
      const teken=p=>{ const m=p.lab.match(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)/u); return m?m[1]:'' };
      const ENKEL={ogen:'oog',oren:'oor',benen:'been',handen:'hand',voeten:'voet',vingers:'vinger',tanden:'tand'};
      const woord=p=>{ const w=p.lab.replace(/^[^a-zà-ÿ0-9]+/i,'').toLowerCase()||p.lab; return ENKEL[w]||w };
      const zelfdeTeken=p=>(teken(p)&&twee.some(t=>teken(t)===teken(p)))||twee.some(t=>woord(t)===woord(p));
      // meldingenrapport 30-12 (K3.woorden): sterke leerlingen tikten bij "it is snowing" ook "heel koud" aan, want sneeuw is koud.
      // Een plaatje dat volgt uit wat je hoort, is daarom nooit een foute keuze.
      const volgtUit=p=>twee.some(t=>SAMEN_TIK.some(([a,b])=>(a.test(t.lab)&&b.test(p.lab))||(b.test(t.lab)&&a.test(p.lab))));
      const k=twee.concat(alle.slice(2).filter(p=>!komtVoor(p)&&!zelfdeTeken(p)&&!volgtUit(p)).slice(0,4)); const goed=[0,1];
      const volg=r.shuffle(k.map((x,i)=>i));
      return {vraag:'<span class="eigenhint"></span>🎧 '+opdracht+knop,woorden:volg.map(i=>k[i].lab),goed:volg.map((i,j)=>goed.includes(i)?j:-1).filter(j=>j>=0),
        audio,uitleg,tag:''} };
    // herkeuring 17-12: blijven er te weinig foute keuzes over (alles uit de zinnen hoor je ook), dan geen tik-vorm
    let teWeinig=false; for(let i=1;i<=60&&!teWeinig;i++){ const x=ld.tik({proef:i}); if(x.woorden.length<5) teWeinig=true }
    if(teWeinig){ delete ld.tik; continue }
    ld.luisterTik=true; n++;
  }
  // de twee zinnen worden voorgelezen (dictee), niet de plaatjes
  const TIK_GEHOORD=new WeakMap();
  const _maakItemLT=maakItem;
  maakItem=function(id,opt={}){ const it=_maakItemLT(id,opt); const ld=LD[id];
    if(ld&&ld.luisterTik&&it.vorm==='tik'&&it.tik){ it.dictee=it.tik.audio; it.vraag=it.tik.vraag;
      // tweede controle 2-1-2027: onder "Je hoorde" staan de zinnen die echt klonken, niet de zin van het gewone item
      if(it.v&&typeof it.v==='object') TIK_GEHOORD.set(it.v,it.tik.audio) }
    return it };
  LDS.filter(l=>l.luisterTik&&l.goedUitleg).forEach(l=>{ const g=l.goedUitleg;
    l.goedUitleg=v=>v&&TIK_GEHOORD.has(v)?(l.niv>=3?`Je hoorde: ${E(esc(TIK_GEHOORD.get(v)))}`:''):g(v) });
})();
