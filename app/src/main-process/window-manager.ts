import {
  app,
  autoUpdater,
  BrowserWindow,
  Menu,
  nativeTheme,
  screen,
} from 'electron'
import * as Path from 'path'
import { AppWindow } from './app-window'
import {
  buildDefaultMenu,
  getAllMenuItems,
  IAppMenuContext,
  IWindowMenuEntry,
} from './menu'
import {
  installGlobalNotificationCallback,
  terminateDesktopNotifications,
} from './notifications'
import * as ipcMain from './ipc-main'
import * as ipcWebContents from './ipc-webcontents'
import { MenuIDs } from '../models/menu-ids'
import { MenuLabelsEvent } from '../models/menu-labels'
import { fatalError } from '../lib/fatal-error'
import { CLIAction } from '../lib/cli-action'
import { URLActionType } from '../lib/parse-app-url'
import { getUpdaterGUID } from '../lib/get-updater-guid'
import { ILaunchStats } from '../lib/stats'

const DefaultMenuLabels: MenuLabelsEvent = {
  selectedShell: null,
  selectedExternalEditor: null,
  askForConfirmationOnRepositoryRemoval: false,
  askForConfirmationOnForcePush: false,
}

const WindowCascadeOffset = 30

function normalizeRepoPath(repoPath: string): string {
  const resolved = Path.resolve(repoPath)
  return __WIN32__ || __DARWIN__ ? resolved.toLowerCase() : resolved
}

export interface ICreateWindowOptions {
  readonly isPrimaryWindow?: boolean
  readonly initialRepositoryId?: number | null
  readonly openRepositoryListOnLoad?: boolean
  readonly sourceWindow?: AppWindow | null
}

/**
 * Coordinates all open AppWindow instances, singleton main-process services
 * (autoUpdater, nativeTheme, notifications, quit flags), focused-window menu
 * synchronization, repository uniqueness, and cross-window OAuth refresh locks.
 */
export class WindowManager {
  private readonly windowsByWebContentsId = new Map<number, AppWindow>()
  private readonly activeWindowOrder: Array<AppWindow> = []
  private coordinatorWindow: AppWindow | null = null

  private quitting = false
  private quittingEvenIfUpdating = false
  private isDownloadingUpdate = false
  private preventQuit = false
  private globalListenersInstalled = false

  private readonly refreshLockHolders = new Map<string, number>()
  private readonly refreshLockWaiters = new Map<string, Array<() => void>>()

  private onFirstWindowDidLoadFns: Array<(window: AppWindow) => void> | null =
    []

  public constructor() {
    this.installGlobalListeners()
  }

  private installGlobalListeners() {
    if (this.globalListenersInstalled) {
      return
    }
    this.globalListenersInstalled = true

    app.on('before-quit', () => {
      this.quitting = true
    })

    ipcMain.on('will-quit', event => {
      this.quitting = true
      event.returnValue = true
    })

    ipcMain.on('will-quit-even-if-updating', event => {
      this.quitting = true
      this.quittingEvenIfUpdating = true
      event.returnValue = true
    })

    ipcMain.on('cancel-quitting', event => {
      this.quitting = false
      this.quittingEvenIfUpdating = false
      event.returnValue = true
    })

    nativeTheme.addListener('updated', () => {
      for (const win of this.windowsByWebContentsId.values()) {
        win.sendNativeThemeUpdated()
      }
    })

    installGlobalNotificationCallback(
      () => this.coordinatorWindow?.webContents ?? null
    )
    this.setupAutoUpdater()
  }

  public setPreventQuit(value: boolean) {
    this.preventQuit = value
  }

  public get hasWindows(): boolean {
    return this.windowsByWebContentsId.size > 0
  }

  public get primaryWindow(): AppWindow | null {
    return this.activeWindowOrder[0] ?? this.coordinatorWindow ?? null
  }

  public getCoordinatorWindow(): AppWindow | null {
    return this.coordinatorWindow
  }

