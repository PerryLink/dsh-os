# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness용 이름 기반·설명 가능한 환경 프로필 원장(현재 저장소 버전: `0.1.3`, npm 등록 버전: `0.1.2`. 미배포 저장소 버전은 npm 최신 버전이 아닙니다).

**Root는 환경 프로필 원장이자 해석기이며 `process.env`를 읽거나 쓰지 않습니다.** `ctx.env`와 5개의 `root_*` 도구는 상속, 거부 규칙, 키별 출처가 포함된 이름 기반 프로필을 기록하고 프로세스·셸·프록시·`.env` 파일을 변경하지 않은 채 단일 유효 뷰로 해석합니다.

**DeepSeek와 무관합니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 본 패키지는 독립 커뮤니티 패키지입니다.

## 설치

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM, 런타임 의존성 0, Node.js 22.19+(또는 24.9+).

## 호스트 서비스 `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

`set`, `get`, `list`, `remove`, `resolve(name, { layer }?)`, `explain(name, key)`를 제공하며 깊은 복사본 또는 구조화된 출처 정보를 반환합니다.

## 프로필 스키마 및 해석

- **검증**: 변수 이름은 `^[A-Z_][A-Z0-9_]*$`와 일치해야 합니다. `vars`는 시크릿 형태 값을 검사하며(감지 시 `secret_in_vars` 오류, 대신 `secretRefs` 사용), `proxy`는 내장 사용자 정보를 금지하고, `deny`는 대소문자 비구분 글로브(`A-Z a-z 0-9 _ . * -`, 최대 128자)를 지원합니다. 알 수 없는 필드는 거부됩니다.
- **상속 및 가시성 상한**: `resolve()`는 상위 프로필부터 대상까지 `vars`/`secretRefs`, `proxy`(필드 단위), `pathPrepend`(순서 유지 중복 제거), `deny`(합집합을 `denied`로 제외)를 병합합니다. `{ layer }`는 `user < workspace < agent`를 강제하며 상한 초과 시 `layer_forbidden` 오류를 발생시킵니다. `explain()`은 거부된 키의 값을 노출하지 않습니다.

## 영속성

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

`stateFile`을 설정하면 `set`/`remove`마다 `{ "version": 1, "profiles": [...] }`를 권한 `0600`으로 원자적 기록합니다(쓰기 실패 시 메모리 롤백). 손상된 상태 파일은 `state_invalid`를 발생시킵니다.

## 에이전트 도구

| 도구 | 용도 |
| --- | --- |
| `root_set` | 프로필 생성 또는 교체(항상 `trust: agent`, `scope: agent`로 저장) |
| `root_get` | 단일 프로필 조회(없으면 `profile_not_found`) |
| `root_list` | 모든 프로필 나열 |
| `root_resolve` | `agent` 상한으로 프로필 해석(`layer` 인수 없음) |
| `root_explain` | `agent` 상한으로 단일 키의 출처·재정의·거부 사유 설명 |

## 보안 및 제한 사항

- 환경 주입, 프록시 설치, 자격 증명 해석을 수행하지 않습니다. `root_set`은 `agent`보다 높은 신뢰 수준의 프로필을 생성할 수 없습니다. `vars`의 시크릿 검사는 최선 노력 방식이며 자격 증명 저장소를 대체하지 않습니다.

## 테스트 및 라이선스

```sh
cd packages/root
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
