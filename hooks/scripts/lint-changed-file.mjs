#!/usr/bin/env node
// PostToolUse hook: lint the file Claude just edited. Never modifies files (no --fix).
// Reads the hook payload from stdin; exits 0 when no linter applies.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

let payload = {};
try {
  payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  process.exit(0);
}
const file = payload.tool_input?.file_path;
const cwd = payload.cwd || process.cwd();
if (!file || !existsSync(file)) process.exit(0);

const ext = extname(file);
const bin = (n) => join(cwd, 'node_modules', '.bin', n);
let cmd = null;
if (['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.vue', '.svelte'].includes(ext)) {
  if (existsSync(bin('eslint'))) cmd = [bin('eslint'), [file]];
  else if (existsSync(bin('biome'))) cmd = [bin('biome'), ['lint', file]];
} else if (['.css', '.scss'].includes(ext) && existsSync(bin('stylelint'))) {
  cmd = [bin('stylelint'), [file]];
} else if (ext === '.py') {
  try {
    execFileSync(process.platform === 'win32' ? 'where' : 'which', ['ruff'], { stdio: 'ignore' });
    cmd = ['ruff', ['check', file]];
  } catch {}
}
if (!cmd) process.exit(0);

try {
  execFileSync(cmd[0], cmd[1], { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
} catch (err) {
  // Exit code 2 feeds stderr back to Claude so it can fix the lint errors itself.
  process.stderr.write(`Lint errors in ${file}:\n${err.stdout || ''}${err.stderr || ''}`);
  process.exit(2);
}
