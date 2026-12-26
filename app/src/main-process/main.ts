import '../lib/logging/main/install'

import {
  app,
  Menu,
  BrowserWindow,
  clipboard,
  dialog,
  shell,
  session,
  systemPreferences,
  nativeTheme,
} from 'electron'
import * as Fs from 'fs'

import { WindowManager } from './window-manager'
import type { AppWindow } from './app-window'
import { buildDefaultMenu } from './menu'
import { shellNeedsPatching, updateEnvironmentForProcess } from '../lib/shell'
import { parseAppURL } from '../lib/parse-app-url'
import {
  handleSquirrelEvent,
  installWindowsCLI,
  uninstallWindowsCLI,
} from './squirrel-updater'

import { log as writeLog } from './log'
import { openInBrowser, UNSAFE_openDirectory } from './shell'
import { reportError } from './exception-reporting'
import {
  enableSourceMaps,
  withSourceMappedStack,
} from '../lib/source-map-support'
import { now } from './now'
import { showUncaughtException } from './show-uncaught-exception'
import { buildContextMenu } from './menu/build-context-menu'
import { OrderedWebRequest } from './ordered-webrequest'
import { installAuthenticatedImageFilter } from './authenticated-image-filter'
import { createAuthenticatedImageTokenResolver } from './authenticated-image-token-resolver'
import { installAliveOriginFilter } from './alive-origin-filter'
import { installSameOriginFilter } from './same-origin-filter'
import * as ipcMain from './ipc-main'
import {
  getArchitecture,
  isAppRunningUnderARM64Translation,
} from '../lib/get-architecture'
import { buildSpellCheckMenu } from './menu/build-spell-check-menu'
import { getMainGUID, saveGUIDFile } from '../lib/get-main-guid'
import {
  getNotificationsPermission,
  requestNotificationsPermission,
  showNotification,
} from 'desktop-notifications'
import { initializeDesktopNotifications } from './notifications'
import { openNotificationSettings } from './notification-settings'
import parseCommandLineArgs from 'minimist'
import { CLIAction } from '../lib/cli-action'
import {
  initializeMainProcessI18n,
  writeLanguagePreferenceSync,
} from './language-preference'
import { AppLanguagePreference } from '../lib/i18n/types'
import { t } from '../lib/i18n'

app.setAppLogsPath()
enableSourceMaps()

let windowManager: WindowManager | null = null
let pendingWindowActions: Array<(window: AppWindow) => void> = []

function runOnActiveWindow(fn: (window: AppWindow) => void) {
  if (windowManager !== null) {
    windowManager.onTargetWindowReady(fn)
  } else {
    pendingWindowActions.push(fn)
  }
}

const launchTime = now()

let readyTime: number | null = null

function handleUncaughtException(error: Error) {
  windowManager?.setPreventQuit(true)

  const isLaunchError = windowManager === null || !windowManager.hasWindows

  if (windowManager) {
    windowManager.destroyAllWindows()
  }

  showUncaughtException(isLaunchError, error)
}

/**
 * Calculates the number of seconds the app has been running
 */
function getUptimeInSeconds() {
  return (now() - launchTime) / 1000
}

function getExtraErrorContext(): Record<string, string> {
  return {
    uptime: getUptimeInSeconds().toFixed(3),
    time: new Date().toString(),
  }
}

/** Extra argument for the protocol launcher on Windows */
const protocolLauncherArg = '--protocol-launcher'

const possibleProtocols = new Set(['x-github-client'])
if (__DEV_SECRETS__) {
  possibleProtocols.add('x-github-desktop-dev-auth')
} else {
  possibleProtocols.add('x-github-desktop-auth')
}
// Also support Desktop Classic's protocols.
if (__DARWIN__) {
  possibleProtocols.add('github-mac')
} else if (__WIN32__) {
  possibleProtocols.add('github-windows')
}

// On Windows, in order to get notifications properly working for dev builds,
// we'll want to set the right App User Model ID from production builds.
if (__WIN32__ && __DEV__) {
  app.setAppUserModelId('com.squirrel.GitHubDesktop.GitHubDesktop')
}

