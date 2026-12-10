// Maakt kerndoelen/koppeling.json: per leerdoel de kerndoelen Engels (SLO, kerndoelen moderne vreemde talen 2025)
// en het ERK-niveau. Start eerst een webserver in de repo (python3 -m http.server 8765), draai dan: node tools/kerndoelen.js
// Niveau 1-6 = basisschool (po), 7-8 = onderbouw vo, 9-12 = bovenbouw (examenprogramma, geen kerndoelen).
// SLO nummert per kerndoel; de letters A, B, C, D voor de onderdelen binnen een kerndoel zijn onze eigen indeling.
const fs=require('fs');const {chromium}=require('playwright');
const URL=process.env.URL||'http://127.0.0.1:8765/index.html';
const KD={'PO-33A':'Begrip tonen van beluisterde, bekeken en gelezen Engelse teksten','PO-33B':'Spreken en gesprekken voeren over vertrouwde onderwerpen',
 'PO-33C':'Zeer eenvoudige teksten schrijven','PO-34A':'Passende aanpakken verkennen om Engels te leren','PO-34B':'Culturen van Engelstalige mensen en gebieden verkennen',
 'VO-34A':'Ervaring opdoen met rijke Engelse bronnen en creatieve expressie','VO-34B':'Teksten verwerken voor kennisopbouw en begrip',
 'VO-35A':'Begrip tonen van gesproken en audiovisuele Engelse teksten','VO-35B':'Begrip tonen van geschreven Engelse teksten','VO-35C':'Spreken en gesprekken voeren in het Engels',
 'VO-35D':'Eenvoudige teksten schrijven en schriftelijk reageren','VO-36A':'Passende aanpakken kiezen om Engels te leren','VO-36B':'Culturele aspecten in fictie en non-fictie verkennen',
 'VO-36C':'Cultuurkennis gebruiken in communicatieve situaties'};
const PO={K:['33A'],L:['33A'],W:['33A'],G:['33C'],M:['33B']}, VO={K:['35A'],L:['35B'],W:['35B'],G:['35D'],M:['35C']};
const EXTRA_PO={'M|cultuur':['34B'],'W|valkuilen':['34A']}, EXTRA_VO={'M|cultuur':['36C'],'W|valkuilen':['36A'],'L|fictie':['36B','34A'],'L|kritisch':['34B']};
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto(URL);await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>({lds:LDS.map(l=>({id:l.id,dom:l.dom,sub:l.sub,niv:l.niv})),niv:NIVEAUS.map(n=>[n.n,n.ref])}));await b.close();
 const REF=Object.fromEntries(r.niv);
 const out={versie:'2026',vak:'engels',bron:'https://www.slo.nl/publish/pages/23182/kerndoelen-en-toelichtingsdocument-moderne-vreemde-talen.pdf',
  toelichting:'Niveau 1-6 basisschool (PO-codes), 7-8 onderbouw vo (VO-codes), 9-12 bovenbouw: examenprogramma. ref = ERK-niveau. Letters achter het kerndoelnummer zijn een eigen indeling.',leerdoelen:{},kerndoelen:KD};
 const mis=[];for(const l of r.lds){const k=l.dom+'|'+l.sub;let kd=[];
  if(l.niv<=6) kd=(PO[l.dom]||[]).concat(EXTRA_PO[k]||[]).map(c=>'PO-'+c); else if(l.niv<=8) kd=(VO[l.dom]||[]).concat(EXTRA_VO[k]||[]).map(c=>'VO-'+c);
  if(l.niv<=8&&!kd.length) mis.push(l.id); out.leerdoelen[l.id]={kd,ref:REF[l.niv]||''}}
 fs.writeFileSync('kerndoelen/koppeling.json',JSON.stringify(out,null,1)+'\n');
 console.log(r.lds.length+' leerdoelen, zonder koppeling (po/vo): '+mis.length+(mis.length?' '+mis.join(' '):''));if(mis.length)process.exit(1)})();
