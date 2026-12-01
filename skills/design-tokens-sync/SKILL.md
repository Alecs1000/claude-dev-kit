---
name: design-tokens-sync
description: Esporta le Figma Variables in un file JSON di token nel repository (e lo trasforma con Style Dictionary se il progetto lo usa), poi verifica che il codice usi i token e segnala i valori hardcoded. Usala quando l'utente esegue /design-sync o chiede di allineare token, colori o spaziature tra Figma e codice.
---

# design-tokens-sync

Figma è la fonte dei token. Il repository ne tiene una copia JSON versionata, da cui il codice deriva variabili CSS, tema o costanti. Questa skill aggiorna la copia e controlla che il codice la usi.

## Quando usarla

- `/design-sync`.
- Il team design ha cambiato variabili in Figma.
- Revisione di una pull request con molti colori o misure letterali.

## Prerequisiti

- Server MCP di Figma connesso (`/mcp` se non autorizzato).
- URL del file Figma che contiene le variabili. Se non è in `CLAUDE.md` del progetto, chiedilo una volta e suggerisci di salvarlo lì.

## Passaggi

1. Chiama `get_variable_defs` sul file o sul nodo indicato per leggere variabili e modalità (per esempio light e dark).
2. Converti in formato [Design Tokens (DTCG)](https://www.designtokens.org/): `{ "color": { "primary": { "$type": "color", "$value": "#0a84ff" } } }`. Mantieni i nomi Figma convertiti in percorsi (`color/primary` → `color.primary`), una chiave per modalità se ce ne sono più di una.
3. Scrivi il file nel percorso già usato dal progetto (`tokens/tokens.json`, `design-tokens.json`). Se non esiste, proponi `tokens/tokens.json` e chiedi conferma prima di crearlo.
4. Ordina le chiavi alfabeticamente e non aggiungere timestamp, così due esportazioni uguali producono lo stesso file.
5. Se il progetto ha Style Dictionary (`style-dictionary` nelle dipendenze o `sd.config.*`), esegui la build configurata (`npx style-dictionary build` o lo script npm esistente). Non creare una configurazione nuova senza chiedere.
6. **Controllo d'uso**: cerca nei sorgenti (esclusi i file generati e i token stessi) colori esadecimali, `rgb(`, `hsl(` e misure in `px` che corrispondono a un token. Per ognuno indica file, riga e token suggerito.
7. Mostra il diff del file di token e il report.

## Output atteso

- File di token aggiornato (ed eventuali output di Style Dictionary).
- Report: token aggiunti, modificati, rimossi; valori hardcoded con token suggerito; valori hardcoded senza token corrispondente.

## Casi limite

- **Alias** (variabile che punta a un'altra): conservali come riferimento `{color.blue.500}`, non risolverli.
- **Token rimossi in Figma ma usati nel codice**: non cancellarli in silenzio; elencali e chiedi.
- **Nessuna Figma Variable** (solo stili): segnala che gli stili non sono variabili e proponi di leggere i valori dal frame con `get_design_context`, marcandoli come da verificare.
- **Valori letterali legittimi** (`0`, `1px` per bordi, `100%`): non segnalarli.

## Verifica finale

- Il file JSON è valido e la build di Style Dictionary (se presente) passa.
- Una seconda esecuzione senza modifiche in Figma non cambia il file.
- Il report dei valori hardcoded è stato mostrato all'utente.