app.on('window-all-closed', () => {
  // If we don't subscribe to this event and all windows are closed, the default
  // behavior is to quit the app. We don't want that though, we control that
  // behavior through the mainWindow onClose event such that on macOS we only
  // hide the main window when a user attempts to close it.
  //
  // If we don't subscribe to this and change the default behavior we break
  // the crash process window which is shown after the main window is closed.
})

process.on('uncaughtException', (error: Error) => {
  error = withSourceMappedStack(error)
  reportError(error, getExtraErrorContext())
  handleUncaughtException(error)
})

let handlingSquirrelEvent = false
if (__WIN32__ && process.argv.length > 1) {
  const arg = process.argv[1]
  const promise = handleSquirrelEvent(arg)

  if (promise) {
    handlingSquirrelEvent = true
    promise
      .catch(e => log.error(`Failed handling Squirrel event: ${arg}`, e))
      .then(() => app.quit())
  }
}

if (!handlingSquirrelEvent) {
  handleCommandLineArguments(process.argv)
}

initializeDesktopNotifications()

function handleAppURL(url: string) {
  log.info('Processing protocol url')
  const action = parseAppURL(url)
  runOnActiveWindow(window => {
    // This manual focus call _shouldn't_ be necessary, but is for Chrome on
    // macOS. See https://github.com/desktop/desktop/issues/973.
    window.showAndFocus()
    window.sendURLAction(action)
  })
}

let isDuplicateInstance = false
// If we're handling a Squirrel event we don't want to enforce single instance.
// We want to let the updated instance launch and do its work. It will then quit
// once it's done.
if (!handlingSquirrelEvent) {
  const gotSingleInstanceLock = app.requestSingleInstanceLock()
  isDuplicateInstance = !gotSingleInstanceLock

  app.on('second-instance', (event, args, workingDirectory) => {
    // Someone tried to run a second instance, we should focus our window.
    const target =
      windowManager?.getFocusedWindow() ?? windowManager?.primaryWindow ?? null
    if (target !== null) {
      target.showAndFocus()
    }

    handleCommandLineArguments(args)
  })

  if (isDuplicateInstance) {
    app.quit()
  }
}

if (shellNeedsPatching(process)) {
  updateEnvironmentForProcess()
}

app.on('will-finish-launching', () => {
  // macOS only
  app.on('open-url', (event, url) => {
    event.preventDefault()
    handleAppURL(url)
  })
})

if (__DARWIN__) {
  app.on('open-file', async (event, path) => {
    event.preventDefault()

    log.info(`[main] a path to ${path} was triggered`)

    Fs.stat(path, (err, stats) => {
      if (err) {
        log.error(`Unable to open path '${path}' in Desktop`, err)
        return
      }

      if (stats.isFile()) {
        log.warn(
          `A file at ${path} was dropped onto Desktop, but it can only handle folders. Ignoring this action.`
        )
        return
      }

      // Yeah this isn't technically a CLI action we use it here to indicate
      // that it's more trusted than a URL action.
      handleCLIAction({ kind: 'open-repository', path })
    })
  })
}

