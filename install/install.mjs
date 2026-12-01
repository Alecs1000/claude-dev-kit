#!/usr/bin/env node
// claude-dev-kit installer.
// Installs pinned upstream skills (git), the kit's own skills and slash commands.
// Never installs hooks. Never runs plugin installs: it prints the commands instead.
// User-facing messages are in Italian, code and comments in English.

import { existsSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { backup, hashPath, replaceWithCopy } from './lib/fsops.mjs';
import { assertGitAvailable, checkoutPinned } from './lib/git.mjs';
import { LOCK_NAME, readLock, writeLock } from './lib/lock.mjs';
import { loadManifest } from './lib/manifest.mjs';

const KIT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Slash command -> skill it depends on. The command is installed when its skill is selected.
const COMMAND_SKILL = {
  'docs.md': 'architecture-docs',
  'new-crud.md': 'new-crud',
  'design-sync.md': 'design-tokens-sync',
  'release.md': 'release',
  'cook.md': 'cook',
};

const HELP = `Uso: node install/install.mjs [opzioni]

  --scope user|project   Dove installare (default: user)
                         user    -> ~/.claude/skills e ~/.claude/commands
                         project -> <progetto>/.claude/skills e .claude/commands
  --project <dir>        Cartella del progetto per --scope project (default: cartella corrente)
  --only <nomi>          Installa solo queste skill (separate da virgola, ripetibile)
  --update               Sostituisce le skill gia presenti che differiscono (con backup)
  --dry-run              Mostra cosa farebbe senza scaricare ne modificare nulla
  --list                 Elenca le voci del manifest ed esce
  --home <dir>           Usa questa cartella al posto della home (per test)
  -h, --help             Mostra questo aiuto

Gli hook non vengono mai installati. Per i plugin viene stampato il comando da eseguire.`;

function parseCli(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      scope: { type: 'string', default: 'user' },
      project: { type: 'string' },
      only: { type: 'string', multiple: true },
      update: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      list: { type: 'boolean', default: false },
      home: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
  });
  if (!['user', 'project'].includes(values.scope)) {
    throw new Error(`--scope deve essere "user" o "project", ricevuto "${values.scope}"`);
  }
  const only = (values.only || []).flatMap((v) => v.split(',')).map((s) => s.trim()).filter(Boolean);
  return { ...values, only, dryRun: values['dry-run'] };
}

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

