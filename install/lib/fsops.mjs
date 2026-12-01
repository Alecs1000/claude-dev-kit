// File system helpers: deterministic tree hashing, copy, backup.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

const IGNORED = new Set(['.git', '.DS_Store', 'node_modules']);

/** List files under dir (relative POSIX paths, sorted), skipping VCS metadata. */
export function listFiles(dir) {
  const out = [];
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      if (IGNORED.has(entry.name)) continue;
      const full = join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out.push(relative(dir, full).split(sep).join('/'));
    }
  };
  walk(dir);
  return out.sort();
}

/** Content hash of a file or directory tree. Returns null when the path does not exist. */
export function hashPath(path) {
  if (!existsSync(path)) return null;
  const h = createHash('sha256');
  if (statSync(path).isFile()) {
    h.update(readFileSync(path));
    return h.digest('hex');
  }
  for (const rel of listFiles(path)) {
    h.update(rel);
    h.update('\0');
    h.update(readFileSync(join(path, rel)));
    h.update('\0');
  }
  return h.digest('hex');
}

/** Replace dest with a copy of src (file or directory), skipping VCS metadata. */
export function replaceWithCopy(src, dest) {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest, {
    recursive: true,
    filter: (p) => !p.split(sep).some((part) => IGNORED.has(part)),
  });
}

/** Move-free backup: copy dest into backupRoot/relName before it gets overwritten. */
export function backup(dest, backupRoot, relName) {
  if (!existsSync(dest)) return null;
  const target = join(backupRoot, relName);
  mkdirSync(dirname(target), { recursive: true });
  cpSync(dest, target, { recursive: true });
  return target;
}