async function handleCommandLineArguments(argv: string[]) {
  const args = parseCommandLineArgs(argv, {
    boolean: ['protocol-launcher'],
  })

  // Desktop registers it's protocol handler callback on Windows as
  // `[executable path] --protocol-launcher "%1"`. Note that extra command
  // line arguments might be added by Chromium
  // (https://electronjs.org/docs/api/app#event-second-instance).
  const isWindowsProtocolLaunch =
    __WIN32__ && args['protocol-launcher'] === true

  // On Linux the protocol handler is registered through a .desktop file
  // (`Exec=... %u`), so the URL is passed as a plain argument without
  // --protocol-launcher. macOS receives URLs through the `open-url` event
  // instead, which Electron doesn't emit on Linux.
  const prefixes = Array.from(possibleProtocols, p => `${p}://`)
  const isLinuxProtocolLaunch =
    __LINUX__ && argv.some(arg => prefixes.some(p => arg.startsWith(p)))

  if (isWindowsProtocolLaunch || isLinuxProtocolLaunch) {
    // On Windows we'll end up getting called with something like
    // `--protocol-launcher --allow-file-access-from-files x-github-client://..`
    // which minimist naturally interprets as
    // `--allow-file-access-from-files=x:/github-client`. This is due to
    // Chromium's hot take on parsing command line arguments, see:
    // https://github.com/electron/electron/issues/20322#issuecomment-534137321
    // So while we could add '--allow-file...' as a boolean we can't know for
    // sure that Chromium won't add more switches later on which is why we have
    // to resort to looking through all arguments looking for something that
    // appears to be an app url.
    const matchingUrl = argv.find(arg => {
      if (prefixes.some(p => arg.startsWith(p))) {
        try {
          new URL(arg)
          return true
        } catch {
          log.error(`Unable to parse argument as URL: ${arg}`)
        }
      }
      return false
    })

    if (matchingUrl) {
      handleAppURL(matchingUrl)
    } else {
      log.error(`Encountered --protocol-launcher without app url`)
    }
    // If --protocol-launcher is present we always want to bail and not
    // risk a smuggled cli switch
    return
  }

  if (typeof args['cli-open'] === 'string') {
    handleCLIAction({ kind: 'open-repository', path: args['cli-open'] })
  } else if (typeof args['cli-clone'] === 'string') {
    handleCLIAction({
      kind: 'clone-url',
      url: args['cli-clone'],
      branch:
        typeof args['cli-branch'] === 'string' ? args['cli-branch'] : undefined,
    })
  }

  return
}

function handleCLIAction(action: CLIAction) {
  if (action.kind === 'open-repository' && windowManager !== null) {
    const existing = windowManager.findWindowByRepository(null, action.path)
    if (existing !== null) {
      existing.showAndFocus()
      return
    }
  }
  runOnActiveWindow(window => {
    window.showAndFocus()
    window.sendCLIAction(action)
  })
}

/**
 * Wrapper around app.setAsDefaultProtocolClient that adds our
 * custom prefix command line switches on Windows.
 */
function setAsDefaultProtocolClient(protocol: string) {
  if (__WIN32__) {
    app.setAsDefaultProtocolClient(protocol, process.execPath, [
      protocolLauncherArg,
    ])
  } else {
    app.setAsDefaultProtocolClient(protocol)
  }
}

if (process.env.GITHUB_DESKTOP_DISABLE_HARDWARE_ACCELERATION) {
  log.info(
    `GITHUB_DESKTOP_DISABLE_HARDWARE_ACCELERATION environment variable set, disabling hardware acceleration`
  )
  app.disableHardwareAcceleration()
}