/** Build the list of install items: upstream git skills, kit skills, kit commands. */
function collectItems(manifest, opts, roots) {
  const kitSkills = readdirSync(join(KIT_ROOT, 'skills'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  const upstream = manifest.skills;
  const known = new Set([...kitSkills, ...upstream.map((s) => s.name)]);
  const unknown = opts.only.filter((n) => !known.has(n));
  if (unknown.length) throw new Error(`Nomi sconosciuti in --only: ${unknown.join(', ')}. Usa --list.`);
  const selected = (name) => opts.only.length === 0 || opts.only.includes(name);

  const items = [];
  const external = [];
  for (const s of upstream) {
    if (!selected(s.name)) continue;
    if (s.source.type === 'git') {
      items.push({
        key: `skill:${s.name}`,
        label: `skill ${s.name}`,
        dest: join(roots.skills, s.name),
        backupRel: join('skills', s.name),
        origin: { type: 'git', url: s.source.url, path: s.source.path, ref: s.ref },
      });
    } else {
      external.push(s);
    }
  }
  for (const name of kitSkills) {
    if (!selected(name)) continue;
    items.push({
      key: `skill:${name}`,
      label: `skill ${name} (kit)`,
      dest: join(roots.skills, name),
      backupRel: join('skills', name),
      origin: { type: 'local', src: join(KIT_ROOT, 'skills', name) },
    });
  }
  for (const [file, skill] of Object.entries(COMMAND_SKILL)) {
    if (!selected(skill)) continue;
    items.push({
      key: `command:${file}`,
      label: `comando /${file.replace(/\.md$/, '')}`,
      dest: join(roots.commands, file),
      backupRel: join('commands', file),
      origin: { type: 'local', src: join(KIT_ROOT, 'commands', file) },
    });
  }
  return { items, external };
}

function printList(manifest) {
  console.log('Skill upstream (skills.manifest.json):');
  for (const s of manifest.skills) {
    const src = s.source.type === 'git' ? `${s.source.url} @ ${s.ref.slice(0, 7)}` : s.source.plugin || 'TODO';
    console.log(`  ${s.name.padEnd(28)} ${s.source.type.padEnd(11)} ${s.license.padEnd(11)} ${src}`);
  }
  console.log('\nSkill del kit:');
  for (const d of readdirSync(join(KIT_ROOT, 'skills')).sort()) console.log(`  ${d}`);
}

function printExternal(external, scope, manifest) {
  if (!external.length) return;
  const plugins = new Map();
  const placeholders = [];
  for (const s of external) {
    if (s.source.type === 'plugin') {
      const list = plugins.get(s.source.plugin) || [];
      list.push(s.name);
      plugins.set(s.source.plugin, list);
    } else {
      placeholders.push(s);
    }
  }
  if (plugins.size) {
    console.log('\nPlugin da installare a mano (il kit non li installa da solo):');
    const added = new Set();
    for (const [plugin, names] of plugins) {
      const mp = plugin.split('@')[1];
      const repo = manifest.marketplaces?.[mp];
      if (repo && !added.has(mp)) {
        console.log(`  claude plugin marketplace add ${repo}`);
        added.add(mp);
      }
      console.log(`  claude plugin install ${plugin} --scope ${scope}    # ${names.join(', ')}`);
    }
  }
  if (placeholders.length) {
    console.log('\nVoci segnaposto (fonte da completare nel manifest):');
    for (const s of placeholders) console.log(`  ${s.name}: ${s.notes || 'TODO'}`);
  }
}

export async function main(argv = process.argv.slice(2)) {
  const opts = parseCli(argv);
  if (opts.help) {
    console.log(HELP);
    return 0;
  }
  const manifest = loadManifest(join(KIT_ROOT, 'skills.manifest.json'));
  if (opts.list) {
    printList(manifest);
    return 0;
  }

  const home = resolve(opts.home || homedir());
  const base = opts.scope === 'user' ? join(home, '.claude') : join(resolve(opts.project || process.cwd()), '.claude');
  const roots = { skills: join(base, 'skills'), commands: join(base, 'commands') };
  const lockPath = join(base, LOCK_NAME);
  const backupRoot = join(home, '.claude', 'backups', timestamp());

  const { items, external } = collectItems(manifest, opts, roots);
  const lock = readLock(lockPath);
  if (!opts.dryRun && items.some((i) => i.origin.type === 'git')) assertGitAvailable();

  console.log(`claude-dev-kit -> ${base}${opts.dryRun ? '  [dry-run: nessuna modifica]' : ''}`);

  const checkouts = new Map(); // url@ref -> temp dir
  const counts = { installed: 0, updated: 0, unchanged: 0, skipped: 0 };
  let backupsMade = 0;

  const sourceOf = (item) => {
    if (item.origin.type === 'local') return item.origin.src;
    const id = `${item.origin.url}@${item.origin.ref}`;
    if (!checkouts.has(id)) checkouts.set(id, checkoutPinned(item.origin.url, item.origin.ref));
    const src = join(checkouts.get(id), item.origin.path);
    if (!existsSync(src)) throw new Error(`${item.origin.path} non esiste in ${id}`);
    return src;
  };

  try {
    for (const item of items) {
      const ref = item.origin.type === 'git' ? item.origin.ref : 'local';
      const prev = lock.entries[item.key];
      const destHash = hashPath(item.dest);

      // Fast path: pinned git content already installed and untouched -> no network needed.
      if (item.origin.type === 'git' && prev && prev.ref === ref && destHash && destHash === prev.hash) {
        counts.unchanged++;
        continue;
      }
      if (opts.dryRun && item.origin.type === 'git') {
        const what = destHash ? (opts.update ? 'confronterebbe e aggiornerebbe' : 'confronterebbe') : 'installerebbe';
        console.log(`  [dry-run] ${what} ${item.label} da ${item.origin.url}@${ref.slice(0, 7)}`);
        continue;
      }

      const src = sourceOf(item);
      const srcHash = hashPath(src);
      if (destHash === srcHash) {
        counts.unchanged++;
        if (!opts.dryRun) lock.entries[item.key] = entryFor(item, ref, srcHash);
        continue;
      }
      if (destHash && !opts.update) {
        const why = prev && prev.hash === destHash ? 'nuova versione disponibile' : 'modificata localmente o non installata dal kit';
        console.log(`  salto ${item.label}: ${why} (usa --update, verra fatto un backup)`);
        counts.skipped++;
        continue;
      }
      if (opts.dryRun) {
        console.log(`  [dry-run] ${destHash ? 'aggiornerebbe (con backup)' : 'installerebbe'} ${item.label}`);
        continue;
      }
      if (destHash) {
        backup(item.dest, backupRoot, item.backupRel);
        backupsMade++;
      }
      replaceWithCopy(src, item.dest);
      lock.entries[item.key] = entryFor(item, ref, srcHash);
      console.log(`  ${destHash ? 'aggiornata' : 'installata'} ${item.label}`);
      counts[destHash ? 'updated' : 'installed']++;
    }

    if (!opts.dryRun) {
      mkdirSync(base, { recursive: true });
      if (writeLock(lockPath, lock)) console.log(`  scritto ${LOCK_NAME}`);
    }
  } finally {
    for (const dir of checkouts.values()) rmSync(dir, { recursive: true, force: true });
  }

  console.log(
    `\nRiepilogo: ${counts.installed} installate, ${counts.updated} aggiornate, ` +
      `${counts.unchanged} invariate, ${counts.skipped} saltate.` +
      (backupsMade ? ` Backup in ${backupRoot}` : ''),
  );
  printExternal(external, opts.scope, manifest);
  console.log('\nGli hook non sono stati installati. Vedi hooks/settings.example.json e la README.');
  return 0;
}

function entryFor(item, ref, hash) {
  const e = { ref, hash, path: item.dest };
  if (item.origin.type === 'git') {
    e.source = item.origin.url;
    e.sourcePath = item.origin.path;
  } else {
    e.source = 'claude-dev-kit';
  }
  return e;
}

if (isMain()) {
  main().then(
    (code) => process.exit(code),
    (err) => {
      console.error(`Errore: ${err.message}`);
      process.exit(1);
    },
  );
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
