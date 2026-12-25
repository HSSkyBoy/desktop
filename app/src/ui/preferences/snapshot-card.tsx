import * as React from 'react'
import { getHTMLURL } from '../../lib/api'
import { lookupPreferredEmail } from '../../lib/email'
import type {
  CopilotQuotaSnapshots,
  ICopilotQuotaSnapshot,
} from '../../lib/stores/copilot-store'
import { isEnterpriseAccount, type Account } from '../../models/account'
import type { IAvatarUser } from '../../models/avatar'
import { Avatar } from '../lib/avatar'
import { Button } from '../lib/button'
import { TooltippedContent } from '../lib/tooltipped-content'
import { TooltipDirection } from '../lib/tooltip'
import { formatNumber } from '../../lib/format-number'
import { getNumberFormatPreference } from '../../models/formatting-preferences'
import { t } from '../../lib/i18n'

const snapshotDisplayNames: Record<string, string> = {
  chat: 'Chat messages',
  completions: 'Code completions',
  premium_interactions: 'Premium requests',
  session: 'Session limits',
  weekly: 'Weekly limits',
}

const tokenBasedSnapshotDisplayNames: Record<string, string> = {
  premium_interactions: 'AI credits',
}

const quotaKeys = ['chat', 'completions', 'premium_interactions']
const rateLimitKeys = ['session', 'weekly']

export interface ICategorizedSnapshot {
  readonly key: string
  readonly displayName: string
  readonly snapshot: ICopilotQuotaSnapshot
}

interface ISnapshotCardProps {
  readonly account: Account
  readonly snapshots: CopilotQuotaSnapshots | null
  readonly onConfigureModels?: (account: Account) => void
}

interface ISnapshotUsageItemProps {
  readonly item: ICategorizedSnapshot
  readonly tokenBasedBilling?: boolean
}

interface IQuotaProgressBarProps {
  readonly snapshot: ICopilotQuotaSnapshot
}

function getAccountAvatarUser(account: Account): IAvatarUser {
  return {
    name: account.name,
    email: lookupPreferredEmail(account),
    avatarURL: account.avatarURL,
    endpoint: account.endpoint,
  }
}

function hasTokenBasedBilling(snapshots: CopilotQuotaSnapshots): boolean {
  for (const snapshot of snapshots.values()) {
    if (snapshot.tokenBasedBilling) {
      return true
    }
  }

  return false
}

function getSnapshotDisplayName(
  key: string,
  tokenBasedBilling: boolean
): string {
  if (tokenBasedBilling) {
    const displayName = tokenBasedSnapshotDisplayNames[key]
    if (displayName !== undefined) {
      return displayName
    }
  }

  return snapshotDisplayNames[key] ?? key
}

function getUsedPercentage(snapshot: ICopilotQuotaSnapshot): number {
  if (snapshot.isUnlimitedEntitlement) {
    return 0
  }

  return Math.max(
    0,
    Math.min(100, Math.round(100 - snapshot.remainingPercentage))
  )
}

function formatAiCreditValue(credits: number): string {
  if (!Number.isFinite(credits) || credits <= 0) {
    return '0'
  }

  if (credits < 0.01) {
    return `<${formatNumber(0.01)}`
  }

  const maximumFractionDigits = credits >= 100 ? 0 : credits >= 10 ? 1 : 2

  return formatNumber(credits, {
    ...getNumberFormatPreference(),
    maximumFractionDigits,
  })
}

function formatUsedPercentage(snapshot: ICopilotQuotaSnapshot): string {
  return `${getUsedPercentage(snapshot)}%`
}

function formatUsageTooltip(
  snapshot: ICopilotQuotaSnapshot,
  displayName: string
): string | undefined {
  if (snapshot.isUnlimitedEntitlement || snapshot.entitlementRequests <= 0) {
    return undefined
  }

  if (displayName === 'AI credits') {
    return t('{{used}} / {{total}} AI credits used', {
      used: formatAiCreditValue(snapshot.usedRequests),
      total: formatAiCreditValue(snapshot.entitlementRequests),
    })
  }

  const formatRequests = (value: number) =>
    formatNumber(value, {
      ...getNumberFormatPreference(),
      maximumFractionDigits: 2,
    })

  return t('{{used}} / {{total}} {{name}} used', {
    used: formatRequests(snapshot.usedRequests),
    total: formatRequests(snapshot.entitlementRequests),
    name: t(displayName).toLocaleLowerCase(),
  })
}

