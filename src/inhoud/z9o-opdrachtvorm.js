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
    } else if(it.vorm==='open'&&/^((?:<[^>]+>|\s)*)Kies (de|het|een) /.test(it.vraag)){
      // keuring 16 (25-12): "Kies de beste vorm" boven een invulvak (G8.toekomst), ook als er een lijst "Kies uit" onder staat
      it.vraag=it.vraag.replace(/^((?:<[^>]+>|\s)*)Kies (de|het|een) /,(m,voor,lw)=>voor+'Schrijf '+lw+' ');
    } else if(it.vorm==='open'&&/Kies uit:/.test(it.vraag)&&/^((?:<[^>]+>|\s)*)Welk/.test(it.vraag)){
      // "Welk woord past? ... Kies uit:" boven een invulvak: eerst zeggen dat je het woord typt (de lijst mag blijven)
      it.vraag=it.vraag.replace(/^((?:<[^>]+>|\s)*)Welk/,(m,voor)=>voor+'Schrijf het goede woord. Welk');
    } else if(it.vorm==='v3'&&/^((?:<[^>]+>|\s)*)Kies (de|het|een) /.test(it.vraag)){
      // keuring 16 (25-12): bij drie antwoorden vergelijken schrijft het kind eerst zelf (G12.schrijven)
      const bedenk=t=>String(t).replace(/^((?:<[^>]+>|\s)*)Kies (de|het|een) /,(m,voor,lw)=>voor+'Bedenk '+lw+' ');
      it.vraag=bedenk(it.vraag); if(it.v3&&typeof it.v3.vraag==='string') it.v3.vraag=bedenk(it.v3.vraag);
    } else if(it.vorm==='mc'&&/^((?:<[^>]+>|\s)*)Schrijf /.test(it.vraag)&&/Welk antwoord is het best\?/.test(it.vraag)){
      it.vraag=it.vraag.replace(/^((?:<[^>]+>|\s)*)Schrijf /,(m,voor)=>voor+'De opdracht is: schrijf ').replace('Welk antwoord is het best?','Welk antwoord past het best bij die opdracht?');
    }
    return it;
  }
  const _maakItemVorm=maakItem;
  maakItem=function(id,opt){ return pasOpdracht(_maakItemVorm(id,opt)) };
  globalThis.pasOpdrachtVorm=pasOpdracht;
  // keuring 16 (25-12): het kopje bij tikvragen zei "woorden", ook als je zinnen aantikt (M1.groeten, M2.eten ...)
  if(typeof TREDE_LABEL!=='undefined') TREDE_LABEL.tik='Tik de goede antwoorden aan';
})();
