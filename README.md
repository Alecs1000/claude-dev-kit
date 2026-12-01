# claude-dev-kit

## Cos'è

Un kit che installa con un solo comando le skill, i comandi slash, gli esempi di hook e i template di Claude Code scelti dal team di design e sviluppo (Figma, VS Code, Claude Code), che poi ognuno può modificare per le proprie esigenze.

## Perché

Ogni fatto ha una sola fonte, e tutto il resto viene generato leggendola:

- i **token di design** vengono dalle Figma Variables e finiscono in un file JSON nel repository;
- lo **schema dati** viene dalle migrazioni (o da `prisma/schema.prisma`);
- i **diagrammi** vengono dal codice sorgente e da file testuali (D2, Mermaid).

Le skill del kit sono i generatori: leggono la fonte e scrivono i derivati. I file generati non si modificano a mano: si rigenerano, e la CI fallisce se qualcuno dimentica di farlo. Anche il kit segue la stessa regola: `skills.manifest.json` è la fonte unica delle skill upstream, con ogni versione fissata a un commit.

## Contenuto

### Skill upstream (da `skills.manifest.json`)

| Skill | Fonte | Licenza | Installazione | Scopo |
|---|---|---|---|---|
| `apple-design` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT | git | Revisione UI/UX secondo le Human Interface Guidelines di Apple |
| `no-ai-slop` | [petergyang/no-ai-slop](https://github.com/petergyang/no-ai-slop) | MIT | git | Revisione di bozze per renderle più chiare e meno generiche |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 | git | Direzione visiva distintiva per nuove UI |
| `design-taste-frontend` | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) | MIT | git | Taste Skill v2: principi anti-generico per siti e landing page |
| `high-end-visual-design` | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) | MIT | git | Variante Taste Skill: stile curato e morbido (attivata solo per nome) |
| `minimalist-ui` | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) | MIT | git | Variante Taste Skill: UI editoriale minimalista (attivata solo per nome) |
| `redesign-existing-projects` | [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) | MIT | git | Variante Taste Skill per redesign; l'autore la considera ritirata |
| `brandkit` | [Leonxlnx/imagegen-skills](https://github.com/Leonxlnx/imagegen-skills) | MIT | git | Generazione di brand kit e linee guida visive |
| `cook` | [Leonxlnx/cook](https://github.com/Leonxlnx/cook) | MIT | git | Build visive iterative che devono corrispondere a riferimenti |
| `unlazy` | [Leonxlnx/unlazy](https://github.com/Leonxlnx/unlazy) | MIT | git | Gate di completamento per lavori lunghi e complessi |
| `pdf`, `docx` | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 | git | Lettura e generazione di PDF e Word |
| `design-critique`, `design-handoff`, `accessibility-review`, `ux-copy`, `design-system` | plugin `design` di [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) | Apache-2.0 | plugin | Critica, handoff, accessibilità, testi UX, design system |
| `code-review`, `debug`, `documentation`, `testing-strategy`, `architecture`, `system-design`, `deploy-checklist` | plugin `engineering` di [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) | Apache-2.0 | plugin | Revisione, debug, documentazione, test, architettura, deploy |
| `smart-task-router` | [celiktech24-cell/smart-task-router](https://github.com/celiktech24-cell/smart-task-router) | MIT | plugin | Pianificazione e instradamento dei compiti per modello e sforzo |
| `react-best-practices` | plugin [vercel/vercel-plugin](https://github.com/vercel/vercel-plugin) | Apache-2.0 | plugin | Buone pratiche React (`vercel:react-best-practices`) |

Le voci **git** vengono copiate dall'installatore, fissate a un commit. Le voci **plugin** si installano con il sistema di plugin di Claude Code: l'installatore stampa i comandi, non li esegue.

### Skill del kit (`skills/`)

| Skill | Scopo |
|---|---|
| `architecture-docs` | Diagramma di sistema (D2), grafo delle dipendenze, diagramma ER, documento HTML e PDF in `docs/generated/` |
| `new-crud` | Route, form, lista, test e documentazione per un'entità del modello dati |
| `figma-to-component` | Da frame Figma a componente del progetto, riusando token e componenti esistenti |
| `design-tokens-sync` | Figma Variables → token JSON (e Style Dictionary), con report dei valori hardcoded |
| `docs-freshness-check` | Fallisce se `docs/generated/` non corrisponde a una rigenerazione (step di CI) |
| `release` | Test, build, changelog, versione proposta e tag locale, senza pubblicare |

### Altri file

| Percorso | Contenuto |
|---|---|
| `commands/` | Comandi slash: `/docs`, `/new-crud`, `/design-sync`, `/release`, `/cook` |
| `hooks/settings.example.json` | Esempi di hook, tutti disattivati |
| `templates/CLAUDE.md` | Regole di progetto da copiare nel repository |
| `templates/gitignore-additions.txt` | Righe da aggiungere al `.gitignore` (`cook/`, stato degli agenti) |
| `templates/github-workflow-docs.yml` | Workflow di CI per `docs-freshness-check` |
| `scripts/` | `build-docs.mjs`, `docs-freshness.mjs`, `check-skills.mjs` |
| `examples/sample-project/` | Progetto minimo usato dai test di generatori e CI |
| `examples/studio-booking/` | App Next.js di prova (prenotazione sale prove) per provare tutti i comandi del kit: vedi il suo README |

## Requisiti

- [Claude Code](https://www.claude.com/product/claude-code)
- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) 20 o superiore (installatore e script del kit; `cook` chiede Node 18+, `unlazy` Node 16+)
- [ffmpeg](https://ffmpeg.org) nel PATH, per lo script `side-by-side.mjs` di `cook`
- Facoltativi, per diagrammi e PDF di `architecture-docs`:
  - [mermaid-cli](https://github.com/mermaid-js/mermaid-cli) (`mmdc`, richiede Node 22.13+) e [D2](https://d2lang.com) per disegnare i diagrammi. Su macOS: `brew install d2` e `npm install -g @mermaid-js/mermaid-cli`; su Windows e Linux D2 si installa anche con `go install github.com/d2lang/d2@v0.10.1`;
  - [Typst](https://typst.app) oppure un browser basato su Chromium (Chrome, Chromium, Edge, Brave; variabile `CHROME_PATH` per altri percorsi, per esempio il Chrome for Testing di Playwright) per il PDF. Senza `mmdc` e `d2` il PDF contiene i diagrammi come testo sorgente, non disegnati;
  - [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) o [madge](https://github.com/pahen/madge) (JS/TS) e [pydeps](https://github.com/thebjorn/pydeps) (Python) per grafi più precisi. Senza, il kit usa uno scanner interno degli import.

## Installazione

Clona il repository (privato: serve l'accesso su GitHub) e lancia l'installatore:

```bash
git clone https://github.com/Alecs1000/claude-dev-kit.git && cd claude-dev-kit
```

macOS / Linux:

```bash
./install/install.sh --dry-run
```

```bash
./install/install.sh
```

Windows (PowerShell):

```powershell
.\install\install.ps1 --dry-run
.\install\install.ps1
```

Gli script controllano Node 20+ e chiamano `install/install.mjs`, che puoi anche lanciare direttamente con `node install/install.mjs`.

Opzioni:

| Opzione | Effetto |
|---|---|
| `--scope user` | Default. Installa in `~/.claude/skills` e `~/.claude/commands` |
| `--scope project` | Installa in `.claude/skills` e `.claude/commands` del progetto (`--project <dir>`, default cartella corrente) |
| `--only a,b` | Solo le skill indicate (i comandi seguono la skill a cui appartengono) |
| `--update` | Sostituisce le skill già presenti che differiscono, dopo un backup |
| `--dry-run` | Mostra cosa farebbe, senza scaricare né modificare nulla |
| `--list` | Elenca le skill del manifest |

Esempi:

```bash
node install/install.mjs --dry-run --scope project --only architecture-docs,docs-freshness-check
```

```bash
node install/install.mjs --only cook,unlazy
```

Cosa fa l'installatore:

- per le voci git scarica in una cartella temporanea esattamente il commit indicato in `ref` e copia solo il percorso della skill;
- prima di sovrascrivere fa un backup in `~/.claude/backups/<timestamp>/`;
- scrive `.claude-kit.lock.json` (in `~/.claude/` o `.claude/` del progetto) con commit e hash installati;
- è idempotente: una seconda esecuzione non scarica e non modifica nulla;
- non sovrascrive mai una skill modificata a mano senza `--update`;
- per le voci plugin stampa i comandi `claude plugin marketplace add …` e `claude plugin install …`;
- **non installa mai hook.**

### Alternativa: singole skill con `npx skills add`

Per prendere una sola skill upstream senza il kit puoi usare la CLI [skills](https://github.com/vercel-labs/skills):

```bash
npx skills add Leonxlnx/unlazy
```

In questo caso la versione non è fissata dal manifest del kit e il lock del kit non la registra.

## Uso

| Comando | Cosa produce |
|---|---|
| `/docs [percorso]` | Esegue `architecture-docs`: `docs/generated/` con `architecture.d2`, `dependencies.mmd`, `er.mmd`, `stack.json`, più `architecture.html` e, se c'è Typst o Chrome, `architecture.pdf` |
| `/new-crud <entità>` | Route o endpoint, form, lista, test e documentazione per l'entità, nello stile del progetto |
| `/design-sync [url-figma]` | File di token aggiornato dalle Figma Variables e report dei valori hardcoded |
| `/release [major\|minor\|patch\|X.Y.Z]` | Test, build, CHANGELOG, versione e tag locale dopo conferma; i comandi di pubblicazione vengono solo stampati |
| `/cook <brief>` | Avvia la skill `cook` con il brief: ciclo di build, still, critica e correzione finché il risultato corrisponde ai riferimenti |
| `/unlazy …` | Comando della skill `unlazy` (per esempio `/unlazy tree 5 <compito>`): definisce i gate di completamento prima di iniziare e non chiude il lavoro finché non sono soddisfatti |

Senza Claude Code puoi eseguire gli stessi generatori a mano:

```bash
node scripts/build-docs.mjs --project path/del/progetto
```

```bash
node scripts/docs-freshness.mjs --project path/del/progetto
```

Il motore del PDF si sceglie con `--pdf-engine auto|typst|browser` (default `auto`: Typst se c'è, altrimenti il browser).

Per provare tutto su un progetto realistico usa [examples/studio-booking](examples/studio-booking/README.md): ha una tabella senza schermate per `/new-crud`, valori hardcoded per `/design-sync` e un changelog pronto per `/release`.

Per il modello di regole e la CI nei progetti:

1. copia `templates/CLAUDE.md` nella radice del progetto e completa i `TODO`;
2. aggiungi `templates/gitignore-additions.txt` al `.gitignore`;
3. copia `templates/github-workflow-docs.yml` in `.github/workflows/`.

Nota: il comando `/cook` del kit e la skill `cook` hanno lo stesso nome. Se nella tua versione di Claude Code uno dei due nasconde l'altro, rinomina `commands/cook.md` (per esempio `cook-brief.md`).

## Personalizzare

- **Modificare una skill installata**: modifica i file in `~/.claude/skills/<nome>/`. L'installatore se ne accorge e non la sovrascrive più senza `--update` (e in quel caso fa prima un backup). Per condividere la modifica con il team, portala in `skills/` del kit o proponila upstream.
- **Aggiungere una skill del kit**: crea `skills/<nome>/SKILL.md` con frontmatter `name` (uguale alla cartella) e `description` (quando usarla, senza parentesi angolari) e le sezioni Quando usarla, Passaggi, Output atteso, Casi limite, Verifica finale. Poi `node scripts/check-skills.mjs`.
- **Aggiungere una skill upstream**: aggiungi una voce a `skills.manifest.json` con `ref` uguale a un commit SHA (`git ls-remote <url> HEAD`), verifica la licenza e aggiorna la tabella qui sopra.
- **Escludere una skill**: toglila dal manifest nel tuo fork, oppure usa `--only` per installare solo quelle che vuoi.

## Aggiornare

```bash
git pull
```

```bash
node install/install.mjs --update
```

Leggi prima [CHANGELOG.md](CHANGELOG.md): ogni cambio di commit fissato nel manifest è annotato lì, con il motivo.

I commit sono fissati per tre ragioni: tutti nel team hanno esattamente la stessa versione di ogni skill; un aggiornamento upstream non cambia il comportamento di Claude Code senza che qualcuno lo abbia letto e approvato; l'installazione è riproducibile e verificabile tramite il lock file. Per passare a una versione più recente si aggiorna `ref` nel manifest, con una pull request che spiega cosa cambia.

## Hook opzionali

Il kit non attiva nessun hook. `hooks/settings.example.json` contiene, sotto `_disabled_hooks`:

- **PostToolUse** (`hooks/scripts/lint-changed-file.mjs`): dopo una modifica di file esegue il linter del progetto (eslint, biome, stylelint o ruff, se presenti) solo su quel file. Non usa `--fix`: se ci sono errori li restituisce a Claude.
- **Stop** (`hooks/scripts/docs-reminder.mjs`): se sono cambiati file in `src/` o nello schema ma non in `docs/generated/`, ricorda di eseguire `/docs`. Non blocca e non modifica nulla.

Per attivarne uno, leggi lo script, sostituisci `PATH_TO_KIT` con il percorso assoluto del kit e copia il blocco nella chiave `hooks` di `.claude/settings.local.json` (solo per te, in questo progetto) o di `~/.claude/settings.json` (tutti i progetti). Per disattivarlo, togli il blocco. Documentazione: [hook di Claude Code](https://docs.claude.com/en/docs/claude-code/hooks).

### Hook Stop di Unlazy

Unlazy include un hook Stop facoltativo che impedisce a Claude di fermarsi finché i gate definiti non sono soddisfatti o le attività lanciate non sono concluse. Non esegue controlli: legge lo stato dei gate. Dopo sei blocchi consecutivi senza progressi si sblocca da solo e lascia un passaggio di consegne esplicito.

**Va attivato solo con il consenso esplicito di chi usa quelle impostazioni**, perché cambia il modo in cui Claude termina le sessioni. Il kit non lo installa mai. Comandi documentati nel [README di unlazy](https://github.com/Leonxlnx/unlazy):

```bash
node ~/.claude/skills/unlazy/scripts/install-hooks.mjs
```

Scrive `.claude/settings.local.json` del progetto corrente. Varianti: `--scope api`; `--shared` scrive percorsi assoluti nelle impostazioni condivise del progetto (poco portabile); `--global` scrive le impostazioni utente. Se il file esiste già ne crea una copia `<file>.unlazy.bak`.

Per disattivarlo:

```bash
node ~/.claude/skills/unlazy/scripts/install-hooks.mjs --uninstall
```

Aggiungi `.unlazy/` e `.unlazy-hook-state.json` al `.gitignore` (sono già in `templates/gitignore-additions.txt`).

## Crediti e licenze

Il codice di questo kit è rilasciato con licenza MIT (vedi [LICENSE](LICENSE); TODO: confermare il titolare del copyright). Le skill upstream restano dei rispettivi autori e con le rispettive licenze; l'installatore le scarica dalla fonte, il kit non ne contiene copie.

| Progetto | Autore | Link | Licenza |
|---|---|---|---|
| cook | Leon Lin (Leonxlnx) | https://github.com/Leonxlnx/cook | MIT |
| unlazy | Leon Lin (Leonxlnx) | https://github.com/Leonxlnx/unlazy | MIT |
| Taste Skill | Leon Lin (leonxlnx) | https://github.com/leonxlnx/taste-skill | MIT |
| imagegen-skills (`brandkit`) | Leon Lin (Leonxlnx) | https://github.com/Leonxlnx/imagegen-skills | MIT |
| apple-design | Emil Kowalski | https://github.com/emilkowalski/skills (scheda: https://www.ui-skills.com/skills/emilkowalski/apple-design) | MIT |
| no-ai-slop | Peter Yang | https://github.com/petergyang/no-ai-slop | MIT |
| frontend-design, pdf, docx | Anthropic | https://github.com/anthropics/skills | Apache-2.0 (file `LICENSE.txt` di ogni skill) |
| Plugin `design` ed `engineering` | Anthropic | https://github.com/anthropics/knowledge-work-plugins | Apache-2.0 |
| vercel-plugin | Vercel | https://github.com/vercel/vercel-plugin | Apache-2.0 |
| smart-task-router | celiktech24-cell | https://github.com/celiktech24-cell/smart-task-router | MIT |

## Diagramma del framework

Sorgente in [docs/diagramma.md](docs/diagramma.md).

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

## Contribuire

Vedi [CONTRIBUTING.md](CONTRIBUTING.md). In breve: una modifica per pull request, `npm test` deve passare (la CI ripete tutto su Windows, macOS e Linux con D2, mermaid-cli, Typst e Chrome installati), ogni nuova voce upstream ha commit fissato e licenza verificata.

## Stato del progetto

Versione 0.1.0, non ancora pubblicata. `TODO` aperti:

- [ ] Il repository è privato: per usarlo nella CI di altri progetti serve un token con accesso in lettura (vedi `templates/github-workflow-docs.yml`).
- [ ] Titolare del copyright nella licenza MIT del kit.
- [ ] Lingua delle risposte e dei commenti nel template `CLAUDE.md` (decisione del team).
- [ ] `redesign-existing-projects` è ritirata upstream: decidere se tenerla.
- [ ] Le varianti Taste Skill (`high-end-visual-design`, `minimalist-ui`, `redesign-existing-projects`) sono fissate all'ultimo commit che le contiene (`b9ca2fd`); upstream non le mantiene più.
