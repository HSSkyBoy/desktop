import * as React from 'react'
import { Dispatcher } from '../dispatcher'
import { Branch } from '../../models/branch'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { Repository } from '../../models/repository'
import { Ref } from '../lib/ref'
import { OkCancelButtonGroup } from '../dialog/ok-cancel-button-group'
import { t, tNodes } from '../../lib/i18n'

interface IPushBranchCommitsProps {
  readonly dispatcher: Dispatcher
  readonly repository: Repository
  readonly branch: Branch
  readonly onConfirm: (repository: Repository, branch: Branch) => void
  readonly onDismissed: () => void

  /**
   * Used to show the number of commits a branch is ahead by.
   * If this value is undefined, component defaults to publish view.
   */
  readonly unPushedCommits?: number
}

interface IPushBranchCommitsState {
  /**
   * A value indicating whether we're currently working on publishing
   * or pushing the branch to the remote. This value is used to tell
   * the dialog to apply the loading and disabled state which adds a
   * spinner and disables form controls for the duration of the operation.
   */
  readonly isPushingOrPublishing: boolean
}

/**
 * Simple type guard which allows us to substitute the non-obvious
 * this.props.unPushedCommits === undefined checks with
 * renderPublishView(this.props.unPushedCommits).
 */
function renderPublishView(
  unPushedCommits: number | undefined
): unPushedCommits is undefined {
  return unPushedCommits === undefined
}

/**
 * This component gets shown if the user attempts to open a PR with
 * a) An un-published branch
 * b) A branch that is ahead of its base branch
 *
 * In both cases, this asks the user if they'd like to push/publish the branch.
 * If they confirm we push/publish then open the PR page on dotcom.
 */
export class PushBranchCommits extends React.Component<
  IPushBranchCommitsProps,
  IPushBranchCommitsState
> {
  public constructor(props: IPushBranchCommitsProps) {
    super(props)

    this.state = { isPushingOrPublishing: false }
  }

  public render() {
    return (
      <Dialog
        id="push-branch-commits"
        key="push-branch-commits"
        title={this.renderDialogTitle()}
        onDismissed={this.props.onDismissed}
        onSubmit={this.onSubmit}
        loading={this.state.isPushingOrPublishing}
        disabled={this.state.isPushingOrPublishing}
        role="alertdialog"
        ariaDescribedBy="push-branch-commits-title push-branch-commits-message"
      >
        {this.renderDialogContent()}

        <DialogFooter>{this.renderButtonGroup()}</DialogFooter>
      </Dialog>
    )
  }

  private renderDialogContent() {
    if (renderPublishView(this.props.unPushedCommits)) {
      return (
        <DialogContent>
          <p id="push-branch-commits-title">
            {t('Your branch must be published before opening a pull request.')}
          </p>
          <p id="push-branch-commits-message">
            {tNodes(
              'Would you like to publish <ref>{{branch}}</ref> now and open a pull request?',
              { ref: text => <Ref>{text}</Ref> },
              { branch: this.props.branch.name }
            )}
          </p>
        </DialogContent>
      )
    }

    const unPushedCommits = this.props.unPushedCommits

    return (
      <DialogContent>
        <p id="push-branch-commits-title">
          {t(
            unPushedCommits === 1
              ? "You have {{count}} local commit that hasn't been pushed to the remote yet."
              : "You have {{count}} local commits that haven't been pushed to the remote yet.",
            { count: unPushedCommits }
          )}
        </p>
        <p id="push-branch-commits-message">
          {tNodes(
            'Would you like to push your changes to <ref>{{branch}}</ref> before creating your pull request?',
            { ref: text => <Ref>{text}</Ref> },
            { branch: this.props.branch.name }
          )}
        </p>
      </DialogContent>
    )
  }

  private renderDialogTitle() {
    if (renderPublishView(this.props.unPushedCommits)) {
      return __DARWIN__ ? t('Publish Branch?') : t('Publish branch?')
    }

    return __DARWIN__ ? t('Push Local Changes?') : t('Push local changes?')
  }

  private renderButtonGroup() {
    if (renderPublishView(this.props.unPushedCommits)) {
      return (
        <OkCancelButtonGroup
          okButtonText={__DARWIN__ ? t('Publish Branch') : t('Publish branch')}
        />
      )
    }

    return (
      <OkCancelButtonGroup
        okButtonText={__DARWIN__ ? t('Push Commits') : t('Push commits')}
        cancelButtonText={
          __DARWIN__ ? t('Create Without Pushing') : t('Create without pushing')
        }
        onCancelButtonClick={this.onCreateWithoutPushButtonClick}
      />
    )
  }

  private onCreateWithoutPushButtonClick = (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault()
    this.props.onConfirm(this.props.repository, this.props.branch)
    this.props.onDismissed()
  }

  private onSubmit = async () => {
    const { repository, branch } = this.props

    this.setState({ isPushingOrPublishing: true })

    try {
      await this.props.dispatcher.push(repository)
    } finally {
      this.setState({ isPushingOrPublishing: false })
    }

    this.props.onConfirm(repository, branch)
    this.props.onDismissed()
  }
}
