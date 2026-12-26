import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const ledger = 'docs/svg-finish-moves-44-2026-12-26.json';
const moves = fs.readdirSync('ui').filter(name => /^(44)-.*\.svg$/.test(name)).map(name => ({from: `ui/${name}`, to: `ui/finish/${name}`, sha256: hash(`ui/${name}`)}));
if (moves.length !== 11) throw new Error(`Expected 11 SVGs, found ${moves.length}`);
for (const move of moves) if (fs.existsSync(move.to)) throw new Error(`Destination exists: ${move.to}`);
for (const move of moves) fs.renameSync(move.from, move.to);
let updated = 0;
function sync(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) sync(file);
    else if (/\.(md|json|mjs|ts|tsx|js|css)$/.test(entry.name) && file !== path.normalize('scripts/archive-44-svgs.mjs')) {
      const before = fs.readFileSync(file, 'utf8');
      let after = before;
      for (const move of moves) after = after.replaceAll(move.from, move.to);
      if (/v2-svg-align-(44)-.*_new\.md$/.test(file)) after = after.replace(/`ui\/(44)-\*\.svg`/g, '`ui/finish/$1-*.svg`');
      if (file === path.normalize('doc/README.md') || file === path.normalize('docs/requirements-and-specification.md')) after = after.replaceAll('対象SVG11件のui/finish移動は未実施（sparse checkoutでui/除外）。', '対象SVG11件は2026-12-26にui/finishへ移動済み（移動台帳：docs/svg-finish-moves-44-2026-12-26.json）。');
      if (after !== before) { fs.writeFileSync(file, after); updated++; }
    }
  }
}
for (const dir of ['doc', 'docs', 'tasks', 'scripts', 'src']) sync(dir);
for (const move of moves) if (fs.existsSync(move.from) || hash(move.to) !== move.sha256) throw new Error(`Verification failed: ${move.to}`);
fs.writeFileSync(ledger, JSON.stringify({date: '2026-12-26', basis: 'User confirmed screens 43 and 44 completed and requested SVG relocation. Screen 43 was already archived. No new visual certification.', moves}, null, 2) + '\n');
console.log(JSON.stringify({moved: moves.length, referenceFilesUpdated: updated, hashVerified: moves.length}));
