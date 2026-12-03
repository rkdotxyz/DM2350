#!/usr/bin/env node
/* Pull the study sounds from the "sound families allocation" sheet.
   Run from testing-platform/:  npm run sync-sounds

   For every row with a Drive link it downloads the file to
   public/sounds/<mapping>/<family>/<version>/<state>.<mp3|m4a|wav>, then rewrites
   public/sounds/manifest.json (what the test loads) and src/study/catalog.json (what the gallery shows).
   The sheet and the Drive files must be shared as "anyone with the link can view". */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SHEET_ID = '1zbyzZ7AJM9aOLdvqcP49cHJe7aTJE8Vxqhd8HCVKlVY';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/sounds');

const STATE = { 'high battery': 'high', charging: 'charging', 'draining fast': 'draining', 'low battery': 'low', 'out of battery': 'out' };
const FAMILY = { tonal: 'tonal', living: 'living', vessel: 'vessel', insect: 'insects', insects: 'insects' };

/* CSV with quoted fields that may contain commas and newlines */
function parseCsv(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

function extOf(buf) {
  const s = (a, b) => buf.subarray(a, b).toString('latin1');
  if (s(4, 8) === 'ftyp') return 'm4a';
  if (s(0, 4) === 'RIFF') return 'wav';
  if (s(0, 3) === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) return 'mp3';
  return null;
}

const csv = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`).then((r) => {
  if (!r.ok) throw new Error(`Could not read the sheet (${r.status}). Is it shared as "anyone with the link"?`);
  return r.text();
});
const [header, ...rows] = parseCsv(csv);
const col = (name) => header.findIndex((h) => h.toLowerCase().startsWith(name));
const C = { owner: col('owner'), family: col('family'), version: col('version'), mapping: col('mapping'), state: col('state'), idea: col('sound idea'), id: col('id'), link: col('link') };

let owner, family, version, mapping;
const catalog = [], manifest = [], problems = [];
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const r of rows) {
  if (!r[C.id]?.trim()) continue;
  if (r[C.owner]) owner = r[C.owner].trim();
  if (r[C.family]) family = FAMILY[r[C.family].trim().toLowerCase()];
  if (r[C.version]) version = r[C.version].trim().toLowerCase().startsWith('synth') ? 'synth' : 'concrete';
  if (r[C.mapping]) mapping = r[C.mapping].trim().toLowerCase();
  const state = STATE[r[C.state].trim().toLowerCase()];
  const key = `${mapping}/${family}/${version}/${state}`;
  const id = Number(r[C.id]);
  let file = null;

  const driveId = r[C.link]?.match(/\/d\/([\w-]+)/)?.[1];
  if (driveId) {
    const res = await fetch(`https://drive.usercontent.google.com/download?id=${driveId}&export=download&confirm=t`);
    const buf = Buffer.from(await res.arrayBuffer());
    const ext = res.ok ? extOf(buf) : null;
    if (ext) {
      file = `${key}.${ext}`;
      fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
      fs.writeFileSync(path.join(OUT, file), buf);
      manifest.push(file);
    } else {
      problems.push(`#${id} ${key}: not an audio file (check the Drive sharing setting)`);
    }
  }
  catalog.push({ id, owner, family, version, mapping, state, idea: r[C.idea]?.trim() ?? '', file });
  process.stdout.write(file ? '.' : '-');
}

fs.writeFileSync(path.join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 1)}\n`);
fs.writeFileSync(path.join(ROOT, 'src/study/catalog.json'), `${JSON.stringify(catalog, null, 1)}\n`);
console.log(`\n${catalog.length} sounds in the sheet, ${manifest.length} downloaded.`);
if (problems.length) { console.log(problems.join('\n')); process.exitCode = 1; }
