import assert from 'node:assert'
import { describe, it } from 'node:test'
import * as React from 'react'
import { render, screen, fireEvent } from '../../helpers/ui/render'
import { Appearance } from '../../../src/ui/preferences/appearance'
import { ApplicationTheme } from '../../../src/ui/lib/application-theme'
import {
  getDateFormatPreference,
  getTimeFormatPreference,
  getNumberFormatPreference,
} from '../../../src/models/formatting-preferences'

function renderAppearance(
  overrides: Partial<React.ComponentProps<typeof Appearance>> = {}
) {
  const changes: boolean[] = []
  const badgeChanges: boolean[] = []
  const props: React.ComponentProps<typeof Appearance> = {
    selectedTheme: ApplicationTheme.Light,
    onSelectedThemeChanged: () => {},
    selectedThemePalette: 'default',
    onSelectedThemePaletteChanged: () => {},
    selectedFontFamily: 'system',
    onSelectedFontFamilyChanged: () => {},
    selectedCustomFontFamily: '',
    onSelectedCustomFontFamilyChanged: () => {},
    selectedFontSize: 12,
    onSelectedFontSizeChanged: () => {},
    selectedTabSize: 4,
    onSelectedTabSizeChanged: () => {},
    selectedDateFormat: getDateFormatPreference(),
    onSelectedDateFormatChanged: () => {},
    selectedTimeFormat: getTimeFormatPreference(),
    onSelectedTimeFormatChanged: () => {},
    selectedNumberFormat: getNumberFormatPreference(),
    onSelectedNumberFormatChanged: () => {},
    preferAbsoluteDates: false,
    onPreferAbsoluteDatesChanged: () => {},
    alwaysShowWorktreeList: false,
    onAlwaysShowWorktreeListChanged: (value: boolean) => changes.push(value),
    showConventionalCommitBadges: true,
    onShowConventionalCommitBadgesChanged: (value: boolean) =>
      badgeChanges.push(value),
    ...overrides,
  }
  const view = render(<Appearance {...props} />)
  return { ...view, props, changes, badgeChanges }
}

