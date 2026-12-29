import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ledger = 'docs/svg-finish-moves-45-48-2026-12-29.json';
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const names = fs.readdirSync('ui').filter(name => /^(?:45-|46-|47-|48-|購入時の条件（新設）-).*\.svg$/.test(name));
const moves = names.map(name => ({ from: `ui/${name}`, to: `ui/finish/${name}`, sha256: hash(`ui/${name}`) }));
if (moves.length !== 72) throw new Error(`Expected 72 SVGs, found ${moves.length}`);
for (const move of moves) if (fs.existsSync(move.to)) throw new Error(`Destination exists: ${move.to}`);
fs.mkdirSync('ui/finish', { recursive: true });
for (const move of moves) fs.renameSync(move.from, move.to);
let updated = 0;
function sync(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) sync(file);
    else if (/\.(md|json|mjs|ts|tsx|js|css|csv|html)$/.test(entry.name) && !entry.name.startsWith('archive-')) {
      const before = fs.readFileSync(file, 'utf8');
      let after = before;
      for (const move of moves) after = after.replaceAll(move.from, move.to);
      after = after.replace(/ui\/(45|46|47|48)-\*\.svg/g, 'ui/finish/$1-*.svg')
        .replaceAll('ui/購入時の条件（新設）-*.svg', 'ui/finish/購入時の条件（新設）-*.svg')
        .replace(/対象SVG(38|1|32)件の `ui\/finish\/` 移動は、現在のsparse checkoutで `ui\/` を除外しているため未実施(?:であり)?/g,
          '対象SVG$1件は2026-12-29に `ui/finish/` へ移動済み（移動台帳：docs/svg-finish-moves-45-48-2026-12-29.json）');
      if (after !== before) { fs.writeFileSync(file, after); updated++; }
    }
  }
}
for (const dir of ['doc', 'docs', 'tasks', 'scripts', 'src']) sync(dir);
for (const move of moves) if (fs.existsSync(move.from) || hash(move.to) !== move.sha256) throw new Error(`Verification failed: ${move.to}`);
fs.writeFileSync(ledger, JSON.stringify({ date: '2026-12-29', basis: 'User requested storage relocation for screens 45 through 48. No new visual certification. Google Drive transfer is performed later by the owner.', moves }, null, 2) + '\n');
console.log(JSON.stringify({ moved: moves.length, referenceFilesUpdated: updated, hashVerified: moves.length }));
