// Saku Rumah — program penyerahan (Node 22, pustaka standar saja).
// Menyalin app/ dan screenshots/ dari samping file ini ke /output lalu
// menulis /output/dossier.json dengan buildDossier dari vendor/makefun-frontend.ts.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang dipakai scorer (lihat kit): teks maks 160 KiB, maks 4 tangkapan
// layar @ 256 KiB, app/ maks 993 entri dan 16 MiB.
const SHOT_LIMIT = { max: 4, maxBytes: 262144 };

// Gagal lebih awal dengan pesan jelas, jangan sampai dossier ditulis dari
// entri yang setengah jadi: index.html wajib ada, dan setiap tangkapan layar
// wajib utuh serta di bawah batas ukuran.
function checkEntry() {
  if (!existsSync(join(here, 'app', 'index.html'))) {
    throw new Error('app/index.html tidak ditemukan; entri belum lengkap');
  }
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ tidak ditemukan');
  const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
  if (shots.length === 0 || shots.length > SHOT_LIMIT.max) {
    throw new Error(`screenshots/ harus berisi 1-${SHOT_LIMIT.max} gambar, ada ${shots.length}`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > SHOT_LIMIT.maxBytes) {
      throw new Error(`screenshots/${name} ${size} byte, melebihi batas ${SHOT_LIMIT.maxBytes}`);
    }
  }
  return shots.length;
}

const shotCount = checkEntry();

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: SHOT_LIMIT.max, max_bytes: SHOT_LIMIT.maxBytes }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(`Saku Rumah diserahkan: ${shotCount} tangkapan layar -> ${out}/dossier.json`);
