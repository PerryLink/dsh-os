# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness를 위한 읽기 전용 컨텍스트 프로바이더 프로토콜(저장소 현재 버전: `0.1.1`, npm 등록 버전: `0.1.0` — 미배포 버전을 npm 최신 버전으로 표기하지 않습니다).

`dsh-scene`(제품명 **Context**)은 `ctx.context` 프로바이더 레지스트리와 병렬 스냅샷 계약을 제공합니다. 각 프로바이더는 `app`, `window`, `selection`, `clipboard`, `files` 중 원하는 부분집합을 반환하며, `snapshot()`은 프로바이더 이름별로 병합하고 개별 오류를 격리합니다. **OS 클립보드는 절대 읽지 않습니다**(클립보드 기록은 `dsh-snip` 담당).

> npm의 `dsh-context`는 다른 프로젝트이므로 본 모듈은 `dsh-scene`으로 배포됩니다.

**DeepSeek와 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-scene
```

`cordis.patch.yml`을 통해 마운트되어 `ctx.context`를 제공합니다. Node.js 22.19+(또는 24.9+) 필요, 런타임 의존성 0개, 빌드 단계 없음.

## 서비스 및 스냅샷

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- 선택된 모든 프로바이더의 `get()`을 병렬 호출하고 이름별로 병합하며 페이로드를 깊은 복사합니다.
- 단일 프로바이더 실패가 전체 스냅샷을 실패시키지 않으며 `errors`에 `{ provider, code, message }`로 기록됩니다(`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`).
- 중복 등록은 `E_CONFLICT`, 미등록 이름 조회는 `E_NOT_FOUND`를 발생시킵니다.

## 프로바이더 프로토콜(Provider protocol)

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name`과 `get` 함수가 필수이며 `get()`은 인자 없이 5개 필드의 부분집합을 반환합니다. 본 모듈은 OS에 직접 접근하지 않습니다.

## 에이전트 도구

| 도구 | 인자 | 결과 |
| --- | --- | --- |
| `context_snapshot` | `providers`(선택 배열) | `dsh.context.snapshot/v1` 객체 |
| `context_providers` | 없음 | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | 없음 | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo`는 OS 접근이 없는 합성 `demo` 프로바이더를 멱등하게 등록합니다.

## 범위

- **포함**: 프로바이더 등록/해제, 병렬 스냅샷, 오류 격리, 필드 검증, 3개 에이전트 도구.
- **미포함**: 실제 활성 앱 감지, 창 열거, 텍스트 선택 읽기, OS 클립보드 접근, 백그라운드 감시, 네트워크 I/O.

## 테스트

```sh
cd packages/context
node --test
```

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 호환(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
