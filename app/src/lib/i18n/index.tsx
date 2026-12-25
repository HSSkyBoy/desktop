import * as React from 'react'
import i18next, { type TOptions } from 'i18next'
import {
  type AppLanguagePreference,
  type SupportedLocale,
  isAppLanguagePreference,
  isSupportedLocale,
  resolveLanguagePreference,
} from './types'

import zhCN from './locales/zh-CN.json'
import zhTW from './locales/zh-TW.json'
import ja from './locales/ja.json'
import ko from './locales/ko.json'
import ru from './locales/ru.json'

export * from './types'

export const LanguagePreferenceStorageKey = 'app-language-preference'

const isTestEnvironment =
  typeof process !== 'undefined' &&
  (process.env.TEST_ENV === '1' || process.env.NODE_ENV === 'test')

function detectInitialLocale(): SupportedLocale {
  if (isTestEnvironment) {
    return 'en'
  }

  // Prefer the exact locale resolved by the Electron main process at startup
  // so main-process menus and renderer UI always stay in lockstep.
  const envLocale =
    typeof process !== 'undefined'
      ? process.env.GITHUB_DESKTOP_LANGUAGE
      : undefined
  if (isSupportedLocale(envLocale)) {
    return envLocale
  }

  const pref = getStoredLanguagePreference()
  const systemLocale =
    typeof Intl !== 'undefined'
      ? Intl.NumberFormat().resolvedOptions().locale
      : 'en'
  return resolveLanguagePreference(pref, systemLocale)
}

export function getStoredLanguagePreference(): AppLanguagePreference {
  const envPref =
    typeof process !== 'undefined'
      ? process.env.GITHUB_DESKTOP_LANGUAGE_PREFERENCE
      : undefined
  if (isAppLanguagePreference(envPref)) {
    return envPref
  }

  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(LanguagePreferenceStorageKey)
      if (isAppLanguagePreference(stored)) {
        return stored
      }
    }
  } catch {
    // Ignore storage access errors in non-browser contexts
  }

  return 'system'
}

export function setStoredLanguagePreference(
  preference: AppLanguagePreference
): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LanguagePreferenceStorageKey, preference)
    }
  } catch {
    // Ignore storage access errors
  }
}

let currentLocale: SupportedLocale = detectInitialLocale()

i18next.init({
  lng: currentLocale,
  fallbackLng: 'en',
  keySeparator: false,
  nsSeparator: false,
  returnEmptyString: false,
  interpolation: {
    escapeValue: false,
  },
  resources: {
    en: { translation: {} },
    'zh-CN': { translation: zhCN },
    'zh-TW': { translation: zhTW },
    ja: { translation: ja },
    ko: { translation: ko },
    ru: { translation: ru },
  },
})

export function initI18n(locale: SupportedLocale): void {
  currentLocale = isTestEnvironment ? 'en' : locale
  void i18next.changeLanguage(currentLocale)
}

export function getCurrentLocale(): SupportedLocale {
  return currentLocale
}

export function getIntlLocale(): string {
  switch (currentLocale) {
    case 'zh-CN':
      return 'zh-CN'
    case 'zh-TW':
      return 'zh-TW'
    case 'ja':
      return 'ja-JP'
    case 'ko':
      return 'ko-KR'
    case 'ru':
      return 'ru-RU'
    case 'en':
      return 'en-US'
  }
}

export function getDocsLanguageCode(): 'en' | 'zh' | 'ja' | 'ko' | 'ru' {
  switch (currentLocale) {
    case 'zh-CN':
    case 'zh-TW':
      return 'zh'
    case 'ja':
      return 'ja'
    case 'ko':
      return 'ko'
    case 'ru':
      return 'ru'
    case 'en':
      return 'en'
  }
}

/**
 * Rewrite an official `docs.github.com/en/...` URL to match the active locale.
 */
export function localizeGitHubDocsUrl(url: string): string {
  const lang = getDocsLanguageCode()
  if (lang === 'en') {
    return url
  }
  return url.replace(
    /^https:\/\/docs\.github\.com\/en(\/|$)/,
    `https://docs.github.com/${lang}$1`
  )
}

export type TranslationValues = Readonly<
  Record<string, string | number | boolean | null | undefined>
>

/**
 * Translate a string using English source text as the key.
 */
export function t(key: string, options?: TranslationValues): string {
  return String(
    i18next.t(key, {
      defaultValue: key,
      ...(options as TOptions | undefined),
    })
  )
}

/**
 * Translate a template containing named inline component tags such as
 * `"Learn more about <link>remote repositories</link>."` into React nodes,
 * allowing translators to freely reorder clauses across languages.
 */
export function tNodes(
  key: string,
  components: Readonly<Record<string, (text: string) => React.ReactNode>>,
  values?: TranslationValues
): React.ReactNode {
  const translated = t(key, values)
  const tagRegex = /<([a-zA-Z0-9_-]+)>([\s\S]*?)<\/\1>/g
  const result: Array<React.ReactNode> = []
  let lastIndex = 0
  let match: RegExpExecArray | null = null
  let partIndex = 0

  while ((match = tagRegex.exec(translated)) !== null) {
    if (match.index > lastIndex) {
      result.push(translated.slice(lastIndex, match.index))
    }
    const [, tagName, innerText] = match
    const renderer = components[tagName]
    result.push(
      renderer !== undefined ? (
        <React.Fragment key={partIndex++}>{renderer(innerText)}</React.Fragment>
      ) : (
        innerText
      )
    )
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < translated.length) {
    result.push(translated.slice(lastIndex))
  }

  return result.length === 1 ? result[0] : result
}
