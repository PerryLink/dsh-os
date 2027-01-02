# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Manifestes d'instantanés de système de fichiers en lecture seule avec liste blanche et plans de restauration pour DeepSeek Harness (version actuelle du dépôt : `0.2.2` ; version enregistrée publiée : `0.2.1` — les versions non publiées ne sont pas présentées comme la dernière version npm).

`dsh-timecapsule` (nom du produit **Backup**) est un **outil d'inventaire et de planification en lecture seule, pas un moteur de sauvegarde** : il enregistre des manifestes de métadonnées, compare deux manifestes et calcule des plans de restauration (`add`/`overwrite`/`delete`), **sans jamais copier, déplacer, supprimer ni écrire dans la cible**.

> `dsh-backup` sur npm appartient à un autre projet ; ce module est publié sous le nom `dsh-timecapsule`.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-timecapsule
```

Monté via `cordis.patch.yml` fournissant `ctx.backup`. Zéro dépendance d'exécution, Node.js 22.19+ (ou 24.9+), aucune étape de build.

## Service hôte et configuration

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // par défaut [process.cwd()]
  maxFiles: 10_000,               // plafond strict : 10,000
  maxBytes: 100 * 1024 * 1024,    // plafond strict : 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // plafond strict : 10 MiB
  excludeSensitive: true,         // exclusions sensibles par défaut
  exclude: ['**/*.tmp'],          // exclusions supplémentaires
  hash: 'sha256',                 // optionnel ; aucune lecture de contenu par défaut
})
```

`ctx.get('backup')` expose `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore` et `forget`. Le registre et le journal d'audit restent en mémoire uniquement.

## Instantané, comparaison et plan de restauration

- `snapshot({ root, include?, exclude? })` — collecte les métadonnées dans un manifeste `dsh.backup.snapshot/v1` (ne suit pas les liens symboliques).
- `diff(idA, idB)` — compare deux manifestes par chemin relatif `rel`, renvoyant `added`, `removed`, `changed` sans écriture.
- `planRestore(id, { target })` — produit un plan `dsh.backup.plan/v1` en lecture seule (`execute: false`) ; une cible absente est traitée comme vide sans être créée.
- `audit(count?)` — retourne jusqu'à 200 entrées d'audit récentes sans noms de fichiers.

## Sécurité des chemins, exclusions sensibles et limites

- `root` et `target` doivent être des chemins absolus sans `..` ni NUL, canonisés via `realpath` dans `allowedRoots` ; `/` et le répertoire personnel sont toujours interdits (`E_FORBIDDEN_ROOT`).
- Exclusions par défaut : `**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules` (non désactivables via les outils agent).
- Plafonds stricts : `maxFiles` 10,000, `maxBytes` 100 MiB, `maxFileBytes` 10 MiB ; tout dépassement échoue en mode fermé avec `E_LIMIT`.

## Outils agent et codes d'erreur

| Outil | Arguments | Résultat |
| --- | --- | --- |
| `backup_snapshot` | `root` (requis), `include?`, `exclude?` | Manifeste d'instantané |
| `backup_diff` | `idA`, `idB` (requis) | Rapport `diff()` |
| `backup_plan_restore` | `id`, `target` (requis) | Rapport `planRestore()` |

Codes d'erreur : `E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`.

## Tests

```sh
cd packages/backup
node --test
```

## Licence

MIT.

## Compatibilité DSH

- Adapté à **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugin Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
