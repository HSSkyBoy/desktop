import * as React from 'react'
import { DialogContent } from '../dialog'
import { Checkbox, CheckboxValue } from '../lib/checkbox'
import { LinkButton } from '../lib/link-button'
import {
  getNotificationSettingsUrl,
  supportsNotifications,
  supportsNotificationsPermissionRequest,
} from 'desktop-notifications'
import {
  getNotificationsPermission,
  openNotificationSettings,
  requestNotificationsPermission,
} from '../main-process-proxy'
import { t, tNodes } from '../../lib/i18n'

interface INotificationPreferencesProps {
  readonly notificationsEnabled: boolean
  readonly onNotificationsEnabledChanged: (checked: boolean) => void
}

interface INotificationPreferencesState {
  readonly suggestGrantNotificationPermission: boolean
  readonly warnNotificationsDenied: boolean
  readonly suggestConfigureNotifications: boolean
}

export class Notifications extends React.Component<
  INotificationPreferencesProps,
  INotificationPreferencesState
> {
  public constructor(props: INotificationPreferencesProps) {
    super(props)

    this.state = {
      suggestGrantNotificationPermission: false,
      warnNotificationsDenied: false,
      suggestConfigureNotifications: false,
    }
  }

  public componentDidMount() {
    this.updateNotificationsState()
  }

  private onNotificationsEnabledChanged = (
    event: React.FormEvent<HTMLInputElement>
  ) => {
    this.props.onNotificationsEnabledChanged(event.currentTarget.checked)
  }

  public render() {
    return (
      <DialogContent>
        <div className="advanced-section">
          <h2>{t('Notifications')}</h2>
          <Checkbox
            label={t('Enable notifications')}
            value={
              this.props.notificationsEnabled
                ? CheckboxValue.On
                : CheckboxValue.Off
            }
            onChange={this.onNotificationsEnabledChanged}
          />
          <p className="settings-description">
            {t(
              'Allows the display of notifications when high-signal events take place in the current repository.'
            )}
            {this.renderNotificationHint()}
          </p>
        </div>
      </DialogContent>
    )
  }

  private onGrantNotificationPermission = async () => {
    await requestNotificationsPermission()
    this.updateNotificationsState()
  }

  private async updateNotificationsState() {
    const notificationsPermission = await getNotificationsPermission()
    this.setState({
      suggestGrantNotificationPermission:
        supportsNotificationsPermissionRequest() &&
        notificationsPermission === 'default',
      warnNotificationsDenied: notificationsPermission === 'denied',
      suggestConfigureNotifications: notificationsPermission === 'granted',
    })
  }

  private renderNotificationHint() {
    // No need to bother the user if their environment doesn't support our
    // notifications or if they've been explicitly disabled.
    if (!supportsNotifications() || !this.props.notificationsEnabled) {
      return null
    }

    const {
      suggestGrantNotificationPermission,
      warnNotificationsDenied,
      suggestConfigureNotifications,
    } = this.state

    if (suggestGrantNotificationPermission) {
      return (
        <>
          {' '}
          {tNodes(
            'You need to <link>grant permission</link> to display these notifications from GitHub Desktop.',
            {
              link: text => (
                <LinkButton onClick={this.onGrantNotificationPermission}>
                  {text}
                </LinkButton>
              ),
            }
          )}
        </>
      )
    }

    const notificationSettingsURL = getNotificationSettingsUrl()

    if (notificationSettingsURL === null) {
      return null
    }

    if (warnNotificationsDenied) {
      return (
        <div className="setting-hint-warning">
          <span className="warning-icon">⚠️</span>{' '}
          {tNodes(
            'GitHub Desktop has no permission to display notifications. Please, enable them in the <link>Notifications Settings</link>.',
            {
              link: text => (
                <LinkButton onClick={openNotificationSettings}>
                  {text}
                </LinkButton>
              ),
            }
          )}
        </div>
      )
    }

    const key = suggestConfigureNotifications
      ? 'Make sure notifications are properly configured for GitHub Desktop in the <link>Notifications Settings</link>.'
      : 'Make sure notifications are enabled for GitHub Desktop in the <link>Notifications Settings</link>.'

    return (
      <>
        {' '}
        {tNodes(key, {
          link: text => (
            <LinkButton onClick={openNotificationSettings}>{text}</LinkButton>
          ),
        })}
      </>
    )
  }
}
