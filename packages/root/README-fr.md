# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registre nommé et explicable de profils d'environnement pour DeepSeek Harness (version actuelle du dépôt : `0.1.4` ; version enregistrée sur npm : `0.1.3` ; les versions non publiées du dépôt ne sont pas la dernière version npm).

**Root est un registre et un interpréteur de profils d'environnement — il ne lit ni n'écrit jamais `process.env`.** `ctx.env` et cinq outils `root_*` enregistrent des profils nommés avec héritage, règles de refus et provenance par clé, puis les résolvent en une vue effective sans modifier les processus, shells, proxys ou fichiers `.env`.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM, zéro dépendance à l'exécution, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

Fournit `set`, `get`, `list`, `remove`, `resolve(name, { layer }?)` et `explain(name, key)`, renvoyant des copies profondes ou une provenance structurée.

## Schéma de profils et résolution

- **Validation** : les noms de variables respectent `^[A-Z_][A-Z0-9_]*$` ; `vars` filtre les valeurs ressemblant à des secrets (échec `secret_in_vars` ; utiliser `secretRefs`) ; `proxy` interdit les identifiants intégrés ; `deny` accepte des globs insensibles à la casse (`A-Z a-z 0-9 _ . * -`, max 128 caractères) ; les champs inconnus sont rejetés.
- **Héritage et plafond de visibilité** : `resolve()` fusionne des ancêtres jusqu'à la cible sur `vars`/`secretRefs`, `proxy` (champ par champ), `pathPrepend` (dédupliqué dans l'ordre) et `deny` (union retirée dans `denied`). `{ layer }` applique `user < workspace < agent` et échoue avec `layer_forbidden` au-dessus du plafond ; `explain()` n'expose jamais la valeur d'une clé refusée.

## Persistance

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

Lorsque `stateFile` est défini, chaque `set`/`remove` écrit `{ "version": 1, "profiles": [...] }` atomiquement avec le mode `0600` (restauration mémoire en cas d'échec) ; un fichier corrompu lève `state_invalid`.

## Outils d'agent

| Outil | Rôle |
| --- | --- |
| `root_set` | Créer ou remplacer un profil (toujours enregistré en `trust: agent`, `scope: agent`) |
| `root_get` | Lire un profil (lève `profile_not_found`) |
| `root_list` | Lister tous les profils |
| `root_resolve` | Résoudre un profil au plafond `agent` (sans argument `layer`) |
| `root_explain` | Expliquer l'origine, la surcharge ou le motif de refus d'une clé au plafond `agent` |

## Sécurité et limites

- Aucune injection d'environnement, installation de proxy ni résolution d'identifiants ; `root_set` ne peut pas créer de profils au-delà du niveau `agent` ; la détection de secrets dans `vars` reste au mieux et ne remplace pas un coffre de secrets.

## Tests et licence

```sh
cd packages/root
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugins Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
