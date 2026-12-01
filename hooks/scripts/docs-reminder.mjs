#!/usr/bin/env node
// Stop hook: remind to regenerate docs when source or schema changed but docs/generated did not.
// Read-only: inspects `git status`, prints a reminder, never blocks and never edits files.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

let cwd = process.cwd();
try {
  cwd = JSON.parse(readFileSync(0, 'utf8') || '{}').cwd || cwd;
} catch {}

let status = '';
try {
  status = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
} catch {
  process.exit(0);
}
const files = status.split('\n').map((l) => l.slice(3).trim()).filter(Boolean);
const sourceChanged = files.some((f) => /^(src|app|pages|components|lib|hooks|utils|server|services|features|modules|db|database)\/|schema\.(prisma|sql)$|migrations\//.test(f));
const docsChanged = files.some((f) => f.startsWith('docs/generated/'));
if (sourceChanged && !docsChanged) {
  console.log(JSON.stringify({ systemMessage: 'Sono cambiati file in src/ o nello schema: ricordati di eseguire /docs per rigenerare docs/generated/.' }));
}
