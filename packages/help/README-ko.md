# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> `dsh-os` 모듈군을 위한 읽기 전용 설치 진단 및 첫 실행 마법사(저장소 현재 버전: `0.1.2`, npm 등록 버전: `0.1.1`; 미배포 버전은 npm 최신판이 아닙니다).

`dsh-help`는 호스트 서비스 `ctx.help`와 3개의 읽기 전용 에이전트 도구를 제공합니다. 현재 Cordis 컨텍스트를 읽어 진단 결과와 순서가 지정된 설치 계획만 반환하며, **패키지 설치·프로세스 실행·파일 쓰기·네트워크 통신을 절대 수행하지 않습니다**.

**DeepSeek과 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-help
```

런타임 의존성 없음, 빌드 단계 없음, Node.js 22.19+(또는 24.9+) 지원.

## 호스트 서비스 `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // ctx.provide('help', service) 호출
// 또는 컨텍스트에서 조회:
const help = ctx.get('help')
```

`apply(ctx)`는 서비스를 반환하고 `ctx.tools`가 있으면 도구를 등록합니다. 도구 레지스트리가 없어도 단독으로 사용할 수 있습니다.

| 메서드 | 반환 결과 |
| --- | --- |
| `doctor()` | Node·DSH 버전(`ctx.get('dshVersion')` 후 `process.env.DSH_VERSION` 조회), 11개 `dsh-os` 모듈 상태, 권장 명령. |
| `firstRun()` | 각 단계에 실행 명령이 포함된 5단계 빠른 시작. |
| `installPlan(modules)` | 패키지·제품·서비스 이름을 의존성 순으로 정렬한 `dsh plugin --profile web add ...` 단계. |

## 에이전트 도구

| 도구 | 매개변수 | 반환 |
| --- | --- | --- |
| `help_doctor` | 없음 | 환경 상태 보고서, 누락 모듈, 설치 제안(Node 조건 충족 및 누락 0건일 때만 `ok: true`). |
| `help_first_run` | 없음 | 5단계 빠른 시작(Check 설치, 실행 로그 생성, 차이 비교, Allow/Act 설치, 구성 덤프). |
| `help_install_plan` | `modules: string[]` | 중복 제거 및 의존성 순 정렬 명령(`executes: false`; 빈 배열은 빈 계획 반환, 알 수 없는 이름은 `E_INVALID_ARGUMENT`). |

세 도구는 모두 읽기 전용이며 무손실 JSON 텍스트를 반환합니다. `help_install_plan`은 `Check`를 우선 배치하고 `Allow`를 `Act` 앞에 둡니다.

## 경계

- **설치 미실행**: 명령만 출력하며 프로세스를 생성하지 않고 항상 `executes: false`를 반환합니다.
- **네트워크 미접속**: 레지스트리·마켓플레이스·업데이트 서버에 접속하지 않습니다.
- **사용자 데이터 미기록**: 프로필·자격 증명·세션·파일을 수정하지 않으며 `ctx`와 `DSH_VERSION`만 읽습니다.
- **숨겨진 상태 없음**: 모든 호출은 현재 컨텍스트에서 즉시 재계산됩니다.

## 테스트

```sh
cd packages/help
node --test
```

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
