import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createExternalSvgChecks} from './lib/external-svg-storage.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const repo = path.resolve(root);
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rei-external-svg-'));
try {
  const skipped = [];
  const check = createExternalSvgChecks(temp, file => skipped.push(file));
  assert.equal(check.referenceAvailableOrExternal('ui/finish/missing.svg'), true);
  assert.deepEqual(check.archiveDirectoryEntries('ui/finish'), []);
  check.assertArchiveHash('ui/finish/missing.svg', 'not-checked');
  for (const target of ['ui/missing.svg','tasks/finish/missing.md','ui/finish-other/missing.svg','ui/finish/../missing.svg']) {
    assert.equal(check.referenceAvailableOrExternal(target), false, target);
    assert.throws(() => check.assertArchiveHash(target, 'missing'), {code:'ENOENT'});
  }
  assert.throws(() => check.archiveDirectoryEntries('ui/missing'), {code:'ENOENT'});
  fs.mkdirSync(path.join(temp, 'ui/finish'), {recursive:true});
  fs.writeFileSync(path.join(temp, 'ui/finish/restored.svg'), '<svg/>');
  const before = skipped.length;
  check.assertArchiveHash('ui/finish/restored.svg', crypto.createHash('sha256').update('<svg/>').digest('hex'));
  assert.throws(() => check.assertArchiveHash('ui/finish/restored.svg', 'wrong'), {code:'ERR_ASSERTION'});
  assert.equal(skipped.length, before, 'restored originals must be checked');
  assert.deepEqual(check.archiveDirectoryEntries('ui/finish'), ['restored.svg']);

  // Model an absent archive without moving or deleting any real user originals.
  const preload = path.join(temp, 'missing-archive.cjs');
  fs.writeFileSync(preload, `
const fs=require('node:fs'),path=require('node:path'),{syncBuiltinESMExports}=require('node:module');
const base=path.resolve(${JSON.stringify(repo)},'ui/finish');
const archived=f=>{if(f instanceof URL)f=require('node:url').fileURLToPath(f);if(typeof f!=='string')return false;const p=path.resolve(f);return p===base||p.startsWith(base+path.sep)};
const exists=fs.existsSync,read=fs.readFileSync,dir=fs.readdirSync;
fs.existsSync=f=>archived(f)?false:exists(f);
const missing=f=>Object.assign(new Error('simulated external storage: '+f),{code:'ENOENT'});
fs.readFileSync=(f,...args)=>{if(archived(f))throw missing(f);return read(f,...args)};
fs.readdirSync=(f,...args)=>{if(archived(f))throw missing(f);return dir(f,...args)};
syncBuiltinESMExports();
`);
  for (const args of [
    ['scripts/check-current-docs.mjs'],
    ['scripts/check-latest-ui-comparison.mjs'],
    ['scripts/check-screen-list.mjs'],
    ['scripts/check-svg-storage-26-41.mjs'],
    ['scripts/check-svg-recheck-records.mjs','42','43','44'],
  ]) {
    const result=spawnSync(process.execPath, ['--require',preload,...args], {cwd:repo, encoding:'utf8'});
    assert.equal(result.status, 0, args.join(' ')+'\n'+result.stdout+result.stderr);
    assert.match(result.stdout, /SKIP:.*ui\/finish/);
    console.log('PASS absent archive: '+args.join(' '));
  }
  // Generator verification in isolation: all tracked Markdown/JSON and SVGs stay untouched.
  const fixture=path.join(temp,'generator');fs.mkdirSync(fixture);
  for(const dir of ['scripts','doc','docs','src/app/v2'])fs.cpSync(path.join(repo,dir),path.join(fixture,dir),{recursive:true,filter:source=>fs.statSync(source).isDirectory()||/\.(mjs|json|md|tsx)$/.test(source)});
  fs.mkdirSync(path.join(fixture,'ui'));
  // Hide only archive paths in this second repository too.
  const fixturePreload=path.join(temp,'generator-missing.cjs');
  fs.writeFileSync(fixturePreload,fs.readFileSync(preload,'utf8').replace(JSON.stringify(repo),JSON.stringify(fixture)));
  execFileSync(process.execPath,['--require',fixturePreload,'scripts/write-screen-list.mjs'],{cwd:fixture,stdio:'pipe'});
  const generated=JSON.parse(fs.readFileSync(path.join(fixture,'docs/screen-list.json'),'utf8'));
  const original=JSON.parse(fs.readFileSync(path.join(repo,'docs/screen-list.json'),'utf8'));
  for(const screen of original.screens){
    const row=generated.screens.find(r=>r.route===screen.route);
    for(const key of ['svg','mobile','variants','newer'])assert.deepEqual(row[key],screen[key],screen.route+' '+key+' links preserved');
  }
  console.log('PASS external SVG storage: missing archives skipped; other missing files fail; restored hashes checked; generator links preserved.');
} finally {
  if(!path.basename(temp).startsWith('rei-external-svg-') || path.dirname(temp)!==os.tmpdir())throw Error('Unexpected temporary path');
  fs.rmSync(temp,{recursive:true,force:true});
}
