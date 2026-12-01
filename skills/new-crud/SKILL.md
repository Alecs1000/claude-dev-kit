---
name: new-crud
description: Genera un CRUD completo per un'entità del modello dati (route o endpoint, form, lista, test e voce di documentazione) seguendo lo stack e le convenzioni già presenti nel progetto. Usala quando l'utente esegue /new-crud o chiede di creare le schermate e le API per una nuova entità.
---

# new-crud

Crea tutto ciò che serve per gestire un'entità (creare, leggere, modificare, eliminare), partendo dal modello dati esistente. Lo schema resta la fonte: questa skill legge il modello, non lo inventa.

## Quando usarla

- `/new-crud Prodotto` o richieste come "fammi il CRUD degli ordini".
- Dopo aver aggiunto un modello nello schema o in una migrazione.

## Passaggi

1. **Leggi il modello dati** dell'entità richiesta, in quest'ordine: `prisma/schema.prisma`, migrazioni SQL, modelli ORM (Drizzle, TypeORM, SQLAlchemy, Django), tipi TypeScript. Annota campi, tipi, obbligatorietà, chiavi uniche e relazioni.
2. **Se l'entità è ambigua** (nome non trovato, più modelli simili, entità non ancora nello schema), chiedi all'utente quale intende. È l'unica domanda ammessa: tutto il resto si deduce dal progetto.
3. **Rileva lo stack e le convenzioni** guardando un CRUD esistente, se c'è: framework (Next.js App Router, Remix, SvelteKit, Express, FastAPI, Django), libreria di form e validazione (react-hook-form, zod, valibot), componenti UI, struttura delle cartelle, stile dei test (Vitest, Jest, Playwright, pytest). Imita quello che trovi.
4. **Genera**, adattandoti allo stack:
   - route o endpoint per lista, dettaglio, creazione, modifica ed eliminazione, con validazione lato server derivata dal modello;
   - componente del form, con gli stessi vincoli dello schema (obbligatori, lunghezze, enum);
   - componente lista con paginazione se il progetto la usa già;
   - test: almeno un test per la validazione e uno per il flusso di creazione;
   - voce di documentazione (README del modulo o pagina in `docs/`, non in `docs/generated/`).
5. Riusa componenti e token esistenti. Non introdurre nuove librerie senza chiedere.
6. Esegui linter e test del progetto sui file nuovi.
7. Se la skill `architecture-docs` è installata, ricorda all'utente di eseguire `/docs`.

## Output atteso

Elenco dei file creati o modificati, con una riga per ciascuno su cosa contiene, e l'esito di lint e test.

## Casi limite

- **Relazioni**: per le chiavi esterne usa una select popolata dall'entità collegata; per le relazioni molti-a-molti chiedi come vanno presentate solo se il progetto non ha già un esempio.
- **Campi sensibili** (password, token): non mostrarli nella lista e non includerli nelle risposte delle API.
- **Eliminazione**: se il progetto usa soft delete (`deletedAt`), rispettalo.
- **Autorizzazioni**: applica lo stesso controllo di accesso usato dagli altri endpoint; se non esiste, segnalalo invece di lasciare l'endpoint aperto in silenzio.
- **Entità già esistente**: non sovrascrivere file; proponi le differenze.

## Verifica finale

- Lint e test passano.
- Ogni campo obbligatorio dello schema è obbligatorio anche nel form e nella validazione del server.
- Nessun valore hardcoded che dovrebbe venire dai token di design.
