# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness를 위한 OS 수준 프리미티브** 제품군입니다: 핵심 모듈 11개(Act, Allow, Snip, Check, Nest, Trigger, Seek, Trace, Stage, Ring, Root), 선택 모듈 5개(Help, Context, Cost, Backup, Notify), 그리고 얇은 계약 계층, 선택형 UI 셸, 카탈로그 CLI, 의존성 전용 kit을 제공합니다.

모듈은 작고 독립적으로 유지됩니다: Host 서비스 1개, 에이전트 도구 ≤6개, 런타임 의존성 0개, 독립 semver, 모듈 간 임포트 금지. 계약(`dsh-os-contract`)과 선택형 셸만이 유일한 공유 계층이며 kit에는 비즈니스 코드가 없습니다. 전체 23개 서브패키지는 **DeepSeek Harness `0.4.1-alpha.1`**에 맞춰 정렬되었습니다(기본 PTC `run_code` 모드의 읽기 전용 `isConcurrencySafe` 병렬 오케스트레이션 및 엄격한 `output.schema` 지원, `0.4.0-rc.1` 호환 유지).

<!-- automd:compat -->
> **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 정렬 완료) · Node.js `^24.22.3 || >=26.13.1` · 라이선스 `MIT` · 최근 검증 `dsh-v0.4.1-alpha.1`(2026-12-29)
<!-- /automd:compat -->

> **DeepSeek과 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지들은 MIT 라이선스로 배포되는 독립 커뮤니티 패키지입니다.

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="dsh-os 대표 이미지" width="720">
</p>

![dsh-os 구조 흐름도](docs/assets/dsh-os-flow-v5-light.svg)

![dsh-os 데모 애니메이션](docs/assets/dsh-os-demo.gif)