function isFutureResetDate(resetDate: string | undefined): boolean {
  if (resetDate === undefined) {
    return false
  }

  return new Date(resetDate).getTime() > Date.now()
}

function formatResetText(resetDate: string): string | null {
  const millisecondsUntilReset = new Date(resetDate).getTime() - Date.now()
  if (!Number.isFinite(millisecondsUntilReset) || millisecondsUntilReset <= 0) {
    return null
  }

  const minutes = Math.ceil(millisecondsUntilReset / (60 * 1000))
  if (minutes < 60) {
    return minutes === 1
      ? t('resets in {{count}} minute', { count: minutes })
      : t('resets in {{count}} minutes', { count: minutes })
  }

  const hours = Math.ceil(minutes / 60)
  if (hours < 24) {
    return hours === 1
      ? t('resets in {{count}} hour', { count: hours })
      : t('resets in {{count}} hours', { count: hours })
  }

  const days = Math.ceil(hours / 24)
  return days === 1
    ? t('resets in {{count}} day', { count: days })
    : t('resets in {{count}} days', { count: days })
}

function isQuotaVisible(snapshot: ICopilotQuotaSnapshot): boolean {
  return snapshot.isUnlimitedEntitlement || snapshot.entitlementRequests > 0
}

function isRateLimitVisible(snapshot: ICopilotQuotaSnapshot): boolean {
  return !snapshot.isUnlimitedEntitlement && snapshot.remainingPercentage < 100
}

function getCategorizedSnapshot(
  key: string,
  snapshot: ICopilotQuotaSnapshot,
  tokenBasedBilling: boolean
): ICategorizedSnapshot {
  return {
    key,
    displayName: getSnapshotDisplayName(key, tokenBasedBilling),
    snapshot,
  }
}

export function getVisibleQuotaSnapshots(
  snapshots: CopilotQuotaSnapshots,
  tokenBasedBilling: boolean
): ReadonlyArray<ICategorizedSnapshot> {
  const visibleSnapshots = new Array<ICategorizedSnapshot>()
  const premiumInteractions = snapshots.get('premium_interactions')
  const hasActivePremiumInteractions =
    premiumInteractions !== undefined && isQuotaVisible(premiumInteractions)

  for (const key of quotaKeys) {
    const snapshot = snapshots.get(key)
    if (snapshot === undefined || !isQuotaVisible(snapshot)) {
      continue
    }

    if (tokenBasedBilling && key === 'chat' && hasActivePremiumInteractions) {
      continue
    }

    visibleSnapshots.push(
      getCategorizedSnapshot(key, snapshot, tokenBasedBilling)
    )
  }

  return visibleSnapshots
}

export function getVisibleRateLimitSnapshots(
  snapshots: CopilotQuotaSnapshots,
  tokenBasedBilling: boolean
): ReadonlyArray<ICategorizedSnapshot> {
  const visibleSnapshots = new Array<ICategorizedSnapshot>()

  for (const key of rateLimitKeys) {
    const snapshot = snapshots.get(key)
    if (snapshot !== undefined && isRateLimitVisible(snapshot)) {
      visibleSnapshots.push(
        getCategorizedSnapshot(key, snapshot, tokenBasedBilling)
      )
    }
  }

  return visibleSnapshots
}

