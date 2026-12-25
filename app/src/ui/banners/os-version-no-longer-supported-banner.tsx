import * as React from 'react'
import { Octicon } from '../octicons'
import * as octicons from '../octicons/octicons.generated'
import { Banner } from './banner'
import { LinkButton } from '../lib/link-button'
import { setNumber } from '../../lib/local-storage'
import { localizeGitHubDocsUrl, t } from '../../lib/i18n'

export const UnsupportedOSBannerDismissedAtKey =
  'unsupported-os-banner-dismissed-at'

export class OSVersionNoLongerSupportedBanner extends React.Component<{
  onDismissed: () => void
}> {
  private onDismissed = () => {
    setNumber(UnsupportedOSBannerDismissedAtKey, Date.now())
    this.props.onDismissed()
  }

  public render() {
    return (
      <Banner
        id="os-not-supported-banner"
        dismissable={true}
        onDismissed={this.onDismissed}
      >
        <Octicon className="alert-icon" symbol={octicons.alert} />
        {t(
          'This operating system is no longer supported. Software updates have been disabled.'
        )}
        <LinkButton
          uri={localizeGitHubDocsUrl(
            'https://docs.github.com/en/desktop/installing-and-configuring-github-desktop/overview/supported-operating-systems'
          )}
        >
          {t('Support details')}
        </LinkButton>
      </Banner>
    )
  }
}