[![터미널 카드: dsh-check가 "Check REGRESSION"을 출력하고 1로 종료](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**10분 안에 실행 가능:** [`examples/os-kit`](examples/os-kit/README.md)에는 의존성 없는 데모 두 가지가 들어 있습니다 — Allow + Act + Snip(거부 → 30분 Grant → 허용 → 철회 → 거부)과 Check 회귀 게이트. `node examples/os-kit/demo.mjs`는 설치나 배포 없이 실행됩니다(권장 Node `^24.22.3 || >=26.13.1`).

**문서:** [빠른 시작](docs/quickstart.md) ·
[AI 핸드북](docs/ai-handbook.md) ·
[실제 모델 평가](docs/eval-real.md)(10개 시나리오, 19/20) ·
[Web 승인 브리지](docs/presets/web-approval.md) ·
[아키텍처 0.3](docs/architecture-0.3.md) ·
[AI 역량 카드](docs/ai-capability-cards.md) ·
[검증 계획](docs/validation/PLAN.md) ·
[검증 현황](docs/validation/STATUS.md) ·
[로컬 스모크(0.2.0)](docs/validation/SMOKE.md) ·
[레시피](docs/recipes/)(CI 게이트, 에이전트 쓰기, 클립보드) ·
[문제 해결](docs/troubleshooting.md).

## 패키지 목록

| 제품 | 패키지명 | 상태 | 설계 / 설명 |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0(원-어프루벌 증명) | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0(일회성 Grant) | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0(캡처 + 오염 표시) | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0(러너 + 엔벨로프) | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0(페이로드 + 오염 표시) | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0(추적 + 오염 표시) | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0(memento + 참조 검증) | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0(macOS/Windows 어댑터) | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0(Grant 게이트 전달) | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 선택 | 설치 진단 / 첫 실행 |
| **Context** | `dsh-scene` | 0.1.0 선택 | 컨텍스트 프로바이더 프로토콜 |
| **Cost** | `dsh-price` | 0.1.0 선택 | `dsh-cost-meter` 어댑터 |
| **Backup** | `dsh-timecapsule` | 0.2.0 선택 | 허용 목록 스냅샷 / 복원 계획 |
| **Notify** | `dsh-buzz` | 0.1.0 선택 | 채널 레지스트리 / 주의 라우터 |
| **Shell** | `dsh-os-shell` | 0.4.0 선택 | 인젝션 방지 승인/활동 패널 |
| **CLI** | `dsh-os-cli` | 0.2.0 도구 | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 라이브러리 | result/error/handle 프로토콜 |
| **Kit** | `dsh-os-kit` | 0.10.0 메타 번들 | 최신 6개 모듈 일괄 설치 |
| **Kernel** | `dsh-os-kernel` | 0.6.0 코어 | 간결한 원-어프루벌 브리지 |
| **MCP** | `dsh-os-mcp` | 0.2.0 도구 | 기본 읽기 전용 + 쓰기 승인 경로 |
| **A2A** | `dsh-os-a2a` | 0.1.0 도구 | agent card + 태스크 프로토콜 프로토타입 |

**모든 패키지는 스코프 없는(unscoped) 이름입니다.** 정확한 이름이 이미 사용 중이거나 npm 이름 유사성 규칙에 걸린 경우 인접한 이름을 사용합니다: **Check → `dsh-canary`**, **Root → `dsh-runtime-env`**, **Trace → `dsh-record`**, **Context → `dsh-scene`**, **Cost → `dsh-price`**, **Backup → `dsh-timecapsule`**, **Notify → `dsh-buzz`**. 제품명은 Check/Root/Trace/Context/Cost/Backup/Notify로 유지됩니다.

## 설치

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

## 저장소 구조

```
packages/    프리미티브별 npm 패키지
examples/    의존성 없는 실행 가능 데모
docs/        설계 문서 및 구현 계약
scripts/     스캐폴드, 테스트, 배포 보조 스크립트
```

## 현재 상태

23개 패키지 모두 0.1.x–0.4.x MVP를 제공합니다: 서비스, 에이전트 도구, 테스트 및 번들 매니페스트(라이브러리/CLI 포함). 0.2.0에서 실제 어댑터가 추가되었고, 0.3.0에서 커널 + 권한 요청 흐름 + Act 파일시스템 액션 + 인간 감독(Check 헤드리스 러너, Snip 클립보드 캡처, Trigger agent/fs/webhook 소스, Seek locator/memento 프로바이더, Stage macOS/Windows 창, Trace memento 어댑터, Ring webhook/ntfy/console 채널, React 셸)이 추가되었습니다. 0.4.0에서는 횟수/예산 제한 Grant(Allow 0.4), 커널 레거시 도구 브리지, MCP 쓰기 승인, 더 안전한 Check 실행, 4모듈 `dsh-os-kit` 0.4가 추가되었습니다. `node scripts/test-all.mjs`는 21개 테스트 스위트를 실행하며, `npm run verify`는 전체 4게이트 릴리스 검사를 실행합니다. 설치 가능 항목과 알려진 제약은 [0.4 릴리스 노트](docs/community/release-notes-0.4.md)를 참고하세요.

## 개발

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI 및 릴리스

CI(`.github/workflows/ci.yml`)는 npm 캐시가 활성화된 Node 24 / 26 기준선에서 다음 4개 게이트를 순서대로 실행합니다:

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke`는 모든 `packages/*`에 대해 `npm pack --dry-run --json`을 실행하며 `package.json`, `index.js`, `cordis.patch.yml`, `README.md`, `LICENSE` 중 하나라도 누락되면 실패합니다.
- `check-versions`는 잘못된 `version`, 상한 없는 `engines.dsh`, npmjs가 아닌 `publishConfig.registry`, 비어 있지 않은 `dependencies`가 있으면 실패합니다.

로컬에서는 `npm run verify`로 패키지 테스트를 포함한 동일한 검사 순서를 실행할 수 있습니다.

릴리스는 **자동 배포되지 않습니다**. `.github/workflows/release.yml`은 `workflow_dispatch` 전용이며, 쉼표로 구분된 `package` 입력(예: `act,allow` 또는 `dsh-act`)을 받아 Node 24에서 동일한 게이트를 실행한 뒤 선택된 패키지만 `npm pack`하여 아티팩트로 업로드합니다. 배포는 메인테이너의 수동 절차로, `NPM_TOKEN` 시크릿(`dsh-*` 배포만 허용하는 세분화 토큰), 승인 보호 환경, 검토된 타르볼에 대한 명시적 `npm publish`가 필요합니다. 워크플로는 절대 `npm publish`를 실행하지 않습니다.

## 커뮤니티 / 검증

- **제출 패키지(준비 완료, 미발송):** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) — 단일 항목(`dsh-allow`); [dsh-market 준비 점검](docs/community/dsh-market.md) — awesome 병합 대기 중. [launch.md](docs/community/launch.md)는 이력 기록으로 보관합니다.
- **0.4 릴리스 노트:** [中文 / English](docs/community/release-notes-0.4.md).
- **검증 현황:** [STATUS](docs/validation/STATUS.md) — 2026-11-21 기준 **디자인 파트너 인터뷰 0/10, 외부 활성 설치 0/3, Check POC 0/1**; 메인테이너 스모크 테스트는 [SMOKE.md](docs/validation/SMOKE.md)에 별도 기록. 꾸며낸 데이터 없음.
- **공식 Discussions 쇼케이스:** **미게시** — 사용자가 중단한 작업. 현재 활성 경로는 awesome → dsh-market뿐입니다.
- **상위 RFC(제안, 필수 아님):** [`ctx.actions`](docs/rfcs/ctx-actions.md), [`ctx.grant`](docs/rfcs/ctx-grant.md), [`ctx.triggers`](docs/rfcs/ctx-triggers.md).
- **텔레메트리:** [docs/telemetry.md](docs/telemetry.md) — 기본 비활성; 기본 런타임에는 텔레메트리나 네트워크 코드가 포함되지 않습니다.
- **기여:** [CONTRIBUTING.md](CONTRIBUTING.md), [이슈 템플릿](.github/ISSUE_TEMPLATE/), [PR 템플릿](.github/PULL_REQUEST_TEMPLATE.md).
- **DeepSeek과 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다.

## 라이선스

MIT.
