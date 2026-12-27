import assert from 'node:assert'
import { describe, it } from 'node:test'
import * as React from 'react'
import { render } from '../../helpers/ui/render'
import { CommitListItem } from '../../../src/ui/history/commit-list-item'
import { Commit } from '../../../src/models/commit'
import { CommitIdentity } from '../../../src/models/commit-identity'

function createCommit(summary: string) {
  const identity = new CommitIdentity(
    'Octocat',
    'octocat@example.com',
    new Date('2026-12-27T00:00:00Z')
  )
  return new Commit(
    '0123456789abcdef0123456789abcdef01234567',
    '0123456',
    summary,
    '',
    identity,
    identity,
    [],
    [],
    []
  )
}

function renderItem(summary: string, showConventionalCommitBadges: boolean) {
  const commit = createCommit(summary)
  return render(
    <CommitListItem
      gitHubRepository={null}
      commit={commit}
      selectedCommits={[commit]}
      emoji={new Map()}
      showUnpushedIndicator={false}
      accounts={[]}
      preferAbsoluteDates={false}
      showConventionalCommitBadges={showConventionalCommitBadges}
    />
  )
}

describe('CommitListItem Conventional Commits badges', () => {
  it('renders badge, scope, and leading prefix when enabled', () => {
    const view = renderItem(
      'fixup! Revert "Feat(ui)!: polish commit list"',
      true
    )

    const wrapper = view.container.querySelector('.summary-with-badge')
    assert.ok(wrapper !== null)

    const prefix = wrapper.querySelector('.conventional-commit-prefix')
    assert.strictEqual(prefix?.textContent, 'fixup! Revert "')

    const badge = wrapper.querySelector('.conventional-commit-badge')
    assert.strictEqual(badge?.getAttribute('data-cc-type'), 'feat')
    assert.strictEqual(badge?.textContent, 'Feat!')

    const scope = wrapper.querySelector('.conventional-commit-scope')
    assert.strictEqual(scope?.textContent, 'ui')

    const summary = wrapper.querySelector('.summary')
    assert.strictEqual(summary?.textContent, 'polish commit list"')
  })

  it('omits badge and renders full summary text when disabled', () => {
    const view = renderItem('feat(ui): add badge toggle', false)

    assert.strictEqual(
      view.container.querySelector('.summary-with-badge'),
      null
    )
    assert.strictEqual(
      view.container.querySelector('.conventional-commit-badge'),
      null
    )
    assert.strictEqual(
      view.container.querySelector('.summary')?.textContent,
      'feat(ui): add badge toggle'
    )
  })

  it('renders empty summary without a badge', () => {
    const view = renderItem('', true)

    assert.strictEqual(
      view.container.querySelector('.conventional-commit-badge'),
      null
    )
    assert.strictEqual(
      view.container.querySelector('.summary.empty-summary')?.textContent,
      'Empty commit message'
    )
  })
})
