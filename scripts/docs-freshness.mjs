#!/usr/bin/env node
// Kit entry point for the docs-freshness-check skill.
// Usage: node scripts/docs-freshness.mjs [--project <dir>]
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { check } from '../skills/docs-freshness-check/scripts/check.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { values } = parseArgs({ options: { project: { type: 'string', default: '.' } } });
const problems = await check(resolve(values.project), join(ROOT, 'skills', 'architecture-docs', 'scripts', 'generate.mjs'));
if (problems.length) {
  console.error('docs-freshness: documentazione generata non aggiornata:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('docs-freshness: documentazione generata aggiornata.');
