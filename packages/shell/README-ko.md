# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness용 선택형 웹 사이드바 UI 셸, 뷰 레지스트리 및 소유자 전용 JSON HTTP 브리지(현재 저장소 버전: `0.4.1`, npm 등록 버전: `0.4.0`. 미배포 저장소 버전은 npm 최신 버전이 아닙니다).

**OS Shell은 별도 프런트엔드 빌드 없이 `ctx.osShell` 뷰 레지스트리, 수기 작성 React 클라이언트 번들(`ui/client.js`, `dsh.client.platform: "web"`), 그리고 소유자 전용 JSON HTTP 브리지를 제공합니다.** **OS** 사이드바 패널에 Approvals, Activity, Act, Snip, Check 5개 탭을 통합합니다.

**DeepSeek와 무관합니다.** DeepSeek 및 DeepSeek Harness는 각 소유자의 상표입니다. 본 패키지는 독립 커뮤니티 패키지입니다.

## 설치

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM, 런타임 의존성 0, Node.js 22.19+(또는 24.9+). 클라이언트 React는 호스트가 제공합니다.

## 호스트 서비스 `ctx.osShell` 및 사이드바 뷰

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

**OS** 사이드바 패널은 5개 탭을 기본 제공합니다.

- **Approvals**: `allow.requests`와 연동해 대기 중인 권한 요청을 검토합니다.
- **Activity**: Allow와 Act의 감사 이벤트 스트림을 통합 표시합니다.
- **Act**: 고정 주체 `ui:os-shell`로 제어된 작업을 실행합니다.
- **Snip**: 클립보드 원장 항목을 검색합니다.
- **Check**: 최신 진단 검사 결과를 확인합니다.

## 소유자 전용 HTTP 브리지

`ctx.webServer`에 `cache-control: no-store`가 적용된 소유자 전용 JSON 엔드포인트를 마운트합니다.

- `GET /api/os-shell/snapshot`, `POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`, `GET /api/os-shell/check/last`
- `GET /api/os-approvals`, `POST /api/os-approvals/:id/approve`, `POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## 에이전트 도구

| 도구 | 용도 |
| --- | --- |
| `os_shell_views` | 등록된 OS Shell 뷰 목록 조회 |
| `os_shell_open` | 지정 뷰 열기 요청 |
| `os_shell_close` | 열린 뷰 닫기 요청 |

## 보안 및 제한 사항

- 메모리 전용으로 동작하며 권한을 직접 발급하거나 요청을 자동 승인하지 않습니다.
- Approvals는 사람 `by` 식별자를 필수로 요구하며 `agent:`, `session:`, `tool:`, `plugin:`, `ui:` 접두사와 자기 승인을 거부합니다.
- UI의 Act 호출은 고정 주체 `ui:os-shell`로 실행되며 기존 권한 게이트를 그대로 따릅니다.

## 테스트 및 라이선스

```sh
cd packages/shell
node --test
```

라이선스: MIT.

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 대응(Cordis 4.x 수명 주기 및 플러그인 계약, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
