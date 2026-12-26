import { Menu, app, dialog, BrowserWindow } from 'electron'
import { shell } from '../lib/app-shell'
import { Emitter, Disposable } from 'event-kit'
import { encodePathAsUrl } from '../lib/path'
import {
  getWindowState,
  registerWindowStateChangedEvents,
} from '../lib/window-state'
import { MenuEvent } from './menu'
import { URLActionType } from '../lib/parse-app-url'
import { ILaunchStats } from '../lib/stats'
import { menuFromElectronMenu } from '../models/app-menu'
import { MenuIDs } from '../models/menu-ids'
import { MenuLabelsEvent } from '../models/menu-labels'
import { now } from './now'
import * as path from 'path'
import windowStateKeeper from 'electron-window-state'
import * as ipcMain from './ipc-main'
import * as ipcWebContents from './ipc-webcontents'
import { addTrustedIPCSender } from './trusted-ipc-sender'
import { CLIAction } from '../lib/cli-action'
import {
  IWindowBootstrapOptions,
  encodeWindowBootstrapHash,
} from '../lib/window-bootstrap'

export interface IAppWindowOptions {
  readonly isPrimaryWindow: boolean
  readonly initialBounds?: {
    readonly x: number
    readonly y: number
    readonly width: number
    readonly height: number
  }
  readonly bootstrap: Omit<IWindowBootstrapOptions, 'localeCountryCode'>
  readonly onClose: (window: AppWindow, event: Electron.Event) => void
}

export class AppWindow {
  private window: Electron.BrowserWindow
  private emitter = new Emitter()

  private _loadTime: number | null = null
  private _rendererReadyTime: number | null = null
  private _repositoryId: number | null = null
  private _repositoryPath: string | null = null
  private _repositoryName: string | null = null
  private _isLoaded = false

  public menuLabels: MenuLabelsEvent | null = null
  public readonly menuItemStates = new Map<MenuIDs, boolean>()

  private minWidth = 960
  private minHeight = 660

  // See https://github.com/desktop/desktop/pull/11162
  private shouldMaximizeOnShow = false

  private readonly onRendererReady: (
    event: Electron.IpcMainEvent,
    readyTime: number
  ) => void
  private readonly onUpdateBackgroundColor: (
    event: Electron.IpcMainEvent,
    color: string
  ) => void

  private readonly bootstrapOptions: Omit<
    IWindowBootstrapOptions,
    'localeCountryCode'
  >

  public constructor(options: IAppWindowOptions) {
    const savedWindowState = options.isPrimaryWindow
      ? windowStateKeeper({
          defaultWidth: this.minWidth,
          defaultHeight: this.minHeight,
          maximize: false,
        })
      : null

    const bounds = options.initialBounds ?? savedWindowState
    const windowOptions: Electron.BrowserWindowConstructorOptions = {
      x: bounds?.x,
      y: bounds?.y,
      width: bounds?.width ?? this.minWidth,
      height: bounds?.height ?? this.minHeight,
      minWidth: this.minWidth,
      minHeight: this.minHeight,
      show: false,
      // This fixes subpixel aliasing on Windows
      // See https://github.com/atom/atom/commit/683bef5b9d133cb194b476938c77cc07fd05b972
      backgroundColor: '#fff',
      webPreferences: {
        // Disable auxclick event
        // See https://developers.google.com/web/updates/2016/10/auxclick
        disableBlinkFeatures: 'Auxclick',
        nodeIntegration: true,
        spellcheck: true,
        contextIsolation: false,
      },
      acceptFirstMouse: true,
    }

    if (__DARWIN__) {
      windowOptions.titleBarStyle = 'hidden'
    } else if (__WIN32__) {
      windowOptions.frame = false
    } else if (__LINUX__) {
      windowOptions.icon = path.join(__dirname, 'static', 'icon-logo.png')
    }

    this.window = new BrowserWindow(windowOptions)
    addTrustedIPCSender(this.window.webContents)

    if (savedWindowState !== null) {
      savedWindowState.manage(this.window)
      this.shouldMaximizeOnShow = savedWindowState.isMaximized
    }

    if (
      options.bootstrap.initialRepositoryId !== undefined &&
      options.bootstrap.initialRepositoryId !== null
    ) {
      this._repositoryId = options.bootstrap.initialRepositoryId
    }

    this.onRendererReady = (event, readyTime) => {
      if (event.sender !== this.window.webContents) {
        return
      }
      ipcMain.removeListener('renderer-ready', this.onRendererReady)
      this._rendererReadyTime = readyTime
      this.maybeEmitDidLoad()
    }

    this.onUpdateBackgroundColor = (event, color) => {
      if (event.sender !== this.window.webContents) {
        return
      }
      if (!this.window.isDestroyed()) {
        this.window.setBackgroundColor(color)
      }
    }

    this.window.on('close', event => {
      options.onClose(this, event)
    })

    this.window.on('closed', () => {
      ipcMain.removeListener('renderer-ready', this.onRendererReady)
      ipcMain.removeListener(
        'update-window-background-color',
        this.onUpdateBackgroundColor
      )
      this.emitter.dispose()
    })

    this.bootstrapOptions = options.bootstrap
  }

