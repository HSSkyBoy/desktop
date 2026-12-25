import * as React from 'react'
import { Octicon } from '../../octicons'
import * as octicons from '../../octicons/octicons.generated'
import { LinkButton } from '../link-button'
import { t, tNodes } from '../../../lib/i18n'

export function renderUnmergedFilesSummary(conflictedFilesCount: number) {
  // localization, it burns :vampire:
  const message =
    conflictedFilesCount === 1
      ? t('1 conflicted file')
      : t('{{count}} conflicted files', { count: conflictedFilesCount })
  return <h2 className="summary">{message}</h2>
}

export function renderAllResolved() {
  return (
    <div className="all-conflicts-resolved">
      <div className="green-circle">
        <Octicon symbol={octicons.check} />
      </div>
      <div className="message">{t('All conflicts resolved')}</div>
    </div>
  )
}

export function renderShellLink(openThisRepositoryInShell: () => void) {
  return (
    <div>
      {tNodes(
        '<link>Open in command line,</link> your tool of choice, or close to resolve manually.',
        {
          link: text => (
            <LinkButton onClick={openThisRepositoryInShell}>{text}</LinkButton>
          ),
        }
      )}
    </div>
  )
}
