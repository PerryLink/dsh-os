# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Matrice en mémoire de déclencheurs événement-action avec déduplication, DSL de conditions, cooldown et sources `agent` / `fs` / `webhook` pour DeepSeek Harness (version actuelle du dépôt : `0.4.1` ; version enregistrée sur npm : `0.4.0` ; les versions non publiées du dépôt ne sont pas la dernière version npm).

**Trigger achemine les événements vers des actions via `ctx.triggers` et sept outils `trigger_*`, offrant une livraison au moins une fois avec déduplication, un `cooldownMs` par déclencheur, une projection de charge masquée limitée à 2 Kio et la propagation de contamination des sources.**

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM, zéro dépendance à l'exécution, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.triggers` et sémantique d'exécution

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- En mémoire uniquement ; livraison au moins une fois avec déduplication, DSL de conditions et `cooldownMs` par déclencheur.
- `runs()` stocke une projection masquée de `payload` limitée à 2 Kio accompagnée d'un `path` d'affichage.

## Sources d'événements intégrées

- **`agent`** : écoute `session/event`, `agent/error` et `agent/status`.
- **`fs`** : diff d'instantanés non récursif sur `ctx.fs.watch` avec `debounceMs: 300`.
- **`webhook`** : monte `POST /os-trigger/<token>` sur `ctx.webServer`, loopback uniquement sauf `allowNonLoopback: true`, limité par `maxBodyBytes: 262144` et `replayWindowMs: 300000`, avec signature HMAC `x-dsh-trigger-signature-256` optionnelle via `secretEnv`.

## Outils d'agent

| Outil | Rôle |
| --- | --- |
| `trigger_register` | Enregistrer un déclencheur avec filtre d'événement, DSL de conditions et `cooldownMs` |
| `trigger_list` | Lister les déclencheurs enregistrés |
| `trigger_fire` | Déclencher manuellement un événement (non contaminé) |
| `trigger_runs` | Inspecter les exécutions récentes et leurs projections masquées de 2 Kio |
| `trigger_sources` | Lister l'état des sources `agent` / `fs` / `webhook` |
| `trigger_source_start` | Démarrer une source d'événements |
| `trigger_source_stop` | Arrêter une source d'événements |

## Sécurité et propagation de contamination

- Les exécutions issues de sources portent `tainted: true` et `taintSource` sur la ligne d'exécution et la projection de charge ; seul `trigger_fire` manuel reste non contaminé.
- `webhook` est restreint au loopback par défaut et protège l'entrée par vérification HMAC et fenêtre anti-rejeu `replayWindowMs`.

## Tests et licence

```sh
cd packages/trigger
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugins Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
