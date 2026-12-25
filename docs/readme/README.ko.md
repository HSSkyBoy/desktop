<h1 align="center">GitHub Desktop (다국어 커뮤니티 에디션)</h1>

<p align="center">
  <img
    width="260"
    src="../../app/static/logos/win32-installer-splash.gif"
    alt="GitHub Desktop 커스텀 Windows 설치 프로그램 애니메이션"
  />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <strong>한국어</strong> ·
  <a href="README.ru.md">Русский</a>
</p>

[Electron](https://www.electronjs.org/) 기반 오픈소스 Git 데스크톱 클라이언트의 다국어 커뮤니티 버전입니다. 저장소 복제, 파일 변경 및 줄 단위 스테이징, 시각적 Diff 비교, 브랜치 및 워크트리 관리, 커밋 기록 검색, Pull Request 협업, 다중 계정 및 계정별 관리형 커밋 ID, GitHub Copilot 지원 커밋 등 일상적인 Git 워크플로를 직관적인 인터페이스에 통합했으며, 공식 최신 버전을 따라가며 6개 언어 UI와 실용적인 확장 기능을 제공합니다.

<img
  width="760"
  src="../assets/screenshot-history.jpg"
  alt="GitHub Desktop 커밋 기록, 검색 및 Diff 화면 스크린샷"
/>

<img
  width="760"
  src="../assets/screenshot-language.jpg"
  alt="GitHub Desktop 모양 설정 및 언어 전환 화면 스크린샷"
/>

## 설치

[**최신 릴리스**](https://github.com/HSSkyBoy/desktop/releases/latest)에서 설치 파일을 다운로드하세요.

| 플랫폼          | 설치 파일                    | 설명                                        |
| --------------- | ---------------------------- | ------------------------------------------- |
| Windows (x64)   | GitHubDesktopSetup-x64.exe   | 일반 개인 사용자 권장 (자동 업데이트 지원)  |
| Windows (ARM64) | GitHubDesktopSetup-arm64.exe | ARM64 Windows 장치용                        |
| macOS (Apple)   | GitHub Desktop-arm64.zip     | Apple Silicon (M 시리즈)                    |
| macOS (Intel)   | GitHub Desktop-x64.zip       | Intel Mac                                   |
| Linux           | 미지원                       | 아래 커뮤니티 빌드를 참고하세요             |

\* Windows 릴리스에는 `.msi` 설치 파일(예: `GitHubDesktopSetup-x64.msi`)도 함께 제공되지만, 이는 기업 관리자가 GPO / Intune / `msiexec`로 대량 무인 배포하기 위한 래퍼입니다. 일반 개인 사용자는 관리자 권한이 필요 없고 자동 업데이트가 지원되는 `.exe`를 설치하는 것이 좋습니다.

\* macOS에서 서명되지 않은 앱 손상 경고가 표시되면 `xattr -rd com.apple.quarantine "GitHub Desktop.app"`을 실행하세요.

\* Linux 사용자는 [shiftkey/desktop](https://github.com/shiftkey/desktop) 또는 [pol-rivero/github-desktop-plus](https://github.com/pol-rivero/github-desktop-plus)를 참고하세요.

## 주요 기능

### 6개 언어 내장 현지화 (`i18next`)
- 지원 언어: **English, 简体中文, 繁體中文, 日本語, 한국어, Русский**
- 기본값은 **시스템 설정 따르기**이며, **옵션 / 환경설정 → 모양 → 언어**에서 직접 변경 후 원클릭 재시작으로 적용 가능(환경 변수 설정 불필요)
- 현지화 범위:
  - 메인 UI, 도구 모음, 대화 상자 및 환경설정
  - 날짜/시간 및 상대 시간(`date-fns` 및 `Intl.RelativeTimeFormat` 자동 연동)
  - 오류 메시지 및 시스템 알림
  - 선택한 언어에 맞는 GitHub 공식 문서 링크 자동 연결(`docs.github.com/en|zh|ja|ko|ru/...`)
  - Electron 네이티브 메뉴 표시줄 및 컨텍스트 메뉴

### 커뮤니티 확장 기능
- **커밋 기록 퍼지 검색**: 요약, 설명, 태그 또는 SHA로 커밋 빠르게 필터링
- **GitHub Copilot 확장**:
  - 최근 10개 커밋 기록을 스타일 예시로 참고
  - 사용자 지정 커밋 스타일 지침
  - Diff 최대 읽기 문자 수 제한 설정
- **GitHub Pages 기반 자체 자동 업데이트 채널**
- **CI 자동 빌드 및 릴리스 메타데이터 자동 게시**

## 자동 업데이트

업데이트 서버는 이 저장소의 `gh-pages` 브랜치에 호스팅됩니다: [https://hsskyboy.github.io/desktop](https://hsskyboy.github.io/desktop) (GitHub Pages).

Windows: 자동 업데이트 지원.<br>
macOS: macOS 릴리스 패키지 게시 시 지원.

## 문제 신고

번역 오류, 부자연스러운 표현 또는 기능 버그를 발견하시면 [Issue](https://github.com/HSSkyBoy/desktop/issues)로 알려주세요.

## 감사의 글

- 커뮤니티 현지화 및 기능 확장의 토대를 마련한 [zetaloop/desktop](https://github.com/zetaloop/desktop)에 감사드립니다.
- 공식 업스트림 프로젝트인 [desktop/desktop](https://github.com/desktop/desktop)에 감사드립니다.

## 라이선스

**[MIT 라이선스](../../LICENSE)**

MIT 라이선스는 로고 디자인을 포함한 GitHub 상표에는 적용되지 않습니다. [logos](../../app/static/logos) 폴더의 Invertocat 로고 등 GitHub 상표를 사용할 때는 GitHub [로고 가이드라인](https://github.com/logos)을 준수해야 합니다.
