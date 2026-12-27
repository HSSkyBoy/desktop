import {
  getBoolean,
  getNumber,
  setBoolean,
  setNumber,
} from '../../lib/local-storage'

/** Color palette applied on top of the active light or dark theme mode. */
export type ThemePalette =
  | 'default'
  | 'catppuccin'
  | 'nord'
  | 'tokyonight'
  | 'dracula'
  | 'gruvbox'
  | 'rosepine'
  | 'everforest'
  | 'solarized'
  | 'gemini'

/** Built-in interface font choices plus user-specified custom font family. */
export type AppFontFamily = 'system' | 'serif' | 'monospace' | 'custom'

export const themePaletteKey = 'themePalette'
export const fontFamilyKey = 'fontFamily'
export const customFontFamilyKey = 'customFontFamily'
export const fontSizeKey = 'fontSize'
export const showConventionalCommitBadgesKey = 'showConventionalCommitBadges'

export const defaultThemePalette: ThemePalette = 'default'
export const defaultFontFamily: AppFontFamily = 'system'
export const defaultFontSize = 12
export const defaultShowConventionalCommitBadges = true

export const themePalettes: ReadonlyArray<ThemePalette> = [
  'default',
  'catppuccin',
  'nord',
  'tokyonight',
  'dracula',
  'gruvbox',
  'rosepine',
  'everforest',
  'solarized',
  'gemini',
]

export const appFontFamilies: ReadonlyArray<AppFontFamily> = [
  'system',
  'serif',
  'monospace',
  'custom',
]

export const availableFontSizes: ReadonlyArray<number> = [
  11, 12, 13, 14, 15, 16, 18,
]

const emojiFallbackFonts =
  "'Apple Color Emoji', 'Segoe UI', 'Segoe UI Emoji', 'Segoe UI Symbol'"

const fontSizeBaselineVariables: ReadonlyArray<readonly [string, number]> = [
  ['--font-size-xs', 9],
  ['--font-size-sm', 11],
  ['--font-size', 12],
  ['--font-size-md', 14],
  ['--font-size-lg', 28],
  ['--font-size-xl', 32],
  ['--font-size-xxl', 42],
]

const controlHeightBaselineVariables: ReadonlyArray<readonly [string, number]> =
  [
    ['--button-height', 25],
    ['--text-field-height', 25],
    ['--tab-bar-height', 29],
  ]

/** Type guard for persisted or user-selected theme palette values. */
export function isThemePalette(value: unknown): value is ThemePalette {
  return (
    typeof value === 'string' &&
    (themePalettes as ReadonlyArray<string>).includes(value)
  )
}

/** Type guard for persisted or user-selected font family values. */
export function isAppFontFamily(value: unknown): value is AppFontFamily {
  return (
    value === 'system' ||
    value === 'serif' ||
    value === 'monospace' ||
    value === 'custom'
  )
}

/** Type guard checking whether a font size is in the supported list. */
export function isSupportedFontSize(value: unknown): value is number {
  return typeof value === 'number' && availableFontSizes.includes(value)
}

