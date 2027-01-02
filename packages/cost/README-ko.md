# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness를 위한 선택적 비용 어댑터: 미터 패스스루, 로컬 USD 예산 원장, 실행 전 게이트(저장소 현재 버전: `0.1.1`, npm 등록 버전: `0.1.0` — 미배포 버전을 npm 최신 버전으로 표기하지 않습니다).

**이 모듈은 미터가 아닌 어댑터입니다.** 요약 조회에는 `dsh-cost-meter`와 함께 사용하세요. `dsh-price`(제품명 **Cost**)는 로컬 USD 예산과 실행 전 게이트만 담당하며 **토큰 집계·가격 계산·지출 기록·네트워크 요청을 수행하지 않습니다**.

> npm의 `dsh-cost`는 다른 프로젝트이므로 본 모듈은 `dsh-price`로 배포됩니다.

**DeepSeek와 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

런타임 의존성 0개, 빌드 단계 없음, Node.js 22.19+(또는 24.9+) 지원.

## 역할 경계

| 기능 | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| 토큰 집계·단가 계산·지출 원장 | 예 | **아니오** |
| 외부 미터 요약 조회 | — | 예 (`ctx.costMeter` / `ctx.cost`) |
| 로컬 USD 예산 원장 | 선택 내장 | **예** (`ctx.cost`) |
| 실행 전 예산 게이트 (`E_LIMIT`) | — | **예** |
| 네트워크 / 텔레메트리 | 자체 정책 | **없음** |

미터가 설치되지 않아도 `summary()`만 미사용으로 표시되며 예산 원장과 게이트는 정상 동작합니다.

## 호스트 서비스 `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// 초과 시 { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()`는 `ctx.costMeter`를 우선 조회해 `getState()`에서 `today`, `month`, `total`, `budgetUsed`만 투영하며 예외를 던지지 않습니다.
- 예산은 `(scope, period)` 단위로 관리되며(`scope`: 정확 일치 또는 `global`/`*`, `period`: `session`/`day`/`month`/`total`), `check()`는 모든 일치 예산을 엄격 평가해 초과 시 `E_LIMIT`을 반환합니다.
- 기본은 인메모리이며 `{ stateFile }` 설정 시 JSON(버전 `1`)으로 원자적 영속화하고 손상 시 마운트 단계에서 `E_STATE`로 fail-closed 됩니다.

## 에이전트 도구

- `cost_summary` — 인자 없음, `summary()` 반환.
- `cost_budget_set` — 필수 `limitUsd`, 선택 `scope`, `period`.
- `cost_budget_check` — 필수 `estimatedUsd`, 선택 `scope`, `spentUsd`, `period` (초과 시 `{ allowed: false, code: 'E_LIMIT' }`).

## 테스트

```sh
cd packages/cost
node --test
```

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 호환(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
