# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Noyau léger de capacités pour `dsh-os` : protocole de descripteurs, registre, pont d'outils hérités, six verbes `os_*`, pont d'autorisations Allow, barrière de contamination par empreinte de contenu et journal d'idempotence optionnel (version actuelle du dépôt : `0.6.2` ; version enregistrée sur npm : `0.6.1` ; les versions non publiées ne sont pas la dernière version npm).

`dsh-os-kernel` est une couche de routage et de protocole, pas un système d'exploitation : il ne stocke aucun presse-papiers, n'ouvre aucune fenêtre, n'exécute aucune vérification et n'écrit aucun fichier métier. Chaque module reste autonome.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open-source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-os-kernel
```

Aucune dépendance d'exécution, ESM pur, Node.js 22.19+ (ou 24.9+).

## Périmètre fonctionnel

1. **Protocole de descripteurs** : `validateDescriptor()` / `normalizeDescriptor()` valident et normalisent les descripteurs (`id`, `title`, `summary`, `whenToUse`, `whenNotToUse`, `inputSchema`, `risk`, `permissions`, `handler`, etc.).
2. **Registre et `KernelService`** : `register`, `list`, `search`, `resolve`, `invoke`, entrées différées, `E_CONFLICT` en cas de collision, 9 classes d'erreurs `E_*`, ainsi que `refreshLegacy({ scope })` et `stats()`.
3. **Six verbes de passerelle** : `os_find` (cartes de capacité), `os_do` (exécution `os.result/v1`), `os_request` (demande `cap:<id>` ou `cap:<id>:tainted` via `ctx.allow`), `os_observe` (rafraîchit et met en cache une autorisation à usage unique), `os_help` (étapes et risques) et `os_status` (modules, compteurs `legacy`/`capabilities` et état).

## Pont d'autorisations et barrière de contamination par empreinte

- **Pont Allow** : `cap:<descriptor.id>` (ex. `cap:act.fs.write`) relie `os_request` → `os_observe` (consommation unique mise en cache par `subject + id + empreinte des arguments`, sans stocker les arguments bruts) → `os_do`.
- **Barrière de contamination par empreinte** : calcule le SHA-256 du texte renvoyé par `snip_get`, `seek_resolve`, `trigger_runs` et tout résultat portant un `taintToken` (registre en mémoire limité à 256 empreintes, sans journaliser de texte en clair). Écrire une empreinte enregistrée via `act.fs.write` exige le Grant de base plus `cap:act.fs.write:tainted` ou un `taintToken` valide à usage unique (5 min) ; sinon `os_do` renvoie `E_DENIED` (`subcode: "grant_required"`). Couvre uniquement la réutilisation exacte de texte et ne remplace pas un bac à sable.

## Journal d'idempotence et montage passerelle seule

- **Journal d'idempotence** : `os_do` réutilise `idempotencyKey` en mémoire ; `stateFile` persiste atomiquement jusqu'à 500 entrées `{ argsHash, result }` en mode `0600` (sans arguments bruts ; des arguments différents sous la même clé renvoient `E_CONFLICT`).
- **Montage passerelle seule** : `gatewayOnly: true` dans un montage scopé (preset d'agent ou `agent.ctx`) masque les outils non-`os_*` via `ctx.tools.restrict` tout en énumérant la vue globale en `legacy.<tool>` pour `os_find`/`os_do` (un montage global échoue fermé). Les anciens hôtes peuvent fournir `legacyTools` explicitement.

## Montage et pont d'outils hérités

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // optionnel : déclenché paresseusement par os_find / os_status
```

`refreshLegacy({ scope })` ignore `os_*`, adapte les autres outils via `fromTool()` en `legacy.<tool>` (les descripteurs ont toujours priorité) et normalise les résultats en `os.result/v1`.

## Limites

- **Noyau léger** : aucun module métier ni accès réseau ; seule persistance optionnelle : `stateFile`.
- **Modules indépendants** : le noyau n'importe aucun module et ceux-ci fonctionnent sans lui.
- **Enveloppe autonome** : zéro dépendance d'exécution ; `lib/envelope.js` reflète localement `os.result/v1`.

## Tests

```sh
cd packages/kernel
node --test
```

## Licence

MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie Cordis 4.x et contrat de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