app.on('ready', () => {
  if (isDuplicateInstance || handlingSquirrelEvent) {
    return
  }

  readyTime = now() - launchTime

  initializeMainProcessI18n()

  possibleProtocols.forEach(protocol => setAsDefaultProtocolClient(protocol))

  if (__DEV__) {
    const {
      default: installExtension,
      REACT_DEVELOPER_TOOLS,
    } = require('electron-devtools-installer')

    const axeDevTools = {
      id: 'lhdoppojpmngadmnindnejefpokejbdd',
    }

    const extensions = [REACT_DEVELOPER_TOOLS, axeDevTools]

    try {
      installExtension(extensions, {
        loadExtensionOptions: { allowFileAccess: true },
      })
      console.log('Added Extensions: "React Developer Tools", "axe DevTools"')
    } catch (e) {
      console.log('An error occurred while loading extensions: ', e)
    }
  }

  const wm = new WindowManager()
  windowManager = wm

  Menu.setApplicationMenu(
    buildDefaultMenu(
      {
        selectedShell: null,
        selectedExternalEditor: null,
        askForConfirmationOnRepositoryRemoval: false,
        askForConfirmationOnForcePush: false,
      },
      wm.getMenuContext()
    )
  )

  wm.createWindow({ isPrimaryWindow: true }, win => ({
    mainReadyTime: readyTime!,
    loadTime: win.loadTime!,
    rendererReadyTime: win.rendererReadyTime!,
  }))

  const pending = pendingWindowActions
  pendingWindowActions = []
  for (const fn of pending) {
    wm.onTargetWindowReady(fn)
  }

  const orderedWebRequest = new OrderedWebRequest(
    session.defaultSession.webRequest
  )

  // Ensures auth-related headers won't traverse http redirects to hosts
  // on different origins than the originating request.
  installSameOriginFilter(orderedWebRequest)

  // Ensures Alive websocket sessions are initiated with an acceptable Origin
  installAliveOriginFilter(orderedWebRequest)

  // Adds an authorization header for requests of avatars on GHES and private
  // repo assets
  const imageTokenResolver = createAuthenticatedImageTokenResolver(
    () =>
      wm.getCoordinatorWindow()?.webContents ?? wm.primaryWindow?.webContents
  )
  const updateAccounts = installAuthenticatedImageFilter(
    orderedWebRequest,
    imageTokenResolver.resolveToken
  )

  ipcMain.on('update-accounts', (event, accounts) => {
    const senderWindow = wm.getWindowByWebContents(event.sender)
    if (senderWindow === null) {
      return
    }
    const coordinator = wm.getCoordinatorWindow()
    if (coordinator !== null && senderWindow !== coordinator) {
      return
    }
    imageTokenResolver.updateAccounts(accounts)
    updateAccounts(accounts)
  })
  ipcMain.on('resolved-image-token', (event, requestId, token) => {
    imageTokenResolver.acceptResponse(event.sender, requestId, token)
  })

  ipcMain.on('update-preferred-app-menu-item-labels', (event, labels) => {
    wm.updateMenuLabelsForWindow(event.sender, labels)
  })

  /**
   * An event sent by the renderer asking that the menu item with the given id
   * is executed (ie clicked).
   */
  ipcMain.on('execute-menu-item-by-id', (event, id) => {
    const currentMenu = Menu.getApplicationMenu()

    if (currentMenu === null) {
      return
    }

    const menuItem = currentMenu.getMenuItemById(id)
    if (menuItem) {
      const window = BrowserWindow.fromWebContents(event.sender) || undefined
      const fakeEvent = { preventDefault: () => {}, sender: event.sender }
      menuItem.click(fakeEvent, window, event.sender)
    }
  })

  ipcMain.on('update-menu-state', (event, items) => {
    wm.updateMenuStateForWindow(event.sender, items)
  })

  /**
   * Handle the action to show a contextual menu.
   */
  ipcMain.handle('show-contextual-menu', (event, items, addSpellCheckMenu) => {
    return new Promise(async resolve => {
      const window = BrowserWindow.fromWebContents(event.sender) || undefined

      const spellCheckMenuItems = addSpellCheckMenu
        ? await buildSpellCheckMenu(window)
        : undefined

      const menu = buildContextMenu(
        items,
        indices => resolve(indices),
        spellCheckMenuItems
      )

      menu.popup({ window, callback: () => resolve(null) })
    })
  })

  ipcMain.handle('write-clipboard-text', async (_, text) =>
    clipboard.writeText(text)
  )

  ipcMain.handle('check-for-updates', async (_, url) => wm.checkForUpdates(url))

  ipcMain.on('quit-and-install-updates', () => wm.quitAndInstallUpdate())

  ipcMain.on('quit-app', () => app.quit())

  ipcMain.on('minimize-window', event =>
    wm.getWindowByWebContents(event.sender)?.minimizeWindow()
  )

  ipcMain.on('maximize-window', event =>
    wm.getWindowByWebContents(event.sender)?.maximizeWindow()
  )

  ipcMain.on('unmaximize-window', event =>
    wm.getWindowByWebContents(event.sender)?.unmaximizeWindow()
  )

  ipcMain.on('close-window', event =>
    wm.getWindowByWebContents(event.sender)?.closeWindow()
  )

  ipcMain.on('new-window', event => {
    const sourceWindow = wm.getWindowByWebContents(event.sender)
    wm.createWindow({
      isPrimaryWindow: false,
      initialRepositoryId: null,
      openRepositoryListOnLoad: true,
      sourceWindow,
    })
  })

  ipcMain.on('set-window-title', (event, title) => {
    wm.getWindowByWebContents(event.sender)?.setTitle(title)
  })

  ipcMain.on(
    'window-repository-changed',
    (event, repositoryId, repositoryPath, repositoryName) => {
      wm.handleWindowRepositoryChanged(
        event.sender,
        repositoryId,
        repositoryPath,
        repositoryName
      )
    }
  )

  ipcMain.on('broadcast-repositories-changed', event => {
    wm.broadcastRepositoriesChanged(event.sender)
  })

  ipcMain.on('broadcast-accounts-changed', event => {
    wm.broadcastAccountsChanged(event.sender)
  })

  ipcMain.handle(
    'open-or-focus-repository',
    async (event, repositoryId, repositoryPath) => {
      const sourceWindow = wm.getWindowByWebContents(event.sender)
      return wm.openOrFocusRepository(
        repositoryId,
        repositoryPath,
        sourceWindow
      )
    }
  )

  ipcMain.handle(
    'find-window-for-repository',
    async (event, repositoryId, repositoryPath) => {
      const existing = wm.findWindowByRepository(
        repositoryId,
        repositoryPath,
        event.sender.id
      )
      if (existing !== null) {
        existing.showAndFocus()
        return true
      }
      return false
    }
  )

  ipcMain.handle('open-action-in-new-window', async (event, payload) => {
    const sourceWindow = wm.getWindowByWebContents(event.sender)
    wm.openActionInNewWindow(payload, sourceWindow)
  })

  ipcMain.handle('acquire-token-refresh-lock', async (event, accountKey) =>
    wm.acquireRefreshLock(event.sender.id, accountKey)
  )

  ipcMain.handle('release-token-refresh-lock', async (event, accountKey) => {
    wm.releaseRefreshLock(event.sender.id, accountKey)
  })

  ipcMain.handle(
    'is-window-maximized',
    async event =>
      wm.getWindowByWebContents(event.sender)?.isMaximized() ?? false
  )

  ipcMain.handle('get-apple-action-on-double-click', async () =>
    systemPreferences.getUserDefault('AppleActionOnDoubleClick', 'string')
  )

  ipcMain.handle('get-current-window-state', async event =>
    wm.getWindowByWebContents(event.sender)?.getCurrentWindowState()
  )

  ipcMain.handle('get-current-window-zoom-factor', async event =>
    wm.getWindowByWebContents(event.sender)?.getCurrentWindowZoomFactor()
  )

  ipcMain.on('set-window-zoom-factor', (event, zoomFactor: number) =>
    wm.getWindowByWebContents(event.sender)?.setWindowZoomFactor(zoomFactor)
  )

  if (__WIN32__) {
    ipcMain.on('install-windows-cli', installWindowsCLI)
    ipcMain.on('uninstall-windows-cli', uninstallWindowsCLI)
  }

  /**
   * An event sent by the renderer asking for a copy of the current
   * application menu.
   */
  ipcMain.on('get-app-menu', event => {
    wm.getWindowByWebContents(event.sender)?.sendAppMenu()
  })

  ipcMain.on('show-certificate-trust-dialog', (event, certificate, message) => {
    // This API is only implemented for macOS and Windows right now.
    if (__DARWIN__ || __WIN32__) {
      const target = wm.getWindowByWebContents(event.sender)
      if (target !== null) {
        target.showCertificateTrustDialog(certificate, message)
      } else {
        wm.onTargetWindowReady(window => {
          window.showCertificateTrustDialog(certificate, message)
        })
      }
    }
  })

  ipcMain.on('log', (_, level, message) => writeLog(level, message))

  ipcMain.on('uncaught-exception', (_, error) => handleUncaughtException(error))

  ipcMain.on('send-error-report', (_, error, extra, nonFatal) => {
    reportError(error, { ...getExtraErrorContext(), ...extra }, nonFatal)
  })

  ipcMain.handle('open-in-browser', (_, url) => openInBrowser(url))
  ipcMain.handle('open-notification-settings', () => openNotificationSettings())

  ipcMain.handle('get-path', async (_, path) => app.getPath(path))
  ipcMain.handle('get-app-architecture', async () => getArchitecture(app))
  ipcMain.handle('get-app-path', async () => app.getAppPath())
  ipcMain.handle('get-exec-path', async () => process.execPath)
  ipcMain.handle('is-running-under-arm64-translation', async () =>
    isAppRunningUnderARM64Translation(app)
  )

  ipcMain.handle('move-to-applications-folder', async () => {
    app.moveToApplicationsFolder?.()
  })

  ipcMain.handle('move-to-trash', (_, path) => shell.trashItem(path))
  ipcMain.handle('show-item-in-folder', async (_, path) =>
    shell.showItemInFolder(path)
  )
  ipcMain.handle('confirm-reveal-directory', async event => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const options: Electron.MessageBoxOptions = {
      type: 'warning',
      title: t('Reveal Repository in Finder?'),
      message: t('This repository might be an application.'),
      detail: t(
        'Opening it directly could run software. You can reveal and select it in Finder without opening it.'
      ),
      buttons: [t('Reveal in Finder'), t('Cancel')],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    }
    const result =
      window === null
        ? await dialog.showMessageBox(options)
        : await dialog.showMessageBox(window, options)

    return result.response === 0
  })

  ipcMain.on('unsafe-open-directory', async (_, path) =>
    UNSAFE_openDirectory(path)
  )

  ipcMain.on('select-all-window-contents', event =>
    wm.getWindowByWebContents(event.sender)?.selectAllWindowContents()
  )

  ipcMain.on('dialog-did-open', event =>
    wm.getWindowByWebContents(event.sender)?.dialogDidOpen()
  )

  ipcMain.handle('is-in-application-folder', async () => {
    return app.isInApplicationsFolder?.() ?? null
  })

  ipcMain.handle('resolve-proxy', async (_, url: string) => {
    return session.defaultSession.resolveProxy(url)
  })

  ipcMain.handle(
    'show-save-dialog',
    async (event, options) =>
      wm.getWindowByWebContents(event.sender)?.showSaveDialog(options) ?? null
  )

  ipcMain.handle(
    'show-open-dialog',
    async (event, options) =>
      wm.getWindowByWebContents(event.sender)?.showOpenDialog(options) ?? null
  )

  ipcMain.handle(
    'is-window-focused',
    async event => wm.getWindowByWebContents(event.sender)?.isFocused() ?? false
  )

  /** Persist the user's preferred UI language in userData. */
  ipcMain.handle(
    'set-language-preference',
    async (_, language: AppLanguagePreference) => {
      writeLanguagePreferenceSync(language)
      process.env.GITHUB_DESKTOP_LANGUAGE_PREFERENCE = language
    }
  )

  /** Relaunch the application so the newly chosen language takes effect. */
  ipcMain.on('relaunch-app', () => {
    app.relaunch()
    app.exit(0)
  })

  /** An event sent by the renderer asking to focus its window. */
  ipcMain.on('focus-window', event => {
    wm.getWindowByWebContents(event.sender)?.showAndFocus()
  })

  ipcMain.on('set-native-theme-source', (_, themeName) => {
    nativeTheme.themeSource = themeName
  })

  ipcMain.handle(
    'should-use-dark-colors',
    async () => nativeTheme.shouldUseDarkColors
  )

  ipcMain.handle('get-guid', () => getMainGUID())

  ipcMain.handle('save-guid', (_, guid) => saveGUIDFile(guid))

  ipcMain.handle('show-notification', async (_, title, body, userInfo) =>
    showNotification(title, body, userInfo)
  )

  ipcMain.handle('get-notifications-permission', async () =>
    getNotificationsPermission()
  )
  ipcMain.handle('request-notifications-permission', async () =>
    requestNotificationsPermission()
  )
})

app.on('activate', () => {
  if (windowManager !== null) {
    if (!windowManager.hasWindows) {
      windowManager.createWindow({ isPrimaryWindow: true })
    } else {
      windowManager.onTargetWindowReady(window => {
        window.showAndFocus()
      })
    }
  }
})

app.on('web-contents-created', (event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    log.warn(`Prevented new window to: ${url}`)
    return { action: 'deny' }
  })

  // prevent link navigation within our windows
  // see https://www.electronjs.org/docs/tutorial/security#12-disable-or-limit-navigation
  contents.on('will-navigate', (event, url) => {
    event.preventDefault()
    log.warn(`Prevented navigation to: ${url}`)
  })
})

app.on(
  'certificate-error',
  (event, webContents, url, error, certificate, callback) => {
    callback(false)

    const target = windowManager?.getWindowByWebContents(webContents) ?? null
    if (target !== null) {
      target.sendCertificateError(certificate, error, url)
    } else {
      runOnActiveWindow(window => {
        window.sendCertificateError(certificate, error, url)
      })
    }
  }
)
