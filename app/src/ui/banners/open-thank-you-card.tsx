import * as React from 'react'
import { LinkButton } from '../lib/link-button'
import { RichText } from '../lib/rich-text'
import { Banner } from './banner'
import { Emoji } from '../../lib/emoji'
import { tNodes } from '../../lib/i18n'

interface IOpenThankYouCardProps {
  readonly emoji: Map<string, Emoji>
  readonly onDismissed: () => void
  readonly onOpenCard: () => void
  readonly onThrowCardAway: () => void
}

/**
 * A component which tells the user that there is a thank you card for them.
 */
export class OpenThankYouCard extends React.Component<
  IOpenThankYouCardProps,
  {}
> {
  public render() {
    return (
      <Banner id="open-thank-you-card" onDismissed={this.props.onDismissed}>
        <form onSubmit={this.props.onOpenCard}>
          {tNodes(
            'The Desktop team would like to thank you for your contributions. <open>Open Your Card</open> <tada></tada> or <throw>Throw It Away</throw> <sob></sob>',
            {
              open: text => (
                <LinkButton onClick={this.props.onOpenCard}>{text}</LinkButton>
              ),
              tada: () => (
                <RichText
                  className="thank-you-banner-emoji"
                  text={':tada:'}
                  emoji={this.props.emoji}
                  renderUrlsAsLinks={true}
                />
              ),
              throw: text => (
                <LinkButton onClick={this.onThrowCardAway}>{text}</LinkButton>
              ),
              sob: () => (
                <RichText
                  className="thank-you-banner-emoji"
                  text={':sob:'}
                  emoji={this.props.emoji}
                  renderUrlsAsLinks={true}
                />
              ),
            }
          )}
        </form>
      </Banner>
    )
  }

  private onThrowCardAway = () => {
    this.props.onDismissed()
    this.props.onThrowCardAway()
  }
}
