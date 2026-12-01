# Regole di progetto per Claude Code

<!-- Copiato da templates/CLAUDE.md di claude-dev-kit e adattato a questo progetto. -->

## Lingua

- Lingua delle risposte: italiano
- Lingua dei commenti nel codice e dei messaggi di commit: inglese

## Una sola fonte per ogni fatto

| Fatto | Fonte | Derivati (non modificare a mano) |
|---|---|---|
| Token di design | Figma Variables (file: inserisci qui l’URL del tuo file Figma) | `tokens/tokens.json`, `app/globals.css` |
| Schema dati | `db/migrations/*.sql` | `lib/types.ts`, diagramma ER |
| Diagrammi | codice sorgente e file testuali (D2, Mermaid) | `docs/generated/`, PDF |

- I file generati si rigenerano, non si modificano a mano. Se un file generato è sbagliato, si corregge la fonte o il generatore.
- Dopo modifiche a `app/`, `components/`, `lib/` o a `db/migrations/`, esegui `/docs`. In CI `docs-freshness-check` fallisce se `docs/generated/` non è aggiornata.
- Dopo modifiche alle variabili in Figma, esegui `/design-sync`.

## Prima di modificare codice

- Leggi la skill pertinente prima di iniziare: `new-crud` per nuove entità, `figma-to-component` per tradurre design, `design-tokens-sync` per i token, `release` per le versioni.
- Riusa componenti e token esistenti; non introdurre nuove librerie senza chiedere.

## Lavori lunghi

- Per lavori lunghi e multi-step, usa `unlazy` per definire i criteri di completamento (gate) **prima** di iniziare, e non dichiarare il lavoro finito finché i gate non sono soddisfatti.
- Per build visive che devono corrispondere a un riferimento (immagini, screen, video), usa `cook`.

## Sicurezza

- Non eseguire `git push`, pubblicazioni o deploy senza conferma esplicita.
- Nessun segreto nel repository: usa variabili d'ambiente e `.env` ignorati da Git.
