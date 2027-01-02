# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Une famille de **primitives de niveau OS pour DeepSeek Harness** : 11 modules centraux (Act, Allow, Snip, Check, Nest, Trigger, Seek, Trace, Stage, Ring, Root), 5 modules optionnels (Help, Context, Cost, Backup, Notify), plus un contrat mince, un shell UI optionnel, une CLI de catalogue et un kit uniquement composé de dépendances.

Les modules restent petits et indépendants : un service Host, ≤6 outils agent, zéro dépendance d'exécution, semver indépendant, aucun import croisé entre modules. Le contrat (`dsh-os-contract`) et le shell optionnel sont les seules couches partagées ; le kit ne contient aucun code métier. Les 23 sous-paquets sont alignés sur **DeepSeek Harness `0.4.1-alpha.1`** (orchestration concurrente `isConcurrencySafe` en lecture seule pour le mode PTC `run_code` par défaut et `output.schema` strict, tout en restant compatibles avec `0.4.0-rc.1`).

<!-- automd:compat -->
> **Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (aligné sur `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Licence `MIT` · Dernière vérification `dsh-v0.4.1-alpha.1` (2026-12-29)
<!-- /automd:compat -->

> **Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Il s'agit de paquets communautaires indépendants publiés sous licence MIT.

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="Image principale dsh-os" width="720">
</p>

![Flux de structure dsh-os](docs/assets/dsh-os-flow-v5-light.svg)

![Démo dsh-os](docs/assets/dsh-os-demo.gif)

[![Carte terminal : dsh-check affiche "Check REGRESSION" et quitte avec le code 1](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**Exécutable en 10 minutes :** [`examples/os-kit`](examples/os-kit/README.md) inclut deux démos sans dépendance — Allow + Act + Snip (refus → Grant de 30 minutes → autorisation → révocation → refus) et la barrière de régression Check. `node examples/os-kit/demo.mjs` ne requiert aucune installation ni publication (Node `^24.22.3 || >=26.13.1` recommandé).

**Documentation :** [Démarrage rapide](docs/quickstart.md) ·
[Manuel IA](docs/ai-handbook.md) ·
[Évaluation sur modèle réel](docs/eval-real.md) (10 scénarios, 19/20) ·
[Pont d'approbation Web](docs/presets/web-approval.md) ·
[Architecture 0.3](docs/architecture-0.3.md) ·
[Cartes de capacités IA](docs/ai-capability-cards.md) ·
[Plan de validation](docs/validation/PLAN.md) ·
[Statut de validation](docs/validation/STATUS.md) ·
[Smoke local (0.2.0)](docs/validation/SMOKE.md) ·
[Recettes](docs/recipes/) (barrière CI, écritures agent, presse-papiers) ·
[Dépannage](docs/troubleshooting.md).

## Paquets

| Produit | Paquet | Statut | Conception / Notes |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0 (preuve à une approbation) | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0 (Grant à usage unique) | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0 (capture + marquage taint) | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0 (exécuteur + enveloppe) | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0 (charge utile + taint) | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0 (trace + taint) | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0 (memento + vérif. réf.) | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0 (adaptateurs macOS/Windows) | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0 (livraison filtrée par Grant) | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 optionnel | diagnostic d'installation / premier lancement |
| **Context** | `dsh-scene` | 0.1.0 optionnel | protocole de fournisseur de contexte |
| **Cost** | `dsh-price` | 0.1.0 optionnel | adaptateur pour `dsh-cost-meter` |
| **Backup** | `dsh-timecapsule` | 0.2.0 optionnel | instantané par liste blanche / plan de restauration |
| **Notify** | `dsh-buzz` | 0.1.0 optionnel | registre de canaux / routeur d'attention |
| **Shell** | `dsh-os-shell` | 0.4.0 optionnel | panneau d'approbations/activité anti-injection |
| **CLI** | `dsh-os-cli` | 0.2.0 outil | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 bibliothèque | protocoles result/error/handle |
| **Kit** | `dsh-os-kit` | 0.10.0 méta-bundle | installe les 6 derniers modules |
| **Kernel** | `dsh-os-kernel` | 0.6.0 noyau | pont propre à une approbation |
| **MCP** | `dsh-os-mcp` | 0.2.0 outil | lecture seule par défaut + approbation d'écriture |
| **A2A** | `dsh-os-a2a` | 0.1.0 outil | prototype agent card + protocole de tâches |

**Tous les paquets sont sans scope (unscoped).** Lorsque le nom nu exact était déjà pris ou bloqué par la règle de similarité npm, le paquet utilise un nom proche : **Check → `dsh-canary`**, **Root → `dsh-runtime-env`**, **Trace → `dsh-record`**, **Context → `dsh-scene`**, **Cost → `dsh-price`**, **Backup → `dsh-timecapsule`**, **Notify → `dsh-buzz`**. Les noms de produits restent Check/Root/Trace/Context/Cost/Backup/Notify.

## Installation

```sh
# one-shot: core four + Kernel + Shell
dsh plugin --profile web add dsh-os-kit

# or individually
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-nest
dsh plugin --profile web add dsh-trigger
dsh plugin --profile web add dsh-seek
dsh plugin --profile web add dsh-stage
dsh plugin --profile web add dsh-ring
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-runtime-env
dsh plugin --profile web add dsh-record

# AI gateway kernel (capability registry + os_* verbs)
dsh plugin --profile web add dsh-os-kernel

# optional small modules
dsh plugin --profile web add dsh-help
dsh plugin --profile web add dsh-scene
dsh plugin --profile web add dsh-price
dsh plugin --profile web add dsh-timecapsule
dsh plugin --profile web add dsh-buzz
dsh plugin --profile web add dsh-os-shell

# catalog CLI (no network, prints install plans)
npm i -g dsh-os-cli
dsh-os list
dsh-os doctor
dsh-os approvals list --state ~/.dsh/allow.json

# read-only MCP server prototype
npm i -g dsh-os-mcp
dsh-os-mcp --help

# A2A agent-card/task prototype (stdio)
npm i -g dsh-os-a2a
dsh-os-a2a --help
```

## Structure du dépôt

```
packages/    un paquet npm par primitive
examples/    démos exécutables sans dépendance
docs/        notes de conception et contrat d'implémentation
scripts/     scripts d'échafaudage, de test et de publication
```

## Statut actuel

Les 23 paquets fournissent un MVP 0.1.x–0.4.x : services, outils agent, tests et manifeste de bundle (bibliothèques/CLI selon le cas). La 0.2.0 a ajouté les adaptateurs réels ; la 0.3.0 a ajouté le noyau + flux de demande de permission + actions système de fichiers Act + supervision humaine (exécuteur headless Check, capture presse-papiers Snip, sources agent/fs/webhook Trigger, fournisseurs locator/memento Seek, fenêtres macOS/Windows Stage, adaptateur memento Trace, canaux webhook/ntfy/console Ring et shell React). La 0.4.0 a ajouté les Grants à usage/budget limité (Allow 0.4), le pont d'outils hérités du noyau, l'approbation d'écriture MCP, des exécutions Check plus sûres et `dsh-os-kit` 0.4 à quatre modules. `node scripts/test-all.mjs` lance 21 suites ; `npm run verify` exécute la vérification complète à quatre barrières. Voir les [notes de version 0.4](docs/community/release-notes-0.4.md) pour ce qui est installable et les limites connues.

## Développement

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI et publication

La CI (`.github/workflows/ci.yml`) s'exécute sur une matrice Node 24 / 26 avec cache npm activé et exécute quatre barrières dans l'ordre :

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` exécute `npm pack --dry-run --json` pour chaque `packages/*` et échoue si l'archive manque `package.json`, `index.js`, `cordis.patch.yml`, `README.md` ou `LICENSE`.
- `check-versions` échoue en cas de `version` invalide, de plage `engines.dsh` sans borne supérieure, de `publishConfig.registry` autre que npmjs ou de `dependencies` non vides.

En local, `npm run verify` exécute cette même séquence incluant les tests de paquets.

Les versions ne sont **jamais publiées automatiquement**. `.github/workflows/release.yml` fonctionne uniquement via `workflow_dispatch` : il accepte une entrée `package` séparée par des virgules (par exemple `act,allow` ou `dsh-act`), exécute les mêmes barrières sur Node 24, puis applique `npm pack` aux seuls paquets sélectionnés et téléverse les archives en tant qu'artefacts. La publication reste manuelle : elle requiert le secret `NPM_TOKEN` (jeton npm granulaire limité à `dsh-*`), un environnement protégé par approbation et un `npm publish` explicite des archives vérifiées. Le workflow n'exécute jamais `npm publish`.

## Communauté / Validation

- **Dossier de soumission (préparé, non envoyé) :** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) — une seule entrée (`dsh-allow`) ; [préparation dsh-market](docs/community/dsh-market.md) — en attente de fusion awesome. [launch.md](docs/community/launch.md) est conservé comme archive historique.
- **Notes de version 0.4 :** [中文 / English](docs/community/release-notes-0.4.md).
- **Avancement de validation :** [STATUS](docs/validation/STATUS.md) — au 2026-11-21 : **0/10 entretiens partenaires, 0/3 installations externes actives, 0/1 POC Check** ; les tests smoke mainteneur figurent séparément dans [SMOKE.md](docs/validation/SMOKE.md). Aucune donnée inventée.
- **Présentation officielle Discussions :** **non publiée** — action interrompue par l'utilisateur. La seule voie active reste awesome → dsh-market.
- **RFC amont (suggestions, non obligatoires) :** [`ctx.actions`](docs/rfcs/ctx-actions.md), [`ctx.grant`](docs/rfcs/ctx-grant.md), [`ctx.triggers`](docs/rfcs/ctx-triggers.md).
- **Télémétrie :** [docs/telemetry.md](docs/telemetry.md) — désactivée par défaut ; le runtime par défaut ne contient ni télémétrie ni code réseau.
- **Contribuer :** [CONTRIBUTING.md](CONTRIBUTING.md), [modèles d'issue](.github/ISSUE_TEMPLATE/) et [modèle de PR](.github/PULL_REQUEST_TEMPLATE.md).
- **Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs.

## Licence

MIT.
