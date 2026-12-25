import * as React from 'react'
import { GitHubRepository } from '../../models/github-repository'
import {
  RepoRulesMetadataFailure,
  RepoRulesMetadataFailures,
} from '../../models/repo-rules'
import { RepoRulesetsForBranchLink } from './repo-rulesets-for-branch-link'
import { RepoRulesetLink } from './repo-ruleset-link'
import { t, tNodes } from '../../lib/i18n'

interface IRepoRulesMetadataFailureListProps {
  readonly repository: GitHubRepository
  readonly branch: string
  readonly failures: RepoRulesMetadataFailures

  /**
   * Text that will come before the standard text, should be the name of the rule
   * that's being checked. For example, "The email in your global Git config" or
   * "This commit message".
   */
  readonly leadingText: string | JSX.Element
}

/**
 * Returns a standard message for failed repo metadata rules.
 */
export class RepoRulesMetadataFailureList extends React.Component<IRepoRulesMetadataFailureListProps> {
  public render() {
    const { repository, branch, failures, leadingText } = this.props

    const totalFails = failures.failed.length + failures.bypassed.length
    const isSingle = totalFails === 1
    const canBypass = failures.status === 'bypass'

    const linkRenderer = (text: string) => (
      <RepoRulesetsForBranchLink repository={repository} branch={branch}>
        {text}
      </RepoRulesetsForBranchLink>
    )

    const message =
      typeof leadingText === 'string' ? (
        canBypass ? (
          isSingle ? (
            tNodes(
              '{{leadingText}} fails 1 rule, but you can bypass it. Proceed with caution! <link>View all rulesets for this branch.</link>',
              { link: linkRenderer },
              { leadingText }
            )
          ) : (
            tNodes(
              '{{leadingText}} fails {{count}} rules, but you can bypass them. Proceed with caution! <link>View all rulesets for this branch.</link>',
              { link: linkRenderer },
              { leadingText, count: totalFails }
            )
          )
        ) : isSingle ? (
          tNodes(
            '{{leadingText}} fails 1 rule. <link>View all rulesets for this branch.</link>',
            { link: linkRenderer },
            { leadingText }
          )
        ) : (
          tNodes(
            '{{leadingText}} fails {{count}} rules. <link>View all rulesets for this branch.</link>',
            { link: linkRenderer },
            { leadingText, count: totalFails }
          )
        )
      ) : (
        <>
          {leadingText}{' '}
          {canBypass
            ? isSingle
              ? tNodes(
                  'fails 1 rule, but you can bypass it. Proceed with caution! <link>View all rulesets for this branch.</link>',
                  { link: linkRenderer }
                )
              : tNodes(
                  'fails {{count}} rules, but you can bypass them. Proceed with caution! <link>View all rulesets for this branch.</link>',
                  { link: linkRenderer },
                  { count: totalFails }
                )
            : isSingle
            ? tNodes(
                'fails 1 rule. <link>View all rulesets for this branch.</link>',
                { link: linkRenderer }
              )
            : tNodes(
                'fails {{count}} rules. <link>View all rulesets for this branch.</link>',
                { link: linkRenderer },
                { count: totalFails }
              )}
        </>
      )

    return (
      <div className="repo-rules-failure-list-component">
        <p>{message}</p>
        {this.renderRuleFailureList(failures.failed, 'failed')}
        {this.renderRuleFailureList(failures.bypassed, 'bypassed')}
      </div>
    )
  }

  private renderRuleFailureList(
    failures: RepoRulesMetadataFailure[],
    kind: 'failed' | 'bypassed'
  ) {
    if (failures.length === 0) {
      return null
    }
    const labelId = `repo-rule-list-label-${kind}`
    const heading =
      kind === 'failed'
        ? t(__DARWIN__ ? 'Failed Rules:' : 'Failed rules:')
        : t(__DARWIN__ ? 'Bypassed Rules:' : 'Bypassed rules:')
    return (
      <div className="repo-rule-list">
        <label id={labelId}>{heading}</label>
        <ul aria-labelledby={labelId}>
          {failures.map(f => (
            <li key={`${f.description}-${f.rulesetId}`}>
              <RepoRulesetLink
                repository={this.props.repository}
                rulesetId={f.rulesetId}
              >
                {f.description}
              </RepoRulesetLink>
            </li>
          ))}
        </ul>
      </div>
    )
  }
}
