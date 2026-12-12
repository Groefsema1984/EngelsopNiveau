// ===== Ronde 11 V2: bij lezen (niveau 3-8) de zin aantikken waar het antwoord staat (11-12-2026) =====
// Terugzoeken is een eigen leesstrategie: bij meerkeuze herkent de leerling het antwoord, hier moet die zelf
// de plek in de tekst vinden. Per vraag is met de hand nagekeken welke zin het bewijs is (BEWIJS: tekst-id →
// {vraagnummer: zinnummer}). Vragen waarbij het antwoord over meer zinnen verspreid staat, staan er niet in;
// die blijven meerkeuze. Geen bewijszin bekend → de motor valt terug op meerkeuze met dezelfde vraag.
const BEWIJS_EN={
  // niveau 3-4
  'e3.2':{0:1,1:4,2:5,3:2}, 'e3.3':{0:2,1:4,2:3,3:5,4:4}, 'e3.4':{0:0,1:2,2:0,3:4},
  'e4.1':{0:0,1:1,3:3}, 'e4.2':{0:1,1:2,2:4,3:6}, 'e4.3':{0:2,1:4,2:5}, 'e4.4':{0:1,1:2,2:4},
  'e3.5':{0:2,1:5,2:6,3:0,4:4}, 'e3.6':{0:3,1:4,2:8,3:6}, 'e4.6':{0:0,1:3,2:4}, 'e4.7':{0:1,1:2,2:4},
  'e3.8':{0:0,1:2,2:2}, 'e3.9':{0:2,1:7,2:4,3:2}, 'e4.8':{0:4}, 'e4.9':{0:1,2:0}, 'e4.10':{0:1}, 'e4.11':{0:2,1:3},
  // niveau 5-6
  'e5.1':{0:2,1:5,2:7,3:4}, 'e5.2':{0:0,1:3,3:1}, 'e5.3':{0:0,1:4,2:4}, 'e5.4':{0:2,1:5},
  'e6.1':{0:0,5:5}, 'e6.3':{0:0,1:1,2:2,4:4}, 'e6.4':{0:2,1:3}, 'e5.7':{0:1,1:6,2:3},
  'e5.8':{0:2,1:3,2:0,3:6}, 'e6.6':{0:3,1:5}, 'e6.7':{0:4,1:7}, 'e5.9':{0:1,1:4,2:9}, 'e5.10':{0:2,1:2,2:7},
  'e5.11':{0:4,1:6}, 'e6.9':{0:7,1:3}, 'e6.10':{0:6,1:4,2:8}, 'e6.11':{0:1,1:2,2:6}, 'e6.12':{0:1,1:1},
  // niveau 7-8
  'e7.1':{0:0,2:4}, 'e7.3':{0:1,1:2,2:5}, 'e7.4':{0:1,2:7,4:1}, 'e8.1':{0:1,3:6}, 'e8.3':{0:1,1:5,4:8},
  'e8.4':{1:3,3:5}, 'e7.6':{0:3,1:2}, 'e7.7':{0:1,1:6}, 'e8.6':{0:5}, 'e8.7':{0:2,1:5,2:6}, 'e7.9':{0:1,1:4},
  'e7.10':{0:2,1:3}, 'e7.11':{0:6,1:7}, 'e7.12':{0:6,1:4,2:7}, 'e8.9':{0:8,1:2,2:4}, 'e8.10':{2:14},
  'e8.11':{0:2,2:5}, 'e8.12':{0:7,1:2,2:8}
};
const leesZinnenEN=s=>String(s).replace(/<[^>]+>/g,'').replace(/(^|\s)\d+\.\s+(?=[A-Z])/g,'$1').split(/(?<=[.!?]["”]?)\s+(?=[A-Z"“])/).map(x=>x.trim()).filter(Boolean);
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const opzoek={};   // tid|vraag → zinnummer
  for(const t of TEKSTEN_EN){ const b=BEWIJS_EN[t.id]; if(!b) continue;
    for(const j in b){ const q=t.vragen[+j]; if(q&&(q[0]==='letterlijk'||q[0]==='afleiden')) opzoek[t.id+'|'+kaal(parseMC(q.slice(1).join('|')).vraag)]=b[j] } }
  const maak=v=>{ if(!v||!v.q) return null; const i=opzoek[v.tid+'|'+kaal(v.q.vraag)]; if(i==null) return null;
    const t=TEKSTEN_EN.find(x=>x.id===v.tid); const per=t.tekst.map(leesZinnenEN), woorden=per.flat(); if(i>=woorden.length) return null;
    let n=0; const alineas=per.map(a=>a.map(()=>n++)).filter(a=>a.length);   // zinnummers per alinea: de tekst houdt zijn alinea's
    return {vraag:`${v.q.vraag} <b>Tik in de tekst op de zin waar het antwoord staat.</b>`,titel:t.titel,alineas,
      woorden,goed:[i],en:true,tag:'terugzoeken',
      uitleg:`Zoek terug in de tekst. Het antwoord is: ${esc(kaal(v.q.goed))}. De zin waar dat staat, is nu groen.`} };
  const LEEG={vraag:'',woorden:['-'],goed:[0]};
  const ok={};
  for(const ld of LDS){ if(ld.dom!=='L'||ld.niv<3||ld.niv>8||ld.tik||!/^(letterlijk|afleiden)$/.test(ld.sub)) continue;
    ld.tik=v=>maak(v)||LEEG; ld.leesTik=true; ok[ld.id]=v=>!!maak(v) }
  const _maakItemLeesTik=maakItem;
  maakItem=function(id,opt={}){ let it=_maakItemLeesTik(id,opt);
    if(it.vorm==='tik'&&ok[id]){
      if(!ok[id](it.v)) it=_maakItemLeesTik(id,Object.assign({},opt,{seed:it.seed,vorm:'mc'}));
      else it.tekst='';   // de tekst staat al als aantikbare zinnen in beeld
    }
    return it };
})();
