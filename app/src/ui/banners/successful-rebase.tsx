import * as React from 'react'
import { SuccessBanner } from './success-banner'
import { tNodes } from '../../lib/i18n'

export function SuccessfulRebase({
  baseBranch,
  targetBranch,
  onDismissed,
}: {
  readonly baseBranch?: string
  readonly targetBranch: string
  readonly onDismissed: () => void
}) {
  const message =
    baseBranch !== undefined ? (
      <span>
        {tNodes(
          'Successfully rebased <target>{{targetBranch}}</target> onto <base>{{baseBranch}}</base>',
          {
            target: text => <strong>{text}</strong>,
            base: text => <strong>{text}</strong>,
          },
          { targetBranch, baseBranch }
        )}
      </span>
    ) : (
      <span>
        {tNodes(
          'Successfully rebased <target>{{targetBranch}}</target>',
          { target: text => <strong>{text}</strong> },
          { targetBranch }
        )}
      </span>
    )

  return (
    <SuccessBanner timeout={5000} onDismissed={onDismissed}>
      <div className="banner-message">{message}</div>
    </SuccessBanner>
  )
}
