# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness용 버전 관리 워크스페이스 프로필 원장: 컨텍스트, 권한 프리셋, 환경 참조 및 기본값을 통합 기록(저장소 현재 버전: `0.1.1`, npm 등록 버전: `0.1.0`; 미배포 버전은 npm 최신판이 아닙니다).

**이 모듈은 검증된 버전 관리 프로필 원장(ledger)이며 런타임 정책 적용기가 아닙니다.** 버전 저장, `diff` 변경 미리보기 및 1단계 상속 해석(`global` → 워크스페이스)을 제공하며, `nest.profile.yml` 자동 탐색이나 세션·샌드박스·환경 변수 적용은 아직 수행하지 않습니다.

**DeepSeek과 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-nest
```

순수 ESM, 런타임 의존성 없음, Node.js 22.19+(또는 24.9+) 지원.

## 호스트 서비스 `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// 또는 stateFile 영속화와 함께 단독 생성:
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // 읽기 전용 병합: global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // 기록 없이 변경 미리보기
```

`set`, `get`, `list`, `resolve`, `diff`, `remove` 6개 메서드를 제공하며 `stateFile` 미지정 시 프로세스 메모리에만 보관됩니다.

## 프로필 스키마 및 상속

- **스키마 검증**: `path`(정규화 절대 경로 또는 `"global"`), `title`, `contextFiles`, `permissionPreset`, `envProfile`(참조용, 비밀값 불가), `defaults`(`{ model?, reasoning? }`), `skills`, `lifecycle`(`{ ttlDays?, archiveAfterDays? }`), `owners`, `version`(1 이상 정수) 지원. 상대 경로·NUL·알 수 없는 필드·음수 일수는 안정적인 `code` 오류를 던집니다.
- **1단계 상속(`resolve`)**: `GLOBAL`(`"global"`)을 기준으로 스칼라 필드는 워크스페이스가 덮어쓰고 `contextFiles`/`skills`/`owners`는 전역 우선 중복 제거 합집합, `defaults`/`lifecycle`는 얕은 병합하며 둘 다 없으면 `E_NOT_FOUND`를 반환합니다.

## 버전 관리, `diff` 및 영속화

- **낙관적 버전 관리**: 신규 프로필은 `version: 1`에서 시작하며 `set()`은 전체 레코드를 교체하고 버전을 1 증가시킵니다. 오래되거나 잘못된 버전은 `E_VERSION`으로 실패합니다.
- **`diff(path, patch)`**: `set()`과 동일하게 검증·정규화하되 쓰기 없이 `{ path, created, hasChanges, changes, current, next }`를 반환합니다.
- **원자적 영속화**: `stateFile` 설정 시 임시 파일 + `rename`으로 모드 `0600`(상위 디렉터리 `0700`)에 비암호화 JSON을 원자 저장하며 손상 시 `E_STATE_INVALID`를 던집니다.

## 에이전트 도구

| 도구 | 인수 | 반환 |
| --- | --- | --- |
| `nest_set` | `path`(필수), `profile`(필수 객체) | `{ profile }` |
| `nest_get` | `path`(필수) | `{ profile }`(없으면 `E_NOT_FOUND`) |
| `nest_list` | 없음 | `{ profiles }` |
| `nest_diff` | `path`(필수), `patch` | `diff()` 결과 |
| `nest_remove` | `path`(필수) | `{ path, removed }` |

모든 도구는 `"global"`을 지원하며 Nest 원장만 다루고 워크스페이스 파일·권한·환경 변수를 변경하지 않습니다.

## 경계

- `nest.profile.yml` 탐색·감시 없음; 세션/샌드박스/권한 강제 없음; Root·Allow·Check 호출 없음; 네트워크 I/O·타이머·암호화·다중 기기 동기화 없음.

## 테스트 및 라이선스

```sh
cd packages/nest
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
