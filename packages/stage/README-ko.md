# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 디스플레이 상대 구역 레이아웃, 실행 취소 가능한 의도 기록, 선택적 실험 네이티브 어댑터를 제공하는 DeepSeek Harness용 디스플레이·창·공간 토폴로지 프로토콜(현재 저장소 버전: `0.2.2`, npm 등록 버전: `0.2.1`. 미배포 저장소 버전은 npm 최신 버전이 아닙니다).

**Stage는 `ctx.stage`와 8개의 `stage_*` 도구로 디스플레이와 창 토폴로지를 관리하며, `workArea` 기준 `0..1` 상대 구역 좌표, `topologyHash`로 보호되는 실행 취소 가능한 레이아웃 의도, 기본값 `mock`인 선택적 네이티브 어댑터를 제공합니다.**

**DeepSeek와 무관합니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 본 패키지는 독립 커뮤니티 패키지입니다.

## 설치

```sh
dsh plugin --profile web add dsh-stage
```

Pure ESM, 런타임 의존성 0, Node.js 22.19+(또는 24.9+).

## 호스트 서비스 `ctx.stage` 및 구역 레이아웃

```js
apply(ctx, { adapter: 'mock' }) // 또는 'macos' / 'windows'
const stage = ctx.get('stage')
```

- 각 디스플레이 `workArea`의 `0..1` 상대 좌표로 구역 레이아웃을 정의해 해상도 차이에 독립적입니다.
- 레이아웃 적용 시 실행 취소 가능한 의도를 기록하고 `topologyHash`를 검증하며, 상태가 변경되었으면 `stale_topology`를 반환합니다.

## 선택적 실험 네이티브 어댑터

- **`mock`**(기본): 계획 및 테스트용 결정론적 인메모리 어댑터.
- **`macos`**: JXA/AX 기반 어댑터로 손쉬운 사용(Accessibility) 및 자동화(Automation) 권한만 필요하며 화면 녹화 권한은 불필요합니다.
- **`windows`**: PowerShell `Add-Type` P/Invoke로 PMv2 DPI 및 DWM 가시 프레임 경계를 계산합니다.
- **Linux / Wayland**: 현재 미지원.

## 에이전트 도구

| 도구 | 용도 |
| --- | --- |
| `stage_topology` | 현재 계획 상태의 디스플레이 및 창 토폴로지 조회 |
| `stage_layout_set` | 이름 기반 상대 구역 레이아웃 정의 또는 갱신 |
| `stage_layout_apply` | `topologyHash` 검증 후 레이아웃 적용 및 실행 취소 의도 기록 |
| `stage_layout_list` | 저장된 레이아웃 목록 조회 |
| `stage_undo` | 가장 최근 레이아웃 변경 실행 취소 |
| `stage_live_topology` | 네이티브 어댑터로 실시간 창 토폴로지 관측 |
| `stage_live_move` | 관측된 명시적 창 ID 이동 |
| `stage_live_resize` | 관측된 명시적 창 ID 크기 조정 |

## 보안 및 제한 사항

- 관측된 명시적 창 ID만 허용하며(`all`, `*`, 미관측 ID 거부), 창 제목은 절대 읽지 않습니다.
- 네이티브 어댑터는 `shell: false`로 고정 스크립트만 실행하고 쓰기 전 읽기 검증(`expect`)과 시간 제한(macOS 5초 / Windows 8초)을 강제합니다.

## 테스트 및 라이선스

```sh
cd packages/stage
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
