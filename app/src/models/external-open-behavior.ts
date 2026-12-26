import { getString, setString } from '../lib/local-storage'

export enum ExternalOpenBehavior {
  Ask = 'ask',
  CurrentWindow = 'current-window',
  NewWindow = 'new-window',
}

export const ExternalOpenBehaviorStorageKey = 'external-open-behavior'

export function isExternalOpenBehavior(
  value: unknown
): value is ExternalOpenBehavior {
  return (
    value === ExternalOpenBehavior.Ask ||
    value === ExternalOpenBehavior.CurrentWindow ||
    value === ExternalOpenBehavior.NewWindow
  )
}

export function getExternalOpenBehavior(): ExternalOpenBehavior {
  const raw = getString(ExternalOpenBehaviorStorageKey)
  return isExternalOpenBehavior(raw) ? raw : ExternalOpenBehavior.Ask
}

export function setExternalOpenBehavior(behavior: ExternalOpenBehavior): void {
  setString(ExternalOpenBehaviorStorageKey, behavior)
}
