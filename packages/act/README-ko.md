# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness를 위한 타입 지정 액션 레지스트리 및 에이전트 액션 버스(저장소 현재 버전: `0.7.2`, npm 등록 버전: `0.7.1` — 미배포 버전을 npm 최신 버전으로 표기하지 않습니다).

`dsh-act`는 저장소 태스크 러너가 아닌 **액션 버스**입니다. 플러그인이 타입 지정 `ActionDescriptor`를 한 번 등록하면 사람, 에이전트, 프런트엔드가 동일한 레지스트리와 단일 권한(Grant)·미리보기(preview)·실행 취소(undo) 파이프라인을 통해 같은 액션을 호출합니다. `echo` / `now` / `list` 호환성을 유지하면서 `fs.read` / `fs.write` / `fs.list` / `fs.undo`, 오염 쓰기 이중 Grant 게이트, 그리고 유계 `os.result/v1` 봉투를 제공합니다.

**DeepSeek와 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-act
```

순수 ESM, Node.js 22+, 런타임 의존성 0개, 빌드 단계 없음.

## 설정

플러그인 마운트 시 선택적 설정 객체를 전달할 수 있습니다:

```js
apply(ctx, {
  workdir: '/home/me/project', // 허용 절대 경로 루트, 기본값 process.cwd()
  maxReadBytes: 256 * 1024,    // 기본값 256 KiB
  maxWriteBytes: 1024 * 1024,  // 기본값 1 MiB
})
```

`workdir`는 마운트 시 `realpath`로 정규화되며 존재하는 디렉터리여야 합니다. 모든 파일시스템 액션은 이 트리 내부로 제한됩니다.

## 내장 액션

| id | 위험도 | 인자 | 결과 |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read`는 출력을 `maxReadBytes`(기본 256 KiB)로 제한하며, 호출별 `maxBytes`는 상한을 낮출 수만 있습니다.
- `fs.write`는 같은 디렉터리의 임시 파일에 기록한 뒤 원자적으로 이름을 변경합니다. `maxWriteBytes` 초과 시 `E_TOO_LARGE`를 반환하며 오염 호출은 `:tainted` Grant도 필요합니다.
- `fs.list`는 절대 경로를 반환합니다(`limit` 기본 200, 최대 1000). `recursive: true`는 실제 하위 디렉터리만 탐색하며 심볼릭 링크를 따라가지 않습니다.
- `act_list`는 각 액션의 `risk`를 반환하여 호출 전에 Grant 필요 여부를 확인할 수 있습니다.

## 경로 안전성

모든 `path` 인자는 다음 조건을 모두 만족해야 합니다:

1. 절대 경로여야 합니다(상대 경로는 `E_PATH`).
2. NUL 바이트와 `..` 세그먼트를 포함하지 않아야 합니다.
3. `realpath` 정규화 후 `workdir` 내부에 있어야 합니다(새 파일은 가장 깊은 기존 부모 디렉터리를 정규화).
4. `workdir` 밖으로 탈출하는 심볼릭 링크는 `E_PATH_OUTSIDE`로 거부됩니다.

이는 OS 샌드박스가 아닌 경로 격리(containment)입니다. `Act`를 통한 호출은 검증되지만 동일 프로세스 내 다른 플러그인의 직접 `node:fs` 호출을 막지는 못합니다.

## 권한 부여(Grants)

`read` 액션은 즉시 실행됩니다. `write` 및 `danger` 액션은 먼저 선택적 `Allow` 서비스를 검사합니다:

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

`Allow`가 없거나 예외가 발생하거나 비허용이거나 `subject`가 없으면 `invoke()`는 fail-closed로 `grant_required`를 반환하고 실행하지 않습니다.

## 오염 쓰기(Tainted writes)

호출자나 호스트가 `meta.tainted === true` 또는 비어 있지 않은 `meta.taintToken`을 전달하면 `invoke()`는 순서대로 두 가지 Grant를 확인합니다:

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

둘 중 하나라도 없으면 누락된 `capability`와 함께 `grant_required`를 반환합니다(오염 거부는 `tainted: true` 및 `allow_request` 힌트 포함). `preview: true`는 Grant 검사 전에 실행되며 디스크에 쓰지 않습니다.

## 미리보기(Preview)

Grant 요청이나 디스크 쓰기 전에 줄 단위 diff를 미리 볼 수 있습니다:

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

미리보기는 경로, 텍스트, 크기 제한을 검증하고 diff만 반환하며 파일을 생성·수정·변경하지 않습니다.

## 실행 취소(Undo)

성공한 `fs.write`는 1회용 `undoToken`을 반환합니다:

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- 기존 파일은 원자적으로 복원되며 새로 생성된 파일은 삭제됩니다.
- 토큰은 5분간 유효한 랜덤 UUID이며 메모리에만 보관됩니다(최대 16개 / 항목당 1 MiB).
- 복원 전 경로와 해시를 재검증하며 외부 수정이 감지되면 `E_UNDO_STALE`로 중단합니다.

## 서비스 API

플러그인은 `ctx.act`를 노출합니다:

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

주요 오류 코드: `E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`.

## 에이전트 도구

- `act_list` — 읽기 전용; 선택적 `query`를 받아 `os.result/v1` 봉투와 호환 `actions` 배열을 반환합니다.
- `act_invoke` — 필수 `id`, 선택적 `args`, `preview`, `tainted`, `taintToken`; 비읽기 액션은 위의 Allow 검사를 거칩니다.

## 테스트

```sh
cd packages/act
node --test
```

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 호환(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
