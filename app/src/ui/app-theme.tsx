import * as React from 'react'
import {
  ApplicationTheme,
  getThemeName,
  getCurrentlyAppliedTheme,
} from './lib/application-theme'
import {
  AppFontFamily,
  ThemePalette,
  applyTypographyPreferences,
} from './lib/appearance-settings'
import * as ipcRenderer from '../lib/ipc-renderer'

interface IAppThemeProps {
  readonly theme: ApplicationTheme
  readonly palette: ThemePalette
  readonly fontFamily: AppFontFamily
  readonly customFontFamily: string
  readonly fontSize: number
}

/**
 * A pseudo-component responsible for adding the applicable CSS
 * class names to the body tag in order to apply the currently
 * selected theme and palette, and updating root typography variables.
 *
 * This component is a PureComponent, meaning that it'll only
 * render when its props changes (shallow comparison).
 *
 * This component does not render anything into the DOM, it's
 * purely (a)busing the component lifecycle to manipulate the
 * body class list and documentElement inline styles.
 */
export class AppTheme extends React.PureComponent<IAppThemeProps> {
  public componentDidMount() {
    this.ensureTheme()
    this.ensureTypography()
  }

  public componentDidUpdate() {
    this.ensureTheme()
    this.ensureTypography()
  }

  public componentWillUnmount() {
    this.clearThemes()
  }

  private ensureTypography() {
    applyTypographyPreferences(
      this.props.fontFamily,
      this.props.customFontFamily,
      this.props.fontSize
    )
  }

  private async ensureTheme() {
    const themeToDisplay =
      this.props.theme === ApplicationTheme.System
        ? await getCurrentlyAppliedTheme()
        : this.props.theme

    const newThemeClassName = `theme-${getThemeName(themeToDisplay)}`
    const newPaletteClassName =
      this.props.palette === 'default'
        ? null
        : `theme-palette-${this.props.palette}`

    const currentPaletteClasses = [...document.body.classList].filter(c =>
      c.startsWith('theme-palette-')
    )
    const paletteMatches =
      newPaletteClassName === null
        ? currentPaletteClasses.length === 0
        : currentPaletteClasses.length === 1 &&
          currentPaletteClasses[0] === newPaletteClassName

    if (
      !document.body.classList.contains(newThemeClassName) ||
      !paletteMatches
    ) {
      this.clearThemes()
      document.body.classList.add(newThemeClassName)
      if (newPaletteClassName !== null) {
        document.body.classList.add(newPaletteClassName)
      }
      this.updateColorScheme()
    }
  }

  private updateColorScheme = () => {
    const isDarkTheme = document.body.classList.contains('theme-dark')
    const rootStyle = document.documentElement.style

    rootStyle.colorScheme = isDarkTheme ? 'dark' : 'light'

    // Update the window's background color to match the CSS value
    const backgroundColor = getComputedStyle(document.body).getPropertyValue(
      '--background-color'
    )
    if (backgroundColor) {
      ipcRenderer.send('update-window-background-color', backgroundColor.trim())
    }
  }

  private clearThemes() {
    const body = document.body

    // body.classList is a DOMTokenList and it does not iterate all the way
    // through with the for loop. (why it doesn't.. ¯\_(ツ)_/¯ - Possibly
    // because we are modifying it as we loop) Hence the extra step of
    // converting it to a string array.
    const classList = [...body.classList]
    for (const className of classList) {
      if (className.startsWith('theme-')) {
        body.classList.remove(className)
      }
    }
  }

  public render() {
    return null
  }
}
