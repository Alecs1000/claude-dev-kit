---
description: Rigenera la documentazione di architettura (diagrammi e PDF) con la skill architecture-docs
argument-hint: "[percorso-progetto]"
---

Usa la skill `architecture-docs` per rigenerare la documentazione del progetto indicato qui: $ARGUMENTS (se vuoto, la cartella corrente).

1. Esegui `scripts/generate.mjs` della skill con `--project` impostato sul percorso indicato (default: cartella corrente).
2. Esegui `scripts/build-docs.mjs` della skill per assemblare HTML e PDF.
3. Riporta i file creati o modificati in `docs/generated/` e cosa non è stato possibile produrre (per esempio il PDF senza Typst o Chrome).

Non modificare a mano i file in `docs/generated/`.
