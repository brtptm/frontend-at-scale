#!/usr/bin/env node
/**
 * Banned-pattern and ratchet check. See references/gates.md.
 *
 *   node ratchet-check.mjs            fail on a banned pattern or a count above the baseline
 *   node ratchet-check.mjs --update   lower baseline numbers; refuses to raise one
 *
 * Edit ROOT, BASELINE and RULES for your project.
 *   banned: the pattern must not appear outside `allow`.
 *   ratchet: old code has it; the count is stored in the baseline and may only go down.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = 'src';
const BASELINE = 'scripts/ratchet-baseline.json';
const SOURCE = /\.(ts|tsx|js|jsx)$/;
const TEST = /\.(test|spec|stories)\.[jt]sx?$/;

const RULES = [
  { id: 'ts-ignore', kind: 'banned', pattern: /@ts-(ignore|expect-error)/, why: 'Fix the type or narrow the value.' },
  { id: 'raw-html', kind: 'banned', pattern: /dangerouslySetInnerHTML/, allow: [], why: 'Render text, or sanitize in one approved file.' },
  { id: 'request-outside-api', kind: 'banned', pattern: /\bfetch\(/, skipTests: true, allow: [/^src\/core\//, /\/api\//], why: 'Requests live in core/ or a module api/ folder.' },
  { id: 'role-compare', kind: 'ratchet', pattern: /\brole\s*[!=]==\s*['"]/, skipTests: true, why: 'Check a capability, never a role.' },
  { id: 'use-effect', kind: 'ratchet', pattern: /\buseEffect\(/, skipTests: true, why: 'An effect is for the outside world; a new one needs a reason.' },
  { id: 'double-cast', kind: 'ratchet', pattern: /as unknown as/, why: 'Parse unknown data with a schema.' },
  { id: 'todo', kind: 'ratchet', pattern: /\b(TODO|FIXME|HACK)\b/, why: 'Finish the work or raise it.' },
  { id: 'inline-style', kind: 'ratchet', pattern: /style=\{\{/, skipTests: true, why: 'Use design tokens.' },
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (SOURCE.test(name)) out.push(path);
  }
  return out;
}

function count(rule, files) {
  const hits = [];
  for (const file of files) {
    const rel = relative('.', file).split('\\').join('/');
    if (rule.skipTests && TEST.test(rel)) continue;
    if (rule.allow?.some((allowed) => allowed.test(rel))) continue;
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      if (rule.pattern.test(line)) hits.push(`${rel}:${index + 1}`);
    });
  }
  return hits;
}

const update = process.argv.includes('--update');
const files = existsSync(ROOT) ? walk(ROOT) : [];
const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};
const next = { ...baseline };
const failures = [];

for (const rule of RULES) {
  const hits = count(rule, files);
  if (rule.kind === 'banned') {
    if (hits.length > 0) failures.push(`${rule.id}: banned. ${rule.why}\n  ${hits.slice(0, 10).join('\n  ')}`);
    continue;
  }
  const allowed = baseline[rule.id] ?? 0;
  if (update) {
    if (!(rule.id in baseline) || hits.length < allowed) next[rule.id] = hits.length;
    else if (hits.length > allowed) failures.push(`${rule.id}: ${hits.length} is above the baseline ${allowed}; --update never raises a number.`);
  } else if (hits.length > allowed) {
    failures.push(`${rule.id}: ${hits.length} uses, baseline ${allowed}. ${rule.why}\n  ${hits.slice(-(hits.length - allowed)).join('\n  ')}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n\n'));
  process.exit(1);
}
if (update) {
  writeFileSync(BASELINE, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`baseline written: ${BASELINE}`);
} else {
  console.log(`rules OK (${RULES.length} rules, ${files.length} files)`);
}
