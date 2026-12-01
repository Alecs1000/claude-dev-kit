# studio-booking: progetto di prova per claude-dev-kit

Una piccola app Next.js per prenotare sale prove negli studi musicali. Non ha un database vero (i dati sono in memoria, `lib/db.ts`), ma ha la forma di un progetto reale: route, server action, API, componenti, migrazioni SQL, token di design, test e changelog. Serve a provare le skill e i comandi del kit su qualcosa di più di un esempio da tre file.

## Avvio

Serve Node 22.6 o superiore (i test usano `--experimental-strip-types`).

```bash
cd examples/studio-booking
npm install
npm test
npm run dev
```

Poi apri http://localhost:3000.

Per provare il kit lavora su una copia, così l'esempio nel repository resta pulito:

```bash
cp -R examples/studio-booking /tmp/studio-booking && cd /tmp/studio-booking && git init -q && git add -A && git commit -qm init
```

## Cosa c'è dentro

| Percorso | Contenuto |
|---|---|
| `app/` | home, dettaglio studio (`studios/[id]`), modulo di prenotazione con server action, `POST /api/bookings` |
| `components/` | `StudioCard`, `BookingForm`, `Button`, `PriceTag` |
| `lib/` | tipi, prezzi (supplemento serale), validazione, repository in memoria |
| `db/migrations/` | schema SQL: studi, sale, clienti, prenotazioni, pagamenti, recensioni |
| `tokens/tokens.json` | token di design in formato DTCG, riflessi in `app/globals.css` |
| `CLAUDE.md` | regole di progetto, copiate da `templates/CLAUDE.md` del kit |
| `docs/generated/` | documentazione generata da `architecture-docs` (non modificarla a mano) |

## Cosa provare

Installa prima il kit (`node install/install.mjs` dalla radice del kit), poi apri Claude Code nella copia del progetto.

| Comando | Cosa dovrebbe succedere |
|---|---|
| `/docs` | Rigenera `docs/generated/`: architettura (D2), grafo delle dipendenze raggruppato per cartella con gli alias `@/` risolti, diagramma ER con 6 tabelle e 6 relazioni, PDF di 3 pagine se hai `mmdc`, `d2` e Chrome o Brave. |
| `/new-crud Review` | La tabella `reviews` esiste in `db/migrations/002_reviews.sql` ma l'app non ha schermate: la skill dovrebbe creare tipo, repository, validazione (voto da 1 a 5), pagine, API e test seguendo lo stile di `bookings`. |
| `/design-sync` | Senza un file Figma la skill chiede l'URL. Il controllo dei valori hardcoded dovrebbe segnalare `#e5484d` e `8px` in `components/PriceTag.tsx` e suggerire `var(--color-danger)` e `var(--space-sm)`. |
| `/release` | Trova voci in `Unreleased` nel `CHANGELOG.md` (nuova API e supplemento serale), propone `0.4.0` (minor: funzionalità nuove), esegue test e build e crea commit e tag solo dopo la tua conferma. Non c'è ancora nessun tag, quindi considera tutta la storia. |
| `/unlazy tree 3 aggiungi le recensioni con media voti nella pagina dello studio` | Definisce i gate di completamento prima di iniziare un lavoro su più file. |
| controllo CI | `node <kit>/scripts/docs-freshness.mjs --project .` esce con 0; modifica un import in `lib/` e deve uscire con 1. |

## Verifiche fatte

- `npm test`: 5 test su prezzi e validazione.
- `npx tsc --noEmit` e `npx next build` senza errori (Next.js 16.4.6).
- `architecture-docs` e `docs-freshness-check` del kit, anche nella CI del kit.
