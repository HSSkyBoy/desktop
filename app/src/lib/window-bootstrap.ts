export interface IWindowBootstrapOptions {
  /** Locale country code passed from main process to avoid an IPC round trip. */
  readonly localeCountryCode: string
  /**
   * Initial repository id to select on startup:
   * - `undefined`: restore `last-selected-repository-id` (normal initial launch)
   * - `null`: intentionally blank window (e.g. File -> New Window)
   * - `number`: open that specific repository id
   */
  readonly initialRepositoryId?: number | null
  /** Open the repository switcher dropdown once initial state finishes loading. */
  readonly openRepositoryListOnLoad: boolean
  /** Whether this window starts as the primary background-task coordinator. */
  readonly isCoordinator: boolean
}

export function encodeWindowBootstrapHash(
  options: IWindowBootstrapOptions
): string {
  const params = new URLSearchParams()
  params.set('lc', options.localeCountryCode)

  if (options.initialRepositoryId === null) {
    params.set('repoId', 'none')
  } else if (options.initialRepositoryId !== undefined) {
    params.set('repoId', String(options.initialRepositoryId))
  }

  if (options.openRepositoryListOnLoad) {
    params.set('openRepoList', '1')
  }

  params.set('coordinator', options.isCoordinator ? '1' : '0')
  return `#${params.toString()}`
}

export function parseWindowBootstrapHash(
  hash: string
): IWindowBootstrapOptions {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  const params = new URLSearchParams(raw)

  const localeCountryCode = params.get('lc') ?? ''
  const repoIdParam = params.get('repoId')
  let initialRepositoryId: number | null | undefined = undefined
  if (repoIdParam === 'none') {
    initialRepositoryId = null
  } else if (repoIdParam !== null) {
    const parsed = Number(repoIdParam)
    if (Number.isInteger(parsed) && parsed > 0) {
      initialRepositoryId = parsed
    }
  }

  const openRepositoryListOnLoad = params.get('openRepoList') === '1'
  const coordinatorParam = params.get('coordinator')
  // Default to true when missing (e.g., unit tests or legacy loads).
  const isCoordinator = coordinatorParam === null || coordinatorParam === '1'

  return {
    localeCountryCode,
    initialRepositoryId,
    openRepositoryListOnLoad,
    isCoordinator,
  }
}
