import { Menu, app, BrowserWindow } from 'electron'
import { ensureItemIds } from './ensure-item-ids'
import { MenuEvent } from './menu-event'
import { truncateWithEllipsis } from '../../lib/truncate-with-ellipsis'
import { getLogDirectoryPath } from '../../lib/logging/get-log-path'
import { openInBrowser, UNSAFE_openDirectory } from '../shell'
import { getCurrentLocale, localizeGitHubDocsUrl, t } from '../../lib/i18n'

function tMenu(darwinLabel: string, winLabel: string = darwinLabel): string {
  if (getCurrentLocale() === 'en') {
    return __DARWIN__ ? darwinLabel : winLabel
  }
  return t(darwinLabel)
}
import { MenuLabelsEvent } from '../../models/menu-labels'
import * as ipcWebContents from '../ipc-webcontents'
import { mkdir } from 'fs/promises'
import { buildTestMenu } from './build-test-menu'
import { getEditorDisplayName } from '../../lib/editors/shared'

enum ZoomDirection {
  Reset,
  In,
  Out,
}

export const separator: Electron.MenuItemConstructorOptions = {
  type: 'separator',
}

export interface IWindowMenuEntry {
  readonly id: number
  readonly label: string
  readonly focused: boolean
}

export interface IAppMenuContext {
  readonly openWindows: ReadonlyArray<IWindowMenuEntry>
  readonly onNewWindow: () => void
  readonly onCloseWindow: (window?: Electron.BrowserWindow) => void
  readonly onFocusWindow: (windowId: number) => void
}

export function buildDefaultMenu(
  params: MenuLabelsEvent,
  context?: IAppMenuContext
): Electron.Menu {
  return Menu.buildFromTemplate(buildDefaultMenuTemplate(params, context))
}

