# Contribuire a claude-dev-kit

Grazie per voler migliorare il kit. Poche regole, per mantenerlo affidabile per tutto il team.

## Lingua

- README, CONTRIBUTING, testi delle skill e messaggi dell'installatore: **italiano**.
- Nomi di file, identificatori, commenti nel codice e messaggi di commit: **inglese**.

## Flusso

1. Crea un branch dal `main`.
2. Una modifica per pull request (una skill, un cambio di versione upstream, una correzione).
3. Prima di aprire la pull request:
   ```bash
   node scripts/check-skills.mjs
   node --test tests/installer.test.mjs tests/docs.test.mjs
   node install/install.mjs --dry-run
   node scripts/docs-freshness.mjs --project tests/fixtures/sample-project
   ```
4. Aggiorna `CHANGELOG.md` nella sezione `Unreleased`.

## Aggiungere o aggiornare una skill upstream

- `ref` deve essere un commit SHA completo, mai un branch: `git ls-remote <url> HEAD`.
- Verifica che il repository esista e che la licenza permetta l'uso. Se non è chiara, metti `"license": "TODO"` e non copiare il contenuto nel kit.
- Leggi le modifiche upstream tra il vecchio e il nuovo commit e riassumile nella pull request e nel changelog.
- Aggiorna le tabelle Contenuto e Crediti della README.

## Aggiungere una skill del kit

- Cartella `skills/<nome>/` con `SKILL.md`.
- Frontmatter con `name` uguale alla cartella e `description` che dice quando usarla, senza parentesi angolari.
- Sezioni obbligatorie: Quando usarla, Passaggi, Output atteso, Casi limite, Verifica finale.
- Se serve un comando slash, aggiungi `commands/<nome>.md` e la voce in `COMMAND_SKILL` di `install/install.mjs`.
- Se cambia la struttura del kit, aggiorna `docs/diagramma.md` e la copia nella README.

## Sicurezza

- Nessun segreto nel repository. Prima del commit:
  ```bash
  git grep -nIiE '(api[_-]?key|secret|token|password|BEGIN [A-Z ]*PRIVATE KEY)' -- ':!*.md'
  ```
- Nessun hook attivo di default, e l'installatore non deve mai scrivere impostazioni di Claude Code.
- Gli script non devono eseguire codice scaricato senza che l'utente lo abbia chiesto.
