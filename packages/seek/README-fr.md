# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Recherche de preuves multi-sources et résolution vérifiable de références `dsh://` pour DeepSeek Harness (version actuelle du dépôt : `0.5.1` ; version enregistrée sur npm : `0.5.0` ; les versions non publiées du dépôt ne sont pas la dernière version npm).

**Seek agrège des preuves entre sources via `ctx.evidence` et quatre outils `seek_*`, en émettant des références vérifiables `dsh://<source>/<id>` dans une enveloppe `os.result/v1`.** Chaque résultat fusionné est marqué `tainted: true` avec `taintSource`, les résultats partiels résistent aux erreurs grâce à `Promise.allSettled`, et des fournisseurs natifs optionnels peuvent être autodétectés.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM, zéro dépendance à l'exécution, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- Renvoie une enveloppe standard `os.result/v1` (`limit` par défaut `10`, max `50`, avec `offset` et `timeoutMs` par défaut `10000`).
- Exécute les fournisseurs en parallèle via `Promise.allSettled` afin de renvoyer des résultats partiels en cas d'erreur ou d'expiration, avec suivi dans `errors`.
- Chaque résultat fusionné porte `tainted: true` et `taintSource` ; les références suivent `dsh://<source>/<id>` (max 512 caractères).

## Fournisseurs natifs intégrés

L'appel à `seek_register_defaults` (ou l'autodétection) raccorde optionnellement trois fournisseurs natifs :

- **`locator`** : utilise `locator_find` (mode contenu) et `locator_resolve` (mode métadonnées) ; applique `pathPrefix=<cwd>` en fail-closed et renvoie `E_UNAUTHORIZED` sans `cwd`.
- **`memento`** : interroge `ctx.memory.query` uniquement avec `scope: "user-global"` et `agentKey`, sans jamais interroger la portée workspace.
- **`trace`** : relie `ctx.trace.search`/`list` sur le registre actif uniquement, en émettant `resolvable: true` et `tainted: true`.

## Outils d'agent

| Outil | Rôle |
| --- | --- |
| `seek_search` | Rechercher parmi les fournisseurs enregistrés et renvoyer une page `os.result/v1` |
| `seek_resolve` | Résoudre une référence `dsh://<source>/<id>` vers son contenu complet |
| `seek_providers` | Lister les fournisseurs enregistrés et leurs capacités |
| `seek_register_defaults` | Autodétecter et enregistrer les fournisseurs natifs disponibles (`locator` / `memento` / `trace`) |

## Sécurité et limites

- Tous les résultats fusionnés sont marqués comme non fiables (`tainted: true`, `taintSource`) afin que les politiques en aval puissent les isoler explicitement.
- `locator` impose un préfixe de répertoire de travail fail-closed ; `memento` ne franchit jamais vers la mémoire workspace.
- `timeoutMs` borne chaque recherche ou résolution afin d'éviter qu'un fournisseur lent ne bloque la chaîne.

## Tests et licence

```sh
cd packages/seek
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugins Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
