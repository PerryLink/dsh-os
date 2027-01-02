# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> `clipboard://<id>` 핸들, 시크릿 마스킹, 선택적 OS 수집을 지원하는 DeepSeek Harness용 로컬 우선 검색 가능 클립보드 원장(현재 저장소 버전: `0.4.1`, npm 등록 버전: `0.4.0`. 미배포 저장소 버전은 npm 최신 버전이 아닙니다).

**Snip은 `ctx.snip`과 9개의 `snip_*` 도구로 검색 가능한 로컬 클립보드 기록을 관리하며, 기본적으로 OS 수집을 비활성화하고 시크릿을 `[redacted:<reason>]`으로 마스킹하며 모든 항목에 `tainted: true`와 `taintSource: "clipboard"`를 부여합니다.**

**DeepSeek와 무관합니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 본 패키지는 독립 커뮤니티 패키지입니다.

## 설치

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM, 런타임 의존성 0, Node.js 22.19+(또는 24.9+).

## 호스트 서비스 `ctx.snip` 및 설정

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- 검색은 `clipboard://<id>` 핸들이 포함된 표준 `os.result/v1` 봉투를 반환합니다.
- 기본적으로 `ttlMs`(24시간), `maxEntries`(200개), `maxBytes`(64 KiB)로 보관하며 `stateFile`은 권한 `0600`의 평문 JSON으로 원자적 저장합니다.

## 선택적 OS 수집 및 테인트 토큰

- **OS 클립보드 수집**: `capture.enabled`는 기본값 `false`이며, 활성화 시 Windows WinRT/`Get-Clipboard`, macOS `pbpaste`, Linux `wl-paste`/`xclip`을 사용합니다.
- **오염 격리**: 모든 항목은 `tainted: true`와 `taintSource: "clipboard"`로 표시됩니다. `snip_get`은 프로세스 내 256비트 `taintToken`(유효 기간 `taintTtlMs` 기본 15분, 최대 `taintMaxTokens`개, `stateFile`에 비영속)을 발급하며 `verifyTaintToken`으로 검증합니다.

## 에이전트 도구

| 도구 | 용도 |
| --- | --- |
| `snip_add` | 클립보드 항목 수동 추가 |
| `snip_capture` | OS 클립보드 1회 수집(수집 활성화 필요) |
| `snip_watch_start` | OS 클립보드 폴링 감시 시작 |
| `snip_watch_stop` | 폴링 감시 중지 |
| `snip_search` | `os.result/v1` 봉투로 클립보드 기록 검색 |
| `snip_get` | 핸들로 전체 내용 조회 및 프로세스 내 `taintToken` 발급 |
| `snip_list` | 최근 클립보드 항목 요약 나열 |
| `snip_forget` | 지정 항목 삭제 |
| `snip_clear` | 클립보드 원장 전체 비우기 |

## 보안 및 제한 사항

- `excludeSecrets: true`는 시크릿 형태 텍스트를 최선 노력으로 `[redacted:<reason>]` 처리하며 자격 증명 저장소를 대체하지 않습니다.
- `taintToken`은 `taintTtlMs` 동안 메모리에만 유지되며 재시작 시 만료됩니다. `stateFile`을 설정하면 권한 `0600`의 평문 JSON으로 저장됩니다.

## 테스트 및 라이선스

```sh
cd packages/snip
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