  public get id(): number {
    return this.window.id
  }

  public get browserWindow(): Electron.BrowserWindow {
    return this.window
  }

  /** The renderer WebContents, used to authenticate and target IPC requests. */
  public get webContents(): Electron.WebContents {
    return this.window.webContents
  }

  public get webContentsId(): number {
    return this.window.webContents.id
  }

  public get isLoaded(): boolean {
    return this._isLoaded
  }

  public get repositoryId(): number | null {
    return this._repositoryId
  }

  public get repositoryPath(): string | null {
    return this._repositoryPath
  }

  public get repositoryName(): string | null {
    return this._repositoryName
  }

  public setRepository(
    repositoryId: number | null,
    repositoryPath: string | null,
    repositoryName: string | null
  ) {
    this._repositoryId = repositoryId
    this._repositoryPath = repositoryPath
    this._repositoryName = repositoryName
  }

  public setTitle(title: string) {
    if (!this.window.isDestroyed()) {
      this.window.setTitle(title)
    }
  }

  public getBounds(): Electron.Rectangle {
    return this.window.getBounds()
  }

  public isDestroyed(): boolean {
    return this.window.isDestroyed()
  }

  public load() {
    let startLoad = 0
    // We only listen for the first of the loading events to avoid a bug in
    // Electron/Chromium where they can sometimes fire more than once. See
    // https://github.com/desktop/desktop/pull/513#issuecomment-253028277.
    this.window.webContents.once('did-start-loading', () => {
      this._rendererReadyTime = null
      this._loadTime = null

      startLoad = now()
    })

    this.window.webContents.once('did-finish-load', () => {
      if (process.env.NODE_ENV === 'development') {
        this.window.webContents.openDevTools()
      }

      this._loadTime = now() - startLoad

      this.maybeEmitDidLoad()
    })

    this.window.webContents.on('did-finish-load', () => {
      this.window.webContents.setVisualZoomLevelLimits(1, 1)
    })

    this.window.webContents.on('did-fail-load', () => {
      this.window.webContents.openDevTools()
      this.window.show()
    })

    ipcMain.on('renderer-ready', this.onRendererReady)
    ipcMain.on('update-window-background-color', this.onUpdateBackgroundColor)

    this.window.on('focus', () =>
      ipcWebContents.send(this.window.webContents, 'focus')
    )
    this.window.on('blur', () =>
      ipcWebContents.send(this.window.webContents, 'blur')
    )

    registerWindowStateChangedEvents(this.window)

    // Pass locale country code and per-window bootstrap flags in the hash so
    // the renderer knows its startup mode synchronously without an IPC round trip.
    const localeCountryCode = app.getLocaleCountryCode() ?? ''
    const hash = encodeWindowBootstrapHash({
      ...this.bootstrapOptions,
      localeCountryCode,
    })
    this.window.loadURL(encodePathAsUrl(__dirname, 'index.html') + hash)
  }

