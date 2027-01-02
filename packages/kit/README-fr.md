# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Une seule installation pour les six modules centraux de `dsh-os` : Act, Allow, Snip, Check, Kernel et Shell (version actuelle du dépôt : `0.10.1` ; version enregistrée sur npm : `0.10.0` ; les versions non publiées ne sont pas la dernière version npm).

`dsh-os-kit` est un méta-paquet Cordis purement basé sur les dépendances, sans code métier, service ni outil d'agent. Son `index.js` reste une entrée vide et chaque fonctionnalité appartient aux six modules ci-dessous :

| Module | Paquet | Service hôte |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open-source indépendant.

## Installer les six en une fois

```sh
dsh plugin --profile web add dsh-os-kit
```

Le kit installe les six modules et les monte via un unique `insert` dans `cordis.patch.yml`. Il n'inclut aucun `config`, chaque module conservant ses valeurs par défaut.

## Installer individuellement

Chaque module est aussi publié séparément si vous n'avez besoin que d'un sous-ensemble :

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## Supprimer le kit

```sh
dsh plugin --profile web remove dsh-os-kit
```

La suppression du kit n'affecte pas les modules installés directement dans le profil ; seuls ceux amenés via le kit peuvent être nettoyés avec lui.

## Exception sur les dépendances

Le contrat de modules `dsh-os` interdit les dépendances d'exécution ; **Kit est l'exception documentée** (`"kit": true` dans le manifeste). Il ne contient aucune logique d'exécution et déclare les six plages semver compatibles : `dsh-act ^0.7.0`, `dsh-allow ^0.4.0`, `dsh-snip ^0.4.0`, `dsh-canary ^0.4.0`, `dsh-os-kernel ^0.6.0` et `dsh-os-shell ^0.4.0`.

## Prérequis

Node.js 22.19+ (ou 24.9+) et DSH `>=0.2.1-rc.2 <0.5.0-0`.

## Licence

MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie Cordis 4.x et contrat de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
