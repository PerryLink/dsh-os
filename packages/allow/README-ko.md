# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness를 위한 취소 가능한 권한 부여(Grant) 및 감사 대응 권한 센터(저장소 현재 버전: `0.4.2`, npm 등록 버전: `0.4.1` — 미배포 버전을 npm 최신 버전으로 표기하지 않습니다).

`dsh-allow`는 호스트 인터페이스 `ctx.allow`와 모델용 도구(`request`/`wait`/`list`/`check`)를 제공합니다. 기본값은 인메모리이며 선택적으로 `fsync`가 포함된 원자적 JSON 영속화를 지원합니다. 승인은 2단계 프로토콜로 동작하며 모델은 대기 중 `Request`만 생성할 수 있고 인간만 `approve`/`deny`로 결정하며, 승인 시 사용 횟수 예산(기본 1회, 실행 전 원자적 차감)이 포함된 `Grant`가 함께 생성됩니다.

> **제어 평면은 샌드박스가 아닙니다. 턴 외부(out-of-turn) 인가는 Grant가 담당합니다.** 동일 프로세스 코드의 우회를 막을 수 없으며 DSH 승인 프롬프트나 OS 샌드박스를 대체하지 않습니다.

**DeepSeek와 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-allow
```

런타임 의존성 0개, 빌드 단계 없음, Node.js 22+ 지원.

## 호스트 연동 및 서비스 API

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| 메서드 | 결과 |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | 대기 중 `Request` (`maxUses`는 `1..100`, 특권 필드는 `E_PRIVILEGED`) |
| `approve({ id, by, scope?, maxUses? = 1 })` | `requestHash`에 바인딩된 `{ request, grant }`를 단일 저장(범위·예산 축소만 가능) |
| `deny({ id, by, reason })` | `{ request }` (종결 상태·멱등) |
| `requests({ status?, subject? })` | `status`/`subject` 기준 필터링된 `Request[]` |
| `wait(id, { timeoutMs?, subject? })` | `Request` 폴링(기본 5초, 최대 25초) |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | 기존 관리자 경로 직접 발급 |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }` (허용 시 1회 원자적 차감) |
| `revoke(id, { subject }?)` | `Grant` 취소(멱등) |
| `list(filter?)` | 필터링된 `Grant[]` |
| `audit(limit = 100)` / `auditStats()` | 감사 이벤트(check 최대 200건, 총 2000건 보관) 및 누적 통계 |

스코프는 `*`, 접두사 와일드카드(`repo:*`), 정확 일치(`repo:src`), 배열을 지원합니다. Grant TTL 기본값은 24시간(최대 30일), Request TTL 기본값은 10분(최대 30분)입니다.

## 에이전트 도구

기본 노출 도구: `allow_check`, `allow_request`, `allow_wait`, `allow_requests` (모델 자가 승인·발급 불가). 인간 대상 클라이언트가 `exposeAdminTools: true`를 명시적으로 설정한 경우에만 `allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list`가 추가 등록됩니다.

- `allow_check` — `subject`/`capability`/`scope`를 검사하고 1회 차감 후 `remainingUses`를 반환합니다.
- `allow_request` — 대기 중 `Request`를 생성합니다(`maxUses` 기본 1, 최대 100).
- `allow_wait` — 단일 요청 상태를 폴링합니다(기본 5초, 최대 25초).
- `allow_requests` — 지정된 `subject`의 대기 중 요청만 조회합니다.

## 영속성

기본은 인메모리입니다. `config.stateFile`을 지정하면 `0600` 임시 파일 + `fsync` + 원자적 `rename`으로 저장합니다(스키마 버전 `2`, `dsh-os approvals` CLI 호환). 손상되거나 읽을 수 없는 파일은 fail-closed로 `E_STATE`를 발생시킵니다.

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## 보안 모델

- **Fail closed**: 미등록·범위 불일치·만료·취소·소진·손상 상태는 허용하지 않으며, 쓰기 실패 시 메모리 카운터를 롤백합니다.
- **모델 자가 승인 차단**: 기본 도구에는 승인·발급 기능이 없으며 `allow_request`는 특권 필드를 거부합니다.
- **바인딩 및 원자적 소모**: `approve`는 `requestHash`를 우선 검증하고 기본 1회 예산으로 재전송을 방지합니다.
- **거부 우선 및 비밀 비저장**: DSH 거부 정책을 덮어쓰지 않으며 `evidence`에 자격 증명을 저장하지 마세요.

## 테스트

```sh
cd packages/allow
node --test
```

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 호환(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
