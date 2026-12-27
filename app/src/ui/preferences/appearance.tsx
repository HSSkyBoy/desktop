import * as React from 'react'
import {
  ApplicationTheme,
  supportsSystemThemeChanges,
  getCurrentlyAppliedTheme,
} from '../lib/application-theme'
import {
  AppFontFamily,
  ThemePalette,
  appFontFamilies,
  availableFontSizes,
  defaultFontSize,
  isAppFontFamily,
  isThemePalette,
  themePalettes,
} from '../lib/appearance-settings'
import { Row } from '../lib/row'
import { DialogContent } from '../dialog'
import { RadioGroup } from '../lib/radio-group'
import { Select } from '../lib/select'
import { TextBox } from '../lib/text-box'
import { Button } from '../lib/button'
import { Checkbox, CheckboxValue } from '../lib/checkbox'
import { encodePathAsUrl } from '../../lib/path'
import { tabSizeDefault } from '../../lib/stores/app-store'
import {
  type AppLanguagePreference,
  LanguageLabels,
  SupportedLocales,
  getStoredLanguagePreference,
  isAppLanguagePreference,
  setStoredLanguagePreference,
  t,
} from '../../lib/i18n'
import { relaunchApp, setLanguagePreference } from '../main-process-proxy'
import {
  DateFormat,
  TimeFormat,
  INumberFormat,
  dateFormats,
  timeFormats,
  numberFormats,
  numberFormatToKey,
} from '../../models/formatting-preferences'
import { formatNumber } from '../../lib/format-number'

interface IAppearanceProps {
  readonly selectedTheme: ApplicationTheme
  readonly onSelectedThemeChanged: (theme: ApplicationTheme) => void
  readonly selectedThemePalette: ThemePalette
  readonly onSelectedThemePaletteChanged: (palette: ThemePalette) => void
  readonly selectedFontFamily: AppFontFamily
  readonly onSelectedFontFamilyChanged: (fontFamily: AppFontFamily) => void
  readonly selectedCustomFontFamily: string
  readonly onSelectedCustomFontFamilyChanged: (customFontFamily: string) => void
  readonly selectedFontSize: number
  readonly onSelectedFontSizeChanged: (fontSize: number) => void
  readonly selectedTabSize: number
  readonly onSelectedTabSizeChanged: (tabSize: number) => void
  readonly alwaysShowWorktreeList: boolean
  readonly onAlwaysShowWorktreeListChanged: (value: boolean) => void
  readonly showConventionalCommitBadges: boolean
  readonly onShowConventionalCommitBadgesChanged: (value: boolean) => void
  readonly selectedDateFormat: DateFormat
  readonly onSelectedDateFormatChanged: (format: DateFormat) => void
  readonly selectedTimeFormat: TimeFormat
  readonly onSelectedTimeFormatChanged: (format: TimeFormat) => void
  readonly selectedNumberFormat: INumberFormat
  readonly onSelectedNumberFormatChanged: (format: INumberFormat) => void
  readonly preferAbsoluteDates: boolean
  readonly onPreferAbsoluteDatesChanged: (value: boolean) => void
}

interface IAppearanceState {
  readonly selectedTheme: ApplicationTheme | null
  readonly selectedTabSize: number
  readonly selectedLanguage: AppLanguagePreference
}

const themePaletteLabels: Readonly<
  Record<Exclude<ThemePalette, 'default'>, string>
> = {
  catppuccin: 'Catppuccin',
  nord: 'Nord',
  tokyonight: 'Tokyo Night',
  dracula: 'Dracula',
  gruvbox: 'Gruvbox',
  rosepine: 'Rosé Pine',
  everforest: 'Everforest',
  solarized: 'Solarized',
  gemini: 'Gemini',
}

function getThemePaletteLabel(palette: ThemePalette): string {
  return palette === 'default' ? t('Default') : themePaletteLabels[palette]
}

function getThemeSwatchAssets(palette: ThemePalette): {
  readonly light: string
  readonly dark: string
} {
  if (palette === 'default') {
    return {
      light: 'static/ghd_light.svg',
      dark: 'static/ghd_dark.svg',
    }
  }
  return {
    light: `static/ghd_${palette}_light.svg`,
    dark: `static/ghd_${palette}_dark.svg`,
  }
}

