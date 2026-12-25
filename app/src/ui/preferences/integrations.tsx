import * as React from 'react'
import { DialogContent } from '../dialog'
import { LinkButton } from '../lib/link-button'
import { Row } from '../../ui/lib/row'
import { Select } from '../lib/select'
import { Shell, parse as parseShell } from '../../lib/shells'
import { suggestedExternalEditor } from '../../lib/editors/shared'
import { CustomIntegrationForm } from './custom-integration-form'
import { ICustomIntegration } from '../../lib/custom-integration'
import { TextBox } from '../lib/text-box'
import { Button } from '../lib/button'
import { Checkbox, CheckboxValue } from '../lib/checkbox'
import { TabBar } from '../tab-bar'
import { InputError } from '../lib/input-description/input-error'
import { showOpenDialog } from '../main-process-proxy'
import { copilotAppMarketingUrl } from '../../lib/copilot-app'
import { t, tNodes } from '../../lib/i18n'

const CustomIntegrationValue = 'other'

interface IIntegrationsPreferencesProps {
  readonly availableEditors: ReadonlyArray<string>
  readonly selectedExternalEditor: string | null
  readonly availableShells: ReadonlyArray<Shell>
  readonly selectedShell: Shell
  readonly useCustomEditor: boolean
  readonly customEditor: ICustomIntegration
  readonly useCustomShell: boolean
  readonly customShell: ICustomIntegration
  readonly copilotAppPath: string
  readonly copilotAppPathError?: string
  readonly onSelectedEditorChanged: (editor: string) => void
  readonly onSelectedShellChanged: (shell: Shell) => void
  readonly onUseCustomEditorChanged: (useCustomEditor: boolean) => void
  readonly onCustomEditorChanged: (customEditor: ICustomIntegration) => void
  readonly onUseCustomShellChanged: (useCustomShell: boolean) => void
  readonly onCustomShellChanged: (customShell: ICustomIntegration) => void
  readonly onCopilotAppPathChanged: (path: string) => void
  readonly copilotUseCommitHistoryStyle: boolean
  readonly onCopilotUseCommitHistoryStyleChanged: (value: boolean) => void
  readonly copilotCustomStyle: string
  readonly onCopilotCustomStyleChanged: (value: string) => void
  readonly copilotDiffTruncationLimit: number
  readonly onCopilotDiffTruncationLimitChanged: (value: number) => void
}

interface IIntegrationsPreferencesState {
  readonly selectedExternalEditor: string | null
  readonly selectedShell: Shell
  readonly useCustomEditor: boolean
  readonly customEditor: ICustomIntegration
  readonly useCustomShell: boolean
  readonly customShell: ICustomIntegration
  readonly copilotAppPath: string
  readonly copilotUseCommitHistoryStyle: boolean
  readonly copilotCustomStyle: string
  readonly copilotDiffTruncationLimit: number
  readonly selectedTabIndex: number
}

export class Integrations extends React.Component<
  IIntegrationsPreferencesProps,
  IIntegrationsPreferencesState
