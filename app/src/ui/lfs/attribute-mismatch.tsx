import * as React from 'react'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { LinkButton } from '../lib/link-button'
import { OkCancelButtonGroup } from '../dialog/ok-cancel-button-group'
import { t, tNodes } from '../../lib/i18n'

interface IAttributeMismatchProps {
  /** Called when the dialog should be dismissed. */
  readonly onDismissed: () => void

  /** Called when the user has chosen to replace the update filters. */
  readonly onUpdateExistingFilters: () => void

  readonly onEditGlobalGitConfig: () => void
}

export class AttributeMismatch extends React.Component<IAttributeMismatchProps> {
  public render() {
    return (
      <Dialog
        id="lfs-attribute-mismatch"
        title={
          __DARWIN__
            ? t('Update Existing Git LFS Filters?')
            : t('Update existing Git LFS filters?')
        }
        onDismissed={this.props.onDismissed}
        onSubmit={this.onSubmit}
      >
        <DialogContent>
          <p>
            {tNodes(
              'Git LFS filters are already configured in <link>your global git config</link> but are not the values it expects. Would you like to update them now?',
              {
                link: text => (
                  <LinkButton onClick={this.props.onEditGlobalGitConfig}>
                    {text}
                  </LinkButton>
                ),
              }
            )}
          </p>
        </DialogContent>

        <DialogFooter>
          <OkCancelButtonGroup
            okButtonText={
              __DARWIN__
                ? t('Update Existing Filters')
                : t('Update existing filters')
            }
            cancelButtonText={__DARWIN__ ? t('Not Now') : t('Not now')}
          />
        </DialogFooter>
      </Dialog>
    )
  }

  private onSubmit = () => {
    this.props.onUpdateExistingFilters()
    this.props.onDismissed()
  }
}
