/* eslint-disable no-sync */

import { app } from 'electron'
import * as Path from 'path'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import {
  type AppLanguagePreference,
  type SupportedLocale,
  initI18n,
  isAppLanguagePreference,
  resolveLanguagePreference,
} from '../lib/i18n'

const LanguagePreferenceFileName = 'language-preference.json'

function getLanguagePreferenceFilePath(): string {
  return Path.join(app.getPath('userData'), LanguagePreferenceFileName)
}

export function readLanguagePreferenceSync(): AppLanguagePreference {
  try {
    const filePath = getLanguagePreferenceFilePath()
    if (!existsSync(filePath)) {
      return 'system'
    }
    const raw = JSON.parse(readFileSync(filePath, 'utf8'))
    if (raw !== null && typeof raw === 'object' && 'language' in raw) {
      const value = (raw as { language: unknown }).language
      if (isAppLanguagePreference(value)) {
        return value
      }
    }
  } catch (e) {
    log.warn('Unable to read language preference file', e)
  }

  return 'system'
}

export function writeLanguagePreferenceSync(
  preference: AppLanguagePreference
): void {
  const filePath = getLanguagePreferenceFilePath()
  const dir = Path.dirname(filePath)
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }
  writeFileSync(
    filePath,
    JSON.stringify({ language: preference }, null, 2),
    'utf8'
  )
}

/**
 * Initialize i18n in the Electron main process before windows and native menus
 * are created, and export the resolved locale via environment variables so the
 * renderer process initializes with the exact same locale synchronously.
 */
export function initializeMainProcessI18n(): SupportedLocale {
  const preference = readLanguagePreferenceSync()
  const systemLocale = app.getLocale()
  const resolved = resolveLanguagePreference(preference, systemLocale)

  process.env.GITHUB_DESKTOP_LANGUAGE_PREFERENCE = preference
  process.env.GITHUB_DESKTOP_LANGUAGE = resolved
  initI18n(resolved)

  return resolved
}
