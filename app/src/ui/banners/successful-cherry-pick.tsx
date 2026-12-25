import * as React from 'react'
import { SuccessBanner } from './success-banner'
import { tNodes } from '../../lib/i18n'

interface ISuccessfulCherryPickBannerProps {
  readonly targetBranchName: string
  readonly countCherryPicked: number
  readonly onDismissed: () => void
  readonly onUndo: () => void
}

export class SuccessfulCherryPick extends React.Component<
  ISuccessfulCherryPickBannerProps,
  {}
> {
  public render() {
    const { countCherryPicked, onDismissed, onUndo, targetBranchName } =
      this.props

    return (
      <SuccessBanner timeout={15000} onDismissed={onDismissed} onUndo={onUndo}>
        <span>
          {tNodes(
            countCherryPicked === 1
              ? 'Successfully copied {{count}} commit to <strong>{{branch}}</strong>.'
              : 'Successfully copied {{count}} commits to <strong>{{branch}}</strong>.',
            { strong: text => <strong>{text}</strong> },
            { count: countCherryPicked, branch: targetBranchName }
          )}
        </span>
      </SuccessBanner>
    )
  }
}
