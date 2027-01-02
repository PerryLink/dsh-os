# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> SLA d'approbation, accusé de réception, escalade et reçus d'audit immuables pour DeepSeek Harness avec envoi optionnel webhook/ntfy contrôlé par Grant Allow (version actuelle du dépôt : `0.4.1` ; version enregistrée sur npm : `0.4.0` ; les versions non publiées ne sont pas la dernière version npm).

**Ring est un registre de SLA d'approbation — pas une application de notification ni une voie d'approbation à distance.** Par défaut il est totalement hors ligne : aucun canal actif, aucune URL, aucune socket ouverte, uniquement des reçus locaux immuables. `ack` n'approuve pas, `ring_notify` ne fait qu'alerter et la décision finale revient toujours à l'interface Web/hôte.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open-source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-ring
```

Zéro dépendance d'exécution, ESM pur, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. L'hôte émet le Grant sortant (Ring n'émet jamais de Grants)
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. Activation explicite des canaux (aucun I/O réseau à la configuration)
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

Expose `raise`, `configureChannels`, `channels`, `notify`, `tick`, `ack`, `escalate`, `resolve`, `list`, `get` et `receipts`.

## Canaux de notification et sortie contrôlée par Grant

- **Hors ligne par défaut** : le registre démarre vide ; activez explicitement via `channels` dans la config du plugin ou `configureChannels({ webhook?, ntfy?, console? })`. `webhook` prend en charge HMAC `X-Ring-Signature: sha256=<hex>` et un délai de 5 s ; `ntfy` pointe par défaut vers `https://ntfy.sh` ; `console` écrit uniquement sur stdout. Les charges utiles excluent motifs, arguments, chemins, secrets et rappels d'approbation.
- **Sortie contrôlée par Grant** : vérifie `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })` avant l'envoi. `requireGrant` vaut `true` par défaut (`false` uniquement pour tests/migrations). `tick()` automatique utilise le `subject` configuré et écrit un reçu `blocked` sans autorisation ; `notify()`/`ring_notify` rejettent l'absence de `subject` avec `E_INVALID_ARGUMENT` et l'absence de Grant avec `E_DENIED` (`subcode: 'grant_required'`) sans écrire de reçu.

## États SLA et reçus immuables

- **Chaîne par défaut** : `t0 = 0 s (local)`, `t1 = 3 min (local)`, `t2 = 10 min (webhook)`, `t3 = 30 min (voice)`, expiration après 60 min (`expired`). Les cas `ack` cessent d'escalader ; les cas expirés ne rouvrent que via `escalate(id, { to })` (décisions marquées `late`) ; chaque `tick` émet au plus une escalade pour le plus haut niveau échu.
- **Reçus immuables** : `kind` vaut `delivery`, `blocked`, `escalation`, `ack`, `decision` ou `expiry` avec `dedupeKey` stable (`<caseId>:t<level>:<channel>`), figés et renvoyés sous forme de copies défensives.

## Outils d'agent

| Outil | Arguments |
| --- | --- |
| `ring_raise` | `source`, optionnels `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, optionnel `to` |
| `ring_list` | optionnel `status` |
| `ring_receipts` | `id` |
| `ring_channels` | aucun |
| `ring_notify` | `id`, optionnel `channel` (transmet strictement `exec.subject`) |
| `ring_tick` | optionnel `at` (epoch ms) |

Il n'existe volontairement pas de `ring_resolve` exposé au modèle ; seul l'humain/hôte enregistre la décision finale.

## Erreurs

| Code | Signification |
| --- | --- |
| `E_STATE` | Transition illégale (ex. `ack`/`resolve` sur un cas fermé ou expiré) |
| `E_NOT_FOUND` | `id` de cas inconnu |
| `E_INPUT` | Argument, risque, statut, horodatage, cible ou canal invalide |
| `E_INVALID_ARGUMENT` | `notify()`/`ring_notify` sans `subject` avec `requireGrant` actif |
| `E_DENIED` | Aucun Grant actif `ring:notify` (`subcode: 'grant_required'`) |
| `E_TTL` / `E_CHAIN` | `ttlMs` invalide ou chaîne d'escalade invalide/dupliquée |
| `E_UNAVAILABLE` | Canal non configuré, échec d'envoi ou délai expiré |

## Périmètre

- Aucune persistance, télémétrie, serveur web entrant, approbation distante ni réseau automatique ; délai par défaut de 5 s et un échec ne devient jamais une décision d'approbation.

## Tests et licence

```sh
cd packages/ring
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie Cordis 4.x et contrat de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
