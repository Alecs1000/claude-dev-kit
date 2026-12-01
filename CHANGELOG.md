# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/). Versioni: [SemVer](https://semver.org/lang/it/).

## [Unreleased]

## [0.1.0] - 2026-12-01

### Aggiunto

- Installatore Node (`install/install.mjs`) con wrapper `install.sh` e `install.ps1`: `--scope`, `--only`, `--update`, `--dry-run`, `--list`, backup in `~/.claude/backups/`, lock file `.claude-kit.lock.json`, esecuzioni idempotenti.
- `skills.manifest.json` con 26 voci upstream. Commit fissati (risolti con `git ls-remote` il 2026-12-01):
  - `emilkowalski/skills` `cdc447ac47ade70daa931b5134a56f9ba0b26e95` (apple-design)
  - `petergyang/no-ai-slop` `000650b156983f5159695b441477f4e63b25dc85`
  - `anthropics/skills` `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` (frontend-design, pdf, docx)
  - `leonxlnx/taste-skill` `952435f63acece7d2fcb4b4d3c1786c1c43603e0` (design-taste-frontend)
  - `leonxlnx/taste-skill` `b9ca2fd8047f4c72d7da90ebc1c1203e57c72cd2` (varianti rimosse upstream in `825e306`)
  - `Leonxlnx/imagegen-skills` `beb16b0d0f4dae9a6f5cb04ea41e97b93a54ab8e` (brandkit, spostata da taste-skill)
  - `Leonxlnx/cook` `b23cac6fd9439dfddcab61b14808e7bf72549b46`
  - `Leonxlnx/unlazy` `16671491f6679ad9378f52604d3bc2415b4120c7`
- Skill del kit: `architecture-docs`, `new-crud`, `figma-to-component`, `design-tokens-sync`, `docs-freshness-check`, `release`.
- Comandi slash: `/docs`, `/new-crud`, `/design-sync`, `/release`, `/cook`.
- Esempi di hook disattivati (lint dopo modifica, promemoria docs, riferimento all'hook Stop di unlazy).
- Template `CLAUDE.md`, aggiunte a `.gitignore`, workflow di CI per la freschezza della documentazione.
- Progetto di esempio e CI del kit.
