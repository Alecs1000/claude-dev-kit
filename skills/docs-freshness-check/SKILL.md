---
name: docs-freshness-check
description: Rigenera la documentazione generata in una cartella temporanea e fallisce se differisce da docs/generated committata. Usala come step di CI, prima di una release o quando l'utente chiede se la documentazione è aggiornata.
---

# docs-freshness-check

Controlla che `docs/generated/` corrisponda a quanto produrrebbe oggi `architecture-docs`. Serve a impedire che diagrammi e codice divergano.

## Quando usarla

- In CI, a ogni pull request.
- Prima di `release`.
- Quando l'utente chiede "la documentazione è aggiornata?".

## Passaggi

1. Verifica che la skill `architecture-docs` sia installata accanto a questa (stessa cartella `skills/`). Se non c'è, chiedi il percorso di `generate.mjs`.
2. Esegui:
   ```bash
   node <cartella-di-questa-skill>/scripts/check.mjs --project .
   ```
3. Leggi l'esito:
   - codice `0`: documentazione aggiornata;
   - codice `1`: file mancanti, non aggiornati o obsoleti (elencati);
   - codice `2`: generatore non trovato.
4. Se fallisce, proponi di eseguire `/docs` e di committare `docs/generated/`. Non modificare a mano i file generati per far passare il controllo.

## Output atteso

Una riga di esito, più l'elenco dei file da rigenerare in caso di errore.

## Casi limite

- **Primo utilizzo, `docs/generated/` assente**: tutti i file risultano mancanti. Esegui prima `/docs`.
- **SVG, HTML e PDF**: non vengono confrontati, perché i byte dipendono dalla versione degli strumenti di render.
- **Strumenti esterni diversi tra locale e CI** (per esempio `dependency-cruiser` installato solo in locale): il grafo può cambiare. Installa gli stessi strumenti come devDependencies del progetto.

## Verifica finale

- Esegui il controllo due volte di seguito: l'esito deve essere identico.
- In CI, usa il modello `templates/github-workflow-docs.yml` del kit.
