import * as React from 'react'
import { Dispatcher } from '../dispatcher'
import {
  SignInState,
  SignInStep,
  IEndpointEntryState,
  IAuthenticationState,
} from '../../lib/stores'
import { assertNever } from '../../lib/fatal-error'
import { Row } from '../lib/row'
import { TextBox } from '../lib/text-box'
import { Dialog, DialogError, DialogContent, DialogFooter } from '../dialog'

import { OkCancelButtonGroup } from '../dialog/ok-cancel-button-group'
import { Ref } from '../lib/ref'
import { PopupType } from '../../models/popup'
import { getHTMLURL } from '../../lib/api'
import {
  EnterpriseServerConfirmation,
  enterpriseServerConfirmationDescriptionId,
} from '../lib/enterprise-server-confirmation'
import { t, tNodes } from '../../lib/i18n'

interface ISignInProps {
  readonly dispatcher: Dispatcher
  readonly signInState: SignInState | null
  readonly onDismissed: () => void
}

interface ISignInState {
  readonly endpoint: string
}

const getSignInWithBrowserTitle = () =>
  __DARWIN__ ? t('Sign in Using Your Browser') : t('Sign in using your browser')

const getDefaultTitle = () => t('Sign in')

const renderBrowserSignInInfoContent = () => (
  <p>
    {t(
      "Your browser will redirect you back to GitHub Desktop once you've signed in. If your browser asks for your permission to launch GitHub Desktop, please allow it."
    )}
  </p>
)

export class SignIn extends React.Component<ISignInProps, ISignInState> {
  private readonly dialogRef = React.createRef<Dialog>()

  public constructor(props: ISignInProps) {
    super(props)

    this.state = {
      endpoint: '',
    }
  }

  public componentDidUpdate(prevProps: ISignInProps) {
    // Whenever the sign in step changes we replace the dialog contents which
    // means we need to re-focus the first suitable child element as it's
    // essentially a "new" dialog we're showing only the dialog component itself
    // doesn't know that.
    if (prevProps.signInState !== null && this.props.signInState !== null) {
      if (prevProps.signInState.kind !== this.props.signInState.kind) {
        this.dialogRef.current?.focusFirstSuitableChild()
      }
    }
  }

  public componentWillReceiveProps(nextProps: ISignInProps) {
    if (
      this.props.signInState?.kind !== SignInStep.Success &&
      nextProps.signInState?.kind === SignInStep.Success
    ) {
      // The result callback may already have closed this and its parent dialog.
      this.props.dispatcher.closePopup(PopupType.SignIn)
    }
  }

  private onSubmit = () => {
    const state = this.props.signInState

    if (!state) {
      return
    }

    const stepKind = state.kind

    switch (state.kind) {
      case SignInStep.EndpointEntry:
        this.props.dispatcher.setSignInEndpoint(this.state.endpoint)
        break
      case SignInStep.Authentication:
        this.props.dispatcher.requestBrowserAuthentication()
        break
      case SignInStep.Success:
        break
      default:
        assertNever(state, `Unknown sign in step ${stepKind}`)
    }
  }

  private onEndpointChanged = (endpoint: string) => {
    this.setState({ endpoint })
  }

  private renderFooter(): JSX.Element | null {
    const state = this.props.signInState

    if (!state || state.kind === SignInStep.Success) {
      return null
    }

    let disableSubmit = false

    let primaryButtonText: string
    const stepKind = state.kind
    const continueWithBrowserLabel = __DARWIN__
      ? t('Continue With Browser')
      : t('Continue with browser')

    switch (state.kind) {
      case SignInStep.EndpointEntry:
        disableSubmit = this.state.endpoint.length === 0
        primaryButtonText = t('Continue')
        break
      case SignInStep.Authentication:
        primaryButtonText = continueWithBrowserLabel
        break
      default:
        return assertNever(state, `Unknown sign in step ${stepKind}`)
    }

    return (
      <DialogFooter>
        <OkCancelButtonGroup
          okButtonText={primaryButtonText}
          okButtonDisabled={disableSubmit || state.loading}
          cancelButtonDisabled={false}
          onCancelButtonClick={this.onDismissed}
        />
      </DialogFooter>
    )
  }

  private renderEndpointEntryStep(state: IEndpointEntryState) {
    return (
      <DialogContent>
        <Row>
          <TextBox
            label={t('Enterprise address')}
            value={this.state.endpoint}
            onValueChanged={this.onEndpointChanged}
            placeholder="https://example.ghe.com"
          />
        </Row>
      </DialogContent>
    )
  }

  private renderAuthenticationStep(state: IAuthenticationState) {
    if (state.isUnrecognizedEnterpriseServer) {
      return (
        <DialogContent>
          <EnterpriseServerConfirmation endpoint={state.endpoint} />
          {renderBrowserSignInInfoContent()}
        </DialogContent>
      )
    }

    return (
      <DialogContent>
        {state.expectedLogin !== undefined && (
          <p>
            {tNodes(
              'Sign in as <login>{{login}}</login> on <host>{{host}}</host> to continue.',
              {
                login: text => <Ref>{text}</Ref>,
                host: text => <Ref>{text}</Ref>,
              },
              {
                login: state.expectedLogin,
                host: new URL(getHTMLURL(state.endpoint)).host,
              }
            )}
          </p>
        )}
        {renderBrowserSignInInfoContent()}
      </DialogContent>
    )
  }

  private renderStep(): JSX.Element | null {
    const state = this.props.signInState

    if (!state) {
      return null
    }

    const stepKind = state.kind

    switch (state.kind) {
      case SignInStep.EndpointEntry:
        return this.renderEndpointEntryStep(state)
      case SignInStep.Authentication:
        return this.renderAuthenticationStep(state)
      case SignInStep.Success:
        return null
      default:
        return assertNever(state, `Unknown sign in step ${stepKind}`)
    }
  }

  public render() {
    const state = this.props.signInState

    if (!state || state.kind === SignInStep.Success) {
      return null
    }

    const errors = state.error ? (
      <DialogError>{state.error.message}</DialogError>
    ) : null

    const title =
      state.kind === SignInStep.Authentication
        ? getSignInWithBrowserTitle()
        : getDefaultTitle()

    const confirmationDialogProps =
      state.kind === SignInStep.Authentication &&
      state.isUnrecognizedEnterpriseServer
        ? {
            role: 'alertdialog' as const,
            ariaDescribedBy: enterpriseServerConfirmationDescriptionId,
          }
        : {}

    return (
      <Dialog
        id="sign-in"
        title={title}
        disabled={false}
        onDismissed={this.onDismissed}
        onSubmit={this.onSubmit}
        loading={state.loading}
        ref={this.dialogRef}
        {...confirmationDialogProps}
      >
        {errors}
        {this.renderStep()}
        {this.renderFooter()}
      </Dialog>
    )
  }

  private onDismissed = () => {
    if (
      this.props.signInState === null ||
      this.props.signInState.kind === SignInStep.Success
    ) {
      return
    }
    this.props.dispatcher.resetSignInState()
    this.props.onDismissed()
  }
}
