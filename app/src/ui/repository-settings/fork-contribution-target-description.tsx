import * as React from 'react'
import { ForkContributionTarget } from '../../models/workflow-preferences'
import { RepositoryWithForkedGitHubRepository } from '../../models/repository'
import { tNodes } from '../../lib/i18n'

interface IForkSettingsDescription {
  readonly repository: RepositoryWithForkedGitHubRepository
  readonly forkContributionTarget: ForkContributionTarget
}

export function ForkSettingsDescription(props: IForkSettingsDescription) {
  // We can't use the getNonForkGitHubRepository() helper since we need to calculate
  // the value based on the temporary form state.
  const targetRepository =
    props.forkContributionTarget === ForkContributionTarget.Self
      ? props.repository.gitHubRepository
      : props.repository.gitHubRepository.parent

  return (
    <ul className="fork-settings-description">
      <li>
        {tNodes(
          'Pull requests targeting <strong>{{repo}}</strong> will be shown in the pull request list.',
          { strong: text => <strong>{text}</strong> },
          { repo: targetRepository.fullName }
        )}
      </li>
      <li>
        {tNodes(
          'Issues will be created in <strong>{{repo}}</strong>.',
          { strong: text => <strong>{text}</strong> },
          { repo: targetRepository.fullName }
        )}
      </li>
      <li>
        {tNodes(
          '"View on GitHub" will open <strong>{{repo}}</strong> in the browser.',
          { strong: text => <strong>{text}</strong> },
          { repo: props.repository.gitHubRepository.fullName }
        )}
      </li>
      <li>
        {tNodes(
          "New branches will be based on <strong>{{repo}}</strong>'s default branch.",
          { strong: text => <strong>{text}</strong> },
          { repo: targetRepository.fullName }
        )}
      </li>
      <li>
        {tNodes(
          'Autocompletion of user and issues will be based on <strong>{{repo}}</strong>.',
          { strong: text => <strong>{text}</strong> },
          { repo: targetRepository.fullName }
        )}
      </li>
    </ul>
  )
}
