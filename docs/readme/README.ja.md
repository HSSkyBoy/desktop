<h1 align="center">GitHub Desktop（多言語コミュニティ版）</h1>

<p align="center">
  <img
    width="260"
    src="../../app/static/logos/win32-installer-splash.gif"
    alt="GitHub Desktop カスタム Windows インストーラーアニメーション"
  />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <strong>日本語</strong> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ru.md">Русский</a>
</p>

[Electron](https://www.electronjs.org/) ベースのオープンソース Git デスクトップクライアントの多言語コミュニティ版です。リポジトリのクローン、ファイル変更と行単位のステージング、視覚的な差分比較、ブランチとワークツリー管理、コミット履歴検索、Pull Request コラボレーション、マルチアカウントとアカウント別コミット ID 管理、GitHub Copilot アシストコミットといった日常の Git ワークフローを直感的な UI に統合し、公式最新版へ追従しながら 6 言語 UI と便利な拡張機能を提供します。

<img
  width="760"
  src="../assets/screenshot-history.jpg"
  alt="GitHub Desktop コミット履歴・検索・差分表示のスクリーンショット"
/>

<img
  width="760"
  src="../assets/screenshot-language.jpg"
  alt="GitHub Desktop 外観設定と言語切り替えのスクリーンショット"
/>

## インストール

[**最新リリース**](https://github.com/HSSkyBoy/desktop/releases/latest) からインストーラーをダウンロードしてください。

| OS              | インストーラー               | 備考                                        |
| --------------- | ---------------------------- | ------------------------------------------- |
| Windows (x64)   | GitHubDesktopSetup-x64.exe   | 通常の個人ユーザー向け（自動更新対応）      |
| Windows (ARM64) | GitHubDesktopSetup-arm64.exe | ARM64 Windows 端末向け                      |
| macOS (Apple)   | GitHub Desktop-arm64.zip     | Apple Silicon (M シリーズ)                  |
| macOS (Intel)   | GitHub Desktop-x64.zip       | Intel Mac                                   |
| Linux           | 非対応                       | 下記コミュニティ版ビルドをご利用ください    |

\* Windows リリースには `.msi`（例：`GitHubDesktopSetup-x64.msi`）も同梱されていますが、これは GPO / Intune / `msiexec` による企業向け一括サイレント展開用のラッパーです。個人での日常利用は管理者権限不要で自動更新にも対応する `.exe` をご使用ください。

\* macOS で未署名アプリの破損警告が出る場合は `xattr -rd com.apple.quarantine "GitHub Desktop.app"` を実行してください。

\* Linux ではコミュニティ版ビルド（[shiftkey/desktop](https://github.com/shiftkey/desktop)、[pol-rivero/github-desktop-plus](https://github.com/pol-rivero/github-desktop-plus)）をご利用いただけます。

## 主な特徴

### 6 言語ローカライズ内蔵（`i18next`）
- 対応言語：**English・简体中文・繁體中文・日本語・한국어・Русский**
- デフォルトで**システム設定に従う**ほか、**設定 / 環境設定 → 外観 → 言語** から直接切り替えてワンクリック再起動で適用可能（環境変数の設定不要）
- ローカライズ範囲：
  - メイン UI・ツールバー・ダイアログ・設定画面
  - 日時・相対日時（`date-fns` / `Intl.RelativeTimeFormat` が選択言語に連動）
  - エラーメッセージおよびシステム通知
  - GitHub 公式ドキュメントリンクを選択言語へ自動変換（`docs.github.com/en|zh|ja|ko|ru/...`）
  - Electron ネイティブメニューバーとコンテキストメニュー

### コミュニティ拡張機能
- **コミット履歴あいまい検索**：要約・説明・タグ・SHA で履歴を素早く絞り込み
- **GitHub Copilot 拡張**：
  - 直近 10 件のコミット履歴をスタイル例として参照
  - カスタムコミットスタイル指示
  - 差分の最大読み取り文字数制限
- **GitHub Pages ベースの独自自動更新チャネル**
- **CI 自動ビルドとリリース時メタデータ自動更新**

## 自動更新

更新サーバーは本リポジトリの `gh-pages` ブランチでホストしています：[https://hsskyboy.github.io/desktop](https://hsskyboy.github.io/desktop) (GitHub Pages)。

Windows：自動更新に対応。<br>
macOS：macOS ビルド公開後に対応。

## 問題の報告

翻訳の誤りや不自然な表現、機能の不具合を見つけた場合は [Issue](https://github.com/HSSkyBoy/desktop/issues) からお知らせください。

## 謝辞

- コミュニティローカライズおよび機能拡張の先駆けとなった [zetaloop/desktop](https://github.com/zetaloop/desktop) に感謝します。
- アップストリームの [desktop/desktop](https://github.com/desktop/desktop) プロジェクトに感謝します。

## ライセンス

**[MIT ライセンス](../../LICENSE)**

MIT ライセンスの許諾は GitHub の商標（ロゴデザインを含む）には適用されません。GitHub のロゴには [logos](../../app/static/logos) フォルダ内の "logo" を含む Invertocat デザイン等が含まれます。GitHub のロゴを使用する際は GitHub の [ロゴガイドライン](https://github.com/logos) に従ってください。
