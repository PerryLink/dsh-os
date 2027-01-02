# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Gouvernance auditable de mémoire à long terme en mémoire (`dsh-memory-protocol/v1`, `trace/1`) avec provenance, protection contre les conflits par confiance, masquage des secrets et vérification des références `dsh://` pour DeepSeek Harness (version actuelle du dépôt : `0.3.1` ; version enregistrée sur npm : `0.3.0` ; les versions non publiées du dépôt ne sont pas la dernière version npm).

**Trace ajoute des garde-fous de gouvernance à la mémoire à long terme via `ctx.trace` et sept outils `trace_*` : provenance, expiration `ttlMs`, protection contre les écrasements à faible confiance, pierres tombales sans texte lors de l'oubli et intégration optionnelle avec `dsh-memento` et `dsh-seek`.**

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM, zéro dépendance à l'exécution, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.trace` et règles de gouvernance

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **Provenance et expiration** : implémente `dsh-memory-protocol/v1` (`trace/1`) avec provenance et expiration `ttlMs`.
- **Protection de conflit et masquage** : les écrasements de moindre confiance échouent avec `trace_confidence_too_low` (nécessite `force: true`) ; `sensitivity: 'secret'` masque les valeurs en `[redacted]` ; `forget` laisse des pierres tombales sans texte ; les exports suivent `trace-export-v1`.

## Pont Memento et vérification de références `dsh://`

- **Pont `dsh-memento` en lecture seule** : fournit `importFromMemento`, `exportToMemento` et `registerAdapter()` optionnel.
- **Vérification de références de preuve** : lorsque `dsh-seek` est monté, vérifie les références `dsh://` via `ctx.evidence.resolve`, piloté par `verifyRefs`, `refVerifyMode` et `verifyTimeoutMs` (défaut `10000`).

## Outils d'agent

| Outil | Rôle |
| --- | --- |
| `trace_remember` | Enregistrer ou mettre à jour une mémoire avec provenance, confiance et sensibilité |
| `trace_search` | Rechercher parmi les mémoires actives |
| `trace_forget` | Oublier une entrée en laissant une pierre tombale sans texte |
| `trace_list` | Lister les entrées actuelles et leur état de gouvernance |
| `trace_import_memento` | Importer des entrées depuis `dsh-memento` |
| `trace_export_memento` | Exporter la mémoire gouvernée au format `trace-export-v1` / Memento |
| `trace_adapter_status` | Inspecter l'état de l'adaptateur Memento et de la vérification des références |

## Sécurité et limites

- Registre uniquement en mémoire ; les entrées `sensitivity: 'secret'` sont masquées en `[redacted]` à la lecture et à l'export.
- `forget` supprime tout le texte et conserve une pierre tombale irréversible afin d'empêcher la résurgence des données oubliées.

## Tests et licence

```sh
cd packages/trace
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie et contrat de plugins Cordis 4.x, `engines.dsh` : `>=0.2.1-rc.2 <0.5.0-0`).
