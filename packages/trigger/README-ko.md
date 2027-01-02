# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 중복 제거, 조건 DSL, 쿨다운 및 `agent` / `fs` / `webhook` 소스를 지원하는 DeepSeek Harness용 인메모리 이벤트-액션 트리거 패브릭(현재 저장소 버전: `0.4.2`, npm 등록 버전: `0.4.1`. 미배포 저장소 버전은 npm 최신 버전이 아닙니다).

**Trigger는 `ctx.triggers`와 7개의 `trigger_*` 도구를 통해 이벤트를 액션으로 라우팅하며, 중복 제거가 포함된 at-least-once 전달, 트리거별 `cooldownMs`, 2 KiB 제한 마스킹 페이로드 투영 및 소스 오염 전파를 제공합니다.**

**DeepSeek와 무관합니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 본 패키지는 독립 커뮤니티 패키지입니다.

## 설치

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM, 런타임 의존성 0, Node.js 22.19+(또는 24.9+).

## 호스트 서비스 `ctx.triggers` 및 실행 의미

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- 인메모리 전용으로 동작하며 중복 제거 포함 at-least-once 전달, 조건 DSL, 트리거별 `cooldownMs`를 제공합니다.
- `runs()`는 표시용 `path`와 함께 2 KiB로 제한된 마스킹 `payload` 투영을 저장합니다.

## 내장 이벤트 소스

- **`agent`**: `session/event`, `agent/error`, `agent/status`를 구독합니다.
- **`fs`**: `ctx.fs.watch` 기반 비재귀 스냅샷 차분(`debounceMs: 300`).
- **`webhook`**: `ctx.webServer`에 `POST /os-trigger/<token>`을 마운트하며 `allowNonLoopback: true`가 없으면 루프백만 허용합니다. `maxBodyBytes: 262144`, `replayWindowMs: 300000` 및 `secretEnv` HMAC 헤더 `x-dsh-trigger-signature-256` 검증을 지원합니다.

## 에이전트 도구

| 도구 | 용도 |
| --- | --- |
| `trigger_register` | 이벤트 매처·조건 DSL·`cooldownMs`를 포함한 트리거 등록 |
| `trigger_list` | 등록된 트리거 목록 조회 |
| `trigger_fire` | 이벤트 수동 발화(비오염) |
| `trigger_runs` | 최근 실행 기록 및 2 KiB 마스킹 페이로드 투영 조회 |
| `trigger_sources` | `agent` / `fs` / `webhook` 이벤트 소스 상태 조회 |
| `trigger_source_start` | 지정 이벤트 소스 시작 |
| `trigger_source_stop` | 지정 이벤트 소스 중지 |

## 보안 및 오염 전파

- 이벤트 소스 기반 실행 행과 저장 페이로드 투영에는 `tainted: true` 및 `taintSource`가 부여되며 수동 `trigger_fire`만 비오염 상태입니다.
- `webhook`은 기본적으로 루프백만 허용하고 HMAC 서명과 `replayWindowMs` 재전송 방지로 진입점을 보호합니다.

## 테스트 및 라이선스

```sh
cd packages/trigger
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