export function buildDefaultMenuTemplate(
  {
    selectedExternalEditor,
    selectedShell,
    askForConfirmationOnForcePush,
    askForConfirmationOnRepositoryRemoval,
    hasCurrentPullRequest = false,
    contributionTargetDefaultBranch = tMenu('Default Branch', 'default branch'),
    isForcePushForCurrentRepository = false,
    isStashedChangesVisible = false,
    askForConfirmationWhenStashingAllChanges = true,
    isChangesFilterVisible = true,
  }: MenuLabelsEvent,
  context?: IAppMenuContext
): Electron.MenuItemConstructorOptions[] {
  contributionTargetDefaultBranch = truncateWithEllipsis(
    contributionTargetDefaultBranch,
    25
  )

  const removeRepoLabel = askForConfirmationOnRepositoryRemoval
    ? tMenu('Remove…', '&Remove…')
    : tMenu('Remove', '&Remove')

  const externalEditorLabel = selectedExternalEditor
    ? getEditorDisplayName(selectedExternalEditor)
    : null

  const pullRequestLabel = hasCurrentPullRequest
    ? tMenu('View Pull Request on GitHub', 'View &pull request on GitHub')
    : tMenu('Create Pull Request', 'Create &pull request')

  const template = new Array<Electron.MenuItemConstructorOptions>()

  if (__DARWIN__) {
    template.push({
      label: 'GitHub Desktop',
      submenu: [
        {
          label: t('About GitHub Desktop'),
          click: emit('show-about'),
          id: 'about',
        },
        separator,
        {
          label: t('Settings…'),
          id: 'preferences',
          accelerator: 'CmdOrCtrl+,',
          click: emit('show-preferences'),
        },
        separator,
        {
          label: t('Install Command Line Tool…'),
          id: 'install-cli',
          click: emit('install-darwin-cli'),
        },
        separator,
        {
          role: 'services',
          submenu: [],
        },
        separator,
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        separator,
        { role: 'quit' },
      ],
    })
  }

  const fileMenu: Electron.MenuItemConstructorOptions = {
    label: tMenu('File', '&File'),
    submenu: [
      {
        label: tMenu('New Repository…', 'New &repository…'),
        id: 'new-repository',
        click: emit('create-repository'),
        accelerator: 'CmdOrCtrl+N',
      },
      {
        label: tMenu('New Window', 'New &window'),
        id: 'new-window',
        accelerator: 'CmdOrCtrl+Alt+N',
        click: (_, focusedWindow) => {
          if (context?.onNewWindow !== undefined) {
            context.onNewWindow()
          } else {
            emit('new-window')(_, focusedWindow, {} as Electron.KeyboardEvent)
          }
        },
      },
      separator,
      {
        label: tMenu('Add Local Repository…', 'Add &local repository…'),
        id: 'add-local-repository',
        accelerator: 'CmdOrCtrl+O',
        click: emit('add-local-repository'),
      },
      {
        label: tMenu('Clone Repository…', 'Clo&ne repository…'),
        id: 'clone-repository',
        accelerator: 'CmdOrCtrl+Shift+O',
        click: emit('clone-repository'),
      },
    ],
  }

  if (!__DARWIN__) {
    const fileItems = fileMenu.submenu as Electron.MenuItemConstructorOptions[]
    const exitAccelerator = __WIN32__ ? 'Alt+F4' : 'CmdOrCtrl+Q'

    fileItems.push(
      separator,
      {
        label: tMenu('Options…', '&Options…'),
        id: 'preferences',
        accelerator: 'CmdOrCtrl+,',
        click: emit('show-preferences'),
      },
      separator,
      {
        role: 'quit',
        label: tMenu('Exit', 'E&xit'),
        accelerator: exitAccelerator,
      }
    )
  }

  template.push(fileMenu)

  template.push({
    label: tMenu('Edit', '&Edit'),
    submenu: [
      { role: 'undo', label: tMenu('Undo', '&Undo') },
      { role: 'redo', label: tMenu('Redo', '&Redo') },
      separator,
      { role: 'cut', label: tMenu('Cut', 'Cu&t') },
      { role: 'copy', label: tMenu('Copy', '&Copy') },
      { role: 'paste', label: tMenu('Paste', '&Paste') },
      {
        label: tMenu('Select All', 'Select &all'),
        accelerator: 'CmdOrCtrl+A',
        click: emit('select-all'),
      },
      separator,
      {
        id: 'find',
        label: tMenu('Find', '&Find'),
        accelerator: 'CmdOrCtrl+F',
        click: emit('find-text'),
      },
    ],
  })

  template.push({
    label: tMenu('View', '&View'),
    submenu: [
      {
        label: tMenu('Show Changes', '&Changes'),
        id: 'show-changes',
        accelerator: 'CmdOrCtrl+1',
        click: emit('show-changes'),
      },
      {
        label: tMenu('Show History', '&History'),
        id: 'show-history',
        accelerator: 'CmdOrCtrl+2',
        click: emit('show-history'),
      },
      {
        label: tMenu('Show Repository List', 'Repository &list'),
        id: 'show-repository-list',
        accelerator: 'CmdOrCtrl+T',
        click: emit('choose-repository'),
      },
      {
        label: tMenu('Show Branches List', '&Branches list'),
        id: 'show-branches-list',
        accelerator: 'CmdOrCtrl+B',
        click: emit('show-branches'),
      },
      {
        label: tMenu('Show Worktrees List', 'Wor&ktrees list'),
        id: 'show-worktrees-list',
        accelerator: 'CmdOrCtrl+Alt+W',
        click: emit('show-worktrees'),
      },
      separator,
      {
        label: tMenu('Go to Summary', 'Go to &Summary'),
        id: 'go-to-commit-message',
        accelerator: 'CmdOrCtrl+G',
        click: emit('go-to-commit-message'),
      },
      {
        label: getStashedChangesLabel(isStashedChangesVisible),
        id: 'toggle-stashed-changes',
        accelerator: 'Ctrl+H',
        click: isStashedChangesVisible
          ? emit('hide-stashed-changes')
          : emit('show-stashed-changes'),
      },
      {
        label: isChangesFilterVisible
          ? tMenu('Hide Changes Filter', 'Hide Toggle Chan&ges Filter')
          : tMenu('Show Changes Filter', 'Show Toggle Chan&ges Filter'),
        id: 'toggle-changes-filter',
        accelerator: 'CmdOrCtrl+L',
        click: emit('toggle-changes-filter'),
      },
      {
        label: tMenu('Toggle Full Screen', 'Toggle &full screen'),
        role: 'togglefullscreen',
      },
      separator,
      {
        label: tMenu('Reset Zoom', 'Reset zoom'),
        accelerator: 'CmdOrCtrl+0',
        click: zoom(ZoomDirection.Reset),
      },
      {
        label: tMenu('Zoom In', 'Zoom in'),
        accelerator: 'CmdOrCtrl+=',
        click: zoom(ZoomDirection.In),
      },
      {
        label: tMenu('Zoom Out', 'Zoom out'),
        accelerator: 'CmdOrCtrl+-',
        click: zoom(ZoomDirection.Out),
      },
      {
        label: tMenu('Expand Active Resizable', 'Expand active resizable'),
        id: 'increase-active-resizable-width',
        accelerator: 'CmdOrCtrl+9',
        click: emit('increase-active-resizable-width'),
      },
      {
        label: tMenu('Contract Active Resizable', 'Contract active resizable'),
        id: 'decrease-active-resizable-width',
        accelerator: 'CmdOrCtrl+8',
        click: emit('decrease-active-resizable-width'),
      },
      separator,
      {
        label: '&Reload',
        id: 'reload-window',
        // Ctrl+Alt is interpreted as AltGr on international keyboards and this
        // can clash with other shortcuts. We should always use Ctrl+Shift for
        // chorded shortcuts, but this menu item is not a user-facing feature
        // so we are going to keep this one around.
        accelerator: 'CmdOrCtrl+Alt+R',
        click(item: any, focusedWindow: Electron.BaseWindow | undefined) {
          if (focusedWindow instanceof BrowserWindow) {
            focusedWindow.reload()
          }
        },
        visible: __RELEASE_CHANNEL__ === 'development',
      },
      {
        id: 'show-devtools',
        label: tMenu('Toggle Developer Tools', '&Toggle developer tools'),
        accelerator: (() => {
          return __DARWIN__ ? 'Alt+Command+I' : 'Ctrl+Shift+I'
        })(),
        click(item: any, focusedWindow: Electron.BaseWindow | undefined) {
          if (focusedWindow instanceof BrowserWindow) {
            focusedWindow.webContents.toggleDevTools()
          }
        },
      },
    ],
  })

  const pushLabel = getPushLabel(
    isForcePushForCurrentRepository,
    askForConfirmationOnForcePush
  )

  const pushEventType = isForcePushForCurrentRepository ? 'force-push' : 'push'

  template.push({
    label: tMenu('Repository', '&Repository'),
    id: 'repository',
    submenu: [
      {
        id: 'push',
        label: pushLabel,
        accelerator: 'CmdOrCtrl+P',
        click: emit(pushEventType),
      },
      {
        id: 'pull',
        label: tMenu('Pull', 'Pu&ll'),
        accelerator: 'CmdOrCtrl+Shift+P',
        click: emit('pull'),
      },
      {
        id: 'fetch',
        label: tMenu('Fetch', '&Fetch'),
        accelerator: 'CmdOrCtrl+Shift+T',
        click: emit('fetch'),
      },
      {
        label: removeRepoLabel,
        id: 'remove-repository',
        accelerator: 'CmdOrCtrl+Backspace',
        click: emit('remove-repository'),
      },
      separator,
      {
        id: 'view-repository-on-github',
        label: tMenu('View on GitHub', '&View on GitHub'),
        accelerator: 'CmdOrCtrl+Shift+G',
        click: emit('view-repository-on-github'),
      },
      {
        label:
          getCurrentLocale() === 'en'
            ? __DARWIN__
              ? `Open in ${selectedShell ?? 'Shell'}`
              : `O&pen in ${selectedShell ?? 'shell'}`
            : t('Open in {{app}}', {
                app: selectedShell ?? t('Shell'),
              }),
        id: 'open-in-shell',
        accelerator: 'Ctrl+`',
        click: emit('open-in-shell'),
      },
      {
        label: tMenu(
          __DARWIN__
            ? 'Show in Finder'
            : __WIN32__
            ? 'Show in Explorer'
            : 'Show in your File Manager',
          __WIN32__ ? 'Show in E&xplorer' : 'Show in your File Manager'
        ),
        id: 'open-working-directory',
        accelerator: 'CmdOrCtrl+Shift+F',
        click: emit('open-working-directory'),
      },
      {
        label:
          getCurrentLocale() === 'en'
            ? __DARWIN__
              ? `Open in ${externalEditorLabel ?? 'External Editor'}`
              : `&Open in ${externalEditorLabel ?? 'external editor'}`
            : t('Open in {{app}}', {
                app: externalEditorLabel ?? t('External Editor'),
              }),
        id: 'open-external-editor',
        accelerator: 'CmdOrCtrl+Shift+A',
        click: emit('open-external-editor'),
      },
      {
        label: tMenu('Open in GitHub Copilot', 'Open in GitHub &Copilot'),
        id: 'open-in-copilot-app',
        accelerator: 'CmdOrCtrl+Shift+J',
        click: emit('open-in-copilot-app'),
      },
      {
        label: tMenu('Open With…', 'Open &with…'),
        id: 'open-with-external-editor',
        accelerator: 'CmdOrCtrl+Shift+Alt+A',
        click: emit('open-with-external-editor'),
      },
      separator,
      {
        id: 'create-issue-in-repository-on-github',
        label: tMenu('Create Issue on GitHub', 'Create &issue on GitHub'),
        accelerator: 'CmdOrCtrl+I',
        click: emit('create-issue-in-repository-on-github'),
      },
      separator,
      {
        id: 'create-worktree',
        label: tMenu('New Worktree…', 'New work&tree…'),
        click: emit('create-worktree'),
        accelerator: 'CmdOrCtrl+Shift+W',
      },
      separator,
      {
        label: tMenu('Repository Settings…', 'Repository &settings…'),
        id: 'show-repository-settings',
        click: emit('show-repository-settings'),
      },
    ],
  })

  const branchSubmenu = [
    {
      label: tMenu('New Branch…', 'New &branch…'),
      id: 'create-branch',
      accelerator: 'CmdOrCtrl+Shift+N',
      click: emit('create-branch'),
    },
    {
      label: tMenu('Rename…', '&Rename…'),
      id: 'rename-branch',
      accelerator: 'CmdOrCtrl+Shift+R',
      click: emit('rename-branch'),
    },
    {
      label: tMenu('Delete…', '&Delete…'),
      id: 'delete-branch',
      accelerator: 'CmdOrCtrl+Shift+D',
      click: emit('delete-branch'),
    },
    separator,
    {
      label: tMenu('Discard All Changes…', 'Discard all changes…'),
      id: 'discard-all-changes',
      accelerator: 'CmdOrCtrl+Shift+Backspace',
      click: emit('discard-all-changes'),
    },
    {
      label: askForConfirmationWhenStashingAllChanges
        ? tMenu('Stash All Changes…', '&Stash all changes…')
        : tMenu('Stash All Changes', '&Stash all changes'),
      id: 'stash-all-changes',
      accelerator: 'CmdOrCtrl+Shift+S',
      click: emit('stash-all-changes'),
    },
    separator,
    {
      label:
        getCurrentLocale() === 'en'
          ? __DARWIN__
            ? `Update from ${contributionTargetDefaultBranch}`
            : `&Update from ${contributionTargetDefaultBranch}`
          : t('Update from {{branch}}', {
              branch: contributionTargetDefaultBranch,
            }),
      id: 'update-branch-with-contribution-target-branch',
      accelerator: 'CmdOrCtrl+Shift+U',
      click: emit('update-branch-with-contribution-target-branch'),
    },
    {
      label: tMenu('Compare to Branch', '&Compare to branch'),
      id: 'compare-to-branch',
      accelerator: 'CmdOrCtrl+Shift+B',
      click: emit('compare-to-branch'),
    },
    {
      label: tMenu('Merge into Current Branch…', '&Merge into current branch…'),
      id: 'merge-branch',
      accelerator: 'CmdOrCtrl+Shift+M',
      click: emit('merge-branch'),
    },
    {
      label: tMenu(
        'Squash and Merge into Current Branch…',
        'Squas&h and merge into current branch…'
      ),
      id: 'squash-and-merge-branch',
      accelerator: 'CmdOrCtrl+Shift+H',
      click: emit('squash-and-merge-branch'),
    },
    {
      label: tMenu('Rebase Current Branch…', 'R&ebase current branch…'),
      id: 'rebase-branch',
      accelerator: 'CmdOrCtrl+Shift+E',
      click: emit('rebase-branch'),
    },
    separator,
    {
      label: tMenu('Compare on GitHub', 'Compare on &GitHub'),
      id: 'compare-on-github',
      accelerator: 'CmdOrCtrl+Shift+C',
      click: emit('compare-on-github'),
    },
    {
      label: tMenu('View Branch on GitHub', 'View branch on GitHub'),
      id: 'branch-on-github',
      accelerator: 'CmdOrCtrl+Alt+B',
      click: emit('branch-on-github'),
    },
  ]

  branchSubmenu.push({
    label: tMenu('Preview Pull Request', 'Preview pull request'),
    id: 'preview-pull-request',
    accelerator: 'CmdOrCtrl+Alt+P',
    click: emit('preview-pull-request'),
  })

  branchSubmenu.push({
    label: pullRequestLabel,
    id: 'create-pull-request',
    accelerator: 'CmdOrCtrl+R',
    click: emit('open-pull-request'),
  })

  template.push({
    label: tMenu('Branch', '&Branch'),
    id: 'branch',
    submenu: branchSubmenu,
  })

  const windowSubmenu: Electron.MenuItemConstructorOptions[] = [
    { role: 'minimize', label: tMenu('Minimize', '&Minimize') },
    __DARWIN__
      ? { role: 'zoom', label: tMenu('Zoom', 'Zoom') }
      : {
          label: tMenu('Maximize', 'Ma&ximize'),
          click: (_, focusedWindow) => {
            if (focusedWindow instanceof BrowserWindow) {
              if (focusedWindow.isMaximized()) {
                focusedWindow.unmaximize()
              } else {
                focusedWindow.maximize()
              }
            }
          },
        },
    {
      label: tMenu('Close Window', '&Close window'),
      id: 'close-window',
      accelerator: 'CmdOrCtrl+W',
      click: (_, focusedWindow) => {
        const bw =
          focusedWindow instanceof BrowserWindow ? focusedWindow : undefined
        if (context?.onCloseWindow !== undefined) {
          context.onCloseWindow(bw)
        } else {
          bw?.close()
        }
      },
    },
  ]

  if (context !== undefined && context.openWindows.length > 0) {
    windowSubmenu.push(separator)
    for (const winEntry of context.openWindows) {
      windowSubmenu.push({
        label: winEntry.label,
        type: 'checkbox',
        checked: winEntry.focused,
        id: `window-${winEntry.id}`,
        click: () => context.onFocusWindow(winEntry.id),
      })
    }
  }

  if (__DARWIN__) {
    windowSubmenu.push(separator, { role: 'front' })
    template.push({
      role: 'window',
      label: t('Window'),
      submenu: windowSubmenu,
    })
  } else {
    template.push({
      label: tMenu('Window', '&Window'),
      submenu: windowSubmenu,
    })
  }

  const submitIssueItem: Electron.MenuItemConstructorOptions = {
    label: t(__DARWIN__ ? 'Report Issue…' : 'Report issue…'),
    click() {
      openInBrowser('https://github.com/HSSkyBoy/desktop/issues/new/choose')
    },
  }

  const contactSupportItem: Electron.MenuItemConstructorOptions = {
    label: t(
      __DARWIN__ ? 'Contact GitHub Support…' : '&Contact GitHub support…'
    ),
    click() {
      openInBrowser(
        `https://github.com/contact?from_desktop_app=1&app_version=${app.getVersion()}`
      )
    },
  }

  const showUserGuides: Electron.MenuItemConstructorOptions = {
    label: t('Show User Guides'),
    click() {
      openInBrowser(localizeGitHubDocsUrl('https://docs.github.com/en/desktop'))
    },
  }

  const showKeyboardShortcuts: Electron.MenuItemConstructorOptions = {
    label: t(
      __DARWIN__ ? 'Show Keyboard Shortcuts' : 'Show keyboard shortcuts'
    ),
    click() {
      openInBrowser(
        localizeGitHubDocsUrl(
          'https://docs.github.com/en/desktop/installing-and-configuring-github-desktop/overview/keyboard-shortcuts'
        )
      )
    },
  }

  const showLogsLabel = tMenu(
    __DARWIN__
      ? 'Show Logs in Finder'
      : __WIN32__
      ? 'Show Logs in Explorer'
      : 'Show Logs in your File Manager',
    __WIN32__ ? 'S&how logs in Explorer' : 'S&how logs in your File Manager'
  )

  const showLogsItem: Electron.MenuItemConstructorOptions = {
    label: showLogsLabel,
    click() {
      const logPath = getLogDirectoryPath()
      mkdir(logPath, { recursive: true })
        .then(() => UNSAFE_openDirectory(logPath))
        .catch(err => log.error('Failed opening logs directory', err))
    },
  }

  const helpItems = [
    submitIssueItem,
    contactSupportItem,
    showUserGuides,
    showKeyboardShortcuts,
    showLogsItem,
  ]

  helpItems.push(...buildTestMenu())

  if (__DARWIN__) {
    template.push({
      role: 'help',
      submenu: helpItems,
    })
  } else {
    template.push({
      label: tMenu('Help', '&Help'),
      submenu: [
        ...helpItems,
        separator,
        {
          label: tMenu('About GitHub Desktop', '&About GitHub Desktop'),
          click: emit('show-about'),
          id: 'about',
        },
      ],
    })
  }

  ensureItemIds(template)

  return template
}

