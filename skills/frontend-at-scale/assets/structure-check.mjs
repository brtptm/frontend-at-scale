#!/usr/bin/env node
/**
 * Folder-shape check for the layout in references/structure.md.
 *
 *   node structure-check.mjs [src]
 *
 * Checks, for every module under <src>/modules:
 *   - the module folder is kebab-case and not named for a role;
 *   - it has an index.ts, and only the fixed segments;
 *   - pages/: every entry is a <Name>Page/ folder holding <Name>Page.tsx and index.ts;
 *   - components/: no loose files; each component folder holds <Name>.tsx and index.ts,
 *     at most one group level, and no folder inside a component folder;
 *   - no banned file names, no `export *`, no file over the line limit, no folder over
 *     the entry limit, no path deeper than the depth limit.
 * Edit the constants for your project. Exit code 1 lists every violation.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const SRC = process.argv[2] ?? 'src';
const SEGMENTS = new Set(['pages', 'components', 'model', 'api', 'hooks', 'test']);
const ROLE_WORDS = ['admin', 'superadmin', 'staff', 'owner'];
const BANNED_FILES = /^(utils|helpers|misc|common|types)\.(ts|tsx)$|^extra-/;
const MAX_LINES = 250;
const MAX_ENTRIES = 30;
const MAX_DEPTH = 5; // folders under <src>, e.g. modules/x/components/group/Name
const SOURCE = /\.(ts|tsx)$/;
const SIDE_FILE = /\.(test|spec|stories)\.tsx?$/;

const problems = [];
const report = (path, message) => problems.push(`${relative('.', path) || path}: ${message}`);
const entries = (dir) => readdirSync(dir).filter((name) => !name.startsWith('.'));
const isDir = (path) => statSync(path).isDirectory();
const isPascal = (name) => /^[A-Z][A-Za-z0-9]*$/.test(name);
const isKebab = (name) => /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name);

function checkFiles(dir, depth) {
  const names = entries(dir);
  if (names.length > MAX_ENTRIES) report(dir, `${names.length} entries, limit ${MAX_ENTRIES}: group or split`);
  if (depth > MAX_DEPTH) report(dir, `${depth} folders deep, limit ${MAX_DEPTH}: the boundary is wrong, split the module`);
  for (const name of names) {
    const path = join(dir, name);
    if (isDir(path)) {
      checkFiles(path, depth + 1);
      continue;
    }
    if (!SOURCE.test(name)) continue;
    if (BANNED_FILES.test(name)) report(path, 'name the file for what it holds');
    const text = readFileSync(path, 'utf8');
    const lines = text.split('\n').length;
    if (lines > MAX_LINES) report(path, `${lines} lines, limit ${MAX_LINES}`);
    if (/^\s*export \* from/m.test(text)) report(path, '`export *`: list the exports by name');
  }
}

function checkComponentFolder(dir) {
  const name = dir.split('/').pop();
  const names = entries(dir);
  if (!names.includes('index.ts')) report(dir, 'component folder without index.ts');
  if (!names.includes(`${name}.tsx`)) report(dir, `expected ${name}.tsx`);
  for (const child of names) if (isDir(join(dir, child))) report(join(dir, child), 'no folder inside a component folder');
}

function checkComponents(dir) {
  for (const name of entries(dir)) {
    const path = join(dir, name);
    if (!isDir(path)) {
      report(path, 'loose file in components/: one folder per component');
    } else if (isPascal(name)) {
      checkComponentFolder(path);
    } else if (isKebab(name)) {
      for (const inner of entries(path)) {
        const innerPath = join(path, inner);
        if (!isDir(innerPath)) report(innerPath, inner === 'index.ts' ? 'no group-level index.ts' : 'loose file in a group: one folder per component');
        else if (isPascal(inner)) checkComponentFolder(innerPath);
        else report(innerPath, 'a group inside a group: split the module instead');
      }
    } else {
      report(path, 'component folders are PascalCase, group folders kebab-case');
    }
  }
}

function checkPages(dir) {
  for (const name of entries(dir)) {
    const path = join(dir, name);
    if (!isDir(path)) {
      report(path, 'loose file in pages/: one folder per page');
      continue;
    }
    if (!/^[A-Z][A-Za-z0-9]*Page$/.test(name)) report(path, 'page folders are named <Name>Page');
    const names = entries(path);
    if (!names.includes(`${name}.tsx`)) report(path, `expected ${name}.tsx`);
    if (!names.includes('index.ts')) report(path, 'page folder without index.ts');
    for (const file of names) {
      const known = file === `${name}.tsx` || file === 'index.ts' || (file.startsWith(`${name}`) && SIDE_FILE.test(file)) || SIDE_FILE.test(file);
      if (!known) report(join(path, file), 'only the page, its tests and stories, and index.ts live in a page folder');
    }
  }
}

const modulesDir = join(SRC, 'modules');
if (!existsSync(modulesDir)) {
  console.error(`no ${modulesDir} folder`);
  process.exit(2);
}
for (const moduleName of entries(modulesDir)) {
  const moduleDir = join(modulesDir, moduleName);
  if (!isDir(moduleDir)) {
    report(moduleDir, 'loose file in modules/');
    continue;
  }
  if (!isKebab(moduleName)) report(moduleDir, 'module folders are kebab-case');
  const first = moduleName.split('-')[0];
  if (ROLE_WORDS.includes(first)) report(moduleDir, `named for a role ("${first}"): name the module for the feature`);
  if (!existsSync(join(moduleDir, 'index.ts'))) report(moduleDir, 'module without index.ts');
  for (const name of entries(moduleDir)) {
    const path = join(moduleDir, name);
    if (!isDir(path)) continue;
    if (!SEGMENTS.has(name)) report(path, `unknown segment: use ${[...SEGMENTS].join(', ')}`);
    if (name === 'components') checkComponents(path);
    if (name === 'pages') checkPages(path);
  }
  checkFiles(moduleDir, 2);
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} structure problem(s)`);
  process.exit(1);
}
console.log('structure OK');
