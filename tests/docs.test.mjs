// Tests for architecture-docs (generator, build, PDF), docs-freshness-check and the example hooks.
// PDF tests run when a PDF engine (Typst or a Chromium-based browser) is available, and are
// mandatory when REQUIRE_PDF=1 (set in CI on runners that ship Chrome).
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { detectStack, generate, graphToMermaid, parsePrisma, parseSql, readAliases, resolveJsImport, sourceRoots } from '../skills/architecture-docs/scripts/generate.mjs';
import { aspectRatio, build, findBrowser, run, which } from '../skills/architecture-docs/scripts/build-docs.mjs';
import { check } from '../skills/docs-freshness-check/scripts/check.mjs';

const KIT = fileURLToPath(new URL('..', import.meta.url));
const SAMPLE = join(KIT, 'tests', 'fixtures', 'sample-project');
const GENERATOR = join(KIT, 'skills', 'architecture-docs', 'scripts', 'generate.mjs');
const tmp = () => mkdtempSync(join(tmpdir(), 'kit-docs-'));
const write = (root, rel, text) => {
  mkdirSync(join(root, rel, '..'), { recursive: true });
  writeFileSync(join(root, rel), text);
};

/** A Next.js-style project: app/, components/, lib/ at the root, "@/" alias, db/schema.sql. */
function nextFixture() {
  const root = tmp();
  write(root, 'package.json', JSON.stringify({ name: 'next-fixture', dependencies: { next: '15.0.0', react: '19.0.0' } }));
  write(root, 'tsconfig.json', '{\n  // comment\n  "compilerOptions": { "paths": { "@/*": ["./*"] }, },\n}\n');
  write(root, 'app/page.tsx', 'import { Form } from "@/components/Form";\nexport default Form;\n');
  write(root, 'components/Form.tsx', 'import { save } from "@/lib/db";\nexport const Form = () => save;\n');
  write(root, 'lib/db.ts', 'export const save = 1;\n');
  write(root, 'lib/db.test.ts', 'import { save } from "./db";\n');
  write(root, 'db/schema.sql', 'create table if not exists users (\n  id uuid primary key,\n  email text unique not null\n);\n\ncreate table posts (\n  id bigserial primary key,\n  user_id uuid references users(id),\n  title text\n);\n');
  return root;
}

// ---------- parsers and resolution ----------

test('parsePrisma reads models, keys and relations', () => {
  const er = parsePrisma(readFileSync(join(SAMPLE, 'prisma', 'schema.prisma'), 'utf8'));
  assert.deepEqual(er.entities.map((e) => e.name).sort(), ['Order', 'OrderItem', 'Product']);
  const product = er.entities.find((e) => e.name === 'Product');
  assert.deepEqual(product.fields.find((f) => f.name === 'sku'), { name: 'sku', type: 'String', tags: 'UK' });
  assert.ok(!product.fields.some((f) => f.name === 'items'), 'relation lists are not columns');
  assert.deepEqual(er.relations.sort(), [['Order', 'OrderItem', 'order'], ['Product', 'OrderItem', 'product']]);
});

test('parsePrisma tolerates CRLF line endings', () => {
  const text = readFileSync(join(SAMPLE, 'prisma', 'schema.prisma'), 'utf8').replace(/\n/g, '\r\n');
  assert.equal(parsePrisma(text).entities.length, 3);
});

test('parseSql handles lowercase DDL, IF NOT EXISTS, inline and table-level foreign keys', () => {
  const er = parseSql(
    'create table if not exists a (\n id int primary key,\n code text unique\n);\n' +
      'CREATE TABLE "b" (\n id int PRIMARY KEY,\n a_id int REFERENCES a(id),\n other int,\n FOREIGN KEY (other) REFERENCES a(id)\n);\n',
  );
  assert.deepEqual(er.entities.map((e) => e.name), ['a', 'b']);
  assert.equal(er.entities[0].fields.find((f) => f.name === 'code').tags, 'UK');
  assert.deepEqual(er.relations.sort(), [['a', 'b', 'a_id'], ['a', 'b', 'other']]);
});

