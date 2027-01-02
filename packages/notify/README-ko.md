# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 알림을 위한 채널 레지스트리 및 로컬 전달 원장(저장소 현재 버전: `0.1.2`, npm 등록 버전: `0.1.1`; 미배포 버전은 npm 최신판이 아닙니다).

**라우팅과 로컬 원장만 제공하며 실제 외부 채널은 구현되어 있지 않고 데이터가 프로세스 밖으로 나가지 않습니다.** `ctx.notify`는 등록된 채널을 관리하고 `send()`를 라우팅하며 모든 시도를 기록합니다. npm의 `dsh-notify`는 다른 패키지가 사용 중이므로 제품명 **Notify**, 패키지명 `dsh-buzz`로 배포됩니다.

**DeepSeek과 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-buzz
```

런타임 의존성 없음, 순수 ESM, Node.js 22.19+(또는 24.9+) 지원.

## 호스트 서비스 `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // 전송은 외부 어댑터가 구현하며 실제 채널은 포함되지 않습니다
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // 최신순
ctx.notify.clear()
```

| 메서드 | 설명 |
| --- | --- |
| `registerChannel({ name, send })` | 어댑터를 등록하고 `{ name }` 반환; 중복 이름은 `E_CONFLICT`. |
| `channels()` | 등록 순으로 채널 이름 목록 반환. |
| `send({ channel, title, body?, priority?, dedupeKey? })` | 알림을 라우팅하고 `{ delivery, deduped }` 반환; `priority`는 `low`/`normal`/`high`/`urgent`(기본 `normal`); 미등록 채널은 기록 없이 `E_UNAVAILABLE`. |
| `history(limit = 50)` | 최신순 전달 기록 반환(1–1000). |
| `clear()` | 원장과 중복 제거 메모리를 비우고 `{ cleared }` 반환(등록 채널 유지). |

각 기록은 `{ id, channel, ok, error, at }` 형태로 동결 저장되며 복사본이 반환됩니다. **어댑터 실패는 예외를 던지지 않고 원장에 기록**하며 라우팅/입력 오류만 reject합니다.

## 중복 제거 및 플러그인 설정

- **전역 `dedupeKey` 멱등성**: 기본 5분 창 내에서 채널과 무관하게 1회만 전달되며, 반복 호출은 어댑터를 부르지 않고 원래 `delivery`와 `deduped: true`를 반환합니다. 실패 시도도 키를 소모하며 `clear()`로 초기화됩니다(프로세스 로컬).
- **플러그인 설정**: `dedupeWindowMs`(양수 ms) 및 `now`(테스트용 시계 함수).

## 에이전트 도구

| 도구 | 인수 | 반환 |
| --- | --- | --- |
| `notify_send` | `channel`, `title`, 선택 `body`, `priority`, `dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | 없음 | `{ channels }` |
| `notify_history` | 선택 `limit` | `{ history }` |

## 오류 코드

| 코드 | 의미 |
| --- | --- |
| `E_UNAVAILABLE` | 요청한 채널이 등록되지 않음 |
| `E_CONFLICT` | 이미 등록된 채널 이름 |
| `E_INVALID_ARGUMENT` | 설정·채널·제목·본문·우선순위·키·제한값 오류 |

## 경계

- 순수 라우터 및 로컬 원장: 네트워크·영속화·텔레메트리·내장 어댑터 없음. 원장은 로컬 시도 사실만 증명하며 원격 수신을 보장하지 않습니다.

## 테스트 및 라이선스

```sh
cd packages/notify
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
