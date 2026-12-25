import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  resolveSystemLocale,
  resolveLanguagePreference,
} from '../../src/lib/i18n/types'
import { getCurrentLocale, localizeGitHubDocsUrl, t } from '../../src/lib/i18n'

import zhCN from '../../src/lib/i18n/locales/zh-CN.json'
import zhTW from '../../src/lib/i18n/locales/zh-TW.json'
import ja from '../../src/lib/i18n/locales/ja.json'
import ko from '../../src/lib/i18n/locales/ko.json'
import ru from '../../src/lib/i18n/locales/ru.json'

describe('i18n', () => {
  it('resolves OS locales to supported languages', () => {
    assert.strictEqual(resolveSystemLocale('zh-CN'), 'zh-CN')
    assert.strictEqual(resolveSystemLocale('zh_Hans_CN'), 'zh-CN')
    assert.strictEqual(resolveSystemLocale('zh-TW'), 'zh-TW')
    assert.strictEqual(resolveSystemLocale('zh-HK'), 'zh-TW')
    assert.strictEqual(resolveSystemLocale('zh-Hant'), 'zh-TW')
    assert.strictEqual(resolveSystemLocale('ja-JP'), 'ja')
    assert.strictEqual(resolveSystemLocale('ko-KR'), 'ko')
    assert.strictEqual(resolveSystemLocale('ru-RU'), 'ru')
    assert.strictEqual(resolveSystemLocale('fr-FR'), 'en')
    assert.strictEqual(resolveSystemLocale(''), 'en')
  })

  it('respects explicit language preferences over system locale', () => {
    assert.strictEqual(resolveLanguagePreference('system', 'ja-JP'), 'ja')
    assert.strictEqual(resolveLanguagePreference('ru', 'zh-CN'), 'ru')
    assert.strictEqual(resolveLanguagePreference('en', 'zh-TW'), 'en')
  })

  it('defaults to English in test environments so upstream tests stay deterministic', () => {
    assert.strictEqual(getCurrentLocale(), 'en')
    assert.strictEqual(t('Follow system'), 'Follow system')
    assert.strictEqual(
      localizeGitHubDocsUrl('https://docs.github.com/en/desktop'),
      'https://docs.github.com/en/desktop'
    )
  })

  it('keeps identical translation key sets across all 5 non-English locales', () => {
    const baseKeys = Object.keys(zhCN).sort()
    for (const [name, dict] of [
      ['zh-TW', zhTW],
      ['ja', ja],
      ['ko', ko],
      ['ru', ru],
    ] as const) {
      assert.deepStrictEqual(
        Object.keys(dict).sort(),
        baseKeys,
        `Key mismatch in ${name}.json`
      )
    }
  })
})
