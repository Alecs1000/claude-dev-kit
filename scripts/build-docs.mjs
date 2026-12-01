#!/usr/bin/env node
// Kit entry point: generate architecture sources and assemble HTML/PDF for a project.
// Delegates to the architecture-docs skill scripts so the logic lives in one place.
// Usage: node scripts/build-docs.mjs [--project <dir>] [--require-pdf]
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { generate } from '../skills/architecture-docs/scripts/generate.mjs';
import { build } from '../skills/architecture-docs/scripts/build-docs.mjs';

const { values } = parseArgs({
  options: { project: { type: 'string', default: '.' }, 'require-pdf': { type: 'boolean', default: false } },
});
const project = resolve(values.project);
try {
  const res = generate(project, join(project, 'docs', 'generated'));
  console.log(`build-docs: generati ${res.files.join(', ')}`);
  for (const line of build(project, { requirePdf: values['require-pdf'] })) console.log(`build-docs: ${line}`);
} catch (err) {
  console.error(`build-docs: errore: ${err.message}`);
  process.exit(1);
}
