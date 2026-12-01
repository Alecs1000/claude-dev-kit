#!/usr/bin/env node
// Regenerate docs into a temp dir and fail when the committed docs/generated differs.
// Compares text sources only (.d2, .mmd, .json, .md); rendered SVG/HTML/PDF are ignored
// because their bytes depend on renderer versions.
//
// Usage: node check.mjs [--project <dir>] [--generator <path-to-generate.mjs>]
// Exit codes: 0 up to date, 1 stale or missing, 2 usage/setup error.

import { existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const HERE = dirname(fileURLToPath(import.meta.url));
const TEXT = /\.(d2|mmd|json|md)$/;
// Ignore CRLF vs LF: Git on Windows may check committed files out with CRLF.
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

function findGenerator(explicit) {
  const candidates = [
    explicit,
    join(HERE, '..', '..', 'architecture-docs', 'scripts', 'generate.mjs'),
  ].filter(Boolean);
  return candidates.map((c) => resolve(c)).find(existsSync) || null;
}

export async function check(project, generatorPath) {
  const { generate } = await import(pathToFileURL(generatorPath).href);
  const committed = join(project, 'docs', 'generated');
  const tmp = mkdtempSync(join(tmpdir(), 'docs-fresh-'));
  try {
    generate(project, tmp);
    const fresh = readdirSync(tmp).filter((f) => TEXT.test(f)).sort();
    const old = existsSync(committed) ? readdirSync(committed).filter((f) => TEXT.test(f)).sort() : [];
    const problems = [];
    for (const f of fresh) {
      if (!old.includes(f)) problems.push(`mancante: docs/generated/${f}`);
      else if (read(join(tmp, f)) !== read(join(committed, f))) problems.push(`non aggiornato: docs/generated/${f}`);
    }
    for (const f of old) if (!fresh.includes(f)) problems.push(`obsoleto (da rimuovere): docs/generated/${f}`);
    return problems;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

async function cli() {
  const { values } = parseArgs({ options: { project: { type: 'string', default: '.' }, generator: { type: 'string' } } });
  const gen = findGenerator(values.generator);
  if (!gen) {
    console.error('docs-freshness-check: generate.mjs di architecture-docs non trovato. Usa --generator.');
    process.exit(2);
  }
  const problems = await check(resolve(values.project), gen);
  if (problems.length) {
    console.error('docs-freshness-check: la documentazione generata non e aggiornata:');
    for (const p of problems) console.error(`  - ${p}`);
    console.error('Esegui /docs (o node <architecture-docs>/scripts/generate.mjs) e committa il risultato.');
    process.exit(1);
  }
  console.log('docs-freshness-check: documentazione generata aggiornata.');
}

if (isMain()) cli();

// True when this file is the entry script. Compares real paths so symlinked
// locations (e.g. /var -> /private/var on macOS, linked skill folders) still match.
function isMain() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}
