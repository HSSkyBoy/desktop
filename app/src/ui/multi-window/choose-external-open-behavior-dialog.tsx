import * as React from 'react'
import { Dialog, DialogContent, DialogFooter } from '../dialog'
import { Button } from '../lib/button'
import { ExternalOpenBehavior } from '../../models/external-open-behavior'
import { t } from '../../lib/i18n'

interface IChooseExternalOpenBehaviorDialogProps {
  readonly targetLabel: string
  readonly onChoose: (
    behavior:
      | ExternalOpenBehavior.CurrentWindow
      | ExternalOpenBehavior.NewWindow
  ) => void
  readonly onDismissed: () => void
}

/**
 * Prompt shown the first time an external CLI or protocol link opens a
 * repository that is not already open in any window.
 */
export class ChooseExternalOpenBehaviorDialog extends React.Component<
  IChooseExternalOpenBehaviorDialogProps,
  {}
> {
  public render() {
    return (
      <Dialog
        id="choose-external-open-behavior"
        title={t('Open Repository')}
        onSubmit={this.onOpenInNewWindow}
        onDismissed={this.props.onDismissed}
      >
        <DialogContent>
          <p>
            {t('How would you like to open {{target}}?', {
              target: this.props.targetLabel,
            })}
          </p>
          <p>
            {t(
              'Your choice will be remembered automatically. You can change it anytime in Settings → Extended.'
            )}
          </p>
        </DialogContent>
        <DialogFooter>
          <div className="ok-cancel-button-group">
            <Button type="button" onClick={this.props.onDismissed}>
              {t('Cancel')}
            </Button>
            <Button type="button" onClick={this.onOpenInCurrentWindow}>
              {t('Open in Current Window')}
            </Button>
            <Button type="submit">{t('Open in New Window')}</Button>
          </div>
        </DialogFooter>
      </Dialog>
    )
  }

  private onOpenInCurrentWindow = () => {
    const { onDismissed, onChoose } = this.props
    onDismissed()
    onChoose(ExternalOpenBehavior.CurrentWindow)
  }

  private onOpenInNewWindow = () => {
    const { onDismissed, onChoose } = this.props
    onDismissed()
    onChoose(ExternalOpenBehavior.NewWindow)
  }
}
