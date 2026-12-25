import * as React from 'react'
import { Branch, BranchType } from '../../models/branch'

import { Row } from './row'
import { Octicon } from '../octicons'
import * as octicons from '../octicons/octicons.generated'
import { Ref } from './ref'
import { tNodes } from '../../lib/i18n'

export function renderBranchHasRemoteWarning(branch: Branch) {
  if (branch.upstream != null) {
    return (
      <Row className="warning-helper-text">
        <Octicon symbol={octicons.alert} />
        <p>
          {tNodes(
            'This branch is tracking <ref>{{upstream}}</ref> and renaming this branch will not change the branch name on the remote.',
            { ref: text => <Ref>{text}</Ref> },
            { upstream: branch.upstream }
          )}
        </p>
      </Row>
    )
  } else {
    return null
  }
}

export function renderBranchNameExistsOnRemoteWarning(
  sanitizedName: string,
  branches: ReadonlyArray<Branch>
) {
  const alreadyExistsOnRemote =
    branches.findIndex(
      b => b.nameWithoutRemote === sanitizedName && b.type === BranchType.Remote
    ) > -1

  if (alreadyExistsOnRemote === false) {
    return null
  }

  return (
    <Row className="warning-helper-text">
      <Octicon symbol={octicons.alert} />
      <p>
        {tNodes(
          'A branch named <ref>{{branch}}</ref> already exists on the remote.',
          { ref: text => <Ref>{text}</Ref> },
          { branch: sanitizedName }
        )}
      </p>
    </Row>
  )
}
