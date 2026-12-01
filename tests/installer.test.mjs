// Offline tests for installer building blocks and the skill linter.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { hashPath, replaceWithCopy, backup } from '../install/lib/fsops.mjs';
import { readLock, serializeLock } from '../install/lib/lock.mjs';
import { loadManifest } from '../install/lib/manifest.mjs';
import { checkSkillDir } from '../scripts/check-skills.mjs';
import { main } from '../install/install.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-test-'));

test('manifest is valid and every git entry is pinned to a SHA', () => {
  const m = loadManifest(new URL('../skills.manifest.json', import.meta.url));
  for (const s of m.skills.filter((s) => s.source.type === 'git')) assert.match(s.ref, /^[0-9a-f]{40}$/);
});

test('manifest rejects branch refs', () => {
  const dir = tmp();
  const p = join(dir, 'm.json');
  writeFileSync(p, JSON.stringify({ skills: [{ name: 'x', source: { type: 'git', url: 'u', path: '.' }, ref: 'main', license: 'MIT', install_scope: 'user' }] }));
  assert.throws(() => loadManifest(p), /commit SHA/);
  rmSync(dir, { recursive: true });
});

test('hashPath is stable and content-sensitive; copy and backup work', () => {
  const dir = tmp();
  mkdirSync(join(dir, 'a/sub'), { recursive: true });
  writeFileSync(join(dir, 'a/sub/f.txt'), 'one');
  const h1 = hashPath(join(dir, 'a'));
  replaceWithCopy(join(dir, 'a'), join(dir, 'b'));
  assert.equal(hashPath(join(dir, 'b')), h1);
  writeFileSync(join(dir, 'b/sub/f.txt'), 'two');
  assert.notEqual(hashPath(join(dir, 'b')), h1);
  backup(join(dir, 'b'), join(dir, 'bk'), 'skills/b');
  assert.equal(hashPath(join(dir, 'bk/skills/b')), hashPath(join(dir, 'b')));
  assert.equal(hashPath(join(dir, 'missing')), null);
  rmSync(dir, { recursive: true });
});

test('lock serialization is deterministic', () => {
  const a = serializeLock({ entries: { b: { ref: '1' }, a: { ref: '2' } } });
  const b = serializeLock({ entries: { a: { ref: '2' }, b: { ref: '1' } } });
  assert.equal(a, b);
  assert.deepEqual(readLock(join(tmp(), 'none.json')).entries, {});
});

test('kit skills pass the linter', () => {
  for (const name of ['architecture-docs', 'new-crud', 'figma-to-component', 'design-tokens-sync', 'docs-freshness-check', 'release']) {
    assert.deepEqual(checkSkillDir(fileURLToPath(new URL(`../skills/${name}`, import.meta.url))), []);
  }
});

test('installing kit-only skills is idempotent and keeps local edits without --update', async () => {
  const home = tmp();
  const log = console.log;
  console.log = () => {};
  try {
    await main(['--home', home, '--only', 'release,docs-freshness-check']);
    const skill = join(home, '.claude/skills/release');
    const first = hashPath(join(home, '.claude'));
    await main(['--home', home, '--only', 'release,docs-freshness-check']);
    assert.equal(hashPath(join(home, '.claude')), first, 'second run must not change anything');
    writeFileSync(join(skill, 'SKILL.md'), 'local edit');
    await main(['--home', home, '--only', 'release']);
    assert.equal(hashPath(join(skill, 'SKILL.md')) !== null, true);
    assert.match((await import('node:fs')).readFileSync(join(skill, 'SKILL.md'), 'utf8'), /local edit/);
    await main(['--home', home, '--only', 'release', '--update']);
    assert.doesNotMatch((await import('node:fs')).readFileSync(join(skill, 'SKILL.md'), 'utf8'), /local edit/);
  } finally {
    console.log = log;
    rmSync(home, { recursive: true });
  }
});
