---
name: release
description: Prepara una release del progetto eseguendo test e build, aggiornando CHANGELOG.md, proponendo il numero di versione secondo SemVer e preparando il tag. Non pubblica, non fa push e non crea release remote senza conferma esplicita. Usala quando l'utente esegue /release o chiede di preparare una nuova versione.
---

# release

Porta il progetto da "pronto" a "taggato in locale", con conferma prima di ogni azione che esce dal computer.

## Quando usarla

- `/release`, `/release minor`, `/release 2.0.0`.
- "Prepariamo la versione", "facciamo il changelog".

## Passaggi

1. **Stato del repository**: working tree pulito, branch corretto (di solito `main`), aggiornato rispetto al remoto (`git fetch` e confronto). Se non lo è, fermati e spiega.
2. **Test e build** con gli script del progetto (`npm test`, `npm run build`, `pytest`, ecc.). Se falliscono, fermati e mostra l'errore.
3. Se `docs-freshness-check` è installata, eseguila: la documentazione generata deve essere aggiornata.
4. **Modifiche dall'ultimo tag**: `git describe --tags --abbrev=0`, poi `git log <tag>..HEAD`. Se non ci sono tag, considera tutta la storia.
5. **Versione proposta** (SemVer): major se ci sono breaking change (`BREAKING CHANGE`, `!` nei commit convenzionali, API rimosse), minor se ci sono funzionalità nuove, patch altrimenti. Se l'utente ha passato una versione o un livello, usalo. Mostra il motivo della proposta.
6. **CHANGELOG.md** nel formato [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/): sposta le voci da `Unreleased` alla nuova versione con la data di oggi, raggruppate in Aggiunto, Modificato, Corretto, Rimosso. Riformula i messaggi di commit in frasi comprensibili.
7. Aggiorna il numero di versione nei file che lo contengono (`package.json`, `pyproject.toml`, ecc.).
8. **Mostra il diff e chiedi conferma.** Solo dopo il sì: commit `chore(release): vX.Y.Z` e tag annotato `vX.Y.Z` in locale.
9. Stampa i comandi per pubblicare (`git push`, `git push --tags`, `npm publish`, `gh release create`) **senza eseguirli**. Eseguili solo se l'utente lo chiede esplicitamente in questa conversazione.

## Output atteso

Versione proposta con motivazione, diff di CHANGELOG e file di versione, commit e tag locali dopo conferma, comandi di pubblicazione stampati.

## Casi limite

- **Tag già esistente**: non sovrascriverlo; proponi la versione successiva.
- **Pre-release** (`-rc.1`, `-beta.2`): supportata se l'utente la chiede.
- **Monorepo**: chiedi quale pacchetto rilasciare se non è ovvio, oppure usa lo strumento esistente (changesets, release-please) invece di fare a mano.
- **Strumento di release già configurato** (semantic-release, changesets): usalo e non duplicare il lavoro.

## Verifica finale

- Test e build passati sulla revisione taggata.
- `git tag --list vX.Y.Z` mostra il tag; `git status` è pulito.
- Nulla è stato pubblicato senza conferma.
