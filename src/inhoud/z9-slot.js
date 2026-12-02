// ===== Slot van de vragenbank: van alle Engelse leesteksten leerdoelen maken (per niveau per leesvaardigheid) =====
leesLeerdoelenEN();
// uitleg van elk leerdoel: [[Engels]] wordt lang="en" (ook bij fabrieken die dat zelf niet doen, zoals volgorde en saboteur)
LDS.forEach(l=>{ if(typeof l.uitleg==='string'&&/\[\[|^@/.test(l.uitleg)) l.uitleg=enM(l.uitleg) });
