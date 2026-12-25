// ===== Opdracht past bij de vraagvorm (melding Sander 25-12) =====
// "Kies of schrijf de goede vorm" stond boven een invulvak zonder keuzes. Nu krijgt het kind de opdracht die bij de vorm hoort:
// "Schrijf ..." bij typen en "Kies ..." bij keuzes. En bij de schrijfopdrachten met keuzes (G10-G12.schrijven) staat duidelijk
// dat het kind niet zelf schrijft, maar het beste antwoord kiest bij die opdracht.
(function(){
  const KOP=/^((?:<[^>]+>|\s)*)Kies of schrijf /;
  function pasOpdracht(it){
    if(!it||typeof it.vraag!=='string') return it;
    if(KOP.test(it.vraag)){
      const typen=it.vorm==='open';
      it.vraag=it.vraag.replace(KOP,(m,voor)=>voor+(typen?'Schrijf ':'Kies '));
    } else if(it.vorm==='mc'&&/^((?:<[^>]+>|\s)*)Schrijf /.test(it.vraag)&&/Welk antwoord is het best\?/.test(it.vraag)){
      it.vraag=it.vraag.replace(/^((?:<[^>]+>|\s)*)Schrijf /,(m,voor)=>voor+'De opdracht is: schrijf ').replace('Welk antwoord is het best?','Welk antwoord past het best bij die opdracht?');
    }
    return it;
  }
  const _maakItemVorm=maakItem;
  maakItem=function(id,opt){ return pasOpdracht(_maakItemVorm(id,opt)) };
  globalThis.pasOpdrachtVorm=pasOpdracht;
})();
