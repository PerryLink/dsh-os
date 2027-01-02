# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Adaptateur de coûts optionnel pour DeepSeek Harness : relais de compteur, registre local de budgets USD et garde pré-exécution (version actuelle du dépôt : `0.1.1` ; version enregistrée publiée : `0.1.0` — les versions non publiées ne sont pas présentées comme la dernière version npm).

**Ce module est un adaptateur, pas un compteur.** Associez-le à `dsh-cost-meter` pour les résumés de dépenses ; `dsh-price` (nom du produit **Cost**) gère uniquement les budgets USD locaux et la garde pré-exécution — il **ne compte jamais les tokens, ne tarife pas les appels, ne stocke pas l'historique de dépenses et n'effectue aucune requête réseau**.

> `dsh-cost` sur npm appartient à un autre projet ; ce module est publié sous le nom `dsh-price`.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

Zéro dépendance d'exécution, sans build, Node.js 22.19+ (ou 24.9+).

## Ce qu'il est / n'est pas

| Capacité | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| Comptage de tokens, tarification, registre de dépenses | oui | **non** |
| Lecture d'un compteur installé | — | oui (`ctx.costMeter` / `ctx.cost`) |
| Registre local de budgets USD | optionnel intégré | **oui** (`ctx.cost`) |
| Garde pré-exécution de budget (`E_LIMIT`) | — | **oui** |
| Réseau / télémétrie | politique propre | **aucune** |

Sans compteur installé, `summary()` indique l'indisponibilité tandis que le registre de budgets et la garde continuent de fonctionner.

## Service hôte `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// Dépassement : { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` interroge d'abord `ctx.costMeter` (en s'ignorant lui-même) et projette `today`, `month`, `total`, `budgetUsed` depuis `getState()` ; ne lève jamais d'exception et retourne `{ available: false, reason }`.
- Les budgets sont indexés par `(scope, period)` (`scope` : exact ou `global`/`*` ; `period` : `session`/`day`/`month`/`total`). `check()` évalue strictement tous les budgets correspondants et retourne `E_LIMIT` en cas de dépassement ; les entrées invalides lèvent `E_INVALID_ARGUMENT`.
- En mémoire par défaut ; passez `{ stateFile }` pour une persistance JSON atomique (version `1`). Un fichier corrompu échoue en mode fermé avec `E_STATE` au montage.

## Outils agent

- `cost_summary` — aucun argument ; retourne `summary()`.
- `cost_budget_set` — `limitUsd` requis ; `scope`, `period` optionnels.
- `cost_budget_check` — `estimatedUsd` requis ; `scope`, `spentUsd`, `period` optionnels ; en cas de dépassement retourne `{ allowed: false, code: 'E_LIMIT' }`.

## Tests

```sh
cd packages/cost
node --test
```

## Licence

MIT.

## Compatibilité DSH

- Adapté à **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugin Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
