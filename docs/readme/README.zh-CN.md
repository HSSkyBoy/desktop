<h1 align="center">GitHub Desktop 多语言社区版</h1>

<p align="center">
  <img
    width="260"
    src="../../app/static/logos/win32-installer-splash.gif"
    alt="GitHub Desktop 自定义 Windows 动态安装启动画面"
  />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <strong>简体中文</strong> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.ru.md">Русский</a>
</p>

基于 [Electron](https://www.electronjs.org/) 构建的开源 Git 桌面客户端多语言社区版。它将常用的 Git 工作流（仓库克隆、文件改动与逐行暂存、可视化差异对比、分支与工作树管理、提交历史检索、Pull Request 协作、多账号与托管提交身份、GitHub Copilot 辅助提交等）整合在直观的桌面界面中，并在此基础上持续跟进官方新版，提供原生 6 语系界面切换与实用增强特性。

<img
  width="760"
  src="../assets/screenshot-history.jpg"
  alt="GitHub Desktop 历史提交、搜索与差异对比界面截图"
/>

<img
  width="760"
  src="../assets/screenshot-language.jpg"
  alt="GitHub Desktop 外观设置与多语言切换界面截图"
/>

## 安装

请前往 [**最新发行版**](https://github.com/HSSkyBoy/desktop/releases/latest) 中下载安装包。

| 系统            | 下载哪个安装包               | 说明                                   |
| --------------- | ---------------------------- | -------------------------------------- |
| Windows (x64)   | GitHubDesktopSetup-x64.exe   | 一般个人用户请下载这个（支持自动更新） |
| Windows (ARM64) | GitHubDesktopSetup-arm64.exe | ARM64 架构 Windows 设备                |
| macOS (M)       | GitHub Desktop-arm64.zip     | Apple Silicon (M 系列芯片)             |
| macOS (Intel)   | GitHub Desktop-x64.zip       | Intel 芯片 Mac                         |
| Linux           | 不支持                       | 暂无支持计划，推荐使用下方社区版本     |

\* Windows 发行版同时提供 `.msi` 安装包（如 `GitHubDesktopSetup-x64.msi`），它本质上是面向企业/管理员通过 GPO、Intune 等工具批量静默部署（`msiexec`）的封装；个人日常使用直接下载 `.exe` 即可，无需管理员权限且支持后续原地自动更新。

\* macOS 安装后如提示损坏，请运行 `xattr -rd com.apple.quarantine "GitHub Desktop.app"`。

\* Linux 可以试试这些英文版：[shiftkey/desktop](https://github.com/shiftkey/desktop)、[pol-rivero/github-desktop-plus](https://github.com/pol-rivero/github-desktop-plus)

## 特色

### 内置 6 语系本地化（`i18next`）
- 支持 **English、简体中文、繁體中文、日本語、한국어、Русский**
- 默认**跟随系统**，也可在 **选项 / 偏好设置 → 外观 → 语言** 中直接切换并一键重启生效（无需配置环境变量）
- 深入本地化覆盖：
  - 主界面、工具栏、弹窗与偏好设置
  - 日期时间与相对时间（`date-fns` 与 `Intl.RelativeTimeFormat` 随语系自动适配）
  - 报错内容与系统提示
  - GitHub 官方文档链接按所选语系自动跳转（`docs.github.com/en|zh|ja|ko|ru/...`）
  - Electron 原生菜单栏与右键菜单

### 增强特性
- **可模糊搜索历史提交记录**：按提交标题、描述、标签或 SHA 哈希快速筛选
- **GitHub Copilot 增强**：
  - 参考最近 10 条提交历史作为风格示例
  - 自定义提交风格提示词
  - 限制最大读取差异字数
- **基于 GitHub Pages 的自建自动更新渠道**
- **CI 自动构建与 Release 元数据自动发布**

## 自动更新

更新服务器托管于本仓库的 `gh-pages` 分支：[https://hsskyboy.github.io/desktop](https://hsskyboy.github.io/desktop) (GitHub Pages)。

Windows：支持自动更新。<br>
macOS：发布 macOS 产物后支持自动更新。

## 问题

如果您发现有翻译文本造成误解、措辞不够自然，或者有功能异常，请开启 [Issue](https://github.com/HSSkyBoy/desktop/issues) 反馈。

## 致谢

- 感谢 [zetaloop/desktop](https://github.com/zetaloop/desktop) 在社区中文汉化与功能增强方面的先行探索与贡献。
- 感谢 [bluelovers/idea-l10n-zht](https://github.com/bluelovers/idea-l10n-zht) 提供的繁体中文软件术语对照表，为本项目的繁体中文（`zh-TW`）本地化优化提供了重要参考。
- 感谢官方上游项目 [desktop/desktop](https://github.com/desktop/desktop)。

## 许可证

**[MIT 许可证](../../LICENSE)**

MIT 许可证所授予的权利不适用于 GitHub 的商标，包括但不限于标志设计。GitHub 对其所有商标拥有完整的商标权和著作权保护。GitHub 的标志包含，例如，在 [logos](../../app/static/logos) 文件夹中的，文件名含有 "logo" 的 Invertocat（章鱼猫剪影）风格化设计图。

GitHub® 及其风格化变体，以及 Invertocat 标志，均为 GitHub 的商标或已注册商标。使用 GitHub 的标志时，请务必遵守 GitHub 的 [标志使用指南](https://github.com/logos)。