  /**
   * Emit the `onDidLoad` event if the page has loaded and the renderer has
   * signalled that it's ready.
   */
  private maybeEmitDidLoad() {
    if (!this.rendererLoaded) {
      return
    }

    this._isLoaded = true
    this.emitter.emit('did-load', null)
  }

  /** Is the page loaded and has the renderer signalled it's ready? */
  private get rendererLoaded(): boolean {
    return !!this.loadTime && !!this.rendererReadyTime
  }

  public onClosed(fn: () => void) {
    this.window.on('closed', fn)
  }

  public onFocus(fn: () => void) {
    this.window.on('focus', fn)
  }

  /**
   * Register a function to call when the window is done loading. At that point
   * the page has loaded and the renderer has signalled that it is ready.
   */
  public onDidLoad(fn: () => void): Disposable {
    return this.emitter.on('did-load', fn)
  }

  public isMinimized() {
    return this.window.isMinimized()
  }

  /** Is the window currently visible? */
  public isVisible() {
    return this.window.isVisible()
  }

  public restore() {
    this.window.restore()
  }

  public isFocused() {
    return this.window.isFocused()
  }

  public focus() {
    this.window.focus()
  }

  public hide() {
    this.window.hide()
  }

  public isFullScreen() {
    return this.window.isFullScreen()
  }

  public leaveFullScreenAndHide() {
    this.window.setFullScreen(false)
    this.window.once('leave-full-screen', () => this.window.hide())
  }

  /** Selects all the windows web contents */
  public selectAllWindowContents() {
    this.window.webContents.selectAll()
  }

  /** Show the window. */
  public show() {
    this.window.show()
    if (this.shouldMaximizeOnShow) {
      // Only maximize the window the first time it's shown, not every time.
      // Otherwise, it causes the problem described in desktop/desktop#11590
      this.shouldMaximizeOnShow = false
      this.window.maximize()
    }
  }

  /** Bring the window to the front, restoring if minimized or hidden. */
  public showAndFocus() {
    if (this.isMinimized()) {
      this.restore()
    }
    if (!this.isVisible()) {
      this.show()
    }
    this.focus()
  }

  /** Send the menu event to the renderer. */
  public sendMenuEvent(name: MenuEvent) {
    this.show()

    ipcWebContents.send(this.window.webContents, 'menu-event', name)
  }

  /** Send the URL action to the renderer. */
  public sendURLAction(action: URLActionType, forceCurrentWindow = false) {
    this.show()

    ipcWebContents.send(
      this.window.webContents,
      'url-action',
      action,
      forceCurrentWindow
    )
  }

  /** Send the CLI action to the renderer. */
  public sendCLIAction(action: CLIAction, forceCurrentWindow = false) {
    this.show()

    ipcWebContents.send(
      this.window.webContents,
      'cli-action',
      action,
      forceCurrentWindow
    )
  }

  /** Send the app launch timing stats to the renderer. */
  public sendLaunchTimingStats(stats: ILaunchStats) {
    ipcWebContents.send(this.window.webContents, 'launch-timing-stats', stats)
  }

  /** Send the app menu to the renderer. */
  public sendAppMenu() {
    const appMenu = Menu.getApplicationMenu()
    if (appMenu && !this.window.isDestroyed()) {
      const menu = menuFromElectronMenu(appMenu)
      ipcWebContents.send(this.window.webContents, 'app-menu', menu)
    }
  }

