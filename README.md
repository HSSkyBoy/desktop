<h1 align="center">GitHub Desktop (Multilingual Community Edition)</h1>

<p align="center">
  <img
    width="260"
    src="app/static/logos/win32-installer-splash.gif"
    alt="GitHub Desktop custom animated Windows installer splash"
  />
</p>

<p align="center">
  <strong>English</strong> ·
  <a href="docs/readme/README.zh-CN.md">简体中文</a> ·
  <a href="docs/readme/README.zh-TW.md">繁體中文</a> ·
  <a href="docs/readme/README.ja.md">日本語</a> ·
  <a href="docs/readme/README.ko.md">한국어</a> ·
  <a href="docs/readme/README.ru.md">Русский</a>
</p>

An open-source Git desktop client built on [Electron](https://www.electronjs.org/). It brings everyday Git workflows—repository cloning, file changes and line-by-line staging, visual diffing, branch and worktree management, commit history search, Pull Request collaboration, multi-account management with per-account commit identities, and GitHub Copilot assisted commits—into an intuitive desktop interface, while continuously tracking upstream releases with built-in 6-language support and practical community enhancements.

<img
  width="760"
  src="docs/assets/screenshot-history.jpg"
  alt="GitHub Desktop commit history, search, and diff view screenshot"
/>

<img
  width="760"
  src="docs/assets/screenshot-language.jpg"
  alt="GitHub Desktop appearance settings and built-in language switcher screenshot"
/>

## Installation

Download the latest installer from [**Latest Release**](https://github.com/HSSkyBoy/desktop/releases/latest).

| Platform        | Installer                    | Notes                                                |
| --------------- | ---------------------------- | ---------------------------------------------------- |
| Windows (x64)   | GitHubDesktopSetup-x64.exe   | Recommended for most Windows users (auto-update)     |
| Windows (ARM64) | GitHubDesktopSetup-arm64.exe | For ARM64 Windows devices                            |
| macOS (Apple)   | GitHub Desktop-arm64.zip     | Apple Silicon (M-series)                             |
| macOS (Intel)   | GitHub Desktop-x64.zip       | Intel Macs                                           |
| Linux           | Not supported                | See recommended community builds below               |

\* Windows releases also include `.msi` installers (e.g. `GitHubDesktopSetup-x64.msi`), which are machine-wide deployment wrappers intended for enterprise administrators using GPO, Intune, or `msiexec`. For individual daily use, install the `.exe` directly—no administrator privileges required and full Squirrel auto-update support.

\* On macOS, if Gatekeeper warns that the unsigned app is damaged, run `xattr -rd com.apple.quarantine "GitHub Desktop.app"`.

\* For Linux, check out these community builds: [shiftkey/desktop](https://github.com/shiftkey/desktop) or [pol-rivero/github-desktop-plus](https://github.com/pol-rivero/github-desktop-plus).

## Features

### Built-in 6-Language Support (`i18next`)
- Supported languages: **English**, **简体中文**, **繁體中文**, **日本語**, **한국어**, **Русский**
- **Follow System** by default, or switch directly in **Settings / Preferences → Appearance → Language** with one-click restart (no environment variable workarounds needed)
- Deep localization covering:
  - Main interface, toolbars, dialogs, and preferences
  - Date/time and relative timestamps (`date-fns` & `Intl.RelativeTimeFormat`)
  - Error messages and system notifications
  - GitHub Docs links automatically mapped to the active language (`docs.github.com/en|zh|ja|ko|ru/...`)
  - Electron native menu bar and context menus

### Community Enhancements
- **Fuzzy Commit History Search**: Filter history commits by summary, description, tag, or SHA
- **GitHub Copilot Enhancements**:
  - Reference the 10 most recent commits as style examples
  - Custom commit style instructions
  - Configurable maximum diff character truncation limit
- **Self-Hosted Auto-Update Channel**: Metadata hosted via GitHub Pages (`gh-pages` branch)
- **Automated CI Builds & Metadata Publishing**: GitHub Actions builds and automatic Squirrel metadata updates on release

## Auto-Update

Update server: [https://hsskyboy.github.io/desktop](https://hsskyboy.github.io/desktop) (hosted on this repository's `gh-pages` branch via GitHub Pages).

Windows: Auto-update supported.<br>
macOS: Supported when macOS release packages are published.

## Issues & Feedback

If you notice a translation issue, awkward phrasing, or any functional bug, please open an [Issue](https://github.com/HSSkyBoy/desktop/issues).

## Acknowledgements

- Thanks to [zetaloop/desktop](https://github.com/zetaloop/desktop) for pioneering the community Chinese localization and enhanced features that inspired this multi-language project.
- Thanks to [desktop/desktop](https://github.com/desktop/desktop) for the upstream GitHub Desktop project.

## License

**[MIT License](LICENSE)**

The MIT license grant is not for GitHub's trademarks, which include the logo designs. GitHub reserves all trademark and copyright rights in and to all GitHub trademarks. GitHub's logos include, for instance, the stylized Invertocat designs that include "logo" in the file title in the [logos](app/static/logos) folder.

GitHub® and its stylized versions and the Invertocat mark are GitHub's Trademarks or registered Trademarks. When using GitHub's logos, be sure to follow the GitHub [logo guidelines](https://github.com/logos).
