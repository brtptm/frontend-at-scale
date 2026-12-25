#!/usr/bin/env node
/**
 * Gzip budget for an entry and everything it imports statically. See references/performance.md.
 * Needs `build.manifest: true` in the Vite config.
 *
 *   node bundle-budget.mjs                         first load of the HTML entry
 *   node bundle-budget.mjs --entry src/app/Shell.tsx --limit 200 --label "signed-in shell"
 *
 * Dynamic imports are not followed: they are the lazy chunks the budget is meant to keep out.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

const DIST = option('dist', 'dist');
const LIMIT_KB = Number(option('limit', '190'));
const ENTRY = option('entry', null);
const LABEL = option('label', 'first load');

const manifestPath = [join(DIST, '.vite/manifest.json'), join(DIST, 'manifest.json')].find(existsSync);
if (!manifestPath) {
  console.error(`no Vite manifest under ${DIST}: set build.manifest to true and build first`);
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const startKey = ENTRY ?? Object.keys(manifest).find((key) => manifest[key].isEntry);
if (!startKey || !manifest[startKey]) {
  console.error(`entry not found in the manifest: ${ENTRY ?? '(no isEntry chunk)'}`);
  process.exit(2);
}

const seen = new Set();
const assets = new Set();
(function follow(key) {
  if (seen.has(key)) return;
  seen.add(key);
  const chunk = manifest[key];
  if (!chunk) return;
  assets.add(chunk.file);
  for (const css of chunk.css ?? []) assets.add(css);
  for (const next of chunk.imports ?? []) follow(next);
})(startKey);

const sizes = [...assets]
  .map((file) => ({ file, bytes: gzipSync(readFileSync(join(DIST, file))).length }))
  .sort((a, b) => b.bytes - a.bytes);
const totalKb = sizes.reduce((sum, item) => sum + item.bytes, 0) / 1024;

for (const item of sizes.slice(0, 8)) console.log(`${(item.bytes / 1024).toFixed(1).padStart(8)} KB  ${item.file}`);
console.log(`${LABEL}: ${totalKb.toFixed(2)} KB gzip in ${sizes.length} files (limit ${LIMIT_KB} KB)`);
if (totalKb > LIMIT_KB) {
  console.error(`over budget by ${(totalKb - LIMIT_KB).toFixed(2)} KB`);
  process.exit(1);
}
