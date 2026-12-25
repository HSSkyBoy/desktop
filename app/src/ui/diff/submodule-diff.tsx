import React from 'react'
import { parseRepositoryIdentifier } from '../../lib/remote-parsing'
import { ISubmoduleDiff } from '../../models/diff'
import { LinkButton } from '../lib/link-button'
import { Octicon } from '../octicons'
import * as octicons from '../octicons/octicons.generated'
import { SuggestedAction } from '../suggested-actions'
import { Ref } from '../lib/ref'
import { CopyButton } from '../copy-button'
import { shortenSHA } from '../../models/commit'
import { t, tNodes } from '../../lib/i18n'

type SubmoduleItemIcon =
  | {
      readonly octicon: typeof octicons.info
      readonly className: 'info-icon'
    }
  | {
      readonly octicon: typeof octicons.diffModified
      readonly className: 'modified-icon'
    }
  | {
      readonly octicon: typeof octicons.diffAdded
      readonly className: 'added-icon'
    }
  | {
      readonly octicon: typeof octicons.diffRemoved
      readonly className: 'removed-icon'
    }
  | {
      readonly octicon: typeof octicons.fileDiff
      readonly className: 'untracked-icon'
    }

interface ISubmoduleDiffProps {
  readonly onOpenSubmodule?: (fullPath: string) => void
  readonly diff: ISubmoduleDiff

  /**
   * Whether the diff is readonly, e.g., displaying a historical diff, or the
   * diff's content can be committed, e.g., displaying a change in the working
   * directory.
   */
  readonly readOnly: boolean
}

export class SubmoduleDiff extends React.Component<ISubmoduleDiffProps> {
  public constructor(props: ISubmoduleDiffProps) {
    super(props)
  }

  public render() {
    return (
      <div className="changes-interstitial submodule-diff">
        <div className="content">
          <div className="interstitial-header">
            <div className="text">
              <h1>{t('Submodule changes')}</h1>
            </div>
          </div>
          {this.renderSubmoduleInfo()}
          {this.renderCommitChangeInfo()}
          {this.renderSubmodulesChangesInfo()}
          {this.renderOpenSubmoduleAction()}
        </div>
      </div>
    )
  }

  private renderSubmoduleInfo() {
    if (this.props.diff.url === null) {
      return null
    }

    const repoIdentifier = parseRepositoryIdentifier(this.props.diff.url)
    if (repoIdentifier === null) {
      return null
    }

    const hostname =
      repoIdentifier.hostname === 'github.com'
        ? ''
        : ` (${repoIdentifier.hostname})`

    const repoLabel = `${repoIdentifier.owner}/${repoIdentifier.name}${hostname}`

    return this.renderSubmoduleDiffItem(
      { octicon: octicons.info, className: 'info-icon' },
      <>
        {tNodes(
          'This is a submodule based on the repository <link>{{repo}}</link>.',
          {
            link: text => (
              <LinkButton
                uri={`https://${repoIdentifier.hostname}/${repoIdentifier.owner}/${repoIdentifier.name}`}
              >
                {text}
              </LinkButton>
            ),
          },
          { repo: repoLabel }
        )}
      </>
    )
  }

  private renderCommitChangeInfo() {
    const { diff, readOnly } = this.props
    const { oldSHA, newSHA } = diff

    const suffix = readOnly
      ? ''
      : ` ${t('This change can be committed to the parent repository.')}`

    if (oldSHA !== null && newSHA !== null) {
      return this.renderSubmoduleDiffItem(
        { octicon: octicons.diffModified, className: 'modified-icon' },
        <>
          {tNodes(
            'This submodule changed its commit from <old></old> to <new></new>.',
            {
              old: () => this.renderCommitSHA(oldSHA, 'previous'),
              new: () => this.renderCommitSHA(newSHA, 'new'),
            }
          )}
          {suffix}
        </>
      )
    } else if (oldSHA === null && newSHA !== null) {
      return this.renderSubmoduleDiffItem(
        { octicon: octicons.diffAdded, className: 'added-icon' },
        <>
          {tNodes(
            readOnly
              ? 'This submodule was added pointing at commit <sha></sha>.'
              : 'This submodule has been added pointing at commit <sha></sha>.',
            { sha: () => this.renderCommitSHA(newSHA) }
          )}
          {suffix}
        </>
      )
    } else if (oldSHA !== null && newSHA === null) {
      return this.renderSubmoduleDiffItem(
        { octicon: octicons.diffRemoved, className: 'removed-icon' },
        <>
          {tNodes(
            readOnly
              ? 'This submodule was removed while it was pointing at commit <sha></sha>.'
              : 'This submodule has been removed while it was pointing at commit <sha></sha>.',
            { sha: () => this.renderCommitSHA(oldSHA) }
          )}
          {suffix}
        </>
      )
    }

    return null
  }

  private renderCommitSHA(sha: string, which?: 'previous' | 'new') {
    const ariaLabel =
      which === 'previous'
        ? t('Copy the full previous SHA')
        : which === 'new'
        ? t('Copy the full new SHA')
        : t('Copy the full SHA')

    return (
      <>
        <Ref>{shortenSHA(sha)}</Ref>
        <CopyButton ariaLabel={ariaLabel} copyContent={sha} />
      </>
    )
  }

  private renderSubmodulesChangesInfo() {
    const { diff } = this.props

    if (!diff.status.untrackedChanges && !diff.status.modifiedChanges) {
      return null
    }

    const key =
      diff.status.untrackedChanges && diff.status.modifiedChanges
        ? 'This submodule has modified and untracked changes. Those changes must be committed inside of the submodule before they can be part of the parent repository.'
        : diff.status.untrackedChanges
        ? 'This submodule has untracked changes. Those changes must be committed inside of the submodule before they can be part of the parent repository.'
        : 'This submodule has modified changes. Those changes must be committed inside of the submodule before they can be part of the parent repository.'

    return this.renderSubmoduleDiffItem(
      { octicon: octicons.fileDiff, className: 'untracked-icon' },
      <>{t(key)}</>
    )
  }

  private renderSubmoduleDiffItem(
    icon: SubmoduleItemIcon,
    content: React.ReactElement
  ) {
    return (
      <div className="item">
        <Octicon symbol={icon.octicon} className={icon.className} />
        <div className="content">{content}</div>
      </div>
    )
  }

  private renderOpenSubmoduleAction() {
    // If no url is found for the submodule, it means it can't be opened
    // This happens if the user is looking at an old commit which references
    // a submodule that got later deleted.
    if (this.props.diff.url === null) {
      return null
    }

    return (
      <span>
        <SuggestedAction
          title={t('Open this submodule on GitHub Desktop')}
          description={t(
            'You can open this submodule on GitHub Desktop as a normal repository to manage and commit any changes in it.'
          )}
          buttonText={__DARWIN__ ? t('Open Repository') : t('Open repository')}
          type="primary"
          onClick={this.onOpenSubmoduleClick}
        />
      </span>
    )
  }

  private onOpenSubmoduleClick = () => {
    this.props.onOpenSubmodule?.(this.props.diff.fullPath)
  }
}
