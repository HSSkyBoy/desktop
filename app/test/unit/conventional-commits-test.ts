import assert from 'node:assert'
import { describe, it } from 'node:test'
import { parseConventionalCommit } from '../../src/lib/conventional-commits'

describe('parseConventionalCommit', () => {
  it('parses standard types, scopes, and breaking change markers', () => {
    assert.deepStrictEqual(parseConventionalCommit('feat: add badge support'), {
      rawType: 'feat',
      label: 'feat',
      scope: null,
      leftSideText: '',
      rightSideText: 'add badge support',
    })

    assert.deepStrictEqual(
      parseConventionalCommit('fix(commit-list): align badge vertically'),
      {
        rawType: 'fix',
        label: 'fix',
        scope: 'commit-list',
        leftSideText: '',
        rightSideText: 'align badge vertically',
      }
    )

    assert.deepStrictEqual(parseConventionalCommit('feat(api)!: drop v1'), {
      rawType: 'feat',
      label: 'feat!',
      scope: 'api',
      leftSideText: '',
      rightSideText: 'drop v1',
    })

    assert.deepStrictEqual(parseConventionalCommit('chore!: bump runtime'), {
      rawType: 'chore',
      label: 'chore!',
      scope: null,
      leftSideText: '',
      rightSideText: 'bump runtime',
    })
  })

  it('preserves original type casing in label while lower-casing rawType', () => {
    assert.deepStrictEqual(parseConventionalCommit('Feat(UI): Polish theme'), {
      rawType: 'feat',
      label: 'Feat',
      scope: 'UI',
      leftSideText: '',
      rightSideText: 'Polish theme',
    })

    assert.deepStrictEqual(parseConventionalCommit('FIX!: Crash on startup'), {
      rawType: 'fix',
      label: 'FIX!',
      scope: null,
      leftSideText: '',
      rightSideText: 'Crash on startup',
    })
  })

  it('parses wrapper and chained autosquash prefixes', () => {
    assert.deepStrictEqual(
      parseConventionalCommit('Merge feat(ui): add resizable box'),
      {
        rawType: 'feat',
        label: 'feat',
        scope: 'ui',
        leftSideText: 'Merge ',
        rightSideText: 'add resizable box',
      }
    )

    assert.deepStrictEqual(
      parseConventionalCommit('Revert "fix(parser): handle empty scope"'),
      {
        rawType: 'fix',
        label: 'fix',
        scope: 'parser',
        leftSideText: 'Revert "',
        rightSideText: 'handle empty scope"',
      }
    )

    assert.deepStrictEqual(
      parseConventionalCommit('Reapply "docs: update guide"'),
      {
        rawType: 'docs',
        label: 'docs',
        scope: null,
        leftSideText: 'Reapply "',
        rightSideText: 'update guide"',
      }
    )

    assert.deepStrictEqual(
      parseConventionalCommit('fixup! squash! amend! refactor: simplify loop'),
      {
        rawType: 'refactor',
        label: 'refactor',
        scope: null,
        leftSideText: 'fixup! squash! amend! ',
        rightSideText: 'simplify loop',
      }
    )

    assert.deepStrictEqual(
      parseConventionalCommit('fixup! Revert "perf: cache lookup"'),
      {
        rawType: 'perf',
        label: 'perf',
        scope: null,
        leftSideText: 'fixup! Revert "',
        rightSideText: 'cache lookup"',
      }
    )
  })

  it('parses unrecognized valid types so fallback badge styling applies', () => {
    assert.deepStrictEqual(parseConventionalCommit('custom_v2: experiment'), {
      rawType: 'custom_v2',
      label: 'custom_v2',
      scope: null,
      leftSideText: '',
      rightSideText: 'experiment',
    })
  })

  it('rejects false positives and malformed prefixes', () => {
    const rejected = [
      '',
      '   ',
      'Update README',
      'http://example.com',
      'https://github.com/desktop/desktop',
      '12:30 standup notes',
      'feat:no space after colon',
      'feat(): empty scope',
      'feat(   ): whitespace scope',
      'feat: ',
      'feat:   ',
      'feat(ui):',
      'a_very_long_prefix_exceeding_twenty_chars: ignored',
      'fix(unclosed: missing paren',
      'Merge branch main',
    ]

    for (const summary of rejected) {
      assert.strictEqual(
        parseConventionalCommit(summary),
        null,
        `Expected null for: ${JSON.stringify(summary)}`
      )
    }
  })
})
