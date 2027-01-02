# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Eine Familie von **OS-Ebenen-Primitiven für DeepSeek Harness**: 11 Kernmodule (Act, Allow, Snip, Check, Nest, Trigger, Seek, Trace, Stage, Ring, Root), 5 optionale Module (Help, Context, Cost, Backup, Notify) sowie ein schlanker Vertrag, eine optionale UI-Shell, eine Katalog-CLI und ein reines Abhängigkeits-Kit.

Die Module bleiben klein und unabhängig: ein Host-Dienst, ≤6 Agenten-Tools, null Laufzeitabhängigkeiten, unabhängiges Semver, keine modulübergreifenden Importe. Der Vertrag (`dsh-os-contract`) und die optionale Shell sind die einzigen gemeinsamen Schichten; das Kit enthält keinen Geschäftscode. Alle 23 Unterpakete sind auf **DeepSeek Harness `0.4.1-alpha.1`** abgestimmt (unterstützt schreibgeschützte `isConcurrencySafe`-Nebenläufigkeit im Standard-PTC-Modus `run_code` sowie striktes `output.schema`, bei gleichzeitiger Kompatibilität mit `0.4.0-rc.1`).

<!-- automd:compat -->
> **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (abgestimmt auf `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Lizenz `MIT` · Zuletzt verifiziert `dsh-v0.4.1-alpha.1` (2026-12-29)
<!-- /automd:compat -->

> **Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies sind unabhängige Community-Pakete unter MIT-Lizenz.

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="dsh-os Hauptbild" width="720">
</p>

![dsh-os Strukturfluss](docs/assets/dsh-os-flow-v5-light.svg)

![dsh-os Demo](docs/assets/dsh-os-demo.gif)

[![Terminalkarte: dsh-check gibt "Check REGRESSION" aus und beendet mit 1](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**In 10 Minuten lauffähig:** [`examples/os-kit`](examples/os-kit/README.md) enthält zwei abhängigkeitsfreie Demos — Allow + Act + Snip (Ablehnung → 30-Minuten-Grant → Freigabe → Widerruf → Ablehnung) und das Check-Regressions-Gate. `node examples/os-kit/demo.mjs` benötigt keine Installation oder Veröffentlichung (empfohlen Node `^24.22.3 || >=26.13.1`).

**Dokumentation:** [Schnellstart](docs/quickstart.md) ·
[AI-Handbuch](docs/ai-handbook.md) ·
[Echtmodell-Eval](docs/eval-real.md) (10 Szenarien, 19/20) ·
[Web-Genehmigungsbrücke](docs/presets/web-approval.md) ·
[Architektur 0.3](docs/architecture-0.3.md) ·
[AI-Fähigkeitskarten](docs/ai-capability-cards.md) ·
[Validierungsplan](docs/validation/PLAN.md) ·
[Validierungsstatus](docs/validation/STATUS.md) ·
[Lokaler Smoke (0.2.0)](docs/validation/SMOKE.md) ·
[Rezepte](docs/recipes/) (CI-Gate, Agent-Schreibzugriffe, Zwischenablage) ·
[Fehlerbehebung](docs/troubleshooting.md).

## Pakete

| Produkt | Paketname | Status | Design / Hinweise |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0 (Einzelgenehmigungsnachweis) | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0 (Einmal-Grants) | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0 (Erfassung + Taint) | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0 (Runner + Umschlag) | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0 (Payload + Taint) | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0 (Trace + Taint) | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0 (Memento + Ref-Prüfung) | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0 (macOS/Windows-Adapter) | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0 (Grant-gesicherte Zustellung) | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 optional | Installationsdiagnose / Erststart |
| **Context** | `dsh-scene` | 0.1.0 optional | Kontext-Provider-Protokoll |
| **Cost** | `dsh-price` | 0.1.0 optional | Adapter für `dsh-cost-meter` |
| **Backup** | `dsh-timecapsule` | 0.2.0 optional | Allowlist-Snapshot / Wiederherstellungsplan |
| **Notify** | `dsh-buzz` | 0.1.0 optional | Kanalregister / Aufmerksamkeits-Router |
| **Shell** | `dsh-os-shell` | 0.4.0 optional | Injektionssicheres Genehmigungs-/Aktivitäts-Panel |
| **CLI** | `dsh-os-cli` | 0.2.0 Tool | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 Bibliothek | result/error/handle-Protokolle |
| **Kit** | `dsh-os-kit` | 0.10.0 Meta-Bundle | installiert 6 aktuelle Module |
| **Kernel** | `dsh-os-kernel` | 0.6.0 Kern | klare Einzelgenehmigungsbrücke |
| **MCP** | `dsh-os-mcp` | 0.2.0 Tool | Standard-Lesemodus + Schreibgenehmigungspfad |
| **A2A** | `dsh-os-a2a` | 0.1.0 Tool | Agent-Card- + Aufgabenprotokoll-Prototyp |

**Alle Pakete sind unscoped.** Wo der exakte Name bereits vergeben oder durch die npm-Namensähnlichkeitsregel blockiert war, wird ein naher Name genutzt: **Check → `dsh-canary`**, **Root → `dsh-runtime-env`**, **Trace → `dsh-record`**, **Context → `dsh-scene`**, **Cost → `dsh-price`**, **Backup → `dsh-timecapsule`**, **Notify → `dsh-buzz`**. Die Produktnamen bleiben Check/Root/Trace/Context/Cost/Backup/Notify.

## Installation

```sh
# one-shot: core four + Kernel + Shell
dsh plugin --profile web add dsh-os-kit

# or individually
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-nest
dsh plugin --profile web add dsh-trigger
dsh plugin --profile web add dsh-seek
dsh plugin --profile web add dsh-stage
dsh plugin --profile web add dsh-ring
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-runtime-env
dsh plugin --profile web add dsh-record

# AI gateway kernel (capability registry + os_* verbs)
dsh plugin --profile web add dsh-os-kernel

# optional small modules
dsh plugin --profile web add dsh-help
dsh plugin --profile web add dsh-scene
dsh plugin --profile web add dsh-price
dsh plugin --profile web add dsh-timecapsule
dsh plugin --profile web add dsh-buzz
dsh plugin --profile web add dsh-os-shell

# catalog CLI (no network, prints install plans)
npm i -g dsh-os-cli
dsh-os list
dsh-os doctor
dsh-os approvals list --state ~/.dsh/allow.json

# read-only MCP server prototype
npm i -g dsh-os-mcp
dsh-os-mcp --help

# A2A agent-card/task prototype (stdio)
npm i -g dsh-os-a2a
dsh-os-a2a --help
```

## Repository-Struktur

```
packages/    ein npm-Paket pro Primitiv
examples/    abhängigkeitsfreie lauffähige Demos
docs/        Designhinweise und Implementierungsvertrag
scripts/     Gerüst-, Test- und Veröffentlichungshelfer
```

## Aktueller Status

Alle 23 Pakete liefern ein 0.1.x–0.4.x MVP: Dienste, Agent-Tools, Tests und Bundle-Manifest (Bibliotheken/CLI je nach Typ). 0.2.0 brachte reale Adapter; 0.3.0 brachte Kernel + Berechtigungsanfragefluss + Act-Dateisystemaktionen + menschliche Aufsicht (Check Headless-Runner, Snip Zwischenablage-Erfassung, Trigger agent/fs/webhook-Quellen, Seek locator/memento-Provider, Stage macOS/Windows-Fenster, Trace memento-Adapter, Ring webhook/ntfy/console-Kanäle sowie die React-Shell). 0.4.0 brachte Einmal-/Budget-Grants (Allow 0.4), die Kernel-Alttool-Brücke, MCP-Schreibgenehmigung, sicherere Check-Läufe und das Vier-Modul-`dsh-os-kit` 0.4. `node scripts/test-all.mjs` führt 21 Suiten aus; `npm run verify` führt die vollständige Vier-Gate-Release-Prüfung aus. Siehe [0.4 Release Notes](docs/community/release-notes-0.4.md) für installierbare Komponenten und bekannte Einschränkungen.

## Entwicklung

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI und Veröffentlichung

CI (`.github/workflows/ci.yml`) läuft auf einer Node-24-/26-Matrix mit aktiviertem npm-Cache und führt vier Gates nacheinander aus:

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` führt für jedes `packages/*` `npm pack --dry-run --json` aus und schlägt fehl, wenn im Tarball `package.json`, `index.js`, `cordis.patch.yml`, `README.md` oder `LICENSE` fehlt.
- `check-versions` schlägt fehl bei ungültiger `version`, `engines.dsh` ohne Obergrenze, `publishConfig.registry` ungleich npmjs oder nicht-leeren `dependencies`.

Lokal führt `npm run verify` dieselbe Prüfreihenfolge inklusive Pakettests aus.

Releases werden **niemals automatisch veröffentlicht**. `.github/workflows/release.yml` unterstützt ausschließlich `workflow_dispatch`: Es nimmt eine kommagetrennte `package`-Eingabe entgegen (z. B. `act,allow` oder `dsh-act`), führt dieselben Gates auf Node 24 aus, packt nur die gewählten Pakete mit `npm pack` und lädt die Tarballs als Build-Artefakt hoch. Die Veröffentlichung ist ein manueller Maintainer-Schritt und erfordert das Secret `NPM_TOKEN` (granulares npm-Token für `dsh-*`), eine genehmigungsgeschützte Umgebung und ein explizites `npm publish` der geprüften Tarballs. Der Workflow führt niemals `npm publish` aus.

## Community / Validierung

- **Einreichungspaket (vorbereitet, nicht gesendet):** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) — genau ein Eintrag (`dsh-allow`); [dsh-market-Bereitschaft](docs/community/dsh-market.md) — wartet auf awesome-Merge. [launch.md](docs/community/launch.md) bleibt als historische Notiz erhalten.
- **0.4 Release Notes:** [中文 / English](docs/community/release-notes-0.4.md).
- **Validierungsstand:** [STATUS](docs/validation/STATUS.md) — Stand 2026-11-21: **0/10 Design-Partner-Gespräche, 0/3 aktive externe Installationen, 0/1 Check-POC**; Maintainer-Smoke-Tests sind separat in [SMOKE.md](docs/validation/SMOKE.md) dokumentiert. Keine erfundenen Daten.
- **Offizieller Discussions-Beitrag:** **nicht veröffentlicht** — vom Nutzer gestoppte Aktion. Der einzige aktive Pfad ist awesome → dsh-market.
- **Upstream-RFCs (Vorschläge, keine Pflicht):** [`ctx.actions`](docs/rfcs/ctx-actions.md), [`ctx.grant`](docs/rfcs/ctx-grant.md), [`ctx.triggers`](docs/rfcs/ctx-triggers.md).
- **Telemetrie:** [docs/telemetry.md](docs/telemetry.md) — standardmäßig aus; die Standard-Laufzeit enthält weder Telemetrie- noch Netzwerkcode.
- **Mitwirken:** [CONTRIBUTING.md](CONTRIBUTING.md), [Issue-Vorlagen](.github/ISSUE_TEMPLATE/) und [PR-Vorlage](.github/PULL_REQUEST_TEMPLATE.md).
- **Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer.

## Lizenz

MIT.
