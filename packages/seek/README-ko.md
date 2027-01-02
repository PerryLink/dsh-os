# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness용 크로스-소스 증거 검색 및 검증 가능한 `dsh://` 참조 해석 프로토콜(현재 저장소 버전: `0.5.2`, npm 등록 버전: `0.5.1`. 미배포 저장소 버전은 npm 최신 버전이 아닙니다).

**Seek는 `ctx.evidence`와 4개의 `seek_*` 도구를 통해 여러 소스의 증거를 집계하고, 검증 가능한 `dsh://<source>/<id>` 참조를 `os.result/v1` 봉투로 반환합니다.** 병합된 모든 결과에는 `tainted: true`와 `taintSource`가 표시되며, `Promise.allSettled` 기반 부분 결과 반환과 선택적 1차 제공자 자동 감지를 지원합니다.

**DeepSeek와 무관합니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 본 패키지는 독립 커뮤니티 패키지입니다.

## 설치

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM, 런타임 의존성 0, Node.js 22.19+(또는 24.9+).

## 호스트 서비스 `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- 표준 `os.result/v1` 봉투를 반환합니다(`limit` 기본 `10`, 최대 `50`, `offset` 및 `timeoutMs` 기본 `10000`).
- `Promise.allSettled`로 병렬 실행하여 일부 제공자가 실패하거나 시간 초과되어도 부분 결과를 반환하며 오류는 `errors`에 기록합니다.
- 모든 병합 결과에 `tainted: true`와 `taintSource`를 부여하며, 참조 형식은 `dsh://<source>/<id>`(최대 512자)입니다.

## 내장 1차 제공자

`seek_register_defaults`(또는 자동 감지)를 통해 3개의 1차 제공자를 선택적으로 연결할 수 있습니다.

- **`locator`**: `locator_find`(콘텐츠 모드)와 `locator_resolve`(메타데이터 모드)를 사용하며 fail-closed `pathPrefix=<cwd>`를 강제하고 `cwd`가 없으면 `E_UNAUTHORIZED`를 반환합니다.
- **`memento`**: `ctx.memory.query`를 `scope: "user-global"` 및 `agentKey`로만 조회하며 workspace 범위는 절대 조회하지 않습니다.
- **`trace`**: `ctx.trace.search`/`list`로 활성 원장만 조회하며 `resolvable: true`와 `tainted: true`를 반환합니다.

## 에이전트 도구

| 도구 | 용도 |
| --- | --- |
| `seek_search` | 등록된 제공자를 통합 검색하여 `os.result/v1` 페이지 반환 |
| `seek_resolve` | 단일 `dsh://<source>/<id>` 참조의 전체 페이로드 해석 |
| `seek_providers` | 등록된 제공자 및 지원 기능 나열 |
| `seek_register_defaults` | 사용 가능한 1차 제공자(`locator` / `memento` / `trace`) 자동 감지 및 등록 |

## 보안 및 제한 사항

- 병합된 모든 결과는 신뢰할 수 없는 데이터(`tainted: true`, `taintSource`)로 표시되어 후속 정책에서 명시적으로 격리할 수 있습니다.
- `locator`는 작업 디렉터리 경계를 fail-closed로 강제하며 `memento`는 workspace 메모리를 침범하지 않습니다.
- `timeoutMs`로 각 검색 및 해석 시간을 제한하여 느린 제공자로 인한 지연을 방지합니다.

## 테스트 및 라이선스

```sh
cd packages/seek
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
