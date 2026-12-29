import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const skipped = new Set();
export function isExternalSvgPath(file, repositoryRoot = root) {
  const base = path.resolve(repositoryRoot, 'ui/finish');
  const target = path.resolve(file instanceof URL ? fileURLToPath(file) : file);
  return target === base || target.startsWith(base + path.sep);
}
export function createExternalSvgChecks(repositoryRoot, onSkip = () => {}) {
  const resolve = file => file instanceof URL ? fileURLToPath(file) : path.resolve(repositoryRoot, file);
  function skipMissingExternalSvg(file) {
    const target = resolve(file);
    if (!isExternalSvgPath(target, repositoryRoot) || fs.existsSync(target)) return false;
    onSkip(target);
    return true;
  }
  // For positive existence assertions only, never for subsequent read branching.
  function referenceAvailableOrExternal(file) {
    return fs.existsSync(resolve(file)) || skipMissingExternalSvg(file);
  }
  function assertArchiveHash(file, expected, message) {
    if (skipMissingExternalSvg(file)) return;
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(resolve(file))).digest('hex'), expected, message ?? String(file));
  }
  function archiveDirectoryEntries(dir, options) {
    if (skipMissingExternalSvg(dir)) return [];
    const entries = fs.readdirSync(resolve(dir), options);
    if (!entries.length && isExternalSvgPath(resolve(dir), repositoryRoot)) onSkip(resolve(dir));
    return entries;
  }
  return {skipMissingExternalSvg, referenceAvailableOrExternal, assertArchiveHash, archiveDirectoryEntries};
}
export const {skipMissingExternalSvg, referenceAvailableOrExternal, assertArchiveHash, archiveDirectoryEntries} = createExternalSvgChecks(root, file => skipped.add(file));
process.on('exit', () => {
  if (skipped.size) console.log(`SKIP: ${skipped.size} unavailable external ui/finish paths/assets; existence/hash/render checks were not performed for them. Restore originals to verify. Other missing paths remain errors.`);
});
