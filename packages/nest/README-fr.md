# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registre versionné de profils d'espace de travail pour DeepSeek Harness : contexte, préréglages de permissions, références d'environnement et valeurs par défaut (version actuelle du dépôt : `0.1.2` ; version enregistrée sur npm : `0.1.1` ; les versions non publiées ne sont pas la dernière version npm).

**Ce module est un registre validé et versionné de profils, pas un moteur d'application actif.** Il enregistre les profils, prévisualise les changements via `diff` et résout l'héritage en une étape (`global` → espace de travail) ; il ne découvre pas encore `nest.profile.yml` et n'applique pas de profils aux sessions ou bacs à sable.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open-source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-nest
```

ESM pur, zéro dépendance d'exécution, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// ou instancier directement avec persistance optionnelle stateFile :
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // fusion en lecture seule : global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // aperçu sans écriture
```

Fournit `set`, `get`, `list`, `resolve`, `diff` et `remove`. Sans `stateFile`, toutes les données restent en mémoire du processus.

## Schéma de profils et héritage

- **Validation du schéma** : gère `path` (chemin absolu normalisé ou `"global"`), `title`, `contextFiles`, `permissionPreset`, `envProfile` (référence uniquement, jamais de secret), `defaults` (`{ model?, reasoning? }`), `skills`, `lifecycle` (`{ ttlDays?, archiveAfterDays? }`), `owners` et `version` (entier ≥ 1). Toute entrée invalide lève un `code` stable.
- **Héritage en une étape (`resolve`)** : `GLOBAL` (`"global"`) sert de base ; les scalaires sont remplacés par l'espace de travail, `contextFiles`/`skills`/`owners` sont unis sans doublons (global en premier) et `defaults`/`lifecycle` sont fusionnés en surface ; lève `E_NOT_FOUND` si aucun n'existe.

## Versionnement, `diff` et persistance

- **Versionnement optimiste** : un nouveau profil démarre à `version: 1` ; `set()` remplace tout l'enregistrement et incrémente de 1 ; une version obsolète ou invalide échoue avec `E_VERSION` sans modifier l'existant.
- **`diff(path, patch)`** : valide et normalise comme `set()` sans écrire, renvoyant `{ path, created, hasChanges, changes, current, next }`.
- **Persistance atomique** : `stateFile` écrit du JSON en clair non chiffré via fichier temporaire + `rename` en mode `0600` (répertoire `0700`) ; un instantané corrompu lève `E_STATE_INVALID`.

## Outils d'agent

| Outil | Arguments | Résultat |
| --- | --- | --- |
| `nest_set` | `path` (requis), `profile` (objet requis) | `{ profile }` |
| `nest_get` | `path` (requis) | `{ profile }` (lève `E_NOT_FOUND` si absent) |
| `nest_list` | aucun | `{ profiles }` |
| `nest_diff` | `path` (requis), `patch` | résultat de `diff()` |
| `nest_remove` | `path` (requis) | `{ path, removed }` |

Tous les outils acceptent `"global"` et n'agissent que sur le registre Nest sans modifier fichiers, permissions ou environnement.

## Limites

- Aucune découverte ni surveillance de `nest.profile.yml` ; aucune application sur les sessions/bacs à sable ; aucun appel à Root, Allow ou Check ; aucun réseau, temporisateur, chiffrement ou synchronisation multi-machine.

## Tests et licence

```sh
cd packages/nest
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie Cordis 4.x et contrat de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
