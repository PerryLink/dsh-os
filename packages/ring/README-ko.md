# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness용 승인 SLA·확인·에스컬레이션·불변 감사 영수증 모듈(선택 활성화 및 Allow Grant 게이트 기반 webhook/ntfy 전송 지원; 저장소 현재 버전: `0.4.1`, npm 등록 버전: `0.4.0`; 미배포 버전은 npm 최신판이 아닙니다).

**Ring은 승인 SLA 원장이며 알림 앱이나 원격 승인 경로가 아닙니다.** 기본값은 완전 오프라인으로 채널 비활성·URL 미설정·소켓 미개방 상태에서 로컬 불변 영수증만 기록합니다. `ack`는 승인이 아니며 `ring_notify`는 알림만 수행하고 최종 결정은 Web/호스트 승인 지점이 담당합니다.

**DeepSeek과 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-ring
```

런타임 의존성 없음, 순수 ESM, Node.js 22.19+(또는 24.9+) 지원.

## 호스트 서비스 `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. 호스트 측 외부 전송 Grant 발급(Ring 자체는 Grant를 발급하지 않음)
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. 명시적 채널 설정(설정 자체는 네트워크 I/O 없음)
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

`raise`, `configureChannels`, `channels`, `notify`, `tick`, `ack`, `escalate`, `resolve`, `list`, `get`, `receipts`를 제공합니다.

## 알림 채널 및 Grant 게이트 외부 전송

- **기본 오프라인**: 채널 레지스트리는 비어 있으며 플러그인 설정 `channels` 또는 `configureChannels({ webhook?, ntfy?, console? })`로 명시 활성화합니다. `webhook`은 HMAC `X-Ring-Signature: sha256=<hex>` 및 5초 타임아웃 지원, `ntfy` 기본값은 `https://ntfy.sh`, `console`은 표준 출력 전용. 페이로드에 사유·도구 인수·경로·비밀·승인 콜백은 포함되지 않습니다.
- **Grant 게이트**: 전송 전 `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })`를 검사합니다. `requireGrant` 기본값은 `true`(`false`는 테스트/마이그레이션 전용). 자동 `tick()`은 플러그인 설정 `subject`를 사용하며 미인가 시 전송 대신 `blocked` 영수증을 기록하고, `notify()`/`ring_notify`는 `subject` 누락 시 `E_INVALID_ARGUMENT`, Grant 누락 시 영수증 없이 `E_DENIED`(`subcode: 'grant_required'`)로 거부합니다.

## SLA 상태 머신 및 불변 영수증

- **기본 체인**: `t0 = 0 s (local)`, `t1 = 3 min (local)`, `t2 = 10 min (webhook)`, `t3 = 30 min (voice)`, 60분 후 만료(`expired`). `ack`된 건은 자동 승격 중단; 만료 건은 명시적 `escalate(id, { to })`로만 재개(`late` 표시); 각 `tick`은 최고 도래 단계 1건만 보충 발행합니다.
- **불변 영수증**: `kind`는 `delivery`, `blocked`, `escalation`, `ack`, `decision`, `expiry`이며 안정 `dedupeKey`(`<caseId>:t<level>:<channel>`)를 갖고 동결 추가 저장 후 방어적 복사본을 반환합니다.

## 에이전트 도구

| 도구 | 인수 |
| --- | --- |
| `ring_raise` | `source`, 선택 `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, 선택 `to` |
| `ring_list` | 선택 `status` |
| `ring_receipts` | `id` |
| `ring_channels` | 없음 |
| `ring_notify` | `id`, 선택 `channel`(주체는 `exec.subject`만 전달) |
| `ring_tick` | 선택 `at`(에포크 ms) |

모델용 `ring_resolve`는 의도적으로 제공하지 않으며 최종 결정은 사람/호스트 승인 경계만 기록합니다.

## 오류 코드

| 코드 | 의미 |
| --- | --- |
| `E_STATE` | 잘못된 상태 전이(종료/만료 건에 직접 `ack`/`resolve` 등) |
| `E_NOT_FOUND` | 알 수 없는 케이스 `id` |
| `E_INPUT` | 잘못된 인수·위험·상태·타임스탬프·대상·채널 설정 |
| `E_INVALID_ARGUMENT` | `requireGrant` 활성 상태에서 `subject` 없이 `notify()`/`ring_notify` 호출 |
| `E_DENIED` | 유효한 `ring:notify` Grant 없음(`subcode: 'grant_required'`) |
| `E_TTL` / `E_CHAIN` | 잘못된 `ttlMs` 또는 잘못된/중복 에스컬레이션 체인 |
| `E_UNAVAILABLE` | 채널 미설정, 전송 실패 또는 타임아웃 |

## 경계

- 영속화·텔레메트리·인바운드 웹 서버·원격 승인·자동 네트워크 없음; 전송 타임아웃 기본 5초이며 실패는 승인 결정이 되지 않습니다.

## 테스트 및 라이선스

```sh
cd packages/ring
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
