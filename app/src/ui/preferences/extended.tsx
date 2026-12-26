import * as React from 'react'
import { DialogContent } from '../dialog'
import { RadioGroup } from '../lib/radio-group'
import { ExternalOpenBehavior } from '../../models/external-open-behavior'
import { t } from '../../lib/i18n'

interface IExtendedPreferencesProps {
  readonly externalOpenBehavior: ExternalOpenBehavior
  readonly onExternalOpenBehaviorChanged: (
    behavior: ExternalOpenBehavior
  ) => void
}

const BehaviorOptions: ReadonlyArray<ExternalOpenBehavior> = [
  ExternalOpenBehavior.Ask,
  ExternalOpenBehavior.CurrentWindow,
  ExternalOpenBehavior.NewWindow,
]

export class Extended extends React.Component<IExtendedPreferencesProps, {}> {
  public render() {
    return (
      <DialogContent>
        <div className="extended-section">
          <h2>{t('Extended')}</h2>
          <h3 id="external-open-behavior-label">
            {t('External repository opening behavior')}
          </h3>
          <p className="settings-description">
            {t(
              'Choose how repositories opened from the command line or browser links behave when not already open in another window.'
            )}
          </p>
          <RadioGroup<ExternalOpenBehavior>
            ariaLabelledBy="external-open-behavior-label"
            selectedKey={this.props.externalOpenBehavior}
            radioButtonKeys={BehaviorOptions}
            onSelectionChanged={this.props.onExternalOpenBehaviorChanged}
            renderRadioButtonLabelContents={this.renderLabel}
          />
        </div>
      </DialogContent>
    )
  }

  private renderLabel = (behavior: ExternalOpenBehavior) => {
    switch (behavior) {
      case ExternalOpenBehavior.Ask:
        return t('Ask every time')
      case ExternalOpenBehavior.CurrentWindow:
        return t('Open in current window')
      case ExternalOpenBehavior.NewWindow:
        return t('Open in new window')
    }
  }
}