  public getWindowByWebContents(
    webContents: Electron.WebContents | null | undefined
  ): AppWindow | null {
    if (!webContents) {
      return null
    }
    return this.windowsByWebContentsId.get(webContents.id) ?? null
  }

  public getWindowById(windowId: number): AppWindow | null {
    for (const win of this.windowsByWebContentsId.values()) {
      if (win.id === windowId) {
        return win
      }
    }
    return null
  }

  public getFocusedWindow(): AppWindow | null {
    const focused = BrowserWindow.getFocusedWindow()
    if (focused !== null) {
      const appWindow = this.getWindowById(focused.id)
      if (appWindow !== null) {
        return appWindow
      }
    }
    return this.activeWindowOrder[0] ?? null
  }

  public onFirstWindowDidLoad(fn: (window: AppWindow) => void) {
    if (this.onFirstWindowDidLoadFns !== null) {
      this.onFirstWindowDidLoadFns.push(fn)
      return
    }
    const target = this.getFocusedWindow() ?? this.coordinatorWindow
    if (target !== null) {
      fn(target)
    }
  }

  public onTargetWindowReady(fn: (window: AppWindow) => void) {
    this.onFirstWindowDidLoad(fn)
  }

  public createWindow(
    options: ICreateWindowOptions = {},
    getLaunchTimingStats?: (window: AppWindow) => ILaunchStats
  ): AppWindow {
    const isFirst = this.windowsByWebContentsId.size === 0
    const isPrimaryWindow = options.isPrimaryWindow ?? isFirst
    const isCoordinator = this.coordinatorWindow === null

    const sourceWindow =
      options.sourceWindow ?? this.getFocusedWindow() ?? this.primaryWindow
    const initialBounds =
      isPrimaryWindow || sourceWindow === null
        ? undefined
        : this.computeCascadeBounds(sourceWindow.getBounds())

    const window = new AppWindow({
      isPrimaryWindow,
      initialBounds,
      bootstrap: {
        initialRepositoryId: options.initialRepositoryId,
        openRepositoryListOnLoad: options.openRepositoryListOnLoad ?? false,
        isCoordinator,
      },
      onClose: (closingWindow, event) =>
        this.handleWindowClose(closingWindow, event),
    })

    const wcId = window.webContentsId
    this.windowsByWebContentsId.set(wcId, window)
    this.activeWindowOrder.unshift(window)
    if (isCoordinator) {
      this.coordinatorWindow = window
    }

    window.onFocus(() => {
      this.promoteWindowFocus(window)
    })

    window.onClosed(() => {
      this.handleWindowClosed(wcId, window)
    })

    window.onDidLoad(() => {
      window.show()
      if (getLaunchTimingStats) {
        window.sendLaunchTimingStats(getLaunchTimingStats(window))
      }

      if (this.onFirstWindowDidLoadFns !== null) {
        const fns = this.onFirstWindowDidLoadFns
        this.onFirstWindowDidLoadFns = null
        for (const fn of fns) {
          fn(window)
        }
      }
      this.refreshMenuForActiveWindow()
    })

    window.load()
    this.refreshMenuForActiveWindow()
    return window
  }

  private computeCascadeBounds(sourceBounds: Electron.Rectangle): {
    x: number
    y: number
    width: number
    height: number
  } {
    const display = screen.getDisplayMatching(sourceBounds)
    const workArea = display.workArea
    const width = Math.min(sourceBounds.width, workArea.width)
    const height = Math.min(sourceBounds.height, workArea.height)

    let x = sourceBounds.x + WindowCascadeOffset
    let y = sourceBounds.y + WindowCascadeOffset

    if (x + width > workArea.x + workArea.width) {
      x = workArea.x + WindowCascadeOffset
    }
    if (y + height > workArea.y + workArea.height) {
      y = workArea.y + WindowCascadeOffset
    }

    x = Math.max(workArea.x, x)
    y = Math.max(workArea.y, y)

    return { x, y, width, height }
  }

