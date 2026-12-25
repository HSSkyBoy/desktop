> [!TIP]
> 这是 GitHub Desktop 的社区中文汉化与持续维护版本，上游原版请访问 [desktop/desktop](https://github.com/desktop/desktop)，汉化与增强特性继承自 [zetaloop/desktop](https://github.com/zetaloop/desktop) 及 [PR #19](https://github.com/zetaloop/desktop/pull/19)。

# GitHub Desktop 中文版

基于 [Electron](https://www.electronjs.org/) 构建的开源 Git 桌面客户端中文社区版。它将常用的 Git 工作流（仓库克隆、文件改动与逐行暂存、可视化差异对比、分支与工作树管理、提交历史检索、Pull Request 协作、多账号与托管提交身份、GitHub Copilot 辅助提交等）整合在直观的桌面界面中，并在此基础上持续跟进官方新版，提供更彻底的中文汉化与实用增强特性。

<img
  width="1072"
  src="docs/assets/screenshot-changes.png"
  alt="GitHub Desktop 中文版文件改动与差异对比界面截图"
/>

<img
  width="1072"
  src="docs/assets/screenshot-history.jpg"
  alt="GitHub Desktop 中文版历史提交与提交搜索界面截图"
/>

## 安装

请前往 [**最新发行版**](https://github.com/HSSkyBoy/desktop/releases/latest) 中下载中文版安装包。

| 系统            | 下载哪个安装包               | 说明                                     |
| --------------- | ---------------------------- | ---------------------------------------- |
| Windows (x64)   | GitHubDesktopSetup-x64.exe   | 一般个人用户请下载这个（支持自动更新）   |
| Windows (ARM64) | GitHubDesktopSetup-arm64.exe | ARM64 架构 Windows 设备                  |
| macOS (M)       | GitHub Desktop-arm64.zip     | Apple Silicon (M 系列芯片)               |
| macOS (Intel)   | GitHub Desktop-x64.zip       | Intel 芯片 Mac                           |
| Linux           | 暂未汉化                     |                                          |

\* Windows 发行版同时提供 `.msi` 安装包（如 `GitHubDesktopSetup-x64.msi`），它本质上是面向企业/管理员通过 GPO、Intune 等工具批量静默部署（`msiexec`）的封装；个人日常使用直接下载 `.exe` 即可，无需管理员权限且支持后续原地增量/覆盖更新。

\* macOS 安装后如提示损坏，请运行 `xattr -rd com.apple.quarantine "GitHub Desktop.app"`。

\* Linux 可以试试这些英文版：[shiftkey/desktop](https://github.com/shiftkey/desktop)、[pol-rivero/github-desktop-plus](https://github.com/pol-rivero/github-desktop-plus)

## 特色

更彻底的汉化，深入到
- 日期时间
- 报错内容
- 文档链接（改为官方中文版）
- 图片素材
- 无障碍读屏文本
- Git 命令行输出替换
- Electron 右键菜单替换
- 命令行工具汉化和 UTF8 编码问题修复

增强特性
- 可模糊搜索历史提交记录
- GitHub Copilot
  - 参考最近提交内容
  - 自定义提示词
  - 限制最大读取字数
- 可以接入 Difftastic
- 基于 GitHub Pages 的自动更新渠道
- CI 自动构建
- macOS 版本修改了 Squirrel 来支持自动更新

## 自动更新

更新服务器托管于本仓库的 `gh-pages` 分支：[https://hsskyboy.github.io/desktop](https://hsskyboy.github.io/desktop) (GitHub Pages)

Windows：支持自动更新。<br>
macOS：支持自动更新。<br>
Linux：不支持，也许以后会开个软件包仓库。

## 问题

如果您发现有翻译文本造成误解，或者有功能异常的，请开启 Issue，或者邮箱联系。

## 许可证

**[MIT 许可证](LICENSE)**

MIT 许可证所授予的权利不适用于 GitHub 的商标，包括但不限于标志设计。GitHub 对其所有商标拥有完整的商标权和著作权保护。GitHub 的标志包含，例如，在 [logos](app/static/logos) 文件夹中的，文件名含有 "logo" 的 Invertocat（章鱼猫剪影）风格化设计图。

GitHub® 及其风格化变体，以及 Invertocat 标志，均为 GitHub 的商标或已注册商标。使用 GitHub 的标志时，请务必遵守 GitHub 的 [标志使用指南](https://github.com/logos)。