> {
  private customEditorFormRef = React.createRef<CustomIntegrationForm>()
  private customShellFormRef = React.createRef<CustomIntegrationForm>()

  public constructor(props: IIntegrationsPreferencesProps) {
    super(props)

    this.state = {
      selectedExternalEditor: this.props.selectedExternalEditor,
      selectedShell: this.props.selectedShell,
      useCustomEditor: this.props.useCustomEditor,
      customEditor: this.props.customEditor,
      useCustomShell: this.props.useCustomShell,
      customShell: this.props.customShell,
      copilotAppPath: this.props.copilotAppPath,
      copilotUseCommitHistoryStyle: this.props.copilotUseCommitHistoryStyle,
      copilotCustomStyle: this.props.copilotCustomStyle,
      copilotDiffTruncationLimit: this.props.copilotDiffTruncationLimit,
      selectedTabIndex: 0,
    }
  }

  public async componentWillReceiveProps(
    nextProps: IIntegrationsPreferencesProps
  ) {
    const editors = nextProps.availableEditors
    let selectedExternalEditor = nextProps.selectedExternalEditor
    if (editors.length) {
      const indexOf = selectedExternalEditor
        ? editors.indexOf(selectedExternalEditor)
        : -1
      if (indexOf === -1) {
        selectedExternalEditor = editors[0]
        nextProps.onSelectedEditorChanged(selectedExternalEditor)
      }
    }

    const shells = nextProps.availableShells
    let selectedShell = nextProps.selectedShell
    if (shells.length) {
      const indexOf = shells.indexOf(selectedShell)
      if (indexOf === -1) {
        selectedShell = shells[0]
        nextProps.onSelectedShellChanged(selectedShell)
      }
    }
    this.setState({
      selectedExternalEditor,
      selectedShell,
      useCustomEditor: nextProps.useCustomEditor,
      useCustomShell: nextProps.useCustomShell,
      customShell: nextProps.customShell,
      customEditor: nextProps.customEditor,
      copilotAppPath: nextProps.copilotAppPath,
      copilotUseCommitHistoryStyle: nextProps.copilotUseCommitHistoryStyle,
      copilotCustomStyle: nextProps.copilotCustomStyle,
      copilotDiffTruncationLimit: nextProps.copilotDiffTruncationLimit,
    })
  }

  public componentDidMount(): void {
    const {
      availableEditors,
      availableShells,
      useCustomEditor,
      useCustomShell,
    } = this.props

    // When there are no available editors or shells, the `Select` component
    // will have the custom editor or shell already selected, but we need
    // to handle that as initial value, otherwise the custom integration
    // form won't be rendered.

    if (availableEditors.length === 0 && !useCustomEditor) {
      this.setSelectedEditor(CustomIntegrationValue)
    }

    if (availableShells.length === 0 && !useCustomShell) {
      this.setSelectedShell(CustomIntegrationValue)
    }
  }

  public componentDidUpdate(
    prevProps: IIntegrationsPreferencesProps,
    prevState: IIntegrationsPreferencesState
  ): void {
    // When the user switches to the custom editor or shell, we want to focus the
    // path input field.
    if (!prevState.useCustomEditor && this.state.useCustomEditor) {
      this.customEditorFormRef.current?.focus()
    }

    if (!prevState.useCustomShell && this.state.useCustomShell) {
      this.customShellFormRef.current?.focus()
    }
  }

  private onSelectedEditorChanged = (
    event: React.FormEvent<HTMLSelectElement>
  ) => {
    const value = event.currentTarget.value
    if (!value) {
      return
    }

    this.setSelectedEditor(value)
  }

  private setSelectedEditor = (editor: string) => {
    if (editor === CustomIntegrationValue) {
      this.setState({ useCustomEditor: true })
      this.props.onUseCustomEditorChanged(true)
    } else {
      this.setState({
        useCustomEditor: false,
        selectedExternalEditor: editor,
      })
      this.props.onUseCustomEditorChanged(false)
      this.props.onSelectedEditorChanged(editor)
    }
  }

  private onSelectedShellChanged = (
    event: React.FormEvent<HTMLSelectElement>
  ) => {
    const value = event.currentTarget.value
    if (!value) {
      return
    }

    this.setSelectedShell(value)
  }

  private setSelectedShell = (shell: string) => {
    if (shell === CustomIntegrationValue) {
      this.setState({ useCustomShell: true })
      this.props.onUseCustomShellChanged(true)
    } else {
      const parsedValue = parseShell(shell)
      this.setState({
        useCustomShell: false,
        selectedShell: parsedValue,
      })
      this.props.onSelectedShellChanged(parsedValue)
      this.props.onUseCustomShellChanged(false)
    }
  }

  private renderExternalEditor() {
    const options = this.props.availableEditors
    const { selectedExternalEditor, useCustomEditor } = this.state

    return (
      <Select
        aria-label={t('External editor')}
        value={
          useCustomEditor
            ? CustomIntegrationValue
            : selectedExternalEditor ?? undefined
        }
        onChange={this.onSelectedEditorChanged}
      >
        {options.map(n => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
        <option key={CustomIntegrationValue} value={CustomIntegrationValue}>
          {__DARWIN__
            ? t('Configure Custom Editor…')
            : t('Configure custom editor…')}
        </option>
      </Select>
    )
  }

  private renderNoExternalEditorHint() {
    const options = this.props.availableEditors
    if (options.length > 0) {
      return null
    }

    return (
      <Row>
        <div className="no-options-found">
          <span>
            {tNodes(
              'No other editors found. <link>Install {{name}}?</link>',
              {
                link: text => (
                  <LinkButton uri={suggestedExternalEditor.url}>
                    {text}
                  </LinkButton>
                ),
              },
              { name: suggestedExternalEditor.name }
            )}
          </span>
        </div>
      </Row>
    )
  }

  private renderCustomExternalEditor() {
    return (
      <Row>
        <CustomIntegrationForm
          id="custom-editor"
          ref={this.customEditorFormRef}
          path={this.state.customEditor.path ?? ''}
          arguments={this.state.customEditor.arguments}
          onPathChanged={this.onCustomEditorPathChanged}
          onArgumentsChanged={this.onCustomEditorArgumentsChanged}
        />
      </Row>
    )
  }

  private onCustomEditorPathChanged = (path: string, bundleID?: string) => {
    const customEditor: ICustomIntegration = {
      path,
      bundleID,
      arguments: this.state.customEditor.arguments ?? [],
    }

    this.setState({ customEditor })
    this.props.onCustomEditorChanged(customEditor)
  }

  private onCustomEditorArgumentsChanged = (args: string) => {
    const customEditor: ICustomIntegration = {
      path: this.state.customEditor.path,
      bundleID: this.state.customEditor.bundleID,
      arguments: args,
    }

    this.setState({ customEditor })
    this.props.onCustomEditorChanged(customEditor)
  }

  private renderSelectedShell() {
    const options = this.props.availableShells
    const { selectedShell, useCustomShell } = this.state

    return (
      <Select
        aria-label={t('Shell')}
        value={useCustomShell ? CustomIntegrationValue : selectedShell}
        onChange={this.onSelectedShellChanged}
      >
        {options.map(n => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
        <option key={CustomIntegrationValue} value={CustomIntegrationValue}>
          {__DARWIN__
            ? t('Configure Custom Shell…')
            : t('Configure custom shell…')}
        </option>
      </Select>
    )
  }

  private renderCustomShell() {
    return (
      <Row>
        <CustomIntegrationForm
          id="custom-shell"
          ref={this.customShellFormRef}
          path={this.state.customShell.path}
          arguments={this.state.customShell.arguments}
          onPathChanged={this.onCustomShellPathChanged}
          onArgumentsChanged={this.onCustomShellArgumentsChanged}
        />
      </Row>
    )
  }

  private onCustomShellPathChanged = (path: string, bundleID?: string) => {
    const customShell: ICustomIntegration = {
      path,
      bundleID,
      arguments: this.state.customShell.arguments ?? [],
    }

    this.setState({ customShell })
    this.props.onCustomShellChanged(customShell)
  }

  private onCustomShellArgumentsChanged = (args: string) => {
    const customShell: ICustomIntegration = {
      path: this.state.customShell.path ?? '',
      bundleID: this.state.customShell.bundleID,
      arguments: args,
    }

    this.setState({ customShell })
    this.props.onCustomShellChanged(customShell)
  }

  private onCopilotAppPathChanged = (path: string) => {
    this.setState({ copilotAppPath: path })
    this.props.onCopilotAppPathChanged(path)
  }

  private onChooseCopilotAppPath = async () => {
    const path = await showOpenDialog({
      title: t('Choose GitHub Copilot'),
      properties: __DARWIN__ ? ['openFile', 'openDirectory'] : ['openFile'],
      filters: [
        { name: 'GitHub Copilot', extensions: [__DARWIN__ ? 'app' : 'exe'] },
      ],
    })

    if (path !== null) {
      this.onCopilotAppPathChanged(path)
    }
  }

  private renderCopilotApp() {
    return (
      <fieldset>
        <legend>
          <h2>GitHub Copilot</h2>
        </legend>
        <p>
          {tNodes(
            'Experience agent-driven development built natively on GitHub. <link>Learn more about GitHub Copilot</link>.',
            {
              link: text => (
                <LinkButton uri={copilotAppMarketingUrl}>{text}</LinkButton>
              ),
            }
          )}
        </p>
        <Row>
          <div className="custom-integration-form-container">
            <div className="custom-integration-form-path-container">
              <TextBox
                label={t('App location')}
                value={this.state.copilotAppPath}
                placeholder={
                  __DARWIN__
                    ? t('path to GitHub Copilot.app')
                    : t('path to github.exe')
                }
                onValueChanged={this.onCopilotAppPathChanged}
                ariaDescribedBy={
                  this.props.copilotAppPathError === undefined
                    ? undefined
                    : 'copilot-app-path-error'
                }
              />
              <Button onClick={this.onChooseCopilotAppPath}>
                {t('Choose…')}
              </Button>
            </div>
            {this.props.copilotAppPathError !== undefined && (
              <div className="custom-integration-form-error">
                <InputError
                  id="copilot-app-path-error"
                  trackedUserInput={this.state.copilotAppPath}
                  ariaLiveMessage={this.props.copilotAppPathError}
                >
                  {this.props.copilotAppPathError}
                </InputError>
              </div>
            )}
          </div>
        </Row>
      </fieldset>
    )
  }

  private onTabClicked = (index: number) => {
    this.setState({ selectedTabIndex: index })
  }

  private onCopilotUseCommitHistoryStyleChanged = (
    event: React.FormEvent<HTMLInputElement>
  ) => {
    const checked = event.currentTarget.checked
    this.setState({ copilotUseCommitHistoryStyle: checked })
    this.props.onCopilotUseCommitHistoryStyleChanged(checked)
  }

  private onCopilotCustomStyleChanged = (value: string) => {
    this.setState({ copilotCustomStyle: value })
    this.props.onCopilotCustomStyleChanged(value)
  }

  private onCopilotDiffTruncationLimitChanged = (
    event: React.FormEvent<HTMLSelectElement>
  ) => {
    const value = parseInt(event.currentTarget.value, 10)
    if (!isNaN(value)) {
      this.setState({ copilotDiffTruncationLimit: value })
      this.props.onCopilotDiffTruncationLimitChanged(value)
    }
  }

  private renderCopilotSettings() {
    const copilotHistoryDescId = 'copilot-history-description'
    const copilotCustomStyleDescId = 'copilot-custom-style-description'
    const copilotDiffTruncationLimitDescId =
      'copilot-diff-truncation-limit-description'
    const truncationOptions = [
      { value: 0, label: t('Unlimited') },
      { value: 100000, label: '100k' },
      { value: 200000, label: '200k' },
      { value: 300000, label: '300k' },
      { value: 400000, label: '400k' },
      { value: 500000, label: '500k' },
      { value: 600000, label: '600k' },
      { value: 700000, label: '700k' },
      { value: 800000, label: '800k' },
      { value: 900000, label: '900k' },
      { value: 1000000, label: '1000k' },
    ]
    return (
      <div className="copilot-settings-component">
        <h2>GitHub Copilot</h2>
        <p className="git-settings-description">
          {t('Enhanced commit message generation options.')}
        </p>
        <Checkbox
          label={t('Reference recent commit history')}
          value={
            this.state.copilotUseCommitHistoryStyle
              ? CheckboxValue.On
              : CheckboxValue.Off
          }
          onChange={this.onCopilotUseCommitHistoryStyleChanged}
          ariaDescribedBy={copilotHistoryDescId}
        />
        <p id={copilotHistoryDescId} className="git-settings-description">
          {t(
            'Include the 10 most recent commit messages as style examples when generating commit messages.'
          )}
        </p>
        <TextBox
          label={t('Custom commit style')}
          value={this.state.copilotCustomStyle}
          onValueChanged={this.onCopilotCustomStyleChanged}
          placeholder={t('e.g. Use concise Conventional Commits style')}
          ariaDescribedBy={copilotCustomStyleDescId}
        />
        <p id={copilotCustomStyleDescId} className="git-settings-description">
          {t(
            'Additional style instructions applied when generating commit messages.'
          )}
        </p>
        <Select
          label={t('Diff character limit')}
          value={this.state.copilotDiffTruncationLimit.toString()}
          onChange={this.onCopilotDiffTruncationLimitChanged}
          aria-describedby={copilotDiffTruncationLimitDescId}
        >
          {truncationOptions.map(o => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <p
          id={copilotDiffTruncationLimitDescId}
          className="git-settings-description"
        >
          {t(
            'Maximum number of diff characters read when generating commit messages. Excess content is truncated.'
          )}
        </p>
      </div>
    )
  }

  private renderGeneralSettings() {
    return (
      <>
        <fieldset>
          <legend>
            <h2>{__DARWIN__ ? t('External Editor') : t('External editor')}</h2>
          </legend>
          <Row>{this.renderExternalEditor()}</Row>
          {this.state.useCustomEditor && this.renderCustomExternalEditor()}
          {this.renderNoExternalEditorHint()}
        </fieldset>
        <fieldset>
          <legend>
            <h2>{t('Shell')}</h2>
          </legend>
          <Row>{this.renderSelectedShell()}</Row>
          {this.state.useCustomShell && this.renderCustomShell()}
        </fieldset>
        {this.renderCopilotApp()}
      </>
    )
  }

  private renderCurrentTab() {
    if (this.state.selectedTabIndex === 0) {
      return this.renderGeneralSettings()
    } else if (this.state.selectedTabIndex === 1) {
      return this.renderCopilotSettings()
    }

    return null
  }

  public render() {
    return (
      <DialogContent className="integrations-preferences">
        <TabBar
          selectedIndex={this.state.selectedTabIndex}
          onTabClicked={this.onTabClicked}
        >
          <span>{t('General')}</span>
          <span>Copilot</span>
        </TabBar>
        <div className="integrations-preferences-content">
          {this.renderCurrentTab()}
        </div>
      </DialogContent>
    )
  }
}
