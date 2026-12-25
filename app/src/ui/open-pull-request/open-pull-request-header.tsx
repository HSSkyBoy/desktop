import * as React from 'react'
import { Branch } from '../../models/branch'
import { BranchSelect } from '../branches/branch-select'
import { DialogHeader } from '../dialog/header'
import { Ref } from '../lib/ref'
import { Repository } from '../../models/repository'
import { IChangesetData } from '../../lib/git'
import { t, tNodes } from '../../lib/i18n'

export const OpenPullRequestDialogId = 'Dialog_Open_Pull_Request'

interface IOpenPullRequestDialogHeaderProps {
  readonly repository: Repository

  /** The base branch of the pull request */
  readonly baseBranch: Branch | null

  /** The branch of the pull request */
  readonly currentBranch: Branch

  /**
   * See IBranchesState.defaultBranch
   */
  readonly defaultBranch: Branch | null

  /**
   * Branches in the repo with the repo's default remote
   *
   * We only want branches that are also on dotcom such that, when we ask a user
   * to create a pull request, the base branch also exists on dotcom.
   */
  readonly prBaseBranches: ReadonlyArray<Branch>

  /**
   * Recent branches with the repo's default remote
   *
   * We only want branches that are also on dotcom such that, when we ask a user
   * to create a pull request, the base branch also exists on dotcom.
   */
  readonly prRecentBaseBranches: ReadonlyArray<Branch>

  /** The count of commits of the pull request */
  readonly commitCount: number

  /** The changeset data associated with the selected commit */
  readonly changesetData: IChangesetData

  /** When the branch selection changes */
  readonly onBranchChange: (branch: Branch) => void

  /**
   * Event triggered when the dialog is dismissed by the user in the
   * ways described in the dismissable prop.
   */
  readonly onDismissed?: () => void
}

/**
 * A header component for the open pull request dialog. Made to house the
 * base branch dropdown and merge details common to all pull request views.
 */
export class OpenPullRequestDialogHeader extends React.Component<IOpenPullRequestDialogHeaderProps> {
  public constructor(props: IOpenPullRequestDialogHeaderProps) {
    super(props)
  }

  public render() {
    const title = __DARWIN__
      ? t('Open a Pull Request')
      : t('Open a pull request')
    const {
      baseBranch,
      currentBranch,
      changesetData,
      defaultBranch,
      prBaseBranches,
      prRecentBaseBranches,
      commitCount,
      onBranchChange,
      onDismissed,
    } = this.props
    const { linesAdded, linesDeleted } = changesetData
    const commits =
      commitCount === 1
        ? t('{{count}} commit', { count: commitCount })
        : t('{{count}} commits', { count: commitCount })

    const branchSelect = (
      <BranchSelect
        repository={this.props.repository}
        branch={baseBranch}
        defaultBranch={defaultBranch}
        currentBranch={currentBranch}
        allBranches={prBaseBranches}
        recentBranches={prRecentBaseBranches}
        onChange={onBranchChange}
        noBranchesMessage={
          <>
            <p>{t("Sorry, I can't find that remote branch.")}</p>
            <p>
              {t('You can only open pull requests against remote branches.')}
            </p>
          </>
        }
      />
    )

    return (
      <DialogHeader
        title={title}
        titleId={OpenPullRequestDialogId}
        onCloseButtonClick={onDismissed}
      >
        <div className="break"></div>
        <div className="base-branch-details">
          {tNodes(
            'Merge {{commits}} into <select></select> from <branch>{{branch}}</branch>.',
            {
              select: () => branchSelect,
              branch: text => <Ref>{text}</Ref>,
            },
            { commits, branch: currentBranch.name }
          )}
        </div>
        <div className="lines-added-deleted">
          <span className="sr-only">{t('Lines changed:')}</span>
          <span className="lines-added">
            {t('{{count}} added lines', { count: linesAdded })}
          </span>
          <span>, </span>
          <span className="lines-deleted">
            {t('{{count}} removed lines', { count: linesDeleted })}
          </span>
        </div>
      </DialogHeader>
    )
  }
}
