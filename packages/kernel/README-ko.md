# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> `dsh-os`용 경량 기능 커널: 디스크립터 프로토콜, 레지스트리, 레거시 도구 브리지, 6개 `os_*` 동사, Allow 권한 브리지, 콘텐츠 해시 오염 게이트 및 선택적 멱등성 저널(저장소 현재 버전: `0.6.1`, npm 등록 버전: `0.6.0`; 미배포 버전은 npm 최신판이 아닙니다).

`dsh-os-kernel`은 OS 구현이 아닌 라우팅·프로토콜 계층입니다. 클립보드 저장, 창 열기, 검사 실행, 업무 파일 쓰기를 하지 않으며 각 모듈은 독립적으로 설치·제거할 수 있습니다.

**DeepSeek과 제휴 관계가 아닙니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 이 패키지는 독립적인 커뮤니티 오픈소스 프로젝트입니다.

## 설치

```sh
dsh plugin --profile web add dsh-os-kernel
```

런타임 의존성 없음, 순수 ESM, Node.js 22.19+(또는 24.9+) 지원.

## 핵심 기능

1. **디스크립터 프로토콜**: `validateDescriptor()` / `normalizeDescriptor()`로 능력 디스크립터(`id`, `title`, `summary`, `whenToUse`, `whenNotToUse`, `inputSchema`, `risk`, `permissions`, `handler` 등)를 검증·정규화합니다.
2. **레지스트리 및 `KernelService`**: `register`, `list`, `search`, `resolve`, `invoke`, 지연 항목, 충돌 시 `E_CONFLICT`, 9종 `E_*` 오류 정규화, `refreshLegacy({ scope })`, `stats()` 제공.
3. **6개 게이트웨이 동사**: `os_find`(능력 카드 검색), `os_do`(`os.result/v1` 실행), `os_request`(`ctx.allow`에 `cap:<id>` 또는 `cap:<id>:tainted` 요청), `os_observe`(승인된 Grant 1회 소비 및 캐시), `os_help`(단계·위험 안내), `os_status`(모듈 및 건수 상태).

## 권한 브리지 및 콘텐츠 해시 오염 게이트

- **Allow 권한 브리지**: `cap:<descriptor.id>`(예: `cap:act.fs.write`)로 `os_request` → `os_observe`(`subject + id + args 지문` 기준 1회 캐시, 원문 인수 미저장) → `os_do`를 연결합니다.
- **콘텐츠 해시 오염 게이트**: `snip_get`, `seek_resolve`, `trigger_runs` 및 `taintToken` 결과 텍스트의 SHA-256 다이제스트를 인메모리(최대 256건, 평문 미기록)로 추적합니다. `act.fs.write`로 등록된 다이제스트를 쓰려면 기본 Grant 외에 `cap:act.fs.write:tainted` 또는 유효(5분·1회용) `taintToken`이 필요하며 미충족 시 `E_DENIED`(`subcode: "grant_required"`)를 반환합니다. 정확히 일치하는 텍스트 재사용만 차단하며 샌드박스를 대체하지 않습니다.

## 멱등성 저널 및 게이트웨이 전용 마운트

- **멱등성 저널**: `os_do`는 메모리에서 `idempotencyKey`를 재사용하며, `stateFile` 설정 시 모드 `0600`으로 최대 500건의 `{ argsHash, result }`를 원자적으로 저장합니다(원본 인수 미저장, 동일 키 다른 인수는 `E_CONFLICT`).
- **게이트웨이 전용 마운트**: 스코프 마운트(agent preset 또는 `agent.ctx`)에서 `gatewayOnly: true`를 켜면 `ctx.tools.restrict`로 비 `os_*` 도구를 숨기되 전역 뷰에서 `legacy.<tool>`을 열거합니다(전역 마운트는 실패-닫힘). 구형 호스트에서는 `legacyTools`를 명시 전달할 수 있습니다.

## 마운트 및 레거시 도구 브리지

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // 선택: 첫 os_find / os_status 시 지연 호출
```

`refreshLegacy({ scope })`는 `os_*`를 제외하고 나머지 도구를 `fromTool()`로 `legacy.<tool>`에 어댑트하며(디스크립터와 별칭 우선), 결과를 `os.result/v1` 봉투로 정규화합니다.

## 경계

- **경량 커널**: 업무 모듈·네트워크 없음; 유일한 선택적 영속성은 `stateFile`.
- **모듈 독립성**: 커널은 어떤 모듈도 import하지 않으며 각 모듈은 커널 없이도 동작합니다.
- **독립 봉투**: 런타임 의존성 없음, `lib/envelope.js`가 `os.result/v1`을 자체 미러링합니다.

## 테스트

```sh
cd packages/kernel
node --test
```

## 라이선스

MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
