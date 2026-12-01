# Diagramma del framework

Come si collegano Figma, Claude Code, il repository di progetto e la CI. Aggiorna questo diagramma (e la copia nella README) quando cambia la struttura del kit.

```mermaid
flowchart LR
    F[Figma<br/>screen, componenti, variabili] -->|MCP| CC
    F -->|esporta variabili| T[Token JSON<br/>nel repository]
    T --> CC
    subgraph CC[Claude Code]
        S[Skill<br/>upstream + custom]
        U[Unlazy<br/>gate di completamento]
        K[Cook<br/>build visive iterative]
        C[Comandi slash]
        H[Hook opzionali]
    end
    CC --> R[Repository di progetto<br/>codice, schema, CLAUDE.md]
    R --> B[Build e generatori<br/>architecture-docs, new-crud]
    B --> D[Documentazione PDF<br/>architettura e codice]
    R --> CI[CI<br/>docs-freshness-check, test]
    CI -.->|fallisce se i file generati non sono aggiornati| R
```
