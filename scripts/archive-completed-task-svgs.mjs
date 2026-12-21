import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Explicit completion acceptance supplied by the user on 2026-12-20.
const numbers = fs.readdirSync('tasks/finish').flatMap(name => {
  const match = /^v2-svg-align-(\d+)-.*\.md$/.exec(name);
  return match ? [match[1]] : [];
});
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const moves = fs.readdirSync('ui').filter(name => numbers.includes(name.split('-')[0]) && name.endsWith('.svg')).map(name => {
  const from = `ui/${name}`;
  let to = `ui/finish/${name}`;
  if (fs.existsSync(to)) to = `ui/finish/${name.slice(0, -4)}-received-2026-12-20.svg`;
  if (fs.existsSync(to)) throw new Error(`Destination already exists: ${to}`);
  return {from, to, sha256: hash(from)};
});
if (!moves.length) { console.log('No remaining SVGs for completed tasks.'); process.exit(0); }
for (const move of moves) fs.renameSync(move.from, move.to);
let updated = 0;
function updateReferences(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) updateReferences(file);
    else if (/\.(md|json|mjs|ts|tsx|js|css)$/.test(entry.name) && file !== path.normalize('scripts/archive-completed-task-svgs.mjs')) {
      const before = fs.readFileSync(file, 'utf8');
      let after = before;
      for (const move of moves) after = after.replaceAll(move.from, move.to);
      if (after !== before) { fs.writeFileSync(file, after); updated++; }
    }
  }
}
for (const dir of ['doc', 'docs', 'tasks', 'scripts', 'src']) updateReferences(dir);
for (const move of moves) {
  if (fs.existsSync(move.from) || hash(move.to) !== move.sha256) throw new Error(`Move verification failed: ${move.from}`);
}
fs.writeFileSync('docs/svg-finish-moves-2026-12-20.json', JSON.stringify({date: '2026-12-20', basis: 'User accepted tasks/finish Markdown tasks as completed; archive their program-reflected screen SVGs. Not a new full visual certification.', moves}, null, 2) + '\n');
console.log(JSON.stringify({moved: moves.length, byScreen: Object.fromEntries(numbers.map(n => [n, moves.filter(m => m.from.startsWith(`ui/${n}-`)).length])), preservedExistingNames: moves.filter(m => m.to.includes('-received-2026-12-20.svg')).length, referenceFilesUpdated: updated}));
