import assert from 'node:assert'
import { beforeEach, describe, it } from 'node:test'
import {
  applyTypographyPreferences,
  buildSansSerifFontStack,
  computeFontSizeVariables,
  customFontFamilyKey,
  defaultFontFamily,
  defaultFontSize,
  defaultShowConventionalCommitBadges,
  defaultThemePalette,
  fontFamilyKey,
  fontSizeKey,
  getPersistedCustomFontFamily,
  getPersistedFontFamily,
  getPersistedFontSize,
  getPersistedShowConventionalCommitBadges,
  getPersistedThemePalette,
  isThemePalette,
  sanitizeCustomFontFamily,
  setPersistedCustomFontFamily,
  setPersistedFontFamily,
  setPersistedFontSize,
  setPersistedShowConventionalCommitBadges,
  setPersistedThemePalette,
  showConventionalCommitBadgesKey,
  themePaletteKey,
  themePalettes,
} from '../../src/ui/lib/appearance-settings'

describe('appearance settings', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('style')
  })

  it('sanitizes custom font family names safely', () => {
    assert.strictEqual(
      sanitizeCustomFontFamily('  Inter, "Noto Sans TC"; color: red {}  '),
      "Inter, 'Noto Sans TC color red'"
    )
    assert.strictEqual(sanitizeCustomFontFamily('   ,  '), '')
    assert.strictEqual(
      sanitizeCustomFontFamily('JetBrains Mono, "Maple Mono"'),
      "'JetBrains Mono', 'Maple Mono'"
    )
  })

  it('builds font stacks and returns null for system default or empty custom input', () => {
    assert.strictEqual(buildSansSerifFontStack('system', ''), null)
    assert.strictEqual(buildSansSerifFontStack('custom', '   '), null)

    const serif = buildSansSerifFontStack('serif', '')
    assert.ok(serif?.startsWith("Georgia, 'Times New Roman', serif,"))

    const mono = buildSansSerifFontStack('monospace', '')
    assert.ok(mono?.startsWith('SFMono-Regular, Consolas,'))

    const custom = buildSansSerifFontStack('custom', 'Inter, Noto Sans TC')
    assert.ok(
      custom?.startsWith("Inter, 'Noto Sans TC', system-ui, sans-serif,")
    )
  })

  it('computes scaled font size variables relative to default 12px', () => {
    assert.strictEqual(computeFontSizeVariables(12), null)

    const larger = computeFontSizeVariables(14)
    assert.deepStrictEqual(larger, {
      '--font-size-xs': '11px',
      '--font-size-sm': '13px',
      '--font-size': '14px',
      '--font-size-md': '16px',
      '--font-size-lg': '30px',
      '--font-size-xl': '34px',
      '--font-size-xxl': '44px',
      '--button-height': '28px',
      '--text-field-height': '28px',
      '--tab-bar-height': '32px',
    })

    const smaller = computeFontSizeVariables(11)
    assert.strictEqual(smaller?.['--font-size-xs'], '9px')
    assert.strictEqual(smaller?.['--font-size-sm'], '10px')
    assert.strictEqual(smaller?.['--font-size'], '11px')
    assert.strictEqual(smaller?.['--button-height'], '24px')
    assert.strictEqual(smaller?.['--tab-bar-height'], '28px')
  })

  it('persists valid preferences and falls back safely for invalid values', () => {
    assert.strictEqual(getPersistedThemePalette(), defaultThemePalette)
    assert.strictEqual(getPersistedFontFamily(), defaultFontFamily)
    assert.strictEqual(getPersistedCustomFontFamily(), '')
    assert.strictEqual(getPersistedFontSize(), defaultFontSize)
    assert.strictEqual(
      getPersistedShowConventionalCommitBadges(),
      defaultShowConventionalCommitBadges
    )

    for (const palette of themePalettes) {
      assert.strictEqual(isThemePalette(palette), true)
      setPersistedThemePalette(palette)
      assert.strictEqual(getPersistedThemePalette(), palette)
    }

    setPersistedThemePalette('catppuccin')
    setPersistedFontFamily('custom')
    setPersistedCustomFontFamily('Inter')
    setPersistedFontSize(14)
    setPersistedShowConventionalCommitBadges(false)

    assert.strictEqual(getPersistedThemePalette(), 'catppuccin')
    assert.strictEqual(getPersistedFontFamily(), 'custom')
    assert.strictEqual(getPersistedCustomFontFamily(), 'Inter')
    assert.strictEqual(getPersistedFontSize(), 14)
    assert.strictEqual(getPersistedShowConventionalCommitBadges(), false)

    localStorage.setItem(themePaletteKey, 'unknown')
    localStorage.setItem(fontFamilyKey, 'unknown')
    localStorage.setItem(customFontFamilyKey, 'Maple Mono')
    localStorage.setItem(fontSizeKey, '999')
    localStorage.setItem(showConventionalCommitBadgesKey, '1')

    assert.strictEqual(getPersistedThemePalette(), 'default')
    assert.strictEqual(getPersistedFontFamily(), 'system')
    assert.strictEqual(getPersistedCustomFontFamily(), 'Maple Mono')
    assert.strictEqual(getPersistedFontSize(), 12)
    assert.strictEqual(getPersistedShowConventionalCommitBadges(), true)
  })

  it('applies and clears inline CSS variables on documentElement', () => {
    applyTypographyPreferences('custom', 'Inter', 14)
    assert.ok(
      document.documentElement.style
        .getPropertyValue('--font-family-sans-serif')
        .startsWith('Inter,')
    )
    assert.strictEqual(
      document.documentElement.style.getPropertyValue('--font-size'),
      '14px'
    )
    assert.strictEqual(
      document.documentElement.style.getPropertyValue('--button-height'),
      '28px'
    )

    applyTypographyPreferences('system', '', 12)
    assert.strictEqual(
      document.documentElement.style.getPropertyValue(
        '--font-family-sans-serif'
      ),
      ''
    )
    assert.strictEqual(
      document.documentElement.style.getPropertyValue('--font-size'),
      ''
    )
    assert.strictEqual(
      document.documentElement.style.getPropertyValue('--button-height'),
      ''
    )
  })
})
