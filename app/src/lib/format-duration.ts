import { t } from './i18n'

type TimeUnitDescriptor = {
  shortUnit: string
  longUnit: 'day' | 'hour' | 'minute' | 'second'
  ms: number
}

const units: TimeUnitDescriptor[] = [
  { shortUnit: 'd', longUnit: 'day', ms: 86400000 },
  { shortUnit: 'h', longUnit: 'hour', ms: 3600000 },
  { shortUnit: 'm', longUnit: 'minute', ms: 60000 },
  { shortUnit: 's', longUnit: 'second', ms: 1000 },
]

/**
 * Creates a narrow style precise duration format used for displaying things
 * like check run durations that typically only last for a few minutes.
 *
 * Example: formatPreciseDuration(3670000) -> "1h 1m 10s"
 *
 * @param ms The duration in milliseconds
 */
export const formatPreciseDuration = (ms: number) => {
  const parts = new Array<string>()
  ms = Math.abs(ms)

  for (const unit of units) {
    if (parts.length > 0 || ms >= unit.ms || unit.shortUnit === 's') {
      const qty = Math.floor(ms / unit.ms)
      ms -= qty * unit.ms
      parts.push(`${qty}${unit.shortUnit}`)
    }
  }

  return parts.join(' ')
}

function formatLongUnit(
  unit: TimeUnitDescriptor['longUnit'],
  qty: number
): string {
  switch (unit) {
    case 'day':
      return qty === 1 ? t('1 day') : t('{{count}} days', { count: qty })
    case 'hour':
      return qty === 1 ? t('1 hour') : t('{{count}} hours', { count: qty })
    case 'minute':
      return qty === 1 ? t('1 minute') : t('{{count}} minutes', { count: qty })
    case 'second':
      return qty === 1 ? t('1 second') : t('{{count}} seconds', { count: qty })
  }
}

/**
 * Creates a long style precise duration format used for displaying things
 * like check run durations that typically only last for a few minutes.
 *
 * Example: formatLongPreciseDuration(3670000) -> "1 hour 1 minute 10 seconds"
 *
 * @param ms The duration in milliseconds
 */
export const formatLongPreciseDuration = (ms: number) => {
  const parts = new Array<string>()
  ms = Math.abs(ms)

  for (const unit of units) {
    if (parts.length > 0 || ms >= unit.ms || unit.shortUnit === 's') {
      const qty = Math.floor(ms / unit.ms)
      ms -= qty * unit.ms
      parts.push(formatLongUnit(unit.longUnit, qty))
    }
  }

  return parts.join(' ')
}
