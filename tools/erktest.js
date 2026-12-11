// Engels op Niveau © 2026 Op Niveau. Test de ERK-meter (src/engels.js, erkBewijs): luistertoetsen en schrijf- en
// spreekopdrachten met 70% of meer tellen mee, maar nooit boven het eigen niveau. Zonder browser: node tools/erktest.js
const fs=require('fs'), path=require('path'), vm=require('vm');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const src=fs.readFileSync(path.join(__dirname,'..','src','engels.js'),'utf8');
const begin=src.indexOf('const ERK_BEWIJS_GRENS'), eind=src.indexOf('function erkVanNiveau');
ok(begin>0&&eind>begin,'erkBewijs staat in src/engels.js');
const ctx={S:null,SCHRIJFOPDRACHTEN:[{id:'w1',niv:5},{id:'w2',niv:7}],SPREEKKAARTEN:[{id:'s1',niv:6}],GESPREKKEN:[{id:'g1',niv:8}]};
vm.createContext(ctx); vm.runInContext(src.slice(begin,eind)+';this.erkBewijs=erkBewijs;',ctx);
const met=(s,id)=>{ ctx.S=s; return ctx.erkBewijs(id) };
ok(met(null,'luisteren')===0,'zonder voortgang: 0');
const basis={niv:7,max:7,toetsen:[{soort:'Luistertoets',niveau:6,totaal:75},{soort:'Luistertoets',niveau:7,totaal:60},{soort:'Toets',niveau:7,totaal:90}],
  schrijf:{w1:{u:1,b:80},w2:{u:1,b:69}},gesp:{s1:{u:1,b:70},g1:{u:1,b:95}}};
ok(met(basis,'luisteren')===6,'luistertoets 75% op niveau 6 telt, 60% op niveau 7 en een gewone toets niet');
ok(met(basis,'schrijven')===5,'schrijfopdracht 80% telt, 69% niet');
ok(met(basis,'spreken')===6,'spreekkaart met precies 70% telt');
ok(met(basis,'gesprekken')===0,'gesprek op niveau 8 telt niet boven het eigen niveau 7');
ok(met(Object.assign({},basis,{max:8}),'gesprekken')===8,'met hoogste niveau 8 telt het gesprek wel');
ok(met({niv:7,toetsen:'kapot',schrijf:5},'schrijven')===0&&met({niv:7,toetsen:'kapot'},'luisteren')===0,'kapotte voortgang geeft 0 en geen fout');
console.log(fouten?fouten+' fout(en)':'Alles goed'); process.exit(fouten?1:0);
