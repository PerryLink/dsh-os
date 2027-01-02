# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registre de canaux et journal local de livraison pour les notifications DeepSeek Harness (version actuelle du dépôt : `0.1.2` ; version enregistrée sur npm : `0.1.1` ; les versions non publiées ne sont pas la dernière version npm).

**Routage et journal local uniquement : aucun canal réel n'est implémenté et rien ne quitte le processus.** `ctx.notify` gère les canaux enregistrés, route `send()` et consigne chaque tentative. Comme `dsh-notify` est déjà pris sur npm par un autre projet, ce module est publié sous `dsh-buzz` (nom produit **Notify**).

**Non affilié à DeepSeek.** DeepSeek et DeepSeek Harness sont des marques déposées de leurs propriétaires respectifs. Ce paquet est un projet communautaire open-source indépendant.

## Installation

```sh
dsh plugin --profile web add dsh-buzz
```

Zéro dépendance d'exécution, ESM pur, Node.js 22.19+ (ou 24.9+).

## Service hôte `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // Le transport est fourni par un adaptateur externe ; aucun canal réel inclus
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // plus récents en premier
ctx.notify.clear()
```

| Méthode | Rôle |
| --- | --- |
| `registerChannel({ name, send })` | Enregistre un adaptateur et renvoie `{ name }` ; un doublon lève `E_CONFLICT`. |
| `channels()` | Noms des canaux dans l'ordre d'enregistrement. |
| `send({ channel, title, body?, priority?, dedupeKey? })` | Route une notification et renvoie `{ delivery, deduped }` ; `priority` vaut `low`/`normal`/`high`/`urgent` (défaut `normal`) ; un canal inconnu rejette avec `E_UNAVAILABLE` sans écriture. |
| `history(limit = 50)` | Enregistrements du plus récent au plus ancien (1–1000). |
| `clear()` | Vide le journal et la mémoire de déduplication en renvoyant `{ cleared }` ; les canaux restent montés. |

Chaque entrée `{ id, channel, ok, error, at }` est figée et renvoyée par copie. **Un échec d'adaptateur est consigné sans lever d'exception** ; seules les erreurs de routage ou d'entrée rejettent.

## Déduplication et configuration

- **Idempotence globale `dedupeKey`** : dans la fenêtre par défaut de 5 minutes, une clé n'est livrée qu'une fois tous canaux confondus ; un doublon renvoie le `delivery` d'origine avec `deduped: true` sans rappeler l'adaptateur. Un échec consomme aussi la clé ; `clear()` réinitialise l'état (local au processus).
- **Configuration du plugin** : `dedupeWindowMs` (ms positifs) et `now` (horloge de test).

## Outils d'agent

| Outil | Arguments | Retour |
| --- | --- | --- |
| `notify_send` | `channel`, `title`, optionnels `body`, `priority`, `dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | aucun | `{ channels }` |
| `notify_history` | optionnel `limit` | `{ history }` |

## Erreurs

| Code | Signification |
| --- | --- |
| `E_UNAVAILABLE` | Le canal demandé n'est pas enregistré |
| `E_CONFLICT` | Le nom de canal est déjà enregistré |
| `E_INVALID_ARGUMENT` | Configuration, canal, titre, corps, priorité, clé ou limite invalide |

## Périmètre

- Routeur et journal local purs : aucun réseau, aucune persistance, aucune télémétrie et aucun adaptateur réel embarqué. Le journal prouve la tentative locale, pas la réception distante.

## Tests et licence

```sh
cd packages/notify
node --test
```

Licence : MIT.

## Compatibilité DSH

- Adapté pour **DeepSeek Harness `0.4.0-rc.1`** (cycle de vie Cordis 4.x et contrat de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