  private promoteWindowFocus(window: AppWindow) {
    const idx = this.activeWindowOrder.indexOf(window)
    if (idx !== -1) {
      this.activeWindowOrder.splice(idx, 1)
    }
    this.activeWindowOrder.unshift(window)
    this.refreshMenuForActiveWindow()
  }

  private handleWindowClose(window: AppWindow, event: Electron.Event) {
    const isLastWindow = this.windowsByWebContentsId.size <= 1
    const shouldCheckUpdate =
      (this.quitting || (!__DARWIN__ && isLastWindow)) &&
      !this.quittingEvenIfUpdating &&
      this.isDownloadingUpdate

    if (shouldCheckUpdate) {
      event.preventDefault()
      window.sendShowInstallingUpdate()
      window.showAndFocus()
      return
    }

    // Preserve macOS behavior only for the last remaining window when not quitting.
    if (__DARWIN__ && !this.quitting && isLastWindow) {
      event.preventDefault()
      if (window.isFullScreen()) {
        window.leaveFullScreenAndHide()
      } else {
        window.hide()
      }
      return
    }
  }

  private handleWindowClosed(wcId: number, window: AppWindow) {
    this.windowsByWebContentsId.delete(wcId)
    const idx = this.activeWindowOrder.indexOf(window)
    if (idx !== -1) {
      this.activeWindowOrder.splice(idx, 1)
    }

    this.releaseAllRefreshLocksForWindow(wcId)

    if (this.coordinatorWindow === window) {
      const replacement = this.activeWindowOrder[0] ?? null
      this.coordinatorWindow = replacement
      if (replacement !== null) {
        replacement.sendCoordinatorState(true)
      }
    }

    if (this.windowsByWebContentsId.size === 0) {
      nativeTheme.removeAllListeners()
      autoUpdater.removeAllListeners()
      terminateDesktopNotifications()
      if (!__DARWIN__ && !this.preventQuit) {
        app.quit()
      }
      return
    }

    this.refreshMenuForActiveWindow()
  }

  public destroyAllWindows() {
    for (const win of [...this.windowsByWebContentsId.values()]) {
      win.destroy()
    }
    this.windowsByWebContentsId.clear()
    this.activeWindowOrder.length = 0
    this.coordinatorWindow = null
  }

  public findWindowByRepository(
    repositoryId: number | null,
    repositoryPath: string | null,
    excludeWebContentsId?: number
  ): AppWindow | null {
    const normalizedPath =
      repositoryPath !== null ? normalizeRepoPath(repositoryPath) : null
    for (const win of this.windowsByWebContentsId.values()) {
      if (
        excludeWebContentsId !== undefined &&
        win.webContentsId === excludeWebContentsId
      ) {
        continue
      }
      if (
        repositoryId !== null &&
        repositoryId > 0 &&
        win.repositoryId === repositoryId
      ) {
        return win
      }
      if (
        normalizedPath !== null &&
        win.repositoryPath !== null &&
        normalizeRepoPath(win.repositoryPath) === normalizedPath
      ) {
        return win
      }
    }
    return null
  }

  public openOrFocusRepository(
    repositoryId: number,
    repositoryPath: string | null,
    sourceWindow?: AppWindow | null
  ): 'focused-existing' | 'opened-new' {
    const existing = this.findWindowByRepository(repositoryId, repositoryPath)
    if (existing !== null) {
      existing.showAndFocus()
      return 'focused-existing'
    }

    this.createWindow({
      isPrimaryWindow: false,
      initialRepositoryId: repositoryId,
      openRepositoryListOnLoad: false,
      sourceWindow,
    })
    return 'opened-new'
  }

  public openActionInNewWindow(
    payload:
      | { readonly kind: 'cli'; readonly action: CLIAction }
      | { readonly kind: 'url'; readonly action: URLActionType },
    sourceWindow?: AppWindow | null
  ) {
    const newWindow = this.createWindow({
      isPrimaryWindow: false,
      initialRepositoryId: null,
      openRepositoryListOnLoad: false,
      sourceWindow,
    })
    newWindow.onDidLoad(() => {
      newWindow.showAndFocus()
      if (payload.kind === 'cli') {
        newWindow.sendCLIAction(payload.action, true)
      } else {
        newWindow.sendURLAction(payload.action, true)
      }
    })
  }