/** Normalize user-supplied font family input into a safe CSS font list. */
export function sanitizeCustomFontFamily(input: string): string {
  return input
    .replace(/[\r\n;:{}<>]/g, '')
    .split(',')
    .map(part =>
      part
        .trim()
        .replace(/^['"]+|['"]+$/g, '')
        .trim()
    )
    .filter(part => part.length > 0)
    .map(part => part.replace(/["'\\]/g, ''))
    .filter(part => part.length > 0)
    .map(part => (/^[a-zA-Z0-9-]+$/.test(part) ? part : `'${part}'`))
    .join(', ')
}

/** Build the CSS value for `--font-family-sans-serif`, or null for default. */
export function buildSansSerifFontStack(
  fontFamily: AppFontFamily,
  customFontFamily: string
): string | null {
  switch (fontFamily) {
    case 'system':
      return null
    case 'serif':
      return `Georgia, 'Times New Roman', serif, ${emojiFallbackFonts}`
    case 'monospace':
      return `SFMono-Regular, Consolas, Liberation Mono, Menlo, monospace, ${emojiFallbackFonts}`
    case 'custom': {
      const sanitized = sanitizeCustomFontFamily(customFontFamily)
      return sanitized.length > 0
        ? `${sanitized}, system-ui, sans-serif, ${emojiFallbackFonts}`
        : null
    }
  }
}

/** Compute scaled CSS font-size variable overrides, or null for default 12px. */
export function computeFontSizeVariables(
  fontSize: number
): Readonly<Record<string, string>> | null {
  const normalized = isSupportedFontSize(fontSize) ? fontSize : defaultFontSize
  if (normalized === defaultFontSize) {
    return null
  }

  const delta = normalized - defaultFontSize
  const overrides: Record<string, string> = {}
  for (const [variable, base] of fontSizeBaselineVariables) {
    const min = variable === '--font-size-xs' ? 9 : 10
    overrides[variable] = `${Math.max(min, base + delta)}px`
  }
  for (const [variable, base] of controlHeightBaselineVariables) {
    overrides[variable] = `${Math.max(
      base - 2,
      Math.round(base + delta * 1.5)
    )}px`
  }

  return overrides
}

/** Load the persisted theme palette, falling back to `default`. */
export function getPersistedThemePalette(): ThemePalette {
  const value = localStorage.getItem(themePaletteKey)
  return isThemePalette(value) ? value : defaultThemePalette
}

/** Persist the selected theme palette to localStorage. */
export function setPersistedThemePalette(palette: ThemePalette): void {
  localStorage.setItem(themePaletteKey, palette)
}

/** Load the persisted font family preference, falling back to `system`. */
export function getPersistedFontFamily(): AppFontFamily {
  const value = localStorage.getItem(fontFamilyKey)
  return isAppFontFamily(value) ? value : defaultFontFamily
}

/** Persist the selected font family preference to localStorage. */
export function setPersistedFontFamily(fontFamily: AppFontFamily): void {
  localStorage.setItem(fontFamilyKey, fontFamily)
}

/** Load the persisted custom font family string. */
export function getPersistedCustomFontFamily(): string {
  return localStorage.getItem(customFontFamilyKey) ?? ''
}

/** Persist the custom font family string to localStorage. */
export function setPersistedCustomFontFamily(customFontFamily: string): void {
  localStorage.setItem(customFontFamilyKey, customFontFamily)
}

/** Load the persisted interface font size, falling back to `defaultFontSize`. */
export function getPersistedFontSize(): number {
  const value = getNumber(fontSizeKey, defaultFontSize)
  return isSupportedFontSize(value) ? value : defaultFontSize
}

/** Persist the selected interface font size to localStorage. */
export function setPersistedFontSize(fontSize: number): void {
  const normalized = isSupportedFontSize(fontSize) ? fontSize : defaultFontSize
  setNumber(fontSizeKey, normalized)
}

/** Load whether Conventional Commits badges should be shown, defaulting to true. */
export function getPersistedShowConventionalCommitBadges(): boolean {
  return getBoolean(
    showConventionalCommitBadgesKey,
    defaultShowConventionalCommitBadges
  )
}

/** Persist whether Conventional Commits badges should be shown. */
export function setPersistedShowConventionalCommitBadges(show: boolean): void {
  setBoolean(showConventionalCommitBadgesKey, show)
}

/** Apply font family and font size CSS variable overrides on `document.documentElement`. */
export function applyTypographyPreferences(
  fontFamily: AppFontFamily,
  customFontFamily: string,
  fontSize: number
): void {
  const rootStyle = document.documentElement.style
  const sansStack = buildSansSerifFontStack(fontFamily, customFontFamily)

  if (sansStack === null) {
    rootStyle.removeProperty('--font-family-sans-serif')
  } else {
    rootStyle.setProperty('--font-family-sans-serif', sansStack)
  }

  const sizeOverrides = computeFontSizeVariables(fontSize)
  for (const [variable] of [
    ...fontSizeBaselineVariables,
    ...controlHeightBaselineVariables,
  ]) {
    const override = sizeOverrides?.[variable]
    if (override === undefined) {
      rootStyle.removeProperty(variable)
    } else {
      rootStyle.setProperty(variable, override)
    }
  }
}
