// Git helpers: fetch a single pinned commit into a temporary directory.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SHA_RE = /^[0-9a-f]{40}$/;

function git(args, cwd) {
  return execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
}

export function assertGitAvailable() {
  try {
    git(['--version']);
  } catch {
    throw new Error('git was not found on PATH. Install Git and retry.');
  }
}

/**
 * Checkout `ref` (a full commit SHA) of `url` into a fresh temp dir.
 * Uses a shallow fetch of exactly that commit; falls back to a full clone
 * for servers that refuse fetching by SHA.
 */
export function checkoutPinned(url, ref) {
  if (!SHA_RE.test(ref || '')) {
    throw new Error(`ref for ${url} must be a 40-char commit SHA, got "${ref}"`);
  }
  const dir = mkdtempSync(join(tmpdir(), 'claude-kit-'));
  try {
    git(['init', '-q'], dir);
    git(['remote', 'add', 'origin', url], dir);
    try {
      git(['fetch', '-q', '--depth', '1', 'origin', ref], dir);
    } catch {
      git(['fetch', '-q', 'origin'], dir);
    }
    git(['-c', 'advice.detachedHead=false', 'checkout', '-q', ref], dir);
    const head = git(['rev-parse', 'HEAD'], dir).trim();
    if (head !== ref) throw new Error(`checked out ${head}, expected ${ref}`);
    return dir;
  } catch (err) {
    rmSync(dir, { recursive: true, force: true });
    throw new Error(`could not fetch ${url}@${ref}: ${err.stderr || err.message}`);
  }
}
