export type SupportedLocale = 'en' | 'zh-CN' | 'zh-TW' | 'ja' | 'ko' | 'ru'

export type AppLanguagePreference = 'system' | SupportedLocale

export const SupportedLocales: ReadonlyArray<SupportedLocale> = [
  'en',
  'zh-CN',
  'zh-TW',
  'ja',
  'ko',
  'ru',
]

export const LanguageLabels: Readonly<Record<SupportedLocale, string>> = {
  en: 'English',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  ja: '日本語',
  ko: '한국어',
  ru: 'Русский',
}

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return (
    typeof value === 'string' &&
    (SupportedLocales as ReadonlyArray<string>).includes(value)
  )
}

export function isAppLanguagePreference(
  value: unknown
): value is AppLanguagePreference {
  return value === 'system' || isSupportedLocale(value)
}

/**
 * Resolve a raw BCP-47 locale string (e.g. from OS / Electron `app.getLocale()`)
 * to one of our 6 supported locales, falling back to `'en'`.
 */
export function resolveSystemLocale(
  rawLocale?: string | null
): SupportedLocale {
  const normalized = (rawLocale ?? '').trim().replace(/_/g, '-').toLowerCase()
  if (normalized.length === 0) {
    return 'en'
  }

  if (
    normalized === 'zh-tw' ||
    normalized === 'zh-hk' ||
    normalized === 'zh-mo' ||
    normalized.startsWith('zh-hant')
  ) {
    return 'zh-TW'
  }

  if (normalized === 'zh' || normalized.startsWith('zh-')) {
    return 'zh-CN'
  }

  const base = normalized.split('-')[0]
  if (base === 'ja') {
    return 'ja'
  }
  if (base === 'ko') {
    return 'ko'
  }
  if (base === 'ru') {
    return 'ru'
  }

  return 'en'
}

export function resolveLanguagePreference(
  preference: AppLanguagePreference,
  systemLocale?: string | null
): SupportedLocale {
  if (preference === 'system') {
    return resolveSystemLocale(systemLocale)
  }
  return preference
}
