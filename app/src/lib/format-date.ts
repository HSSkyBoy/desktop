import { format, type Locale } from 'date-fns'
import { enUS, ja, ko, ru, zhCN, zhTW } from 'date-fns/locale'
import {
  getDateFormatPreference,
  getTimeFormatPreference,
} from '../models/formatting-preferences'
import { getCurrentLocale, t } from './i18n'

function getDateFnsLocale(): Locale {
  switch (getCurrentLocale()) {
    case 'zh-CN':
      return zhCN
    case 'zh-TW':
      return zhTW
    case 'ja':
      return ja
    case 'ko':
      return ko
    case 'ru':
      return ru
    case 'en':
      return enUS
  }
}

interface IFormatDateOptions {
  /** Whether to include the date portion. Defaults to true. */
  readonly date?: boolean
  /** Whether to include the time portion. Defaults to true. */
  readonly time?: boolean
}

/**
 * Format a date using the user's preferred date and time format patterns.
 *
 * By default both date and time are included. Pass `{ date: false }` or
 * `{ time: false }` to include only one.
 */
export function formatDate(
  value: Date,
  { date = true, time = true }: IFormatDateOptions = {}
): string {
  if (isNaN(value.valueOf())) {
    return t('Invalid date')
  }

  let formatString: string

  if (date && time) {
    formatString = `${getDateFormatPreference()} ${getTimeFormatPreference()}`
  } else if (date) {
    formatString = getDateFormatPreference()
  } else if (time) {
    formatString = getTimeFormatPreference()
  } else {
    // If neither date nor time is included, just return an empty string or
    // else date-fns will throw because it doesn't know what to do with the
    // format string
    return ''
  }

  try {
    return format(value, formatString, { locale: getDateFnsLocale() })
  } catch (e) {
    // In case the user has configured an invalid format pattern, we don't want
    // the app to crash, let's fall back to a default format and log the error
    // so we can investigate.
    log.error(`Error formatting date with format string "${formatString}"`, e)

    return value.toISOString()
  }
}
