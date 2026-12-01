# Regole di progetto per Claude Code

<!-- Modello fornito da claude-dev-kit. Copialo nella radice del repository e adattalo. -->

## Lingua

- Lingua delle risposte: TODO (decisione del team)
- Lingua dei commenti nel codice e dei messaggi di commit: TODO (decisione del team)

## Una sola fonte per ogni fatto

| Fatto | Fonte | Derivati (non modificare a mano) |
|---|---|---|
| Token di design | Figma Variables (file: TODO URL) | `tokens/tokens.json`, variabili CSS, tema |
| Schema dati | migrazioni / `prisma/schema.prisma` | tipi generati, diagramma ER |
| Diagrammi | codice sorgente e file testuali (D2, Mermaid) | `docs/generated/`, PDF |

- I file generati si rigenerano, non si modificano a mano. Se un file generato è sbagliato, si corregge la fonte o il generatore.
- Dopo modifiche a `src/` o allo schema, esegui `/docs`. In CI `docs-freshness-check` fallisce se `docs/generated/` non è aggiornata.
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