function getPushLabel(
  isForcePushForCurrentRepository: boolean,
  askForConfirmationOnForcePush: boolean
): string {
  if (!isForcePushForCurrentRepository) {
    return tMenu('Push', 'P&ush')
  }

  if (askForConfirmationOnForcePush) {
    return tMenu('Force Push…', 'Force P&ush…')
  }

  return tMenu('Force Push', 'Force P&ush')
}

function getStashedChangesLabel(isStashedChangesVisible: boolean): string {
  if (isStashedChangesVisible) {
    return tMenu('Hide Stashed Changes', 'H&ide stashed changes')
  }

  return tMenu('Show Stashed Changes', 'Sho&w stashed changes')
}

type ClickHandler = (
  menuItem: Electron.MenuItem,
  browserWindow: Electron.BaseWindow | undefined,
  event: Electron.KeyboardEvent
) => void

/**
 * Utility function returning a Click event handler which, when invoked, emits
 * the provided menu event over IPC.
 */
export function emit(name: MenuEvent): ClickHandler {
  return (_, focusedWindow) => {
    // focusedWindow can be null if the menu item was clicked without the window
    // being in focus. A simple way to reproduce this is to click on a menu item
    // while in DevTools. Since Desktop only supports one window at a time we
    // can be fairly certain that the first BrowserWindow we find is the one we
    // want.
    const window =
      focusedWindow instanceof BrowserWindow
        ? focusedWindow
        : BrowserWindow.getAllWindows()[0]
    if (window !== undefined) {
      if (!window.isVisible()) {
        window.show()
      }
      ipcWebContents.send(window.webContents, 'menu-event', name)
    }
  }
}

