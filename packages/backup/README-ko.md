# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness를 위한 읽기 전용 허용 루트 기반 파일시스템 스냅샷 매니페스트 및 복원 계획 생성기(저장소 현재 버전: `0.2.2`, npm 등록 버전: `0.2.1` — 미배포 버전을 npm 최신 버전으로 표기하지 않습니다).

`dsh-timecapsule`(제품명 **Backup**)은 **백업 실행 엔진이 아닌 읽기 전용 인벤토리 및 계획 도구**입니다. 파일 메타데이터 매니페스트를 기록하고, 두 매니페스트를 비교하며, 복원 시 추가·덮어쓰기·삭제될 경로를 계산하지만 **복사·이동·삭제·쓰기는 절대 수행하지 않습니다**.

> npm의 `dsh-backup`은 다른 프로젝트이므로 본 모듈은 `dsh-timecapsule`로 배포됩니다.

**DeepSeek와 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-timecapsule
```

`cordis.patch.yml`을 통해 마운트되어 `ctx.backup`을 제공합니다. 런타임 의존성 0개, Node.js 22.19+(또는 24.9+), 빌드 단계 없음.

## 호스트 서비스 및 설정

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // 기본값 [process.cwd()]
  maxFiles: 10_000,               // 상한 10,000
  maxBytes: 100 * 1024 * 1024,    // 상한 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // 상한 10 MiB
  excludeSensitive: true,         // 기본 민감 경로 제외
  exclude: ['**/*.tmp'],          // 추가 제외 규칙
  hash: 'sha256',                 // 선택 사항(기본은 파일 내용 미읽기)
})
```

`ctx.get('backup')`은 `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore`, `forget`을 제공합니다. 스냅샷 원장과 감사 로그는 프로세스 메모리에만 저장됩니다.

## 스냅샷, 비교 및 복원 계획

- `snapshot({ root, include?, exclude? })` — 메타데이터를 재귀 수집해 `dsh.backup.snapshot/v1` 매니페스트를 생성합니다(심볼릭 링크 미추적).
- `diff(idA, idB)` — 상대 경로 `rel` 기준으로 비교해 `added`, `removed`, `changed`를 반환합니다(쓰기 없음).
- `planRestore(id, { target })` — 읽기 전용 `dsh.backup.plan/v1`(`execute: false`)을 생성합니다. 존재하지 않는 `target`은 빈 디렉터리로 간주하며 생성하지 않습니다.
- `audit(count?)` — 최근 최대 200개의 감사 기록을 반환합니다(파일 이름 목록 미포함).

## 경로 안전성, 민감 제외 및 상한

- `root`와 `target`은 `..` 및 NUL이 없는 절대 경로여야 하며 `realpath` 후 `allowedRoots` 내부에 있어야 합니다. `/` 및 홈 디렉터리는 항상 거부됩니다(`E_FORBIDDEN_ROOT`).
- 기본 제외 패턴: `**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules` (에이전트 도구에서 비활성화 불가).
- 하드 상한: `maxFiles` 10,000, `maxBytes` 100 MiB, `maxFileBytes` 10 MiB. 초과 시 fail-closed `E_LIMIT`.

## 에이전트 도구 및 오류 코드

| 도구 | 인자 | 결과 |
| --- | --- | --- |
| `backup_snapshot` | `root`(필수), `include?`, `exclude?` | 스냅샷 매니페스트 |
| `backup_diff` | `idA`, `idB`(필수) | `diff()` 보고서 |
| `backup_plan_restore` | `id`, `target`(필수) | `planRestore()` 보고서 |

오류 코드: `E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`.

## 테스트

```sh
cd packages/backup
node --test
```

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 호환(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