  public handleWindowRepositoryChanged(
    sender: Electron.WebContents,
    repositoryId: number | null,
    repositoryPath: string | null,
    repositoryName: string | null
  ) {
    const win = this.getWindowByWebContents(sender)
    if (win === null) {
      return
    }
    win.setRepository(repositoryId, repositoryPath, repositoryName)
    this.refreshMenuForActiveWindow()
  }

  public broadcastRepositoriesChanged(sender: Electron.WebContents) {
    for (const win of this.windowsByWebContentsId.values()) {
      if (win.webContentsId !== sender.id) {
        win.sendRepositoriesChanged()
      }
    }
  }

  public broadcastAccountsChanged(sender: Electron.WebContents) {
    for (const win of this.windowsByWebContentsId.values()) {
      if (win.webContentsId !== sender.id) {
        win.sendAccountsChanged()
      }
    }
  }

  public async acquireRefreshLock(
    senderId: number,
    accountKey: string
  ): Promise<boolean> {
    while (true) {
      const holder = this.refreshLockHolders.get(accountKey)
      if (holder === undefined || holder === senderId) {
        this.refreshLockHolders.set(accountKey, senderId)
        return true
      }
      await new Promise<void>(resolve => {
        const waiters = this.refreshLockWaiters.get(accountKey) ?? []
        waiters.push(resolve)
        this.refreshLockWaiters.set(accountKey, waiters)
      })
    }
  }

  public releaseRefreshLock(senderId: number, accountKey: string) {
    if (this.refreshLockHolders.get(accountKey) !== senderId) {
      return
    }
    this.refreshLockHolders.delete(accountKey)
    const waiters = this.refreshLockWaiters.get(accountKey)
    if (waiters !== undefined && waiters.length > 0) {
      const next = waiters.shift()!
      if (waiters.length === 0) {
        this.refreshLockWaiters.delete(accountKey)
      }
      next()
    }
  }

  private releaseAllRefreshLocksForWindow(senderId: number) {
    for (const [key, holder] of [...this.refreshLockHolders.entries()]) {
      if (holder === senderId) {
        this.releaseRefreshLock(senderId, key)
      }
    }
  }

  public getMenuContext(): IAppMenuContext {
    const focused = this.getFocusedWindow()
    const counts = new Map<string, number>()
    const windows = Array.from(this.windowsByWebContentsId.values()).sort(
      (a, b) => a.id - b.id
    )
    const openWindows: Array<IWindowMenuEntry> = windows.map(win => {
      const baseLabel = win.repositoryName || 'GitHub Desktop'
      const seen = (counts.get(baseLabel) ?? 0) + 1
      counts.set(baseLabel, seen)
      return {
        id: win.id,
        label: seen === 1 ? baseLabel : `${baseLabel} (${seen})`,
        focused: focused !== null && win.id === focused.id,
      }
    })

    return {
      openWindows,
      onNewWindow: () => {
        this.createWindow({
          isPrimaryWindow: false,
          initialRepositoryId: null,
          openRepositoryListOnLoad: true,
        })
      },
      onCloseWindow: target => {
        const win =
          (target !== undefined ? this.getWindowById(target.id) : null) ??
          this.getFocusedWindow()
        win?.closeWindow()
      },
      onFocusWindow: windowId => {
        this.getWindowById(windowId)?.showAndFocus()
      },
    }
  }

  public updateMenuLabelsForWindow(
    sender: Electron.WebContents,
    labels: MenuLabelsEvent
  ) {
    const window = this.getWindowByWebContents(sender)
    if (window === null) {
      return
    }
    window.menuLabels = labels
    const active = this.getFocusedWindow()
    if (active !== null && active !== window) {
      return
    }
    this.applyMenuForWindow(window)
  }

