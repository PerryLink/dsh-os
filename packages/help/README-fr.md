# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Diagnostic d'installation en lecture seule et assistant de premier démarrage pour la famille de modules `dsh-os` (version actuelle du dépôt : `0.1.2` ; version enregistrée sur npm : `0.1.1` ; les versions non publiées ne représentent pas la dernière version npm).

`dsh-help` expose le service hôte `ctx.help` et trois outils d'agent en lecture seule. Il inspecte le contexte Cordis courant et renvoie des diagnostics ainsi que des plans de commandes ordonnés — **sans jamais installer de paquets, lancer de processus, écrire de fichiers ni accéder au réseau**.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open-source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-help
```

Aucune dépendance d'exécution, aucune étape de build, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // appelle ctx.provide('help', service)
// ou consommer le service :
const help = ctx.get('help')
```

`apply(ctx)` renvoie le service et enregistre les outils si `ctx.tools` est présent ; le service fonctionne aussi seul sans registre d'outils.

| Méthode | Résultat |
| --- | --- |
| `doctor()` | Versions Node et DSH (via `ctx.get('dshVersion')` puis `process.env.DSH_VERSION`), état des 11 modules `dsh-os` et commandes suggérées. |
| `firstRun()` | Démarrage rapide en cinq étapes, chacune avec sa commande. |
| `installPlan(modules)` | Étapes `dsh plugin --profile web add ...` ordonnées selon les dépendances pour des noms de paquet, produit ou service. |

## Outils d'agent

| Outil | Paramètres | Retour |
| --- | --- | --- |
| `help_doctor` | aucun | Rapport de santé, modules manquants et suggestions (`ok: true` uniquement si Node est compatible et aucun module ne manque). |
| `help_first_run` | aucun | Cinq étapes de démarrage (installer Check, générer une exécution, comparer, installer Allow/Act, afficher la configuration). |
| `help_install_plan` | `modules: string[]` | Commandes dédupliquées et ordonnées par dépendance (`executes: false` ; un tableau vide renvoie un plan vide ; un nom inconnu lève `E_INVALID_ARGUMENT`). |

Les trois outils sont en lecture seule et renvoient du JSON sans perte. `help_install_plan` place `Check` en premier et `Allow` avant `Act`.

## Limites

- **Aucune installation** : affiche uniquement les commandes ; aucun processus lancé et `executes: false` garanti.
- **Aucun accès réseau** : aucun appel de registre, marketplace ou mise à jour.
- **Aucune écriture utilisateur** : ne modifie ni profils, ni identifiants, ni sessions, ni fichiers ; lit uniquement `ctx` et `DSH_VERSION`.
- **Aucun état caché** : chaque appel recalcule à partir du contexte courant.

## Tests

```sh
cd packages/help
node --test
```

## Licence

MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie Cordis 4.x et contrat de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