function getFontFamilyLabel(fontFamily: AppFontFamily): string {
  switch (fontFamily) {
    case 'system':
      return t('System UI')
    case 'serif':
      return t('Serif')
    case 'monospace':
      return t('Monospace')
    case 'custom':
      return t('Custom')
  }
}

export class Appearance extends React.Component<
  IAppearanceProps,
  IAppearanceState
> {
  private readonly initialLanguage: AppLanguagePreference

  public constructor(props: IAppearanceProps) {
    super(props)

    const usePropTheme =
      props.selectedTheme !== ApplicationTheme.System ||
      supportsSystemThemeChanges()
    this.initialLanguage = getStoredLanguagePreference()

    this.state = {
      selectedTheme: usePropTheme ? props.selectedTheme : null,
      selectedTabSize: props.selectedTabSize,
      selectedLanguage: this.initialLanguage,
    }

    if (!usePropTheme) {
      this.initializeSelectedTheme()
    }
  }

  public async componentDidUpdate(prevProps: IAppearanceProps) {
    if (prevProps === this.props) {
      return
    }

    const usePropTheme =
      this.props.selectedTheme !== ApplicationTheme.System ||
      supportsSystemThemeChanges()

    const selectedTheme = usePropTheme
      ? this.props.selectedTheme
      : await getCurrentlyAppliedTheme()

    const selectedTabSize = this.props.selectedTabSize

    this.setState({ selectedTheme, selectedTabSize })
  }

  private initializeSelectedTheme = async () => {
    const selectedTheme = await getCurrentlyAppliedTheme()
    const selectedTabSize = this.props.selectedTabSize
    this.setState({ selectedTheme, selectedTabSize })
  }

  private onSelectedThemeChanged = (theme: ApplicationTheme) => {
    this.props.onSelectedThemeChanged(theme)
  }

  private onSelectedThemePaletteChanged = (
    event: React.FormEvent<HTMLSelectElement>
  ) => {
    const value = event.currentTarget.value
    if (isThemePalette(value)) {
      this.props.onSelectedThemePaletteChanged(value)
    }
  }

  private onSelectedFontFamilyChanged = (
    event: React.FormEvent<HTMLSelectElement>
  ) => {
    const value = event.currentTarget.value
    if (isAppFontFamily(value)) {
      this.props.onSelectedFontFamilyChanged(value)
    }
  }

  private onSelectedCustomFontFamilyChanged = (value: string) => {
    this.props.onSelectedCustomFontFamilyChanged(value)
  }

  private onSelectedFontSizeChanged = (
    event: React.FormEvent<HTMLSelectElement>
  ) => {
    const value = parseInt(event.currentTarget.value, 10)
    if (!Number.isNaN(value)) {
      this.props.onSelectedFontSizeChanged(value)
    }
  }

  private onSelectedTabSizeChanged = (
    event: React.FormEvent<HTMLSelectElement>
  ) => {
    this.props.onSelectedTabSizeChanged(parseInt(event.currentTarget.value))
  }

  private onDateFormatChanged = (event: React.FormEvent<HTMLSelectElement>) => {
    const value = event.currentTarget.value
    const match = dateFormats.find(f => f.pattern === value)
    if (match !== undefined) {
      this.props.onSelectedDateFormatChanged(match.pattern)
    }
  }

  private onTimeFormatChanged = (event: React.FormEvent<HTMLSelectElement>) => {
    const value = event.currentTarget.value
    const match = timeFormats.find(f => f.pattern === value)
    if (match !== undefined) {
      this.props.onSelectedTimeFormatChanged(match.pattern)
    }
  }

  private onNumberFormatChanged = (
    event: React.FormEvent<HTMLSelectElement>
  ) => {
    const match = numberFormats.find(
      n => numberFormatToKey(n) === event.currentTarget.value
    )
    if (match) {
      this.props.onSelectedNumberFormatChanged(match)
    }
  }

  private onPreferAbsoluteDatesChanged = (
    event: React.FormEvent<HTMLInputElement>
  ) => {
    this.props.onPreferAbsoluteDatesChanged(event.currentTarget.checked)
  }

  private onAlwaysShowWorktreeListChanged = (
    event: React.FormEvent<HTMLInputElement>
  ) => {
    this.props.onAlwaysShowWorktreeListChanged(event.currentTarget.checked)
  }

  private onShowConventionalCommitBadgesChanged = (
    event: React.FormEvent<HTMLInputElement>
  ) => {
    this.props.onShowConventionalCommitBadgesChanged(
      event.currentTarget.checked
    )
  }

  public renderThemeSwatch = (theme: ApplicationTheme) => {
    const swatchAssets = getThemeSwatchAssets(this.props.selectedThemePalette)
    const darkThemeImage = encodePathAsUrl(__dirname, swatchAssets.dark)
    const lightThemeImage = encodePathAsUrl(__dirname, swatchAssets.light)

    switch (theme) {
      case ApplicationTheme.Light:
        return (
          <span>
            <img src={lightThemeImage} alt="" />
            <span className="theme-value-label">{t('Light')}</span>
          </span>
        )
      case ApplicationTheme.Dark:
        return (
          <span>
            <img src={darkThemeImage} alt="" />
            <span className="theme-value-label">{t('Dark')}</span>
          </span>
        )
      case ApplicationTheme.System:
        /** Why three images? The system theme swatch uses the first image
         * positioned relatively to get the label container size and uses the
         * second and third positioned absolutely over first and third one
         * clipped in half to render a split dark and light theme swatch. */
        return (
          <span>
            <span className="system-theme-swatch">
              <img src={lightThemeImage} alt="" />
              <img src={lightThemeImage} alt="" />
              <img src={darkThemeImage} alt="" />
            </span>
            <span className="theme-value-label">{t('System')}</span>
          </span>
        )
    }
  }

  private renderSelectedTheme() {
    const selectedTheme = this.state.selectedTheme

    if (selectedTheme == null) {
      return <Row>{t('Loading system theme')}</Row>
    }

    const themes = [
      ApplicationTheme.Light,
      ApplicationTheme.Dark,
      ...(supportsSystemThemeChanges() ? [ApplicationTheme.System] : []),
    ]

    return (
      <div className="appearance-section">
        <h2 id="theme-heading">{t('Theme')}</h2>

        <RadioGroup<ApplicationTheme>
          ariaLabelledBy="theme-heading"
          className="theme-selector"
          selectedKey={selectedTheme}
          radioButtonKeys={themes}
          onSelectionChanged={this.onSelectedThemeChanged}
          renderRadioButtonLabelContents={this.renderThemeSwatch}
        />

        <Select
          className="theme-palette-select"
          label={t('Color palette')}
          value={this.props.selectedThemePalette}
          onChange={this.onSelectedThemePaletteChanged}
        >
          {themePalettes.map(palette => (
            <option key={palette} value={palette}>
              {getThemePaletteLabel(palette)}
            </option>
          ))}
        </Select>
      </div>
    )
  }

  private renderTypography() {
    return (
      <div className="appearance-section">
        <h2 id="typography-heading">{t('Typography')}</h2>

        <Row>
          <Select
            label={t('Font')}
            value={this.props.selectedFontFamily}
            onChange={this.onSelectedFontFamilyChanged}
          >
            {appFontFamilies.map(fontFamily => (
              <option key={fontFamily} value={fontFamily}>
                {getFontFamilyLabel(fontFamily)}
              </option>
            ))}
          </Select>

          <Select
            label={t('Font size')}
            value={this.props.selectedFontSize.toString()}
            onChange={this.onSelectedFontSizeChanged}
          >
            {availableFontSizes.map(size => (
              <option key={size} value={size}>
                {size === defaultFontSize
                  ? t('{{count}}px (default)', { count: size })
                  : `${size}px`}
              </option>
            ))}
          </Select>
        </Row>

        {this.props.selectedFontFamily === 'custom' && (
          <TextBox
            className="custom-font-family-box"
            label={t('Custom font family')}
            placeholder="Inter, Noto Sans TC, sans-serif"
            value={this.props.selectedCustomFontFamily}
            onValueChanged={this.onSelectedCustomFontFamilyChanged}
          />
        )}
      </div>
    )
  }

  private onLanguageChanged = (event: React.FormEvent<HTMLSelectElement>) => {
    const value = event.currentTarget.value
    if (!isAppLanguagePreference(value)) {
      return
    }
    this.setState({ selectedLanguage: value })
    setStoredLanguagePreference(value)
    void setLanguagePreference(value)
  }

  private onRelaunchApp = () => {
    relaunchApp()
  }

  private renderLanguage() {
    const needsRestart = this.state.selectedLanguage !== this.initialLanguage
    return (
      <div className="appearance-section">
        <h2 id="language-heading">{t('Language')}</h2>
        <Select
          label={t('Interface language')}
          value={this.state.selectedLanguage}
          onChange={this.onLanguageChanged}
        >
          <option value="system">{t('Follow system')}</option>
          {SupportedLocales.map(locale => (
            <option key={locale} value={locale}>
              {LanguageLabels[locale]}
            </option>
          ))}
        </Select>
        {needsRestart && (
          <div className="language-restart-row">
            <p className="settings-description">
              {t('Restart GitHub Desktop to apply the language change.')}
            </p>
            <Button size="small" onClick={this.onRelaunchApp}>
              {t('Restart Now')}
            </Button>
          </div>
        )}
      </div>
    )
  }

  private renderFormatting() {
    return (
      <div className="appearance-section formatting-section">
        <h2 id="formatting-heading">{t('Formatting')}</h2>

        <Row>
          <Select
            label={t(__DARWIN__ ? 'Date Format' : 'Date format')}
            value={this.props.selectedDateFormat}
            onChange={this.onDateFormatChanged}
          >
            {dateFormats.map(({ pattern, example }) => (
              <option key={pattern} value={pattern}>
                {example} ({pattern})
              </option>
            ))}
          </Select>

          <Select
            label={t(__DARWIN__ ? 'Time Format' : 'Time format')}
            value={this.props.selectedTimeFormat}
            onChange={this.onTimeFormatChanged}
          >
            {timeFormats.map(({ pattern, example }) => (
              <option key={pattern} value={pattern}>
                {example} ({pattern})
              </option>
            ))}
          </Select>
        </Row>

        <Select
          label={t(__DARWIN__ ? 'Number Format' : 'Number format')}
          value={numberFormatToKey(this.props.selectedNumberFormat)}
          onChange={this.onNumberFormatChanged}
        >
          {numberFormats.map(format => (
            <option
              key={numberFormatToKey(format)}
              value={numberFormatToKey(format)}
            >
              {formatNumber(1234567.89, format)}
            </option>
          ))}
        </Select>

        <Checkbox
          className="prefer-absolute-dates"
          label={t('Prefer absolute dates over relative')}
          value={
            this.props.preferAbsoluteDates
              ? CheckboxValue.On
              : CheckboxValue.Off
          }
          onChange={this.onPreferAbsoluteDatesChanged}
        />
      </div>
    )
  }

  private renderMiscellaneous() {
    const availableTabSizes: number[] = [1, 2, 3, 4, 5, 6, 8, 10, 12]

    return (
      <div className="appearance-section">
        <h2 id="miscellaneous-heading">{t('Miscellaneous')}</h2>

        <Select
          value={this.state.selectedTabSize.toString()}
          label={t(__DARWIN__ ? 'Diff Tab Size' : 'Diff tab size')}
          onChange={this.onSelectedTabSizeChanged}
        >
          {availableTabSizes.map(n => (
            <option key={n} value={n}>
              {n === tabSizeDefault
                ? t('{{count}} (default)', { count: n })
                : n}
            </option>
          ))}
        </Select>

        <Checkbox
          className="always-show-worktree-list"
          label={t('Always show worktree list')}
          value={
            this.props.alwaysShowWorktreeList
              ? CheckboxValue.On
              : CheckboxValue.Off
          }
          onChange={this.onAlwaysShowWorktreeListChanged}
        />

        <Checkbox
          className="show-conventional-commit-badges"
          label={t('Show Conventional Commits prefixes as badges')}
          value={
            this.props.showConventionalCommitBadges
              ? CheckboxValue.On
              : CheckboxValue.Off
          }
          onChange={this.onShowConventionalCommitBadgesChanged}
        />
      </div>
    )
  }

  public render() {
    return (
      <DialogContent className="appearance-preferences">
        {this.renderSelectedTheme()}
        {this.renderTypography()}
        {this.renderLanguage()}
        {this.renderFormatting()}
        {this.renderMiscellaneous()}
      </DialogContent>
    )
  }
}