test('tsconfig aliases with comments and trailing commas resolve to files', () => {
  const root = nextFixture();
  try {
    const aliases = readAliases(root);
    assert.equal(aliases[0].prefix, '@/');
    const files = new Set([join(root, 'lib/db.ts')]);
    assert.equal(resolveJsImport(join(root, 'app/page.tsx'), '@/lib/db', files, aliases), join(root, 'lib/db.ts'));
    assert.equal(resolveJsImport(join(root, 'app/page.tsx'), 'react', files, aliases), null);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('relative .js imports resolve to .ts sources', () => {
  const files = new Set([join(SAMPLE, 'src/lib/db.ts')]);
  assert.equal(resolveJsImport(join(SAMPLE, 'src/products/service.ts'), '../lib/db.js', files), join(SAMPLE, 'src/lib/db.ts'));
});

test('sourceRoots prefers src/, otherwise every conventional top-level folder', () => {
  assert.deepEqual(sourceRoots(SAMPLE), [join(SAMPLE, 'src')]);
  const root = nextFixture();
  try {
    assert.deepEqual(sourceRoots(root), ['app', 'components', 'lib'].map((d) => join(root, d)));
  } finally {
    rmSync(root, { recursive: true });
  }
});

// ---------- generate ----------

test('generate on a Next.js-style project covers all roots, aliases and db/schema.sql', () => {
  const root = nextFixture();
  try {
    const out = join(root, 'docs/generated');
    const res = generate(root, out);
    assert.deepEqual(res.stack, detectStack(root));
    assert.equal(res.stack.schema, 'sql');
    const deps = JSON.parse(readFileSync(join(out, 'dependencies.json'), 'utf8'));
    assert.deepEqual(deps.edges, [
      ['app/page.tsx', 'components/Form.tsx'],
      ['components/Form.tsx', 'lib/db.ts'],
    ]);
    assert.ok(!deps.nodes.includes('lib/db.test.ts'), 'test files are excluded');
    const er = readFileSync(join(out, 'er.mmd'), 'utf8');
    assert.match(er, /users \|\|--o\{ posts : "user_id"/);
    assert.match(readFileSync(join(out, 'architecture.d2'), 'utf8'), /components: "components"/);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('generate detects Python without packaging files', () => {
  const root = tmp();
  try {
    write(root, 'scripts/main.py', 'import helpers\n');
    write(root, 'helpers.py', 'X = 1\n');
    const res = generate(root, join(root, 'docs/generated'));
    assert.deepEqual(res.stack.languages, ['python']);
    assert.ok(['builtin-python', 'pydeps'].includes(res.stack.dependencyTool));
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('generate is idempotent and removes stale text outputs only', () => {
  const root = nextFixture();
  try {
    const out = join(root, 'docs/generated');
    generate(root, out);
    const snapshot = () => Object.fromEntries(readdirSync(out).sort().map((f) => [f, readFileSync(join(out, f), 'utf8')]));
    const first = snapshot();
    write(out, 'old.mmd', 'stale');
    write(out, 'architecture.pdf', '%PDF-keep');
    generate(root, out);
    const second = snapshot();
    assert.equal(second['old.mmd'], undefined, 'stale generated source removed');
    assert.equal(second['architecture.pdf'], '%PDF-keep', 'rendered output untouched');
    delete second['architecture.pdf'];
    assert.deepEqual(second, first);
  } finally {
    rmSync(root, { recursive: true });
  }
});

// ---------- docs-freshness-check ----------

test('freshness check: up to date, stale, missing, obsolete, and CRLF-tolerant', async () => {
  const root = nextFixture();
  try {
    const out = join(root, 'docs/generated');
    assert.deepEqual((await check(root, GENERATOR)).sort(), [
      'mancante: docs/generated/README.md',
      'mancante: docs/generated/architecture.d2',
      'mancante: docs/generated/dependencies.json',
      'mancante: docs/generated/dependencies.mmd',
      'mancante: docs/generated/er.mmd',
      'mancante: docs/generated/stack.json',
    ]);
    generate(root, out);
    assert.deepEqual(await check(root, GENERATOR), []);

    for (const f of readdirSync(out)) writeFileSync(join(out, f), readFileSync(join(out, f), 'utf8').replace(/\n/g, '\r\n'));
    assert.deepEqual(await check(root, GENERATOR), [], 'CRLF checkout is not a change');

    write(root, 'lib/extra.ts', 'import { save } from "./db";\n');
    write(out, 'leftover.mmd', 'x');
    const problems = await check(root, GENERATOR);
    assert.ok(problems.includes('non aggiornato: docs/generated/dependencies.mmd'));
    assert.ok(problems.includes('obsoleto (da rimuovere): docs/generated/leftover.mmd'));
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('freshness CLI exits 0, 1 and 2', () => {
  const cli = join(KIT, 'skills', 'docs-freshness-check', 'scripts', 'check.mjs');
  assert.equal(spawnSync(process.execPath, [cli, '--project', SAMPLE]).status, 0);
  const root = nextFixture();
  try {
    assert.equal(spawnSync(process.execPath, [cli, '--project', root]).status, 1);
    // A copy of check.mjs with no architecture-docs sibling cannot find the generator.
    write(root, 'lonely/check.mjs', readFileSync(cli, 'utf8'));
    assert.equal(spawnSync(process.execPath, [join(root, 'lonely/check.mjs'), '--project', root]).status, 2);
  } finally {
    rmSync(root, { recursive: true });
  }
});

// ---------- build-docs and PDF ----------

const pdfEngine = which('typst', '.') || findBrowser();
const requirePdf = process.env.REQUIRE_PDF === '1';

test('build writes HTML and Typst sources and embeds every diagram', () => {
  const root = nextFixture();
  try {
    generate(root, join(root, 'docs/generated'));
    build(root);
    const html = readFileSync(join(root, 'docs/generated/architecture.html'), 'utf8');
    for (const title of ['Architettura di sistema', 'Grafo delle dipendenze', 'Diagramma ER']) assert.ok(html.includes(title), title);
    assert.ok(!html.includes('<script'), 'no remote or inline scripts');
    assert.ok(existsSync(join(root, 'docs/generated/architecture.typ')));
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('build --require-pdf fails clearly when no engine is available', { skip: pdfEngine ? 'a PDF engine is installed' : false }, () => {
  const root = nextFixture();
  try {
    generate(root, join(root, 'docs/generated'));
    assert.throws(() => build(root, { requirePdf: true }), /PDF richiesto/);
  } finally {
    rmSync(root, { recursive: true });
  }
});

function assertPdf(root, log) {
  const pdf = readFileSync(join(root, 'docs/generated/architecture.pdf'));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-', log.join('\n'));
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.ok(pages >= 3, `expected one page per diagram, got ${pages}`);
}

test('build produces a valid multi-page PDF (default engine)', { skip: !pdfEngine && !requirePdf ? 'no Typst or Chromium-based browser found' : false }, () => {
  const root = tmp();
  try {
    cpSync(SAMPLE, root, { recursive: true });
    assertPdf(root, build(root, { requirePdf: true }));
  } finally {
    rmSync(root, { recursive: true });
  }
});

const hasBrowser = Boolean(findBrowser());
const hasTypst = Boolean(which('typst', '.'));

test('PDF through a Chromium-based browser', { skip: !hasBrowser && !requirePdf ? 'no Chromium-based browser found' : false }, () => {
  const root = tmp();
  try {
    cpSync(SAMPLE, root, { recursive: true });
    const log = build(root, { requirePdf: true, engine: 'browser' });
    assert.ok(log.some((l) => l.includes('PDF creato con browser')), log.join('\n'));
    assertPdf(root, log);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('PDF through Typst', { skip: !hasTypst && process.env.REQUIRE_TYPST !== '1' ? 'typst not installed' : false }, () => {
  const root = tmp();
  try {
    cpSync(SAMPLE, root, { recursive: true });
    const log = build(root, { requirePdf: true, engine: 'typst' });
    assert.ok(log.some((l) => l.includes('PDF creato con typst')), log.join('\n'));
    assertPdf(root, log);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('unknown PDF engine is rejected', () => {
  assert.throws(() => build(SAMPLE, { engine: 'word' }), /motore PDF sconosciuto/);
});

// ---------- example hooks ----------

const HOOKS = join(KIT, 'hooks', 'scripts');
const runHook = (name, payload) => spawnSync(process.execPath, [join(HOOKS, name)], { input: JSON.stringify(payload), encoding: 'utf8' });

test('lint hook: no-op without a linter, exit 2 with linter output on failure', () => {
  const root = tmp();
  try {
    write(root, 'a.ts', 'export const a = 1;\n');
    assert.equal(runHook('lint-changed-file.mjs', { tool_input: { file_path: join(root, 'a.ts') }, cwd: root }).status, 0);
    // Fake eslint that always reports one error: a .cmd shim on Windows, a shell script elsewhere.
    if (process.platform === 'win32') {
      write(root, 'node_modules/.bin/eslint.cmd', '@echo 1:1 error fake-rule\r\n@exit /b 1\r\n');
    } else {
      write(root, 'node_modules/.bin/eslint', '#!/bin/sh\necho "1:1 error fake-rule"\nexit 1\n');
      chmodSync(join(root, 'node_modules/.bin/eslint'), 0o755);
    }
    const r = runHook('lint-changed-file.mjs', { tool_input: { file_path: join(root, 'a.ts') }, cwd: root });
    assert.equal(r.status, 2, r.stderr);
    assert.match(r.stderr, /fake-rule/);
    assert.equal(readFileSync(join(root, 'a.ts'), 'utf8'), 'export const a = 1;\n', 'file untouched');
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('Windows: run() starts .cmd shims in folders with spaces and keeps arguments intact', { skip: process.platform !== 'win32' ? 'Windows only' : false }, () => {
  const root = tmp();
  try {
    write(root, 'my tools/node_modules/.bin/echoargs.cmd', '@node -e "console.log(JSON.stringify(process.argv.slice(1)))" %*\r\n');
    write(root, 'my tools/node_modules/.bin/echoargs', '#!/bin/sh\n');
    const bin = which('echoargs', join(root, 'my tools'));
    assert.match(bin, /echoargs\.cmd$/, 'the .cmd shim wins over the extensionless script');
    const out = run(bin, ['a b', 'c&d', 'e'], { encoding: 'utf8' });
    assert.deepEqual(JSON.parse(out.trim()), ['a b', 'c&d', 'e']);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('docs reminder hook: speaks only when src changed and docs did not', () => {
  const root = tmp();
  const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'ignore' });
  try {
    git('init', '-q');
    git('-c', 'user.email=t@example.invalid', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'init');
    assert.equal(runHook('docs-reminder.mjs', { cwd: root }).stdout, '');
    write(root, 'src/a.ts', 'x');
    const out = runHook('docs-reminder.mjs', { cwd: root }).stdout;
    assert.match(JSON.parse(out).systemMessage, /\/docs/);
    write(root, 'docs/generated/README.md', 'x');
    assert.equal(runHook('docs-reminder.mjs', { cwd: root }).stdout, '');
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('hooks example keeps every hook disabled', () => {
  const cfg = JSON.parse(readFileSync(join(KIT, 'hooks', 'settings.example.json'), 'utf8'));
  assert.deepEqual(cfg.hooks, {});
  assert.ok(cfg._disabled_hooks.PostToolUse && cfg._disabled_hooks.Stop);
});

// ---------- diagram rendering (mmdc + d2) ----------

test('dependency graph groups files by folder (JS) and by package (Python)', () => {
  const js = graphToMermaid({ nodes: ['index.ts', 'lib/a.ts', 'lib/b.ts'], edges: [['index.ts', 'lib/a.ts']] });
  assert.match(js, /subgraph g\d+\["lib"\]\n {4}m1\["a\.ts"\]\n {4}m2\["b\.ts"\]\n {2}end/);
  assert.match(js, /^ {2}m0\["index\.ts"\]$/m, 'root files stay outside any subgraph');
  const py = graphToMermaid({ nodes: ['main', 'pkg.mod'], edges: [] }, { python: true });
  assert.match(py, /subgraph g\d+\["pkg"\]\n {4}m1\["mod"\]/);
});

test('aspectRatio reads viewBox or width/height', () => {
  assert.equal(aspectRatio('<svg viewBox="0 0 300 100">'), 3);
  assert.equal(aspectRatio('<svg width="50" height="100">'), 0.5);
  assert.equal(aspectRatio('<pre>text</pre>'), 0);
});

const renderers = which('mmdc', '.') && which('d2', '.');
const requireRender = process.env.REQUIRE_RENDER === '1';

test('with mmdc and d2 every diagram is drawn as SVG in the document', { skip: !renderers && !requireRender ? 'mmdc or d2 not installed' : false }, () => {
  const root = nextFixture();
  try {
    generate(root, join(root, 'docs/generated'));
    const log = build(root);
    for (const f of ['architecture.svg', 'dependencies.svg', 'er.svg']) {
      assert.ok(existsSync(join(root, 'docs/generated', f)), `${f} missing; log:\n${log.join('\n')}`);
      const svg = readFileSync(join(root, 'docs/generated', f), 'utf8');
      assert.ok(!svg.includes('<foreignObject'), `${f}: labels must be SVG text so Typst can draw them`);
      assert.ok(svg.includes('<text'), `${f}: no text labels`);
    }
    const html = readFileSync(join(root, 'docs/generated/architecture.html'), 'utf8');
    assert.equal((html.match(/<svg/g) || []).length >= 3, true);
    assert.ok(!html.includes('<pre>'), 'no diagram left as source text');
  } finally {
    rmSync(root, { recursive: true });
  }
});
