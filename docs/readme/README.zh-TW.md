<h1 align="center">GitHub Desktop 多語言社群版</h1>

<p align="center">
  <img
    width="260"
    src="../../app/static/logos/win32-installer-splash.gif"
    alt="GitHub Desktop 自訂 Windows 動態安裝啟動畫面"
  />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <strong>繁體中文</strong> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ru.md">Русский</a>
</p>

基於 [Electron](https://www.electronjs.org/) 建構的開源 Git 桌面用戶端多語言社群版。它將常用的 Git 工作流程（倉庫複製、檔案改動與逐行暫存、視覺化差異對比、分支與工作樹管理、提交歷史檢索、Pull Request 協作、多帳號與託管提交身份、GitHub Copilot 輔助提交等）整合在直覺的桌面介面中，並在此基礎上持續跟進官方新版，提供原生 6 語系介面切換與實用增強特性。

<img
  width="760"
  src="../assets/screenshot-history.jpg"
  alt="GitHub Desktop 歷史提交、搜尋與差異對比介面截圖"
/>

<img
  width="760"
  src="../assets/screenshot-language.jpg"
  alt="GitHub Desktop 外觀設定與多語言切換介面截圖"
/>

## 安裝

請前往 [**最新發行版**](https://github.com/HSSkyBoy/desktop/releases/latest) 下載安裝包。

| 系統            | 下載哪個安裝包               | 說明                                   |
| --------------- | ---------------------------- | -------------------------------------- |
| Windows (x64)   | GitHubDesktopSetup-x64.exe   | 一般個人用戶請下載這個（支援自動更新） |
| Windows (ARM64) | GitHubDesktopSetup-arm64.exe | ARM64 架構 Windows 裝置                |
| macOS (M)       | GitHub Desktop-arm64.zip     | Apple Silicon (M 系列晶片)             |
| macOS (Intel)   | GitHub Desktop-x64.zip       | Intel 晶片 Mac                         |
| Linux           | 不支援                       | 暫無支援計畫，建議參考下方社群版本     |

\* Windows 發行版同時提供 `.msi` 安裝包（如 `GitHubDesktopSetup-x64.msi`），它本質上是面向企業／管理員透過 GPO、Intune 等工具批次靜默部署（`msiexec`）的封裝；個人日常使用直接下載 `.exe` 即可，無需管理員權限且支援後續原地自動更新。

\* macOS 安裝後若提示損毀，請執行 `xattr -rd com.apple.quarantine "GitHub Desktop.app"`。

\* Linux 可以試試這些英文版：[shiftkey/desktop](https://github.com/shiftkey/desktop)、[pol-rivero/github-desktop-plus](https://github.com/pol-rivero/github-desktop-plus)

## 特色

### 內建 6 語系本地化（`i18next`）
- 支援 **English、简体中文、繁體中文、日本語、한국어、Русский**
- 預設**跟隨系統**，也可在 **選項／偏好設定 → 外觀 → 語言** 中直接切換並一鍵重新啟動套用（無需額外設定環境變數）
- 深入本地化涵蓋：
  - 主介面、工具列、對話框與偏好設定
  - 日期時間與相對時間（`date-fns` 與 `Intl.RelativeTimeFormat` 隨語系自動對應）
  - 錯誤訊息與系統提示
  - GitHub 官方文件連結依所選語系自動跳轉（`docs.github.com/en|zh|ja|ko|ru/...`）
  - Electron 原生選單列與右鍵選單

### 增強特性
- **可模糊搜尋歷史提交記錄**：依提交標題、描述、標籤或 SHA 雜湊值快速篩選
- **GitHub Copilot 增強**：
  - 參考最近 10 筆提交歷史作為風格範例
  - 自訂提交風格提示詞
  - 限制最大讀取差異字元數
- **基於 GitHub Pages 的自建自動更新通道**
- **CI 自動建置與 Release 中繼資料自動發布**

## 自動更新

更新伺服器託管於本倉庫的 `gh-pages` 分支：[https://hsskyboy.github.io/desktop](https://hsskyboy.github.io/desktop) (GitHub Pages)。

Windows：支援自動更新。<br>
macOS：發布 macOS 產物後支援自動更新。

## 問題回饋

如果您發現翻譯文句造成誤解、措辭不夠自然，或遇到功能異常，請開啟 [Issue](https://github.com/HSSkyBoy/desktop/issues) 回報。

## 致謝

- 感謝 [zetaloop/desktop](https://github.com/zetaloop/desktop) 在社群中文在地化與功能增強方面的先行探索與貢獻。
- 感謝 [bluelovers/idea-l10n-zht](https://github.com/bluelovers/idea-l10n-zht) 提供的繁體中文軟體術語對照表，為本專案的繁體中文（`zh-TW`）在地化最佳化提供重要參考。
- 感謝官方上游專案 [desktop/desktop](https://github.com/desktop/desktop)。

## 授權條款

**[MIT 授權條款](../../LICENSE)**

MIT 授權條款所授予的權利不適用於 GitHub 的商標，包括但不限於標誌設計。GitHub 對其所有商標擁有完整的商標權與著作權保護。GitHub 的標誌包含，例如，在 [logos](../../app/static/logos) 資料夾中檔名含有 "logo" 的 Invertocat（章魚貓剪影）風格化設計圖。

GitHub® 及其風格化變體與 Invertocat 標誌均為 GitHub 的商標或註冊商標。使用 GitHub 的標誌時，請務必遵守 GitHub 的 [標誌使用指南](https://github.com/logos)。
