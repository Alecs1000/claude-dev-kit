# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/). Versioni: [SemVer](https://semver.org/lang/it/).

## [Unreleased]

### Rimosso

- `redesign-existing-projects`: l'autore l'ha ritirata e le sue funzioni sono in `design-taste-frontend`, che il kit installa già. Chi l'ha installata può cancellare `~/.claude/skills/redesign-existing-projects`.
- Token e segreto `CLAUDE_KIT_TOKEN` dal modello di CI: il repository è pubblico.

### Modificato

- Licenza MIT con titolare Alessio Romanello.
- Il modello di CI per i progetti scarica il kit fissato a un commit invece che da `main`.
- `examples/sample-project` spostato in `tests/fixtures/sample-project`: serve solo ai test. L'esempio da provare è `examples/studio-booking`.

### Corretto

- Su Windows gli strumenti installati con npm (`mmdc`, `depcruise`, `madge`, `eslint`) non partivano: Node non avvia i file `.cmd` senza shell. Ora vengono avviati tramite `cmd.exe` con gli argomenti protetti.
- Le etichette dei diagrammi Mermaid erano HTML dentro l'SVG e sparivano nel PDF creato con Typst: ora sono testo SVG.

- `docs-freshness-check` falliva su Windows: i file con fine riga CRLF venivano considerati modificati. Aggiunto `.gitattributes` con LF e confronto che ignora CRLF.
- Gli script non partivano se avviati da un percorso con link simbolici (per esempio `/var` su macOS o cartelle di skill collegate): uscivano con 0 senza fare nulla.
- `architecture-docs` su progetti Next.js con `app/`, `components/` e `lib/` nella radice analizzava solo `app/` e ignorava gli alias `@/`; ora legge tutte le cartelle e gli alias di `tsconfig.json`.
- Lo schema SQL in `db/schema.sql` non veniva trovato; i progetti Python senza `pyproject.toml` non venivano riconosciuti.
- L'hook promemoria non vedeva i file nuovi dentro cartelle non ancora tracciate.
- Il PDF aveva la prima pagina quasi vuota.
- `mermaid-cli` non trovava un browser quando il download di Puppeteer era bloccato: ora usa Chrome, Brave o Edge già installati.
- L'hook promemoria ignorava le modifiche in `components/`, `db/` e nelle altre cartelle di sorgenti abituali.
- Il diagramma D2 mostrava il nome del progetto due volte.

### Aggiunto

- Opzione `--pdf-engine auto|typst|browser` per `build-docs.mjs`.
- CI con D2, mermaid-cli, Typst e Chrome installati su Windows, macOS e Linux; nessun test di rendering o PDF può essere saltato. Job separato su Node 20 per il requisito minimo; installazione reale e app di esempio provate su tutti e tre i sistemi. I PDF di esempio sono allegati a ogni esecuzione.
- Progetto di prova `examples/studio-booking` (Next.js 16, migrazioni SQL, token, test, changelog), con build e test in CI.
- Diagrammi disegnati nel PDF quando sono installati `mmdc` e `d2`; test di rendering obbligatorio nella CI su macOS.
- Grafo delle dipendenze raggruppato per cartella; diagrammi larghi su pagina orizzontale e diagrammi alti ridimensionati per stare in una pagina.
- Test per generatore, controllo di freschezza, PDF e hook (`tests/docs.test.mjs`); in CI il test del PDF è obbligatorio.
- Prova di `install.ps1 --dry-run` nella CI su Windows.
- Supporto a Brave come motore PDF, ripetizione con `--no-sandbox` dove Chrome lo richiede e controllo che il file prodotto sia davvero un PDF.

## [0.1.0] - 2026-12-01

### Aggiunto

- Installatore Node (`install/install.mjs`) con wrapper `install.sh` e `install.ps1`: `--scope`, `--only`, `--update`, `--dry-run`, `--list`, backup in `~/.claude/backups/`, lock file `.claude-kit.lock.json`, esecuzioni idempotenti.
- `skills.manifest.json` con 26 voci upstream (25 dopo la rimozione di `redesign-existing-projects`). Commit fissati (risolti con `git ls-remote` il 2026-12-01):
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
