// Beslisschema in de motor (Sander 27-12: "welke tijd is het nu?"): een nieuw leerdoel met ld.schema start met het schema,
// en na een fout is de spiegelvraag het schema. Per stap tikken, dan zelf schrijven. In een toets een gewone open vraag.
// Draai: node tools/schemavormtest.js [poort]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const poort = +process.argv[2] || 8798;
let fout = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fout++; };
(async () => {
  const srv = process.argv[2] ? null : spawn('python3', ['-m', 'http.server', String(poort)], { cwd: path.join(__dirname, '..'), stdio: 'ignore' });
  if (srv) await new Promise(r => setTimeout(r, 1200));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route(/supabase|googleapis|texttospeech|unsplash/, r => r.abort());
  await p.addInitScript(() => { if (!localStorage.getItem('engniveau-v1')) localStorage.setItem('engniveau-v1', JSON.stringify({ id: 'E-proef', code: '123456', naam: 'Proef', klas: 'groep 8', niv: 6, max: 6, ver: 2, ld: {}, dom: {}, fb: {}, toetsen: [], diplomas: {}, badges: [], week: {} })) });
  await p.goto(`http://127.0.0.1:${poort}/index.html`); await p.waitForTimeout(1500);
  const lds = ['G5.simple', 'G6.past', 'G9.perfect'];
  for (const ld of lds) {
    const r = await p.evaluate(ld => {
      const u = {}; if (!LD[ld]) return { geen: true };
      const n = maakItem(ld, { bron: 'nieuw' }); u.nieuw = n.vorm; u.stappen = n.schema ? n.schema.length : 0;
      u.eenGoed = (n.schema || []).every(x => x.opties.filter(o => o.goed).length === 1);
      const sp = spiegelVan(n); u.spiegel = sp.vorm;
      u.toets = maakItem(ld, { bron: 'toets', vorm: 'schema' }).vorm;
      u.label = vormLabel(n);
      return u;
    }, ld);
    if (r.geen) { ok(false, ld + ' bestaat'); continue }
    ok(r.nieuw === 'schema' && r.stappen >= 2, ld + ': nieuw leerdoel start met het schema (' + r.nieuw + ', ' + r.stappen + ' stappen)');
    ok(r.eenGoed, ld + ': elke stap heeft precies één goed antwoord');
    ok(r.spiegel === 'schema', ld + ': spiegelvraag na een fout is het schema (' + r.spiegel + ')');
    ok(r.toets === 'open', ld + ': in een toets een gewone open vraag (' + r.toets + ')');
    ok(/schema/i.test(r.label), ld + ': kopje noemt het schema (' + r.label + ')');
  }
  // op het scherm: stap voor stap, dan schrijven
  await p.evaluate(() => { if (!S) laad(); startOefen({ modus: 'ld', niv: 6, ld: 'G6.past' }); if (Q.it.vorm !== 'schema') toonItem(maakItem('G6.past', { bron: 'nieuw' })) });
  await p.waitForTimeout(400);
  const n = await p.evaluate(() => Q.it.schema.length);
  ok(await p.locator('.wwstap[data-s="1"]').isHidden(), 'stap 2 is eerst verborgen');
  for (let s = 0; s < n; s++) { const fi = await p.evaluate(s => Q.it.schema[s].opties.findIndex(o => !o.goed), s); await p.locator(`.wwstap[data-s="${s}"] .sopt[data-i="${fi}"]`).click() }
  ok(await p.locator('.wwfb:not([hidden])').count() === n, 'bij een foute stap staat er uitleg');
  ok(await p.locator('#wwslot').isVisible(), 'na alle stappen: zelf de vorm schrijven');
  const breed = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); ok(breed, 'past op een telefoon (390 px)');
  ok(await p.evaluate(() => [...document.querySelectorAll('.wwstap .sopt')].filter(x => x.style.display !== 'none' && !x.classList.contains('goed') && !x.classList.contains('fout')).length === 0), 'na een stap blijven alleen het goede en je eigen foute antwoord staan (kort op een telefoon)');
  // keuring 16: het schema is een steunvraag en bouwt af
  const af = await p.evaluate(() => { const id = Object.keys(LD).find(k => LD[k].schema && LD[k].antw); const tel = (o) => { let n = 0; for (let i = 1; i <= 60; i++) { try { if (maakItem(id, Object.assign({ trede: 3, seed: i * 7919 }, o)).vorm === 'schema') n++ } catch (e) {} } return n };
    const nieuw = tel({ bron: 'oefen' }), onderhoud = tel({ bron: 'onderhoud' }); S.ld[id] = Object.assign({}, ldS(id), { b: 95 }); const beheerst = tel({ bron: 'oefen' });
    return { nieuw, onderhoud, beheerst, vormen: vormen(LD[id]).filter(x => x === 'schema').length } });
  ok(af.vormen === 1 && af.nieuw <= 25, `hooguit één op de vijf vormen is het schema (${af.nieuw}/60)`);
  ok(af.onderhoud === 0 && af.beheerst === 0, `geen schema bij onderhoud (${af.onderhoud}) of als het leerdoel beheerst is (${af.beheerst})`);
  const gw = await p.evaluate(() => { const id = Object.keys(LD).find(k => LD[k].schema && LD[k].antw); const oud = S.ld; const na = (vorm) => { S.ld = {}; verwerk({ ld: id, vorm, trede: 3, bron: 'oefen' }, { goed: true }); return ldS(id).b }; const r = { schema: na('schema'), open: na('open') }; S.ld = oud; return r });
  const tr = await p.evaluate(() => { const id = Object.keys(LD).find(k => LD[k].schema && LD[k].antw); const oud = S.ld; S.ld = {}; const x0 = ldS(id).tr; verwerk({ ld: id, vorm: 'schema', trede: 3, bron: 'oefen' }, { goed: true, zeker: true }); const r = { x0, tr: ldS(id).tr, p3: ldS(id).p3 || 0 }; S.ld = oud; return r });
  ok(tr.x0 !== 0 || (tr.tr <= 2 && tr.p3 === 0), `een nieuw leerdoel gaat na één goede schemavraag niet naar trede 3 en telt niet mee voor de leerkracht (trede ${tr.tr}, p3 ${tr.p3})`);
  ok(gw.schema < gw.open, `een goed schema telt minder dan een goede open vraag (${gw.schema} < ${gw.open})`);
  if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '/schema-engels.png', fullPage: true });
  ok(e.length === 0, 'geen fouten in de pagina ' + e.join(' | ').slice(0, 200));
  await b.close(); if (srv) srv.kill(); console.log(fout ? fout + ' fout(en)' : 'Alles goed'); process.exit(fout ? 1 : 0);
})();
