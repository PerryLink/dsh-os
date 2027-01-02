# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registre local-first et interrogeable du presse-papiers avec poignées `clipboard://<id>`, masquage des secrets et capture OS optionnelle pour DeepSeek Harness (version actuelle du dépôt : `0.4.1` ; version enregistrée sur npm : `0.4.0` ; les versions non publiées du dépôt ne sont pas la dernière version npm).

**Snip tient un historique local interrogeable du presse-papiers via `ctx.snip` et neuf outils `snip_*`, avec la capture OS désactivée par défaut, le masquage des secrets (`[redacted:<reason>]`) et le marquage obligatoire `tainted: true` avec `taintSource: "clipboard"`.**

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM, zéro dépendance à l'exécution, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.snip` et configuration

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- La recherche renvoie une enveloppe standard `os.result/v1` avec des poignées `clipboard://<id>`.
- Par défaut les entrées sont conservées pendant `ttlMs` (24 h), limitées à `maxEntries` (200) et `maxBytes` (64 KiB) ; `stateFile` écrit du JSON en clair atomiquement en mode `0600`.

## Capture OS optionnelle et jetons de contamination

- **Capture du presse-papiers OS** : `capture.enabled` vaut `false` par défaut ; une fois activée, elle utilise Windows WinRT/`Get-Clipboard`, macOS `pbpaste` ou Linux `wl-paste`/`xclip`.
- **Isolation de contamination** : chaque entrée porte `tainted: true` et `taintSource: "clipboard"`. `snip_get` émet un `taintToken` 256 bits local au processus (valide `taintTtlMs`, 15 min par défaut, plafonné à `taintMaxTokens`, jamais persisté dans `stateFile`) vérifiable via `verifyTaintToken`.

## Outils d'agent

| Outil | Rôle |
| --- | --- |
| `snip_add` | Ajouter manuellement une entrée au presse-papiers |
| `snip_capture` | Capturer une fois le presse-papiers OS (capture activée requise) |
| `snip_watch_start` | Démarrer la surveillance périodique du presse-papiers OS |
| `snip_watch_stop` | Arrêter la surveillance périodique |
| `snip_search` | Rechercher dans l'historique via une enveloppe `os.result/v1` |
| `snip_get` | Lire le contenu complet par poignée et émettre un `taintToken` local au processus |
| `snip_list` | Lister les résumés des entrées récentes |
| `snip_forget` | Supprimer une entrée |
| `snip_clear` | Vider le registre du presse-papiers |

## Sécurité et limites

- `excludeSecrets: true` remplace au mieux les textes ressemblant à des secrets par `[redacted:<reason>]` et ne remplace pas un coffre d'identifiants.
- Les `taintToken` restent strictement en mémoire pendant `taintTtlMs` et expirent au redémarrage ; si `stateFile` est configuré, les entrées sont stockées en JSON clair en mode `0600`.

## Tests et licence

```sh
cd packages/snip
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugins Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
