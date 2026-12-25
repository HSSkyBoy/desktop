import * as React from 'react'
import { Octicon } from '../octicons'
import * as octicons from '../octicons/octicons.generated'
import { Banner } from './banner'
import { tNodes } from '../../lib/i18n'

export function BranchAlreadyUpToDate({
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
          '<our>{{ourBranch}}</our> is already up to date with <their>{{theirBranch}}</their>',
          {
            our: text => <strong>{text}</strong>,
            their: text => <strong>{text}</strong>,
          },
          { ourBranch, theirBranch }
        )}
      </span>
    ) : (
      <span>
        {tNodes(
          '<our>{{ourBranch}}</our> is already up to date',
          { our: text => <strong>{text}</strong> },
          { ourBranch }
        )}
      </span>
    )

  return (
    <Banner id="successful-merge" timeout={5000} onDismissed={onDismissed}>
      <div className="green-circle">
        <Octicon className="check-icon" symbol={octicons.check} />
      </div>
      <div className="banner-message">{message}</div>
    </Banner>
  )
}