/** The zoom steps that we support, these factors must sorted */
const ZoomInFactors = [0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2]
const ZoomOutFactors = ZoomInFactors.slice().reverse()

/**
 * Returns the element in the array that's closest to the value parameter. Note
 * that this function will throw if passed an empty array.
 */
function findClosestValue(arr: Array<number>, value: number) {
  return arr.reduce((previous, current) => {
    return Math.abs(current - value) < Math.abs(previous - value)
      ? current
      : previous
  })
}

/**
 * Figure out the next zoom level for the given direction and alert the renderer
 * about a change in zoom factor if necessary.
 */
function zoom(direction: ZoomDirection): ClickHandler {
  return (menuItem, window) => {
    if (!(window instanceof BrowserWindow)) {
      return
    }

    const { webContents } = window

    if (direction === ZoomDirection.Reset) {
      webContents.zoomFactor = 1
      ipcWebContents.send(webContents, 'zoom-factor-changed', 1)
    } else {
      const rawZoom = webContents.zoomFactor
      const zoomFactors =
        direction === ZoomDirection.In ? ZoomInFactors : ZoomOutFactors

      // So the values that we get from zoomFactor property are floating point
      // precision numbers from chromium, that don't always round nicely, so
      // we'll have to do a little trick to figure out which of our supported
      // zoom factors the value is referring to.
      const currentZoom = findClosestValue(zoomFactors, rawZoom)

      const nextZoomLevel = zoomFactors.find(f =>
        direction === ZoomDirection.In ? f > currentZoom : f < currentZoom
      )

      // If we couldn't find a zoom level (likely due to manual manipulation
      // of the zoom factor in devtools) we'll just snap to the closest valid
      // factor we've got.
      const newZoom = nextZoomLevel === undefined ? currentZoom : nextZoomLevel

      webContents.zoomFactor = newZoom
      ipcWebContents.send(webContents, 'zoom-factor-changed', newZoom)
    }
  }
}