describe('Appearance preferences', () => {
  it('shows the worktree preference below Diff Tab Size in Miscellaneous', () => {
    renderAppearance()

    const heading = screen.getByRole('heading', { name: 'Miscellaneous' })
    const tabSize = screen.getByRole('combobox', { name: /Diff Tab Size/i })
    const checkbox = screen.getByRole('checkbox', {
      name: 'Always show worktree list',
    })

    assert.strictEqual(
      heading.parentElement,
      tabSize.closest('.appearance-section')
    )
    assert.strictEqual(
      heading.parentElement,
      checkbox.closest('.appearance-section')
    )
    assert.ok(
      tabSize.compareDocumentPosition(checkbox) &
        Node.DOCUMENT_POSITION_FOLLOWING
    )
    assert.ok(checkbox instanceof HTMLInputElement)
    assert.strictEqual(checkbox.checked, false)
  })

  it('reports enabling and disabling the preference and reflects updated props', () => {
    const { rerender, props, changes } = renderAppearance()
    const checkbox = screen.getByRole('checkbox', {
      name: 'Always show worktree list',
    })
    fireEvent.click(checkbox)
    assert.deepStrictEqual(changes, [true])

    rerender(<Appearance {...props} alwaysShowWorktreeList={true} />)
    assert.ok(checkbox instanceof HTMLInputElement)
    assert.strictEqual(checkbox.checked, true)

    fireEvent.click(checkbox)
    assert.deepStrictEqual(changes, [true, false])
  })

  it('allows selecting community color palettes and updates swatch assets', () => {
    const selectedPalettes: string[] = []
    const { container, rerender, props } = renderAppearance({
      onSelectedThemePaletteChanged: palette => selectedPalettes.push(palette),
    })

    const paletteSelect = screen.getByRole('combobox', {
      name: 'Color palette',
    })
    fireEvent.change(paletteSelect, { target: { value: 'catppuccin' } })
    fireEvent.change(paletteSelect, { target: { value: 'nord' } })
    fireEvent.change(paletteSelect, { target: { value: 'tokyonight' } })
    fireEvent.change(paletteSelect, { target: { value: 'dracula' } })
    fireEvent.change(paletteSelect, { target: { value: 'gruvbox' } })
    fireEvent.change(paletteSelect, { target: { value: 'rosepine' } })
    fireEvent.change(paletteSelect, { target: { value: 'everforest' } })
    fireEvent.change(paletteSelect, { target: { value: 'solarized' } })
    fireEvent.change(paletteSelect, { target: { value: 'gemini' } })
    assert.deepStrictEqual(selectedPalettes, [
      'catppuccin',
      'nord',
      'tokyonight',
      'dracula',
      'gruvbox',
      'rosepine',
      'everforest',
      'solarized',
      'gemini',
    ])

    for (const palette of [
      'catppuccin',
      'nord',
      'tokyonight',
      'dracula',
      'gruvbox',
      'rosepine',
      'everforest',
      'solarized',
      'gemini',
    ] as const) {
      rerender(<Appearance {...props} selectedThemePalette={palette} />)
      const swatchSrcs = [
        ...container.querySelectorAll('.theme-selector img'),
      ].map(img => img.getAttribute('src') ?? '')
      assert.ok(
        swatchSrcs.some(src => src.includes(`ghd_${palette}_light.svg`))
      )
      assert.ok(swatchSrcs.some(src => src.includes(`ghd_${palette}_dark.svg`)))
    }
  })

  it('reports font family, custom font input, and font size changes', () => {
    const fontFamilies: string[] = []
    const customFonts: string[] = []
    const fontSizes: number[] = []
    const { rerender, props } = renderAppearance({
      onSelectedFontFamilyChanged: font => fontFamilies.push(font),
      onSelectedCustomFontFamilyChanged: value => customFonts.push(value),
      onSelectedFontSizeChanged: size => fontSizes.push(size),
    })

    const fontSelect = screen.getByRole('combobox', { name: 'Font' })
    fireEvent.change(fontSelect, { target: { value: 'custom' } })
    assert.deepStrictEqual(fontFamilies, ['custom'])

    assert.strictEqual(
      screen.queryByRole('textbox', { name: 'Custom font family' }),
      null
    )

    rerender(<Appearance {...props} selectedFontFamily="custom" />)
    const customInput = screen.getByRole('textbox', {
      name: 'Custom font family',
    })
    fireEvent.change(customInput, { target: { value: 'Inter' } })
    assert.deepStrictEqual(customFonts, ['Inter'])

    const fontSizeSelect = screen.getByRole('combobox', { name: 'Font size' })
    fireEvent.change(fontSizeSelect, { target: { value: '14' } })
    assert.deepStrictEqual(fontSizes, [14])
  })

  it('shows the Conventional Commits badges checkbox in Miscellaneous and reports toggles', () => {
    const { rerender, props, badgeChanges } = renderAppearance()
    const heading = screen.getByRole('heading', { name: 'Miscellaneous' })
    const checkbox = screen.getByRole('checkbox', {
      name: 'Show Conventional Commits prefixes as badges',
    })

    assert.strictEqual(
      heading.parentElement,
      checkbox.closest('.appearance-section')
    )
    assert.ok(checkbox instanceof HTMLInputElement)
    assert.strictEqual(checkbox.checked, true)

    fireEvent.click(checkbox)
    assert.deepStrictEqual(badgeChanges, [false])

    rerender(<Appearance {...props} showConventionalCommitBadges={false} />)
    assert.strictEqual(checkbox.checked, false)

    fireEvent.click(checkbox)
    assert.deepStrictEqual(badgeChanges, [false, true])
  })
})
