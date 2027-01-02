# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Protocole de topologie d'écrans, de fenêtres et d'espaces avec zones relatives, intention annulable et adaptateurs natifs optionnels pour DeepSeek Harness (version actuelle du dépôt : `0.2.1` ; version enregistrée sur npm : `0.2.0` ; les versions non publiées du dépôt ne sont pas la dernière version npm).

**Stage gère la topologie des écrans et fenêtres via `ctx.stage` et huit outils `stage_*`, avec des zones relatives `0..1` sur `workArea`, des intentions annulables protégées par `topologyHash` et des adaptateurs natifs expérimentaux optionnels (`mock` par défaut).**

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-stage
```

Pure ESM, zéro dépendance à l'exécution, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.stage` et dispositions par zones

```js
apply(ctx, { adapter: 'mock' }) // ou 'macos' / 'windows'
const stage = ctx.get('stage')
```

- Définit des dispositions relatives `0..1` sur le `workArea` de chaque écran pour rester indépendant de la résolution.
- Enregistre chaque application comme intention annulable vérifiée par `topologyHash`, rejetant un état obsolète avec `stale_topology`.

## Adaptateurs natifs expérimentaux optionnels

- **`mock`** (par défaut) : adaptateur déterministe en mémoire pour la planification et les tests.
- **`macos`** : adaptateur JXA/AX nécessitant Accessibilité et Automatisation (sans enregistrement d'écran).
- **`windows`** : adaptateur PowerShell `Add-Type` P/Invoke utilisant le DPI PMv2 et les bordures visibles DWM.
- **Linux / Wayland** : non pris en charge actuellement.

## Outils d'agent

| Outil | Rôle |
| --- | --- |
| `stage_topology` | Lire la topologie planifiée actuelle des écrans et fenêtres |
| `stage_layout_set` | Définir ou mettre à jour une disposition nommée par zones relatives |
| `stage_layout_apply` | Appliquer une disposition vérifiée par `topologyHash` avec intention annulable |
| `stage_layout_list` | Lister les dispositions enregistrées |
| `stage_undo` | Annuler la dernière modification de disposition |
| `stage_live_topology` | Observer la topologie réelle via l'adaptateur natif |
| `stage_live_move` | Déplacer un identifiant de fenêtre explicitement observé |
| `stage_live_resize` | Redimensionner un identifiant de fenêtre explicitement observé |

## Sécurité et limites

- N'accepte que les identifiants de fenêtre explicitement observés (rejette `all`, `*` et les IDs non observés) et ne lit jamais les titres de fenêtre.
- Les adaptateurs natifs exécutent des scripts fixes avec `shell: false`, vérifient lecture avant écriture (`expect`) et expirent après 5 s sur macOS / 8 s sur Windows.

## Tests et licence

```sh
cd packages/stage
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugins Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
