// Engels op Niveau © 2026 Op Niveau. Overgenomen van Rekenen (tools/voorleestest.js).
// Niet als dubbel geteld: herhaling via de keuzes (die na elkaar klinken), een lege plek (Engels: korte pauze), losse delen bij
// volgorde/koppel (Engels woord = Nederlands woord, zoals museum) en een teksttitel die ook de eerste zin begint ('Penguins. Penguins are…').
// · en – met spaties eromheen zijn leestekens (een pauze). Voorleestest: de stem leest voor wat het kind ziet, één keer, in losse stukjes.
// Gebaseerd op onderwijskwaliteit/ronde/voorlees.js (thread 16). Faalt bij plaatjes, woorden twee keer, verklapte antwoorden,
// aan elkaar geplakte woorden of verborgen tekst in de voorleestekst. Start eerst een webserver op poort 8765, dan: node tools/voorleestest.js
const {chromium}=require('playwright');(async()=>{const N=+(process.argv[3]||4);const b=await chromium.launch();const p=await b.newPage();
await p.route(/supabase|google|unsplash|texttospeech/,r=>r.abort());await p.goto(process.argv[2]||'http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);
const r=await p.evaluate((N)=>{const uit={n:0,teken:[],emoji:[],dubbel:[],verklapt:[],geplakt:[],verborgen:[],fout:0};const VERV=new Set('pond puntje euro procent keer gedeeld door min op kwadraat kubiek ongeveer plus is gelijk aan komma graden en tot een half halven kwart driekwart derde vierde vijfde zesde zevende achtste negende tiende elfde twaalfde twintigste honderdste duizendste'.split(' '));const vormen=[null,'mc','open','koppel','volgorde','schema'];
 const norm=s=>String(s??'').replace(/(\d)(\p{L})/gu,'$1 $2').toLowerCase().replace(/<[^>]+>/g,' ').replace(/[²³]/g,' ').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim();
 for(const ld of LDS){for(let i=0;i<N;i++){let it;try{it=maakItem(ld.id,{seed:31+i*7919,trede:3,vorm:vormen[i%vormen.length]})}catch(e){continue}
  if(!it)continue;let t='',zicht='';try{let d=document.getElementById('qbody');if(d)d.remove();
   document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+itemHtml(it)+'</div>');window.Q=Object.assign(window.Q||{},{it});if(typeof Q==='object'&&Q)Q.it=it;
   zicht=document.getElementById('qbody').innerText;t=voorleesTekst();document.getElementById('qbody').remove()}catch(e){uit.fout++;continue}
  uit.n++;const kort=x=>x.length>110?x.slice(0,110)+'…':x;
  if(/\p{Extended_Pictographic}/u.test(t))uit.emoji.push(ld.id+': '+kort(t));
  // tekens die de stem raar of niet uitspreekt (nachtronde 14-12, thread 16/20): sterren, pijlen, =, +, €, breuk als 1/4, machten, labels aan elkaar
  const tk=t.replace(/\s[·–]\s/g,' , ').match(/[★☆→≈√·…=+<>≤≥€|𝍸⁰¹²³⁴⁵⁶⁷⁸⁹⁻–]|\d\s?\/\s?\d|(?<![\d,])\d{5,}(?![\d.,])|\?\s*(?=[=+−×:])/u);if(tk)uit.teken.push(ld.id+' ['+tk[0]+']: '+kort(t));
  // herkeuring 17-12: geen dubbel vraagteken, geen losse beginletter voor een open plek
  const tk2=t.match(/\?\s*\?|(?<![A-Za-z'])[B-HJ-Zb-z] ,|,\s*,|,\s*\.\s*\?/);if(tk2)uit.teken.push(ld.id+' ['+tk2[0]+']: '+kort(t));
  const m=t.match(/\b(\p{L}{2,})\b[\s.,!?:;]+\1\b(?!\s*\d)/iu);const inKeuze=m&&(/\s,\s/.test(m[0])||['volgorde','koppel'].includes(it.vorm)||/•/.test(t)||/•/.test(zicht)||String((zicht.split('\n')[0]||'')).trim().toLowerCase()===m[1].toLowerCase()||(it.opties||[]).some(o=>norm(o.t).split(' ').includes(m[1].toLowerCase()))||/Kies uit:/.test(t));if(m&&!inKeuze&&!/^(ja|nee|heel|ha|hoi|tik|klop|rij|bye|puntje|je|het|de|van|you|it|hij|zij|ze|we|wij|een|in|is|en|the|a|to|water|lekker)$/i.test(m[1]))uit.dubbel.push(ld.id+' ['+m[1]+']: '+kort(t));
  const V=new Set(norm(zicht).split(' ')),T=norm(t.replace(/\p{Extended_Pictographic}/gu,' ')).split(' ').filter(Boolean);// woorden die het voorlezen zelf toevoegt: 'Kies een antwoord.' en breuken als '3 vijfde'
  const BREUK=/^(half|halven|derde|achtste|(vier|vijf|zes|zeven|negen|tien|elf|twaalf|dertien|veertien|vijftien|zestien|zeventien|achttien|negentien)de|\p{L}*(tig|honderd|duizend)ste)$/u;const ex=T.filter(w=>!V.has(w)&&!VERV.has(w)&&!/^\d+$/.test(w)&&!['kies','een','antwoord','hoeveel','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag','vierkante','kubieke','millimeter','centimeter','decimeter','meter','kilometer','graden','celsius','per','uur','seconde','megabit','kilobyte','tot','en','met','de','macht','min','plus','is','ongeveer','wortel','van','sterren','kleiner','groter','dan','of','gelijk','aan'].includes(w)&&!BREUK.test(w));
  const gp=ex.filter(w=>{for(let k=2;k<w.length-1;k++)if(V.has(w.slice(0,k))&&V.has(w.slice(k)))return true;return false});
  if(gp.length)uit.geplakt.push(ld.id+' ['+gp.slice(0,3).join(',')+']: '+kort(t));
  const rest=ex.filter(w=>!gp.includes(w));if(rest.length>=4)uit.verborgen.push(ld.id+' ['+rest.slice(0,5).join(',')+']: '+kort(t));
  const a=norm(Array.isArray(it.antw)?it.antw[0]:it.antw);if(a.length>=2&&!it.opties&&norm(t).includes(a)&&!norm(zicht).includes(a))uit.verklapt.push(ld.id+' [antw '+a+']: '+kort(t));
 }}
 // lege plek (voorleesstandaard regel 7): Nederlands 'puntje puntje puntje', Engels een korte pauze (geen Nederlandse woorden)
 const bt=h=>{let d=document.getElementById('qbody');if(d)d.remove();document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+h+'</div>');const t=voorleesTekst().replace(/\s+/g,' ').trim();document.getElementById('qbody').remove();return t};
 uit.breuk=[['<p>Vul in: de hond … de kat.</p>',/de hond puntje puntje puntje de kat/],['<p>Vul in: ik ___ naar huis.</p>',/ik puntje puntje puntje naar huis/],['<p lang="en">I … a dog.</p>',/^(?!.*puntje).*I\s*,?\s*a dog/],['<p lang="en">She ___ to school.</p>',/^(?!.*puntje).*She\s*,?\s*to school/],['<p lang="en">The <span class="gat">…</span> puts out the fire.</p>',/The\s*,?\s*puts out the fire/],['<p lang="en">She is <span class="gat">…</span> a cake.</p>',/She is\s*,?\s*a cake/],['<p lang="en">Is this news source <span class="gat">…</span>?</p>',/source\s*,?\s*\?$/],['<p lang="en">one dog, two ____</p><p>dogs</p>',/two\s*,?\s*\.\s*dogs/],['<div class="vraag">Om twaalf uur is het…</div><div class="opties"><button class="optie"><span>middag</span></button></div>',/puntje puntje puntje\.\s*middag/]].filter(([h,re])=>!re.test(bt(h))).map(([h])=>'lege plek: '+h+' -> '+bt(h));
 return uit},N);
const u=(a)=>[...new Set(a.map(x=>x.split(':')[0]))];
console.log(`voorleescheck: ${r.n} vragen | plaatje voorgelezen: ${r.emoji.length} (${u(r.emoji).length} LD) | woord dubbel: ${r.dubbel.length} (${u(r.dubbel).length} LD) | antwoord verklapt: ${r.verklapt.length} (${u(r.verklapt).length} LD) | woorden aan elkaar geplakt: ${r.geplakt.length} (${u(r.geplakt).length} LD) | verborgen tekst voorgelezen: ${r.verborgen.length} (${u(r.verborgen).length} LD) | fout bij tekenen: ${r.fout}`);
for(const [k,a] of [['TEKEN',r.teken],['PLAATJE',r.emoji],['DUBBEL',r.dubbel],['VERKLAPT',r.verklapt],['GEPLAKT',r.geplakt],['VERBORGEN',r.verborgen]]){const gez=new Set();for(const x of a){const id=x.split(' ')[0].replace(':','');if(gez.has(id))continue;gez.add(id);if(gez.size>6)break;console.log('  '+k+' '+x)}}
for(const x of r.breuk)console.log('  LEGE PLEK '+x);
await b.close();const tot=r.teken.length+r.breuk.length+r.emoji.length+r.dubbel.length+r.verklapt.length+r.geplakt.length+r.verborgen.length+r.fout;if(tot){console.log('✗ voorleestest: '+tot+' meldingen');process.exit(1)}console.log('✓ voorleestest: alles goed')})();
