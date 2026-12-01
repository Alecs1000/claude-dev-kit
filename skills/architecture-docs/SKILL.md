---
name: architecture-docs
description: Genera la documentazione di architettura di un repository in docs/generated/ (diagramma di sistema D2, grafo delle dipendenze, diagramma ER dallo schema) e la assembla in un PDF. Usala quando l'utente chiede di documentare l'architettura, aggiornare i diagrammi o eseguire /docs, o quando sono cambiati file in src/ o nello schema.
---

# architecture-docs

Produce la documentazione di architettura a partire dal codice sorgente, che resta l'unica fonte. I file in `docs/generated/` sono output: non si modificano a mano, si rigenerano.

## Quando usarla

- L'utente esegue `/docs` o chiede diagrammi di architettura, dipendenze o modello dati.
- Sono cambiati file in `src/`, nelle migrazioni o in `prisma/schema.prisma` e la documentazione va riallineata.
- Prima di una release, insieme a `docs-freshness-check`.

## Passaggi

1. Individua la radice del progetto (dove si trovano `package.json`, `pyproject.toml` o la cartella `.git`).
2. Esegui il generatore, che rileva lo stack e sceglie lo strumento:
   ```bash
   node <cartella-di-questa-skill>/scripts/generate.mjs --project .
   ```
   - JS/TS: usa `dependency-cruiser` se è installato nel progetto (`node_modules/.bin/depcruise`), altrimenti `madge`, altrimenti uno scanner interno degli import relativi e degli alias di `tsconfig.json` / `jsconfig.json` (per esempio `@/`). Analizza `src/` se esiste, altrimenti tutte le cartelle di primo livello abituali (`app/`, `pages/`, `components/`, `lib/`, `hooks/`, `utils/`, `server/`, `services/`, `features/`, `modules/`).
   - Python: rilevato anche senza `pyproject.toml`, se ci sono file `.py`.
   - Grafo Python: `pydeps` se è nel PATH, altrimenti uno scanner interno degli import.
   - Schema: `prisma/schema.prisma` oppure file `.sql` in `migrations/`, `db/`, `database/`, `sql/`, `supabase/migrations/`, `prisma/migrations/` o un `schema.sql` nella radice.
3. Assembla documento e PDF:
   ```bash
   node <cartella-di-questa-skill>/scripts/build-docs.mjs --project .
   ```
   Usa `mmdc` e `d2` se presenti per produrre SVG, e Typst o Chrome/Chromium (variabile `CHROME_PATH`) per il PDF. Non scarica nulla da solo.
4. Leggi `docs/generated/architecture.d2`: il generatore crea solo uno scheletro (componenti di primo livello e database). Se il team vuole un diagramma più ricco, proponi di modificare il generatore o di aggiungere un file sorgente scritto a mano fuori da `docs/generated/` (per esempio `docs/architecture/system.d2`), mai i file generati.
5. Mostra all'utente l'elenco dei file prodotti e cosa manca (per esempio PDF non creato per assenza di Typst o Chrome).

## Output atteso

In `docs/generated/`:

| File | Contenuto |
|---|---|
| `stack.json` | stack rilevato e strumento usato per le dipendenze |
| `architecture.d2` | diagramma di sistema (D2) |
| `dependencies.mmd`, `dependencies.json` | grafo delle dipendenze del codice |
| `er.mmd` | diagramma ER, solo se esiste uno schema |
| `README.md` | indice dei file generati |
| `architecture.html`, `architecture.typ`, `architecture.pdf`, `*.svg` | documento assemblato (non confrontato in CI) |

## Casi limite

- **Nessuno schema trovato**: niente `er.mmd`; dillo all'utente invece di inventare entità.
- **Monorepo**: esegui il generatore per ogni pacchetto con `--project packages/<nome>` e `--out docs/generated/<nome>`, oppure chiedi quale pacchetto documentare.
- **Stack non riconosciuto**: viene generato solo `architecture.d2` con le cartelle di primo livello. Segnalalo.
- **Strumenti di render assenti**: il documento contiene i sorgenti come testo. Non è un errore.
- **Grafo enorme** (centinaia di moduli): proponi di limitare il perimetro (`--project src/modulo`) invece di generare un diagramma illeggibile.

## Verifica finale

- Esegui una seconda volta `generate.mjs`: `git status docs/generated` non deve mostrare differenze nei file `.d2`, `.mmd`, `.json`, `.md` (idempotenza).
- Se la skill `docs-freshness-check` è installata, eseguila e controlla che esca con codice 0.
- Conferma all'utente quali file sono cambiati rispetto al commit precedente.
