// Manifest loading and validation.
import { readFileSync } from 'node:fs';

const TYPES = new Set(['git', 'plugin', 'placeholder']);
const SCOPES = new Set(['user', 'project']);

export function loadManifest(path) {
  const data = JSON.parse(readFileSync(path, 'utf8'));
  const errors = [];
  const names = new Set();
  for (const [i, s] of (data.skills || []).entries()) {
    const where = `skills[${i}] (${s.name || '?'})`;
    if (!s.name || !/^[a-z0-9][a-z0-9-]*$/.test(s.name)) errors.push(`${where}: invalid name`);
    if (names.has(s.name)) errors.push(`${where}: duplicate name`);
    names.add(s.name);
    if (!s.source || !TYPES.has(s.source.type)) errors.push(`${where}: source.type must be git, plugin or placeholder`);
    if (s.source?.type === 'git') {
      if (!s.source.url) errors.push(`${where}: git source needs url`);
      if (!s.source.path) errors.push(`${where}: git source needs path`);
      if (!/^[0-9a-f]{40}$/.test(s.ref || '')) errors.push(`${where}: ref must be a commit SHA, not a branch`);
      if (s.source.path && (s.source.path.startsWith('/') || s.source.path.split('/').includes('..'))) {
        errors.push(`${where}: path must stay inside the repository`);
      }
    }
    if (s.source?.type === 'plugin' && !s.source.plugin) errors.push(`${where}: plugin source needs plugin`);
    if (!SCOPES.has(s.install_scope)) errors.push(`${where}: install_scope must be user or project`);
    if (!s.license) errors.push(`${where}: license missing (use TODO if unknown)`);
  }
  if (errors.length) throw new Error('Invalid manifest:\n  ' + errors.join('\n  '));
  return data;
}
