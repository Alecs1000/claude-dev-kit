---
name: figma-to-component
description: Traduce un frame o un componente Figma in un componente del progetto usando il server MCP di Figma (get_design_context, get_screenshot), riusando token e componenti esistenti, e genera un test o una storia. Usala quando l'utente incolla un link figma.com o chiede di implementare un design Figma nel codice.
---

# figma-to-component

Porta un frame Figma nel codice senza duplicare quello che esiste già. I token arrivano da Figma tramite `design-tokens-sync`; questa skill li usa, non li ridefinisce.

## Quando usarla

- L'utente incolla un URL `figma.com/design/...` con `node-id`.
- "Implementa questa card", "porta questo screen nel codice".

## Prerequisiti

- Server MCP di Figma connesso in Claude Code. Se non è autorizzato, chiedi all'utente di farlo con `/mcp` e fermati.
- Se è installata la skill Figma `figma-design-to-code`, caricala prima di chiamare `get_design_context` e segui le sue istruzioni.

## Passaggi

1. Ricava `fileKey` e `nodeId` dall'URL.
2. Chiama `get_design_context` sul nodo e `get_screenshot` per avere un riferimento visivo.
3. **Inventario del progetto** prima di scrivere codice:
   - file dei token (`tokens.json`, `tokens/`, variabili CSS, tema Tailwind);
   - componenti esistenti (cartella `components/`, design system interno, Code Connect se configurato con `get_code_connect_map`).
4. **Mappa** ogni elemento del frame su un componente esistente quando possibile, e ogni colore, spaziatura, raggio e tipografia su un token. Annota ciò che non trova corrispondenza.
5. Scrivi il componente nello stile del progetto (framework, styling, naming, props tipizzate). Nessun valore hardcoded se esiste un token equivalente.
6. Genera una storia (Storybook) se il progetto lo usa, altrimenti un test di rendering (Testing Library o equivalente).
7. Confronta il risultato con lo screenshot: se c'è un server di sviluppo o Storybook, apri la pagina e confronta visivamente.

## Output atteso

- Il componente, la storia o il test.
- Una tabella "elemento Figma → componente o token usato".
- L'elenco dei valori senza token corrispondente, da portare al team design.

## Casi limite

- **Token mancante**: usa il token più vicino solo se la differenza è trascurabile e dichiaralo; altrimenti lascia un `TODO(token)` e segnalalo. Non creare token nuovi nel codice.
- **Componente quasi uguale a uno esistente**: proponi una variante o una prop del componente esistente invece di un duplicato.
- **Frame con testo segnaposto o immagini**: usa props per i contenuti; scarica asset solo se l'utente lo chiede.
- **Responsive**: Figma mostra di solito una sola larghezza; chiedi le altre solo se il progetto ha breakpoint definiti e il frame non li copre.

## Verifica finale

- Il componente compila e la storia o il test passano.
- Ricerca di valori esadecimali o `px` letterali nei file nuovi: ognuno deve essere giustificato.
- Confronto visivo con lo screenshot fatto e descritto.
