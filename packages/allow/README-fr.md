# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Octrois de capacités révocables (Grants) et centre d'autorisations auditable pour DeepSeek Harness (version actuelle du dépôt : `0.4.1` ; version enregistrée publiée : `0.4.0` — les versions non publiées ne sont pas présentées comme la dernière version npm).

`dsh-allow` expose le point d'intégration hôte `ctx.allow` et les outils modèle (`request`/`wait`/`list`/`check`), en mémoire par défaut avec persistance JSON atomique optionnelle (`fsync`). Les approbations suivent un protocole en deux étapes : le modèle ne peut créer qu'une `Request` en attente, seul un humain décide via `approve`/`deny`, et l'approbation crée dans la même écriture atomique un `Grant` muni d'un budget d'utilisations (1 par défaut, consommé atomiquement avant exécution).

> **Ceci est un plan de contrôle, pas un bac à sable. L'autorisation hors tour repose sur les Grants.** Il n'empêche pas le code du même processus de contourner la vérification et ne remplace ni les invites DSH ni le bac à sable OS.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-allow
```

Zéro dépendance d'exécution, aucune étape de build, Node.js 22+.

## Intégration hôte et API de service

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| Méthode | Résultat |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | `Request` en attente (`maxUses` dans `1..100` ; champs privilégiés rejetés avec `E_PRIVILEGED`) |
| `approve({ id, by, scope?, maxUses? = 1 })` | `{ request, grant }` lié à `requestHash` en une écriture atomique ; ne peut que restreindre portée/budget |
| `deny({ id, by, reason })` | `{ request }` ; terminal et idempotent |
| `requests({ status?, subject? })` | `Request[]` filtrées par `status`/`subject` exacts |
| `wait(id, { timeoutMs?, subject? })` | Interrogation périodique d'une `Request` (5s par défaut, 25s max) |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | Chemin admin historique d'émission directe |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }` ; consomme 1 utilisation en cas d'autorisation |
| `revoke(id, { subject }?)` | Révoque un `Grant` (idempotent) |
| `list(filter?)` | `Grant[]` filtrés |
| `audit(limit = 100)` / `auditStats()` | Événements d'audit conservés (max 200 checks, 2000 au total) et compteurs |

Les portées prennent en charge `*`, les jokers de préfixe (`repo:*`), la correspondance exacte (`repo:src`) et les tableaux. TTL par défaut : 24 h pour les Grants (30 jours max) et 10 min pour les Requests (30 min max).

## Outils agent

Surface par défaut : `allow_check`, `allow_request`, `allow_wait`, `allow_requests` (le modèle ne peut ni émettre ni approuver de Grants). Les outils d'administration (`allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list`) ne sont enregistrés qu'avec `exposeAdminTools: true`.

- `allow_check` — vérifie `subject`/`capability`/`scope`, consomme 1 utilisation et retourne `remainingUses`.
- `allow_request` — crée une `Request` en attente (`maxUses` par défaut 1, max 100).
- `allow_wait` — interroge l'état d'une demande (5s par défaut, 25s max).
- `allow_requests` — liste uniquement les demandes en attente du `subject` donné.

## Persistance

En mémoire par défaut. Définissez `config.stateFile` pour persister Grants, Requests, compteurs et audit via fichier temporaire mode `0600` + `fsync` + `rename` atomique (schéma version `2`, compatible avec la CLI `dsh-os approvals`). Un état corrompu échoue en mode fermé avec `E_STATE`.

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## Modèle de sécurité

- **Échec fermé (Fail closed)** : les états inconnus, expirés, révoqués, épuisés ou corrompus n'autorisent jamais ; un échec d'écriture annule le compteur en mémoire.
- **Aucune auto-approbation** : les outils par défaut ne peuvent ni approuver ni émettre de Grants.
- **Liaison et consommation atomique** : `approve` vérifie `requestHash` et limite par défaut à 1 utilisation contre le rejeu.
- **Priorité au refus et aucun secret** : ne contourne jamais un refus DSH ; ne stockez jamais de secrets dans `evidence`.

## Tests

```sh
cd packages/allow
node --test
```

## Licence

MIT.

## Compatibilité DSH

- Adapté à **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugin Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
