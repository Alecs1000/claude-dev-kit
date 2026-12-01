// Lock file: records what the kit installed, so reruns can stay offline and idempotent.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export const LOCK_NAME = '.claude-kit.lock.json';

export function readLock(path) {
  if (!existsSync(path)) return { version: 1, entries: {} };
  try {
    const data = JSON.parse(readFileSync(path, 'utf8'));
    return { version: 1, entries: data.entries || {} };
  } catch {
    throw new Error(`${path} is not valid JSON. Fix or delete it and rerun.`);
  }
}

/** Serialize with sorted keys and no timestamps so identical installs produce identical bytes. */
export function serializeLock(lock) {
  const entries = {};
  for (const key of Object.keys(lock.entries).sort()) entries[key] = lock.entries[key];
  return JSON.stringify({ version: 1, generator: 'claude-dev-kit', entries }, null, 2) + '\n';
}

/** Write only when content changed. Returns true when the file was written. */
export function writeLock(path, lock) {
  const next = serializeLock(lock);
  if (existsSync(path) && readFileSync(path, 'utf8') === next) return false;
  writeFileSync(path, next);
  return true;
}
