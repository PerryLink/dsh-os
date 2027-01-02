# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 출처 추적, 신뢰도 기반 충돌 보호, 시크릿 마스킹, `dsh://` 참조 검증을 제공하는 DeepSeek Harness용 감사 가능 인메모리 장기 기억 거버넌스(`dsh-memory-protocol/v1`, `trace/1`)(현재 저장소 버전: `0.3.2`, npm 등록 버전: `0.3.1`. 미배포 저장소 버전은 npm 최신 버전이 아닙니다).

**Trace는 `ctx.trace`와 7개의 `trace_*` 도구로 장기 기억에 거버넌스 가드레일을 추가합니다. 출처·`ttlMs` 만료·신뢰도 충돌 보호·본문 없는 툼스톤을 지원하며 `dsh-memento` 및 `dsh-seek`와 선택적으로 연동합니다.**

**DeepSeek와 무관합니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 본 패키지는 독립 커뮤니티 패키지입니다.

## 설치

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM, 런타임 의존성 0, Node.js 22.19+(또는 24.9+).

## 호스트 서비스 `ctx.trace` 및 거버넌스 규칙

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **출처 및 만료**: `dsh-memory-protocol/v1`(`trace/1`)을 구현하며 출처와 `ttlMs` 자동 만료를 관리합니다.
- **충돌 보호 및 마스킹**: 낮은 신뢰도 덮어쓰기는 `trace_confidence_too_low`로 실패합니다(명시적 `force: true` 필요). `sensitivity: 'secret'`은 `[redacted]`로 마스킹되고 `forget`은 본문 없는 툼스톤을 남기며 내보내기는 `trace-export-v1` 형식을 따릅니다.

## Memento 브리지 및 `dsh://` 참조 검증

- **읽기 전용 `dsh-memento` 브리지**: `importFromMemento`, `exportToMemento` 및 선택적 `registerAdapter()`를 제공합니다.
- **증거 참조 검증**: `dsh-seek`가 마운트된 경우 `ctx.evidence.resolve`로 `dsh://` 참조를 검증하며 `verifyRefs`, `refVerifyMode`, `verifyTimeoutMs`(기본 `10000`)로 제어합니다.

## 에이전트 도구

| 도구 | 용도 |
| --- | --- |
| `trace_remember` | 출처·신뢰도·민감도가 포함된 기억 저장 또는 갱신 |
| `trace_search` | 활성 기억 원장 검색 |
| `trace_forget` | 기억 삭제 및 본문 없는 툼스톤 기록 |
| `trace_list` | 현재 기억 항목 및 거버넌스 상태 나열 |
| `trace_import_memento` | `dsh-memento`에서 기억 가져오기 |
| `trace_export_memento` | `trace-export-v1` / Memento 형식으로 내보내기 |
| `trace_adapter_status` | Memento 어댑터 및 참조 검증 상태 조회 |

## 보안 및 제한 사항

- 인메모리 원장 전용이며 `sensitivity: 'secret'` 항목은 조회·내보내기 경로에서 `[redacted]`로 마스킹됩니다.
- `forget`은 본문을 완전히 제거하고 비가역 툼스톤을 남겨 삭제된 내용이 재등장하지 않도록 합니다.

## 테스트 및 라이선스

```sh
cd packages/trace
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