  public updateMenuStateForWindow(
    sender: Electron.WebContents,
    items: ReadonlyArray<{ id: MenuIDs; state: { enabled?: boolean } }>
  ) {
    const window = this.getWindowByWebContents(sender)
    if (window === null) {
      return
    }
    for (const item of items) {
      if (item.state.enabled !== undefined) {
        window.menuItemStates.set(item.id, item.state.enabled)
      }
    }

    const active = this.getFocusedWindow()
    if (active !== null && active !== window) {
      return
    }

    let sendMenuChangedEvent = false
    const currentMenu = Menu.getApplicationMenu()
    if (currentMenu === null) {
      return
    }

    for (const item of items) {
      const { id, state } = item
      const menuItem = currentMenu.getMenuItemById(id)
      if (menuItem) {
        if (state.enabled !== undefined && menuItem.enabled !== state.enabled) {
          menuItem.enabled = state.enabled
          sendMenuChangedEvent = true
        }
      } else {
        fatalError(`Unknown menu id: ${id}`)
      }
    }

    if (sendMenuChangedEvent) {
      Menu.setApplicationMenu(currentMenu)
      window.sendAppMenu()
    }
  }

  public refreshMenuForActiveWindow() {
    const active = this.getFocusedWindow()
    if (active === null) {
      return
    }
    this.applyMenuForWindow(active)
  }

  private applyMenuForWindow(window: AppWindow) {
    const labels = window.menuLabels ?? DefaultMenuLabels
    const newMenu = buildDefaultMenu(labels, this.getMenuContext())

    for (const item of getAllMenuItems(newMenu)) {
      const id = (item as any).id as MenuIDs | undefined
      if (!id) {
        continue
      }
      const enabled = window.menuItemStates.get(id)
      if (enabled !== undefined) {
        item.enabled = enabled
      }
    }

    Menu.setApplicationMenu(newMenu)
    window.sendAppMenu()
  }

  private setupAutoUpdater() {
    autoUpdater.on('error', (error: Error) => {
      this.isDownloadingUpdate = false
      for (const win of this.windowsByWebContentsId.values()) {
        if (!win.isDestroyed()) {
          ipcWebContents.send(win.webContents, 'auto-updater-error', error)
        }
      }
    })

    autoUpdater.on('checking-for-update', () => {
      this.isDownloadingUpdate = false
      for (const win of this.windowsByWebContentsId.values()) {
        if (!win.isDestroyed()) {
          ipcWebContents.send(
            win.webContents,
            'auto-updater-checking-for-update'
          )
        }
      }
    })

    autoUpdater.on('update-available', () => {
      this.isDownloadingUpdate = true
      for (const win of this.windowsByWebContentsId.values()) {
        if (!win.isDestroyed()) {
          ipcWebContents.send(win.webContents, 'auto-updater-update-available')
        }
      }
    })

    autoUpdater.on('update-not-available', () => {
      this.isDownloadingUpdate = false
      for (const win of this.windowsByWebContentsId.values()) {
        if (!win.isDestroyed()) {
          ipcWebContents.send(
            win.webContents,
            'auto-updater-update-not-available'
          )
        }
      }
    })

    autoUpdater.on('update-downloaded', () => {
      this.isDownloadingUpdate = false
      for (const win of this.windowsByWebContentsId.values()) {
        if (!win.isDestroyed()) {
          ipcWebContents.send(win.webContents, 'auto-updater-update-downloaded')
        }
      }
    })
  }

  public async checkForUpdates(url: string) {
    try {
      autoUpdater.setFeedURL({ url: await trySetUpdaterGuid(url) })
      autoUpdater.checkForUpdates()
    } catch (e) {
      return e
    }
    return undefined
  }

  public quitAndInstallUpdate() {
    autoUpdater.quitAndInstall()
  }
}

const trySetUpdaterGuid = async (url: string) => {
  try {
    const id = await getUpdaterGUID()
    if (!id) {
      return url
    }

    const parsed = new URL(url)
    parsed.searchParams.set('guid', id)
    return parsed.toString()
  } catch (e) {
    log.error(`Failed setting updater GUID for ${url}`, e)
    return url
  }
}
