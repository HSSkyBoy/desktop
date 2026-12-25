import * as React from 'react'
import { Dialog, DialogContent, DefaultDialogFooter } from '../dialog'
import { InstalledCLIPath } from '../lib/install-cli'
import { t, tNodes } from '../../lib/i18n'

interface ICLIInstalledProps {
  /** Called when the popup should be dismissed. */
  readonly onDismissed: () => void
}

/** Tell the user the CLI tool was successfully installed. */
export class CLIInstalled extends React.Component<ICLIInstalledProps, {}> {
  public render() {
    return (
      <Dialog
        title={t(
          __DARWIN__
            ? 'Command Line Tool Installed'
            : 'Command line tool installed'
        )}
        onDismissed={this.props.onDismissed}
        onSubmit={this.props.onDismissed}
      >
        <DialogContent>
          <div>
            {tNodes(
              'The command line tool has been installed at <strong>{{path}}</strong>.',
              { strong: text => <strong>{text}</strong> },
              { path: InstalledCLIPath }
            )}
          </div>
        </DialogContent>
        <DefaultDialogFooter buttonText={t('Ok')} />
      </Dialog>
    )
  }
}
