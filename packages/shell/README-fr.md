# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Shell de barre latérale web optionnel, registre de vues et pont HTTP JSON réservé au propriétaire pour DeepSeek Harness (version actuelle du dépôt : `0.4.1` ; version enregistrée sur npm : `0.4.0` ; les versions non publiées du dépôt ne sont pas la dernière version npm).

**OS Shell fournit un registre de vues `ctx.osShell`, un client React écrit à la main (`ui/client.js`, `dsh.client.platform: "web"`, sans étape de build) et un pont HTTP JSON réservé au propriétaire.** Son panneau latéral **OS** rassemble Approvals, Activity, Act, Snip et Check.

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM, zéro dépendance à l'exécution, Node.js 22.19+ (ou 24.9+) ; l'hôte fournit React pour le client.

## Service hôte `ctx.osShell` et vues latérales

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

Le panneau latéral **OS** propose cinq onglets :

- **Approvals** : relié à `allow.requests` pour examiner les demandes d'autorisation en attente.
- **Activity** : affiche le flux d'audit combiné d'Allow et d'Act.
- **Act** : invoque des actions contrôlées sous le sujet fixe `ui:os-shell`.
- **Snip** : recherche des entrées dans le registre du presse-papiers.
- **Check** : consulte le dernier résultat de diagnostic.

## Pont HTTP réservé au propriétaire

Expose des routes JSON réservées au propriétaire sur `ctx.webServer` avec `cache-control: no-store` :

- `GET /api/os-shell/snapshot`, `POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`, `GET /api/os-shell/check/last`
- `GET /api/os-approvals`, `POST /api/os-approvals/:id/approve`, `POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## Outils d'agent

| Outil | Rôle |
| --- | --- |
| `os_shell_views` | Lister les vues enregistrées dans OS Shell |
| `os_shell_open` | Demander l'ouverture d'une vue enregistrée |
| `os_shell_close` | Demander la fermeture d'une vue ouverte |

## Sécurité et limites

- En mémoire uniquement ; n'émet jamais d'autorisations et n'approuve jamais automatiquement.
- Approvals exige un identifiant humain `by` et rejette les préfixes `agent:`, `session:`, `tool:`, `plugin:`, `ui:` ainsi que l'auto-approbation.
- Les appels Act de l'interface s'exécutent sous le sujet fixe `ui:os-shell` et restent soumis aux contrôles d'autorisation existants.

## Tests et licence

```sh
cd packages/shell
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugins Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
