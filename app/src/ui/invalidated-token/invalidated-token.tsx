import * as React from 'react'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { Dispatcher } from '../dispatcher'
import { OkCancelButtonGroup } from '../dialog/ok-cancel-button-group'
import { Account } from '../../models/account'
import { Ref } from '../lib/ref'
import { t, tNodes } from '../../lib/i18n'

interface IInvalidatedTokenProps {
  readonly dispatcher: Pick<Dispatcher, 'showAccountSignInDialog'>
  readonly account: Account
  readonly onDismissed: () => void
}

/**
 * Dialog that alerts user that their GitHub (Enterprise) account token is not
 * valid and they need to sign in again.
 */
export class InvalidatedToken extends React.Component<IInvalidatedTokenProps> {
  public render() {
    const { account } = this.props

    return (
      <Dialog
        id="invalidated-token"
        type="warning"
        title={t(
          __DARWIN__ ? 'Invalidated Account Token' : 'Invalidated account token'
        )}
        onSubmit={this.onSubmit}
        onDismissed={this.props.onDismissed}
      >
        <DialogContent>
          {tNodes(
            'Your account token is no longer valid and you have been signed out from your <login>{{login}}</login> account on <endpoint>{{endpoint}}</endpoint>. Do you want to sign in again?',
            {
              login: text => <Ref>{text}</Ref>,
              endpoint: text => <Ref>{text}</Ref>,
            },
            { login: account.login, endpoint: account.friendlyEndpoint }
          )}
        </DialogContent>
        <DialogFooter>
          <OkCancelButtonGroup
            okButtonText={t('Yes')}
            cancelButtonText={t('No')}
          />
        </DialogFooter>
      </Dialog>
    )
  }

  private onSubmit = () => {
    const { dispatcher, onDismissed, account } = this.props

    onDismissed()

    // Other accounts may still be signed in to the same endpoint, so sign
    // back in to this specific account rather than any account.
    dispatcher.showAccountSignInDialog(account.endpoint, account.login)
  }
}
