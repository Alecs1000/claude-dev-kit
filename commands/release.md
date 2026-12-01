---
description: Prepara una release (test, build, changelog, versione, tag locale) con la skill release. Non pubblica nulla senza conferma.
argument-hint: "[major|minor|patch|X.Y.Z]"
---

Usa la skill `release`. Livello o versione richiesti: $ARGUMENTS (se vuoto, proponi tu la versione e spiega perché).

Chiedi conferma prima del commit e del tag. Non eseguire `git push`, `npm publish` o `gh release create`: stampali soltanto.
