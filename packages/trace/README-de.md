# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Auditierbare In-Memory-Langzeitgedächtnis-Governance (`dsh-memory-protocol/v1`, `trace/1`) mit Herkunft, Konfliktschutz nach Konfidenz, Geheimnis-Schwärzung und `dsh://`-Ref-Prüfung für DeepSeek Harness (aktuelle Repo-Version: `0.3.2`; registrierte npm-Version: `0.3.1`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Trace ergänzt Langzeitgedächtnis über `ctx.trace` und sieben `trace_*`-Tools um Governance-Leitplanken: Herkunft, `ttlMs`-Ablauf, Konfidenz-Konfliktschutz, textfreie Tombstones bei `forget` sowie optionale Integration mit `dsh-memento` und `dsh-seek`.**

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM, null Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.trace` und Governance-Regeln

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **Herkunft und Ablauf**: implementiert `dsh-memory-protocol/v1` (`trace/1`) mit Quellenherkunft und `ttlMs`-Ablaufzeit.
- **Konfliktschutz und Schwärzung**: Überschreibungen mit geringerer Konfidenz schlagen mit `trace_confidence_too_low` fehl (`force: true` erforderlich); `sensitivity: 'secret'` schwärzt Werte zu `[redacted]`; `forget` hinterlässt textfreie Tombstones; Exporte folgen `trace-export-v1`.

## Memento-Brücke und `dsh://`-Ref-Prüfung

- **Schreibgeschützte `dsh-memento`-Brücke**: bietet `importFromMemento`, `exportToMemento` und optionales `registerAdapter()`.
- **Evidenz-Ref-Prüfung**: ist `dsh-seek` geladen, werden `dsh://`-Referenzen über `ctx.evidence.resolve` geprüft, gesteuert über `verifyRefs`, `refVerifyMode` und `verifyTimeoutMs` (Standard `10000`).

## Agent-Tools

| Tool | Zweck |
| --- | --- |
| `trace_remember` | Gedächtniseintrag mit Herkunft, Konfidenz und Sensitivität speichern oder aktualisieren |
| `trace_search` | Aktive Gedächtniseinträge durchsuchen |
| `trace_forget` | Eintrag vergessen und textfreien Tombstone hinterlassen |
| `trace_list` | Aktuelle Einträge und Governance-Status auflisten |
| `trace_import_memento` | Datensätze aus `dsh-memento` importieren |
| `trace_export_memento` | Verwaltetes Gedächtnis im Format `trace-export-v1` / Memento exportieren |
| `trace_adapter_status` | Status von Memento-Adapter und Ref-Prüfung abfragen |

## Sicherheit und Einschränkungen

- Reines In-Memory-Ledger; Einträge mit `sensitivity: 'secret'` werden bei Lese- und Exportpfaden als `[redacted]` ausgegeben.
- `forget` entfernt den Text vollständig und speichert einen unumkehrbaren Tombstone, damit vergessene Inhalte nicht wieder auftauchen.

## Tests und Lizenz

```sh
cd packages/trace
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
