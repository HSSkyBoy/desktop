import * as React from 'react'
import { SuccessBanner } from './success-banner'
import { tNodes } from '../../lib/i18n'

interface ICherryPickUndoneBannerProps {
  readonly targetBranchName: string
  readonly countCherryPicked: number
  readonly onDismissed: () => void
}

export class CherryPickUndone extends React.Component<
  ICherryPickUndoneBannerProps,
  {}
> {
  public render() {
    const { countCherryPicked, targetBranchName, onDismissed } = this.props
    return (
      <SuccessBanner timeout={5000} onDismissed={onDismissed}>
        {tNodes(
          countCherryPicked === 1
            ? 'Cherry-pick undone. Successfully removed the {{count}} copied commit from <strong>{{branch}}</strong>.'
            : 'Cherry-pick undone. Successfully removed the {{count}} copied commits from <strong>{{branch}}</strong>.',
          { strong: text => <strong>{text}</strong> },
          { count: countCherryPicked, branch: targetBranchName }
        )}
      </SuccessBanner>
    )
  }
}
