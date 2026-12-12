// ===== Ronde 12A (12-12-2026): kerndoelcode bij elk leerdoel =====
// Bron: definitieve conceptkerndoelen moderne vreemde talen (SLO, november 2025), Engels. Status: concept, beoogd wettelijk
// vanaf 1-8-2027; nummers kunnen bij vaststelling nog wijzigen. Codevorm voor alle vakken gelijk (afspraak thread 16):
// EN-PO-33A (basisschool, niveau 1-6) en EN-VO-35B (onderbouw, niveau 7-8). Kerndoelen gelden niet in de bovenbouw;
// daar (niveau 9-12) staat het dichtstbijzijnde onderbouwdoel. tools/kerndoelen.js schrijft kerndoelen/koppeling.json.
const KERNDOELEN_EN={
  'EN-PO-33A':'Basisschool 33A: begrijpt beluisterde, bekeken en gelezen Engelse teksten, met strategieën en een groeiende woordenschat',
  'EN-PO-33B':'Basisschool 33B: spreekt en voert gesprekken over vertrouwde, alledaagse onderwerpen',
  'EN-PO-33C':'Basisschool 33C: schrijft zeer eenvoudige teksten',
  'EN-PO-34A':'Basisschool 34A: maakt kennis met het leren van Engels en zet het eigen meertalige repertoire en digitale hulpmiddelen in',
  'EN-PO-34B':'Basisschool 34B: verkent culturen van Engelstalige mensen en gebieden en vergelijkt ze met de eigen leefwereld',
  'EN-VO-34A':'Onderbouw 34A: doet ervaring op met een rijk aanbod Engelstalige fictie en non-fictie en met taalvariëteiten',
  'EN-VO-34B':'Onderbouw 34B: gebruikt Engels creatief: speelt met klanken, woorden en zinnen en maakt creatieve producten',
  'EN-VO-34C':'Onderbouw 34C: verwerkt Engelstalige teksten mondeling en schriftelijk, vat samen, vergelijkt en geeft een mening',
  'EN-VO-35A':'Onderbouw 35A: begrijpt auditieve en audiovisuele teksten, met kijk- en luisterstrategieën',
  'EN-VO-35B':'Onderbouw 35B: begrijpt schriftelijke teksten, met leesstrategieën',
  'EN-VO-35C':'Onderbouw 35C: spreekt en voert gesprekken over vertrouwde onderwerpen',
  'EN-VO-35D':'Onderbouw 35D: schrijft eenvoudige teksten',
  'EN-VO-36A':'Onderbouw 36A: kiest passende aanpakken om Engels te leren en zet het meertalige repertoire en digitale middelen in',
  'EN-VO-36B':'Onderbouw 36B: verkent culturele aspecten en diversiteit, herkent stereotypering en vergelijkt met de eigen leefwereld',
  'EN-VO-36C':'Onderbouw 36C: gebruikt culturele kennis in (fictieve) interculturele situaties'
};
// regel per onderdeel (dom.sub): [basisschool-codes, onderbouw-codes]
const KD_REGEL_EN={
  K:[['33A'],['35A']], L:[['33A'],['35B']], W:[['33A'],['35B']], G:[['33C'],['35D']], M:[['33B'],['35C']],
  'L.fictie':[['33A'],['35B','34A']], 'L.hoofdzaak':[['33A'],['35B','34C']], 'L.kritisch':[['33A'],['35B','34C']],
  'K.verhaal':[['33A'],['35A','34A']],
  'W.valkuilen':[['33A','34A'],['35B','36A']], 'W.collocaties':[['33A'],['35B','35D']],
  'G.schrijven':[['33C'],['35D']],
  'M.cultuur':[['34B'],['36B']], 'M.situaties':[['33B'],['35C','36C']], 'M.presenteren':[['33B'],['35C','34C']]
};
function kerndoelenEN(ld){
  const r=KD_REGEL_EN[ld.dom+'.'+ld.sub]||KD_REGEL_EN[ld.dom]; if(!r) return [];
  return ld.niv<=6?r[0].map(c=>'EN-PO-'+c):r[1].map(c=>'EN-VO-'+c);
}
for(const ld of LDS){ if(!ld.kd) ld.kd=kerndoelenEN(ld) }
