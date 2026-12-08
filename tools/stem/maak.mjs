// Engels op Niveau © 2026 Op Niveau. Neemt alle zinnen op met de stem Aoede (Google Chirp 3 HD): --taal=en (Brits Engels, standaard) of --taal=nl.
// Leest tools/stem/zinnen.json (maak die eerst met tools/stem/verzamel.js) en maakt alleen zinnen die nog geen opname hebben.
// Schrijft stem/en/<sleutel>.mp3 en stem/en/index.json (de lijst die de app gebruikt). Opnames die niet meer nodig zijn, gaan weg.
// Sleutel: omgevingsvariabele GOOGLE_TTS_KEY (staat als geheim in GitHub, nooit in de code).
// Gebruik: GOOGLE_TTS_KEY=... node tools/stem/maak.mjs [--max=50]   (--max: alleen de eerste zoveel nieuwe zinnen, om te proberen)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const TAAL = (process.argv.find(a => a.startsWith('--taal=')) || '--taal=en').slice(7);
const HIER = path.dirname(fileURLToPath(import.meta.url)), MAP = path.join(HIER, '..', '..', 'stem', TAAL);
const STEM = TAAL === 'nl' ? 'nl-NL-Chirp3-HD-Aoede' : 'en-GB-Chirp3-HD-Aoede', SLEUTEL = process.env.GOOGLE_TTS_KEY;
const MAX = Number((process.argv.find(a => a.startsWith('--max=')) || '').slice(6)) || Infinity;
// groep 3-4 (niveau 1-2) het rustigst, groep 5-6 iets rustiger, daarna bijna gewoon tempo
const tempo = niv => TAAL === 'nl' ? (niv <= 4 ? 0.9 : 1) : niv <= 2 ? 0.8 : niv <= 4 ? 0.88 : 0.95;
if (!SLEUTEL) { console.error('GOOGLE_TTS_KEY ontbreekt'); process.exit(1); }
const zinnen = JSON.parse(fs.readFileSync(path.join(HIER, TAAL === 'nl' ? 'zinnen-nl.json' : 'zinnen.json'), 'utf8'));
fs.mkdirSync(MAP, { recursive: true });
const bestand = k => path.join(MAP, k + '.mp3');
const nieuw = zinnen.filter(z => !fs.existsSync(bestand(z.k))).slice(0, MAX);
let tekens = 0, fout = 0, metTempo = true;
async function neemOp(z) {
  const body = { input: { text: z.t }, voice: { languageCode: TAAL === 'nl' ? 'nl-NL' : 'en-GB', name: STEM }, audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000 } };
  if (metTempo) body.audioConfig.speakingRate = tempo(z.niv);
  for (let poging = 1; poging <= 5; poging++) {
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': SLEUTEL }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.audioContent) { fs.writeFileSync(bestand(z.k), Buffer.from(j.audioContent, 'base64')); tekens += z.t.length; return true; }
    const m = (j.error && j.error.message) || r.status;
    if (r.status === 400 && /speaking.?rate/i.test(String(m)) && metTempo) { console.log('Deze stem kent geen tempo-instelling: zonder tempo verder.'); metTempo = false; delete body.audioConfig.speakingRate; continue; }
    if (r.status === 429 || r.status >= 500) { if (poging === 5) console.log(`✗ "${z.t}": ${m} (te druk, volgende keer opnieuw)`); await new Promise(x => setTimeout(x, 5000 * poging)); continue; }
    console.log(`✗ "${z.t}": ${m}`); if (r.status === 403 || r.status === 401) process.exit(1); break;
  }
  fout++; return false;
}
const rij = [...nieuw]; let klaar = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (rij.length) { await neemOp(rij.shift()); if (++klaar % 200 === 0) console.log(`${klaar} van ${nieuw.length}`); } }));
// index: alle zinnen met een opname; oude opnames die niet meer in de app staan, weghalen
const nodig = new Set(zinnen.map(z => z.k)); let weg = 0;
for (const f of fs.readdirSync(MAP)) { const k = f.replace(/\.mp3$/, ''); if (f.endsWith('.mp3') && !nodig.has(k)) { fs.unlinkSync(path.join(MAP, f)); weg++; } }
const k = zinnen.filter(z => fs.existsSync(bestand(z.k))).map(z => z.k);
fs.writeFileSync(path.join(MAP, 'index.json'), JSON.stringify({ stem: STEM, k }) + '\n');
console.log(`${nieuw.length - fout} nieuw opgenomen (${tekens} tekens), ${fout} mislukt, ${weg} oude weg, ${k.length} van ${zinnen.length} zinnen hebben een opname`);
if (fout > nieuw.length / 10) process.exit(1);