  /** Send updated coordinator flag to the renderer. */
  public sendCoordinatorState(isCoordinator: boolean) {
    if (!this.window.isDestroyed()) {
      ipcWebContents.send(
        this.window.webContents,
        'set-coordinator',
        isCoordinator
      )
    }
  }

  /** Notify renderer that another window mutated repositories. */
  public sendRepositoriesChanged() {
    if (!this.window.isDestroyed()) {
      ipcWebContents.send(this.window.webContents, 'repositories-changed')
    }
  }

  /** Notify renderer that another window mutated accounts or tokens. */
  public sendAccountsChanged() {
    if (!this.window.isDestroyed()) {
      ipcWebContents.send(this.window.webContents, 'accounts-changed')
    }
  }

  /** Notify renderer that the native OS theme updated. */
  public sendNativeThemeUpdated() {
    if (!this.window.isDestroyed()) {
      ipcWebContents.send(this.window.webContents, 'native-theme-updated')
    }
  }

  /** Notify renderer to show the installing-update dialog. */
  public sendShowInstallingUpdate() {
    if (!this.window.isDestroyed()) {
      ipcWebContents.send(this.window.webContents, 'show-installing-update')
    }
  }

  /** Handle when a modal dialog is opened. */
  public dialogDidOpen() {
    if (this.window.isFocused()) {
      // No additional notifications are needed.
      return
    }
    // Care is taken to mimic OS dialog behaviors.
    if (__DARWIN__) {
      shell.beep()
      app.dock?.bounce('critical')
    } else {
      this.window.once('focus', () => this.window.flashFrame(false))
      this.window.flashFrame(true)
    }
  }

  /** Send a certificate error to the renderer. */
  public sendCertificateError(
    certificate: Electron.Certificate,
    error: string,
    url: string
  ) {
    ipcWebContents.send(
      this.window.webContents,
      'certificate-error',
      certificate,
      error,
      url
    )
  }

  public showCertificateTrustDialog(
    certificate: Electron.Certificate,
    message: string
  ) {
    // The Electron type definitions don't include `showCertificateTrustDialog`
    // yet.
    const d = dialog as any
    d.showCertificateTrustDialog(
      this.window,
      { certificate, message },
      () => {}
    )
  }

  /**
   * Get the time (in milliseconds) spent loading the page.
   *
   * This will be `null` until `onDidLoad` is called.
   */
  public get loadTime(): number | null {
    return this._loadTime
  }

  /**
   * Get the time (in milliseconds) elapsed from the renderer being loaded to it
   * signaling it was ready.
   *
   * This will be `null` until `onDidLoad` is called.
   */
  public get rendererReadyTime(): number | null {
    return this._rendererReadyTime
  }

  public destroy() {
    if (!this.window.isDestroyed()) {
      this.window.destroy()
    }
  }

  public minimizeWindow() {
    this.window.minimize()
  }

  public maximizeWindow() {
    this.window.maximize()
  }

  public unmaximizeWindow() {
    this.window.unmaximize()
  }

  public closeWindow() {
    this.window.close()
  }

  public isMaximized() {
    return this.window.isMaximized()
  }

  public getCurrentWindowState() {
    return getWindowState(this.window)
  }

  public getCurrentWindowZoomFactor() {
    return this.window.webContents.zoomFactor
  }

  public setWindowZoomFactor(zoomFactor: number) {
    this.window.webContents.zoomFactor = zoomFactor
  }

  /**
   * Method to show the save dialog and return the first file path it returns.
   */
  public async showSaveDialog(options: Electron.SaveDialogOptions) {
    const { canceled, filePath } = await dialog.showSaveDialog(
      this.window,
      options
    )
    return !canceled && filePath !== undefined ? filePath : null
  }

  /**
   * Method to show the open dialog and return the first file path it returns.
   */
  public async showOpenDialog(options: Electron.OpenDialogOptions) {
    const { filePaths } = await dialog.showOpenDialog(this.window, options)
    return filePaths.length > 0 ? filePaths[0] : null
  }
}
