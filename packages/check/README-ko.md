# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness를 위한 업그레이드 회귀 카나리 감지기(저장소 현재 버전: `0.4.1`, npm 등록 버전: `0.4.0` — 미배포 버전을 npm 최신 버전으로 표기하지 않습니다).

`dsh-canary`(제품명 **Check**)는 **업데이트 체커가 아닌 업그레이드 카나리**입니다. 기준 실행과 후보 실행을 `result`, `trajectory`, `cost`, `approvals` 4개 차원으로 비교해 실제 회귀가 발생할 때만 CI를 실패시킵니다. `check_compare`는 `dsh.check.diff/v1`에 유계 `os.result/v1` 봉투를 추가하며, `dsh-check run`은 태스크마다 `dsh --profile headless --json`을 실행합니다(실제 러너에는 DSH checkout/CLI와 모델 키가 필요하며 `check_run`은 Allow Grant·예산·감사 대상).

**DeepSeek와 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

Cordis 플러그인으로 설치:

```sh
dsh plugin --profile web add dsh-canary
```

Node.js 22.19+(또는 24.9+) 필요, 런타임 의존성 0개.

## CLI 및 러너(Runner)

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

종료 코드: `0`은 `pass`/`warning` 또는 모든 태스크 성공, `1`은 `regression` 또는 태스크 실패, `2`는 사용법/입력 오류(`--dsh-bin` 누락 등).

프로그래밍 방식 호출:

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

타임아웃은 러너가 관리합니다(`SIGINT` 후 5초 유예 뒤 `SIGKILL`). stdout 최대 2 MiB, stderr 최대 64 KiB.

## 보안 기본값

- **Grant 우선**: `check_run`은 `check:run`(또는 `act:invoke:check.run`) Allow Grant가 필요하며 누락 시 fail-closed `E_DENIED`를 반환합니다.
- **예산 제한**: 시간당 `maxRunsPerHour`(기본 10)와 `costMeter` 설정 시 `maxCostUsd`(기본 5)를 적용합니다(초과 시 `E_LIMIT`).
- **환경 변수 및 실행 파일 고정**: `PATH`, `HOME`, `DSH_*`, `NODE_*`만 상속(`NODE_OPTIONS` 및 호스트 API 키 제외), `allowedDshBins`로 `dshBin`을 고정합니다.
- **감사**: `ctx.check.audit()`에 최근 200건의 메타데이터를 기록하며 프롬프트 원문은 저장하지 않습니다.

## 비교 규칙 및 JSON 보고서

| 차원 | 변화 | 판정 |
| --- | --- | --- |
| result | 깊은 불일치 또는 태스크 누락 | **regression** |
| trajectory | `errors` 증가 | **regression** |
| trajectory | `steps` 또는 `toolCalls` **20% 초과** 증가 | warning |
| cost | `usd` **25% 초과** 증가 | warning |
| approvals | `asked` 또는 `rejected` 증가 | warning |

임계값은 엄격 초과(+20% / +25% 정확 일치는 경고 아님). 경고는 종료 코드 `0`, 비-flaky 회귀는 `1`을 반환합니다. `--json`은 `dsh.check.diff/v1`을 출력합니다.

## Cordis 플러그인 및 에이전트 도구

`cordis.patch.yml`로 마운트되어 `ctx.check`(`compare`, `run`, `audit`)를 제공합니다:

- `check_compare` — `old`/`new` 실행 객체와 선택적 `allowFlaky`를 받아 `dsh.check.diff/v1` 및 `os.result/v1` 봉투를 반환합니다.
- `check_run` — `dshBin` 또는 주입 `runner`가 설정된 경우에만 등록되며 Grant·예산·감사를 강제합니다.

## 테스트

```sh
cd packages/check
node --test
```

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 호환(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`).
