#!/usr/bin/env node
// Validate every kit skill: SKILL.md exists, frontmatter has name and description,
// name matches the folder, description has no angle brackets, required sections exist.
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SECTIONS = ['## Quando usarla', '## Passaggi', '## Output atteso', '## Casi limite', '## Verifica finale'];

export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return fm;
}

export function checkSkillDir(dir, { requireSections = true } = {}) {
  const name = dir.split(/[\\/]/).pop();
  const file = join(dir, 'SKILL.md');
  if (!existsSync(file)) return [`${name}: SKILL.md mancante`];
  const text = readFileSync(file, 'utf8');
  const fm = parseFrontmatter(text);
  const errs = [];
  if (!fm) return [`${name}: frontmatter assente o non chiuso`];
  if (!fm.name) errs.push(`${name}: name mancante`);
  else if (fm.name !== name) errs.push(`${name}: name "${fm.name}" diverso dalla cartella`);
  if (!fm.description) errs.push(`${name}: description mancante`);
  else if (/[<>]/.test(fm.description)) errs.push(`${name}: description contiene parentesi angolari`);
  if (requireSections) for (const s of SECTIONS) if (!text.includes(s)) errs.push(`${name}: sezione "${s}" mancante`);
  return errs;
}

if (isMain()) {
  const base = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, 'skills');
  const dirs = readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(base, d.name));
  const errs = dirs.flatMap((d) => checkSkillDir(d, { requireSections: !process.argv[2] }));
  if (errs.length) {
    console.error(errs.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }
  console.log(`check-skills: ${dirs.length} skill valide.`);
}

// True when this file is the entry script. Compares real paths so symlinked
// locations (e.g. /var -> /private/var on macOS, linked skill folders) still match.
function isMain() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}
