# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Eine Installation für die sechs Kernmodule von `dsh-os`: Act, Allow, Snip, Check, Kernel und Shell (aktuelle Repo-Version: `0.10.2`; registrierte npm-Version: `0.10.1`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

`dsh-os-kit` ist ein reines Abhängigkeits-Meta-Bundle für Cordis ohne Fachcode, Dienste oder Agent-Tools. Seine `index.js` ist ein leerer Einstiegspunkt; jede Funktion liegt in den sechs eigenständigen Modulen:

| Modul | Paket | Host-Dienst |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Open-Source-Community-Paket.

## Alle sechs auf einmal installieren

```sh
dsh plugin --profile web add dsh-os-kit
```

Das Kit installiert alle sechs Module und bindet sie über ein einziges `insert` in `cordis.patch.yml` ein. Es liefert keine eigene `config`, sodass jedes Modul seine Standardwerte behält.

## Einzeln installieren

Jedes Modul ist auch separat verfügbar, falls nur eine Teilmenge benötigt wird:

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## Kit entfernen

```sh
dsh plugin --profile web remove dsh-os-kit
```

Das Entfernen des Kits berührt keine direkt installierten Profilmodule; nur über das Kit bezogene Module können mitentfernt werden.

## Abhängigkeitsausnahme

Der `dsh-os`-Modulvertrag verbietet Laufzeitabhängigkeiten; **Kit ist die dokumentierte Ausnahme** (`"kit": true` im Manifest). Es enthält keine Laufzeitlogik und deklariert die sechs kompatiblen SemVer-Bereiche `dsh-act ^0.7.0`, `dsh-allow ^0.4.0`, `dsh-snip ^0.4.0`, `dsh-canary ^0.4.0`, `dsh-os-kernel ^0.6.0` und `dsh-os-shell ^0.4.0`.

## Voraussetzungen

Node.js 22.19+ (oder 24.9+) und DSH `>=0.2.1-rc.2 <0.5.0-0`.

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
