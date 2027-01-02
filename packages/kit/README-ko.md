# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 6개 핵심 `dsh-os` 모듈(Act, Allow, Snip, Check, Kernel, Shell)을 한 번에 설치·마운트(저장소 현재 버전: `0.10.1`, npm 등록 버전: `0.10.0`; 미배포 버전은 npm 최신판이 아닙니다).

`dsh-os-kit`은 비즈니스 코드·서비스·도구가 없는 순수 의존성 Cordis 메타 번들입니다. `index.js`는 빈 진입점만 유지하며 모든 기능은 아래 6개의 독립 모듈이 제공합니다.

| 모듈 | 패키지 | 호스트 서비스 |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**DeepSeek과 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 6개 모듈 일괄 설치

```sh
dsh plugin --profile web add dsh-os-kit
```

6개 모듈을 의존성으로 설치하고 `cordis.patch.yml`의 단일 `insert`로 마운트합니다. 자체 `config`는 포함하지 않아 각 모듈의 기본값을 유지합니다.

## 개별 설치

필요한 모듈만 단독으로 설치할 수도 있습니다.

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## 키트 제거

```sh
dsh plugin --profile web remove dsh-os-kit
```

직접 설치한 모듈은 영향을 받지 않으며 키트 의존성으로만 들어온 모듈은 함께 정리될 수 있습니다.

## 의존성 예외 사항

`dsh-os` 모듈 계약은 일반 모듈의 런타임 의존성을 금지하지만 **Kit은 문서화된 예외**(`"kit": true`)입니다. 런타임 로직이 없으며 호환 SemVer 범위의 6개 의존성(`dsh-act ^0.7.0`, `dsh-allow ^0.4.0`, `dsh-snip ^0.4.0`, `dsh-canary ^0.4.0`, `dsh-os-kernel ^0.6.0`, `dsh-os-shell ^0.4.0`)만 선언합니다.

## 요구 사항

Node.js 22.19+(또는 24.9+) 및 DSH `>=0.2.1-rc.2 <0.5.0-0`.

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