function QuotaProgressBar({ snapshot }: IQuotaProgressBarProps) {
  const usedPercentage = getUsedPercentage(snapshot)
  const disabled = snapshot.isUnlimitedEntitlement

  return (
    <div
      className={`copilot-snapshot-progress${disabled ? ' disabled' : ''}`}
      role="progressbar"
      aria-valuenow={usedPercentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={disabled ? t('No usage limit') : undefined}
      aria-label={
        disabled
          ? t('No usage limit')
          : t('{{percent}}% quota used', { percent: usedPercentage })
      }
    >
      <div
        className="copilot-snapshot-progress-value"
        style={{ width: `${usedPercentage}%` }}
      />
    </div>
  )
}

function SnapshotUsageItem({
  item,
  tokenBasedBilling = false,
}: ISnapshotUsageItemProps) {
  const { snapshot, displayName } = item
  const usageLabel = snapshot.isUnlimitedEntitlement
    ? t('No usage limit')
    : formatUsedPercentage(snapshot)
  const usageTooltip = formatUsageTooltip(snapshot, displayName)
  const resetText =
    snapshot.resetDate !== undefined && isFutureResetDate(snapshot.resetDate)
      ? formatResetText(snapshot.resetDate)
      : null
  const showMonthlyResetFallback =
    item.key === 'premium_interactions' &&
    tokenBasedBilling &&
    !snapshot.isUnlimitedEntitlement &&
    resetText === null

  return (
    <div className="copilot-snapshot-item">
      <div className="copilot-snapshot-header">
        <span className="copilot-snapshot-title">
          <span className="copilot-snapshot-name">{t(displayName)}</span>
          {!snapshot.isUnlimitedEntitlement && resetText !== null ? (
            <span className="copilot-snapshot-reset">({resetText})</span>
          ) : showMonthlyResetFallback ? (
            <span className="copilot-snapshot-reset">
              ({t('resets monthly')})
            </span>
          ) : null}
        </span>
        <TooltippedContent
          tooltip={usageTooltip}
          direction={TooltipDirection.NORTH}
          className="copilot-snapshot-usage"
        >
          {usageLabel}
        </TooltippedContent>
      </div>
      <QuotaProgressBar snapshot={snapshot} />
    </div>
  )
}

export class SnapshotCard extends React.Component<ISnapshotCardProps> {
  public render() {
    const { account, snapshots, onConfigureModels } = this.props
    const avatarUser = getAccountAvatarUser(account)

    return (
      <div className="copilot-snapshot-card">
        <div className="copilot-snapshot-account">
          <div className="copilot-snapshot-account-identity">
            <Avatar
              accounts={[account]}
              user={avatarUser}
              size={34}
              tooltip={false}
            />
            <div className="copilot-snapshot-account-info">
              {isEnterpriseAccount(account) ? (
                <>
                  <div className="account-title">
                    {account.name === account.login
                      ? `@${account.login}`
                      : `@${account.login} (${account.name})`}
                  </div>
                  <div className="endpoint">{getHTMLURL(account.endpoint)}</div>
                </>
              ) : (
                <>
                  <div className="name">{account.name}</div>
                  <div className="login">@{account.login}</div>
                </>
              )}
            </div>
          </div>
          {onConfigureModels !== undefined && (
            <Button onClick={this.onConfigureModelsClick}>
              {t('Configure…')}
            </Button>
          )}
        </div>
        {snapshots === null
          ? renderLoadingSnapshots()
          : renderSnapshots(snapshots)}
      </div>
    )
  }

  private onConfigureModelsClick = () => {
    this.props.onConfigureModels?.(this.props.account)
  }
}

function renderLoadingSnapshots(): JSX.Element {
  return <p className="copilot-usage-empty">{t('Loading Copilot usage…')}</p>
}

function renderSnapshots(snapshots: CopilotQuotaSnapshots): JSX.Element {
  const tokenBasedBilling = hasTokenBasedBilling(snapshots)
  const rateLimits = getVisibleRateLimitSnapshots(snapshots, tokenBasedBilling)
  const quotas = getVisibleQuotaSnapshots(snapshots, tokenBasedBilling)

  if (rateLimits.length === 0 && quotas.length === 0) {
    return (
      <p className="copilot-usage-empty">
        {t('No Copilot usage data available yet.')}
      </p>
    )
  }

  return (
    <>
      {rateLimits.length > 0 && (
        <div className="copilot-snapshot-card-list">
          {rateLimits.map(item => (
            <SnapshotUsageItem key={item.key} item={item} />
          ))}
        </div>
      )}
      {quotas.length > 0 && (
        <div className="copilot-snapshot-card-list">
          {quotas.map(item => (
            <SnapshotUsageItem
              key={item.key}
              item={item}
              tokenBasedBilling={tokenBasedBilling}
            />
          ))}
        </div>
      )}
    </>
  )
}
