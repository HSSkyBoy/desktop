import * as React from 'react'
import { DialogContent } from '../dialog'
import { TextArea } from '../lib/text-area'
import { LinkButton } from '../lib/link-button'
import { Ref } from '../lib/ref'
import { t, tNodes } from '../../lib/i18n'

interface IGitIgnoreProps {
  readonly text: string | null
  readonly onIgnoreTextChanged: (text: string) => void
  readonly onShowExamples: () => void
}

/** A view for creating or modifying the repository's gitignore file */
export class GitIgnore extends React.Component<IGitIgnoreProps, {}> {
  public render() {
    return (
      <DialogContent>
        <p id="ignored-files-description">
          {tNodes(
            'Editing <ref>.gitignore</ref>. This file specifies intentionally untracked files that Git should ignore. Files already tracked by Git are not affected. <link>Learn more about gitignore files</link>',
            {
              ref: text => <Ref>{text}</Ref>,
              link: text => (
                <LinkButton onClick={this.props.onShowExamples}>
                  {text}
                </LinkButton>
              ),
            }
          )}
        </p>

        <TextArea
          ariaLabel={t('Ignored files')}
          ariaDescribedBy="ignored-files-description"
          placeholder={t('Ignored files')}
          value={this.props.text || ''}
          onValueChanged={this.props.onIgnoreTextChanged}
          textareaClassName="gitignore"
        />
      </DialogContent>
    )
  }
}
