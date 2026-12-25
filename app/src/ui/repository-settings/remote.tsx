import * as React from 'react'
import { IRemote } from '../../models/remote'
import { TextBox } from '../lib/text-box'
import { t } from '../../lib/i18n'

interface IRemoteProps {
  /** The remote being shown. */
  readonly remote: IRemote

  /** The function to call when the remote URL is changed by the user. */
  readonly onRemoteUrlChanged: (url: string) => void
}

/** The Remote component. */
export class Remote extends React.Component<IRemoteProps, {}> {
  public render() {
    const remote = this.props.remote
    return (
      <TextBox
        placeholder={t('Remote URL')}
        label={
          __DARWIN__
            ? t('Primary Remote Repository ({{remote}}) URL', {
                remote: remote.name,
              })
            : t('Primary remote repository ({{remote}}) URL', {
                remote: remote.name,
              })
        }
        value={remote.url}
        onValueChanged={this.props.onRemoteUrlChanged}
      />
    )
  }
}
