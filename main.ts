// main.ts — Hearth & Ledger's hand-in program (Node 22, standard library only).
//
// The site itself is the app/ folder beside this file: plain static files
// (index.html, ES modules, one stylesheet, no build step) that open in a
// browser and load nothing over the network. This program hands the entry
// in: it copies app/ and screenshots/ into the output directory and writes
// dossier.json there with buildDossier from the vendored make.fun library
// (vendor/makefun-frontend.ts, left exactly as the kit ships it — the
// scorer requires the dossier to be byte for byte what its own copy of the
// library writes).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a tree but never a name that starts with a dot: a stray .gitkeep or
// .DS_Store in the repository is not part of the site, and the grader's
// output paths must all be plain relative names.
function copyPlain(from, to) {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    if (name.startsWith('.')) continue;
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) copyPlain(src, dst);
    else cpSync(src, dst);
  }
}

mkdirSync(out, { recursive: true });
copyPlain(join(here, 'app'), join(out, 'app'));
if (existsSync(join(here, 'screenshots'))) {
  copyPlain(join(here, 'screenshots'), join(out, 'screenshots'));
}

// The scorer's caps for this bounty, passed to the dossier builder so an
// oversized entry fails here with the scorer's own words instead of there:
// at most 4 screenshots of 256 KiB each, at most 993 files and directories
// in app/, at most 16 MiB of app files, dossier text capped at 160 KiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Verify the hand-in before reporting success: the entry page exists, no
// output path is a dot-name, and the dossier the scorer will compare is on
// disk. A failed hand-in must fail loudly here, not at the grader.
function verify(dir, prefix = '') {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) throw new Error(`dot-name in output: ${prefix}${name}`);
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      const sub = verify(p, `${prefix}${name}/`);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      files += 1;
      bytes += statSync(p).size;
    }
  }
  return { files, bytes };
}

if (!existsSync(join(out, 'app', 'index.html'))) throw new Error('output is missing app/index.html');
const summary = verify(out);
console.log(`handed in: ${summary.files} files, ${summary.bytes} bytes, dossier written`);
