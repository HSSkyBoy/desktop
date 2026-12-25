<h1 align="center">GitHub Desktop (Мультиязычное издание сообщества)</h1>

<p align="center">
  <img
    width="260"
    src="../../app/static/logos/win32-installer-splash.gif"
    alt="Анимированный экран установки GitHub Desktop для Windows"
  />
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <strong>Русский</strong>
</p>

Открытый настольный Git-клиент на базе [Electron](https://www.electronjs.org/) с встроенной поддержкой 6 языков. Он объединяет повседневные сценарии Git — клонирование репозиториев, построчное индексирование, визуальный diff, работу с ветками и рабочими деревьями (worktrees), поиск по истории коммитов, Pull Request, несколько учётных записей с раздельными профилями автора и коммиты с помощью GitHub Copilot — в удобном интерфейсе, регулярно синхронизируясь с официальными релизами.

<img
  width="760"
  src="../assets/screenshot-history.jpg"
  alt="Скриншот истории коммитов, поиска и diff в GitHub Desktop"
/>

<img
  width="760"
  src="../assets/screenshot-language.jpg"
  alt="Скриншот настроек внешнего вида и переключения языка в GitHub Desktop"
/>

## Установка

Скачайте последнюю версию со страницы [**Последний релиз**](https://github.com/HSSkyBoy/desktop/releases/latest).

| Платформа       | Установщик                   | Примечание                                              |
| --------------- | ---------------------------- | ------------------------------------------------------- |
| Windows (x64)   | GitHubDesktopSetup-x64.exe   | Рекомендуется для личного использования (автообновление)|
| Windows (ARM64) | GitHubDesktopSetup-arm64.exe | Для устройств Windows ARM64                             |
| macOS (Apple)   | GitHub Desktop-arm64.zip     | Apple Silicon (M-серия)                                 |
| macOS (Intel)   | GitHub Desktop-x64.zip       | Mac на Intel                                            |
| Linux           | Не поддерживается            | Рекомендуемые сборки сообщества указаны ниже            |

\* В релизах для Windows также доступны `.msi` пакеты (например, `GitHubDesktopSetup-x64.msi`) — они предназначены для массового корпоративного развёртывания через GPO, Intune или `msiexec`. Для личного использования лучше установить `.exe`: не требуются права администратора и работает автообновление Squirrel.

\* На macOS при предупреждении Gatekeeper о повреждённом приложении выполните: `xattr -rd com.apple.quarantine "GitHub Desktop.app"`.

\* Для Linux можно использовать сборки сообщества: [shiftkey/desktop](https://github.com/shiftkey/desktop) или [pol-rivero/github-desktop-plus](https://github.com/pol-rivero/github-desktop-plus).

## Возможности

### Встроенная локализация на 6 языков (`i18next`)
- Поддерживаются **English, 简体中文, 繁體中文, 日本語, 한국어, Русский**
- По умолчанию используется **язык системы**, также можно переключить вручную в **Настройки → Внешний вид → Язык** с перезапуском в один клик (без настройки переменных окружения)
- Область локализации:
  - Основной интерфейс, панели инструментов, диалоги и настройки
  - Даты, время и относительное время (`date-fns` и `Intl.RelativeTimeFormat`)
  - Сообщения об ошибках и системные уведомления
  - Ссылки на документацию GitHub автоматически ведут на выбранный язык (`docs.github.com/en|zh|ja|ko|ru/...`)
  - Нативное меню Electron и контекстные меню

### Дополнительные улучшения
- **Нечёткий поиск по истории коммитов**: фильтрация по заголовку, описанию, тегу или SHA
- **Улучшения GitHub Copilot**:
  - Учёт 10 последних коммитов как примеров стиля
  - Пользовательские инструкции по стилю коммитов
  - Настраиваемый лимит символов diff
- **Собственный сервер автообновлений на GitHub Pages (`gh-pages`)**
- **Автоматическая сборка CI и публикация метаданных релизов**

## Автообновление

Сервер обновлений размещён в ветке `gh-pages` этого репозитория: [https://hsskyboy.github.io/desktop](https://hsskyboy.github.io/desktop) (GitHub Pages).

Windows: автообновление поддерживается.<br>
macOS: поддерживается при публикации сборок для macOS.

## Обратная связь

Если вы заметили неточность перевода или ошибку в работе приложения, пожалуйста, создайте [Issue](https://github.com/HSSkyBoy/desktop/issues).

## Благодарности

- Спасибо проекту [zetaloop/desktop](https://github.com/zetaloop/desktop) за вклад в локализацию и расширение возможностей GitHub Desktop, вдохновивший эту мультиязычную сборку.
- Спасибо официальному проекту [desktop/desktop](https://github.com/desktop/desktop).

## Лицензия

**[Лицензия MIT](../../LICENSE)**

Лицензия MIT не распространяется на товарные знаки и логотипы GitHub (включая дизайн Invertocat в папке [logos](../../app/static/logos)). При использовании логотипов GitHub следуйте [руководству по логотипам GitHub](https://github.com/logos).
