# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Protocole de fournisseurs de contexte en lecture seule pour DeepSeek Harness (version actuelle du dépôt : `0.1.2` ; version enregistrée publiée : `0.1.1` — les versions non publiées ne sont pas présentées comme la dernière version npm).

`dsh-scene` (nom du produit **Context**) fournit le registre `ctx.context` et le contrat d'instantanés parallèles : chaque fournisseur retourne un sous-ensemble de `app`, `window`, `selection`, `clipboard` et `files`, et `snapshot()` les fusionne par nom en isolant les erreurs individuelles. **Context ne lit pas le presse-papiers du système** (l'historique appartient à `dsh-snip`) et ne lit ni les fenêtres ni les sélections réelles.

> `dsh-context` sur npm appartient à un autre projet ; ce module est publié sous le nom `dsh-scene`.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-scene
```

Monté via `cordis.patch.yml` fournissant `ctx.context`. Nécessite Node.js 22.19+ (ou 24.9+), zéro dépendance et aucune étape de build.

## Service et instantané

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- Appelle `get()` en parallèle pour tous les fournisseurs sélectionnés, fusionne par nom et clone les charges utiles en profondeur.
- L'échec d'un fournisseur n'interrompt pas l'instantané ; l'erreur est enregistrée dans `errors` sous `{ provider, code, message }` (`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`).
- Les doublons lèvent `E_CONFLICT` ; un fournisseur inconnu lève `E_NOT_FOUND`.

## Protocole de fournisseur (Provider protocol)

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` et `get` sont requis ; `get()` retourne tout sous-ensemble des cinq champs. Context ne déclare aucune capacité système et n'accède pas à l'OS.

## Outils agent

| Outil | Arguments | Résultat |
| --- | --- | --- |
| `context_snapshot` | `providers` (tableau optionnel) | Objet `dsh.context.snapshot/v1` |
| `context_providers` | aucun | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | aucun | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` enregistre de manière idempotente un fournisseur synthétique `demo` sans accès OS.

## Périmètre

- **Inclus** : enregistrement/suppression de fournisseurs, instantanés parallèles, isolation des erreurs, validation des champs et les trois outils agent.
- **Non inclus** : détection d'application active réelle, énumération de fenêtres, lecture de sélection, accès au presse-papiers OS ou E/S réseau.

## Tests

```sh
cd packages/context
node --test
```

## Licence

MIT.

## Compatibilité DSH

- Adapté à **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugin Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
