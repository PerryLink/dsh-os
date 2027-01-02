# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Canari de régression de mise à niveau pour DeepSeek Harness (version actuelle du dépôt : `0.4.2` ; version enregistrée publiée : `0.4.1` — les versions non publiées ne sont pas présentées comme la dernière version npm).

`dsh-canary` (nom du produit **Check**) est un **canari de mise à niveau, pas un vérificateur de mise à jour** : il compare deux exécutions appariées (référence vs candidat) sur quatre dimensions (`result`, `trajectory`, `cost`, `approvals`) et ne fait échouer la CI qu'en cas de régression réelle. `check_compare` conserve `dsh.check.diff/v1` avec une enveloppe `os.result/v1` ; `dsh-check run` exécute `dsh --profile headless --json` par tâche (exige un checkout/CLI DSH et une clé modèle ; `check_run` exige un Allow Grant, un budget et un audit).

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open source indépendant.

## Installation

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

En tant que plugin Cordis :

```sh
dsh plugin --profile web add dsh-canary
```

Nécessite Node.js 22.19+ (ou 24.9+). Zéro dépendance d'exécution.

## CLI et exécuteur (Runner)

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

Codes de sortie : `0` pour `pass`/`warning` ou succès complet ; `1` pour `regression` ou échec d'une tâche ; `2` pour erreur d'usage/entrée (`--dsh-bin` manquant, etc.).

Utilisation programmatique :

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

Le délai d'expiration est géré par l'exécuteur (`SIGINT` puis `SIGKILL` après 5 s). stdout est plafonné à 2 MiB et stderr à 64 KiB.

## Sécurité par défaut

- **Grant obligatoire** : `check_run` exige un Allow Grant pour `check:run` (ou `act:invoke:check.run`) ; en son absence, échoue en mode fermé avec `E_DENIED`.
- **Plafonds de budget** : `maxRunsPerHour` (10 par défaut) et, avec `costMeter`, `maxCostUsd` (5 par défaut) ; renvoie `E_LIMIT` si dépassé.
- **Environnement assaini et binaire épinglé** : hérite uniquement de `PATH`, `HOME`, `DSH_*`, `NODE_*` (`NODE_OPTIONS` et clés API hôtes supprimés) ; `allowedDshBins` verrouille `dshBin`.
- **Audit** : consigne les métadonnées dans `ctx.check.audit()` (200 dernières entrées) sans jamais enregistrer les prompts.

## Règles de comparaison et rapport JSON

| Dimension | Changement | Verdict |
| --- | --- | --- |
| result | Toute différence profonde ou tâche manquante | **regression** |
| trajectory | Augmentation de `errors` | **regression** |
| trajectory | `steps` ou `toolCalls` augmente de **> 20 %** | warning |
| cost | `usd` augmente de **> 25 %** | warning |
| approvals | Augmentation de `asked` ou `rejected` | warning |

Seuils stricts (+20 % / +25 % exacts ne déclenchent pas d'avertissement). Les avertissements conservent le code `0` ; une régression non flaky retourne `1`. `--json` produit `dsh.check.diff/v1`.

## Plugin Cordis et outils agent

Monté via `cordis.patch.yml` fournissant `ctx.check` (`compare`, `run`, `audit`) :

- `check_compare` — accepte `old`, `new` et `allowFlaky` optionnel, retourne `dsh.check.diff/v1` et l'enveloppe `os.result/v1`.
- `check_run` — enregistré uniquement avec `dshBin` ou un `runner` injecté, soumis à Grant, budget et audit.

## Tests

```sh
cd packages/check
node --test
```

## Licence

MIT.

## Compatibilité DSH

- Adapté à **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugin Cordis 4.x, `engines.dsh` : `>=0.2.2-alpha.2 <0.5.0-0`).
