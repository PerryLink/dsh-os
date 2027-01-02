# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registre typé d'actions et bus d'actions orienté agent pour DeepSeek Harness (version actuelle du dépôt : `0.7.1` ; version enregistrée publiée : `0.7.0` — les versions non publiées du dépôt ne sont pas présentées comme la dernière version npm).

Act est un **bus d'actions**, pas un exécuteur de tâches de dépôt : les plugins enregistrent une fois des `ActionDescriptor` typés, et humains, agents et interfaces invoquent les mêmes actions via un registre unique avec contrôle de Grants, aperçu (preview) et annulation (undo). Il préserve `echo` / `now` / `list`, ajoute `fs.read` / `fs.write` / `fs.list` / `fs.undo`, une double vérification sur les écritures contaminées et des enveloppes `os.result/v1`.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-act
```

ESM pur, Node.js 22+, zéro dépendance d'exécution et aucune étape de build.

## Configuration

Passez un objet de configuration optionnel au montage du plugin :

```js
apply(ctx, {
  workdir: '/home/me/project', // racine absolue autorisée, par défaut process.cwd()
  maxReadBytes: 256 * 1024,    // 256 KiB par défaut
  maxWriteBytes: 1024 * 1024,  // 1 MiB par défaut
})
```

`workdir` est canonisé via `realpath` au montage et doit être un répertoire existant. Toutes les actions système de fichiers restent confinées dans cette arborescence.

## Actions intégrées

| id | risque | arguments | résultat |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` plafonne la sortie à `maxReadBytes` (256 KiB par défaut) ; `maxBytes` par appel ne peut qu'abaisser le plafond.
- `fs.write` écrit dans un fichier temporaire voisin puis renomme atomiquement ; au-delà de `maxWriteBytes`, renvoie `E_TOO_LARGE`, et les appels contaminés exigent aussi le Grant `:tainted`.
- `fs.list` renvoie des chemins absolus (`limit` par défaut 200, max 1000) ; `recursive: true` ne suit pas les liens symboliques.
- `act_list` retourne le `risk` de chaque action.

## Sécurité des chemins

Chaque argument `path` doit :

1. Être un chemin absolu (un chemin relatif échoue avec `E_PATH`).
2. Ne contenir ni octet NUL ni segment `..`.
3. Se canoniser via `realpath` sous `workdir`.
4. Rejeter tout lien symbolique sortant de `workdir` avec `E_PATH_OUTSIDE`.

Il s'agit de confinement de chemin, pas d'un bac à sable OS.

## Grants

Les actions `read` s'exécutent directement. Les actions `write` et `danger` interrogent d'abord le service optionnel `Allow` :

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

Si `Allow` est absent, échoue, refuse ou si `subject` manque, `invoke()` échoue en mode fermé avec `grant_required` sans exécuter l'action.

## Écritures contaminées (Tainted writes)

Lorsque `meta.tainted === true` ou qu'un `meta.taintToken` non vide est fourni, `invoke()` effectue deux vérifications dans l'ordre :

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

Si l'un des deux Grants manque, `grant_required` est retourné avec la `capability` manquante. `preview: true` s'exécute avant tout contrôle de Grant et ne touche jamais le disque.

## Aperçu (Preview)

Une écriture peut être prévisualisée sans Grant ni accès en écriture :

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

Valide le chemin, le texte et les plafonds, renvoie un diff ligne par ligne et ne modifie rien sur disque.

## Annulation (Undo)

Un `fs.write` réussi renvoie un `undoToken` à usage unique :

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- Fichier existant : restauration atomique ; nouveau fichier : suppression.
- Jeton UUID aléatoire valable 5 minutes en mémoire uniquement (max 16 entrées / 1 MiB par entrée).
- Une modification externe déclenche `E_UNDO_STALE`.

## API de service

Le plugin expose `ctx.act` :

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

Codes d'erreur principaux : `E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`.

## Outils agent

- `act_list` — lecture seule ; `query` optionnel, retourne l'enveloppe `os.result/v1` et le tableau `actions`.
- `act_invoke` — `id` requis ; `args`, `preview`, `tainted`, `taintToken` optionnels.

## Tests

```sh
cd packages/act
node --test
```

## Licence

MIT.

## Compatibilité DSH

- Adapté à **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugin Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
