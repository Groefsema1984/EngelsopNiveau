// Engels op Niveau © 2026 Op Niveau. Neemt de luistertoetsen (src/inhoud/f1-luistertoetsen.js) en kijktoetsen (g2-kijkfragmenten.js) op met Google Chirp 3 HD:
// elke spreker zijn eigen stem en accent (LT_STEMMEN), het tempo van de toets (groep 3-4 het rustigst).
// Schrijft stem/lt/<sleutel>.mp3 en stem/lt/index.json; neemt alleen regels op die nog geen opname hebben; oude opnames gaan weg.
// Sleutel: omgevingsvariabele GOOGLE_TTS_KEY (geheim in GitHub, nooit in de code). Naar Google gaat alleen de Engelse tekst.
// Gebruik: GOOGLE_TTS_KEY=... node tools/stem/luistertoets.mjs [--max=20]
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';
const HIER = path.dirname(fileURLToPath(import.meta.url)), REPO = path.join(HIER, '..', '..'), MAP = path.join(REPO, 'stem', 'lt');
const SLEUTEL = process.env.GOOGLE_TTS_KEY, MAX = Number((process.argv.find(a => a.startsWith('--max=')) || '').slice(6)) || Infinity;
const ctx = {}; vm.createContext(ctx);
const lees = f => fs.readFileSync(path.join(REPO, 'src', 'inhoud', f), 'utf8');
vm.runInContext(lees('f1-luistertoetsen.js') + ';' + lees('h8-luistertoetsen.js').replace(/var TAALCHECK_EXTRA[\s\S]*$/,'') + ';' + lees('f5-gesprekken.js') + ';' + lees('h6-spreekkaarten.js').replace(/var TAALCHECK_EXTRA[\s\S]*$/,'') + ';' + lees('g2-kijkfragmenten.js') + ';this.LT={LUISTERTOETSEN:LUISTERTOETSEN.concat(KIJKTOETSEN),LT_STEMMEN,ltRegels,ltSleutel,gesprekOpnameRegels};', ctx);
const { LUISTERTOETSEN, LT_STEMMEN, ltRegels, ltSleutel, gesprekOpnameRegels } = ctx.LT;
const regels = new Map();
for (const t of LUISTERTOETSEN) for (const f of t.fragmenten) for (const r of ltRegels(f)) {
  const k = ltSleutel(r.stem, t.tempo, r.t); if (!regels.has(k)) regels.set(k, { k, t: r.t, stem: LT_STEMMEN[r.stem], tempo: t.tempo });
}
// gesprekken en spreekkaarten (src/inhoud/f5-gesprekken.js): personage, jouw antwoorden, examinator, voorbeeldantwoorden
for (const r of gesprekOpnameRegels()) { const k = ltSleutel(r.stem, r.tempo, r.t); if (!regels.has(k)) regels.set(k, { k, t: r.t, stem: LT_STEMMEN[r.stem], tempo: r.tempo }); }
fs.mkdirSync(MAP, { recursive: true });
const bestand = k => path.join(MAP, k + '.mp3');
const nieuw = [...regels.values()].filter(z => !fs.existsSync(bestand(z.k))).slice(0, MAX);
if (nieuw.length && !SLEUTEL) { console.error('GOOGLE_TTS_KEY ontbreekt'); process.exit(1); }
let tekens = 0, fout = 0; const kapot = new Set();
async function neemOp(z) {
  const body = { input: { text: z.t }, voice: { languageCode: z.stem.slice(0, 5), name: z.stem }, audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000, speakingRate: z.tempo } };
  for (let poging = 1; poging <= 5; poging++) {
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': SLEUTEL }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.audioContent) { fs.writeFileSync(bestand(z.k), Buffer.from(j.audioContent, 'base64')); tekens += z.t.length; return; }
    const m = (j.error && j.error.message) || r.status;
    if (r.status === 400 && /speaking.?rate/i.test(String(m)) && body.audioConfig.speakingRate) { delete body.audioConfig.speakingRate; continue; }
    if (r.status === 429 || r.status >= 500) { await new Promise(x => setTimeout(x, 5000 * poging)); continue; }
    console.log(`✗ ${z.stem} "${z.t.slice(0, 50)}": ${m}`); if (r.status === 400) kapot.add(z.stem); if (r.status === 403 || r.status === 401) process.exit(1); break;
  }
  fout++;
}
const rij = [...nieuw];
await Promise.all(Array.from({ length: 4 }, async () => { while (rij.length) await neemOp(rij.shift()); }));
let weg = 0;
for (const f of fs.readdirSync(MAP)) { const k = f.replace(/\.mp3$/, ''); if (f.endsWith('.mp3') && !regels.has(k)) { fs.unlinkSync(path.join(MAP, f)); weg++; } }
const k = [...regels.keys()].filter(x => fs.existsSync(bestand(x)));
fs.writeFileSync(path.join(MAP, 'index.json'), JSON.stringify({ stemmen: LT_STEMMEN, k }) + '\n');
console.log(`Luistertoetsen en gesprekken: ${nieuw.length - fout} nieuw opgenomen (${tekens} tekens), ${fout} mislukt, ${weg} oude weg, ${k.length} van ${regels.size} regels hebben een opname`);
if (kapot.size) console.log('Stemmen die Google niet kent: ' + [...kapot].join(', '));
if (fout > nieuw.length / 10) process.exit(1);
