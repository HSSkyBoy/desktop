import * as React from 'react'
import { SuccessBanner } from './success-banner'
import { tNodes } from '../../lib/i18n'

export function SuccessfulMerge({
  ourBranch,
  theirBranch,
  onDismissed,
}: {
  readonly ourBranch: string
  readonly theirBranch?: string
  readonly onDismissed: () => void
}) {
  const message =
    theirBranch !== undefined ? (
      <span>
        {tNodes(
          'Successfully merged <their>{{theirBranch}}</their> into <our>{{ourBranch}}</our>',
          {
            their: text => <strong>{text}</strong>,
            our: text => <strong>{text}</strong>,
          },
          { theirBranch, ourBranch }
        )}
      </span>
    ) : (
      <span>
        {tNodes(
          'Successfully merged into <our>{{ourBranch}}</our>',
          { our: text => <strong>{text}</strong> },
          { ourBranch }
        )}
      </span>
    )

  return (
    <SuccessBanner timeout={5000} onDismissed={onDismissed}>
      <div className="banner-message">{message}</div>
    </SuccessBanner>
  )
}
