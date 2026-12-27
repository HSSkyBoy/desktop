import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  localizeGitProgress,
  localizeGitProgressLine,
} from '../../../src/lib/progress'
import type { TranslationValues } from '../../../src/lib/i18n'
import zhTW from '../../../src/lib/i18n/locales/zh-TW.json'
import zhCN from '../../../src/lib/i18n/locales/zh-CN.json'
import ja from '../../../src/lib/i18n/locales/ja.json'
import ko from '../../../src/lib/i18n/locales/ko.json'
import ru from '../../../src/lib/i18n/locales/ru.json'

function createTranslator(dict: Record<string, string>) {
  return (key: string, options?: TranslationValues): string => {
    const template = dict[key] ?? key
    if (!options) {
      return template
    }
    return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) =>
      options[name] !== undefined && options[name] !== null
        ? String(options[name])
        : ''
    )
  }
}

const tZhTW = createTranslator(zhTW)
const tZhCN = createTranslator(zhCN)
const tJa = createTranslator(ja)
const tKo = createTranslator(ko)
const tRu = createTranslator(ru)

describe('localizeGitProgressLine', () => {
  it('localizes remote compressing objects done line', () => {
    const line = 'remote: Compressing objects: 100% (3/3), done.'
    assert.strictEqual(localizeGitProgressLine(line), line)
    assert.strictEqual(
      localizeGitProgressLine(line, tZhTW),
      '遠端：正在壓縮物件：100% (3/3)，完成。'
    )
    assert.strictEqual(
      localizeGitProgressLine(line, tZhCN),
      '远程：正在压缩对象：100% (3/3)，完成。'
    )
    assert.strictEqual(
      localizeGitProgressLine(line, tJa),
      'リモート: オブジェクトを圧縮中: 100% (3/3)、完了。'
    )
    assert.strictEqual(
      localizeGitProgressLine(line, tKo),
      '원격: 오브젝트 압축 중: 100% (3/3), 완료.'
    )
    assert.strictEqual(
      localizeGitProgressLine(line, tRu),
      'Удалённый: Сжатие объектов: 100% (3/3), готово.'
    )
  })

  it('localizes counting objects done line', () => {
    assert.strictEqual(
      localizeGitProgressLine('remote: Counting objects: 167587, done.', tZhTW),
      '遠端：正在計算物件：167587，完成。'
    )
  })

  it('localizes receiving objects with throughput', () => {
    assert.strictEqual(
      localizeGitProgressLine(
        'Receiving objects:  99% (166741/167587), 267.24 MiB | 2.40 MiB/s',
        tZhTW
      ),
      '正在接收物件：99% (166741/167587), 267.24 MiB | 2.40 MiB/s'
    )
  })

  it('localizes resolving deltas with plural and singular local object counts', () => {
    assert.strictEqual(
      localizeGitProgressLine(
        'Resolving deltas: 100% (18/18), completed with 5 local objects.',
        tZhTW
      ),
      '正在解析差異：100% (18/18)，已完成（含 5 個本機物件）。'
    )
    assert.strictEqual(
      localizeGitProgressLine(
        'Resolving deltas: 100% (1/1), completed with 1 local object.',
        tRu
      ),
      'Определение изменений: 100% (1/1), завершено с 1 локальным объектом.'
    )
  })

  it('localizes checking out files done without trailing period', () => {
    assert.strictEqual(
      localizeGitProgressLine(
        'Checking out files: 100% (728/728), done',
        tZhTW
      ),
      '正在簽出檔案：100% (728/728)，完成。'
    )
  })

  it('localizes remote total line with trailing spaces and from variant', () => {
    assert.strictEqual(
      localizeGitProgressLine(
        'remote: Total 167587 (delta 19), reused 11 (delta 11), pack-reused 167554         ',
        tZhTW
      ),
      '遠端：共 167587 個物件（差異 19），重用 11 個（差異 11），封包重用 167554 個'
    )
    assert.strictEqual(
      localizeGitProgressLine(
        'remote: Total 12 (delta 4), reused 8 (delta 2), pack-reused 4 (from 0)',
        tZhCN
      ),
      '远程：共 12 个对象（增量 4），重用 8 个（增量 2），包重用 4 个（来自 0）'
    )
  })

  it('localizes delta compression and everything up-to-date lines', () => {
    assert.strictEqual(
      localizeGitProgressLine(
        'Delta compression using up to 16 threads',
        tZhTW
      ),
      '正在使用最多 16 個執行緒進行差異壓縮'
    )
    assert.strictEqual(
      localizeGitProgressLine('Delta compression using up to 1 thread', tRu),
      'Сжатие дельт с использованием до 1 потока'
    )
    assert.strictEqual(
      localizeGitProgressLine('Everything up-to-date', tZhTW),
      '所有內容皆為最新'
    )
  })

  it('localizes cloning and submodule progress lines', () => {
    assert.strictEqual(
      localizeGitProgressLine("Cloning into 'repo'...", tZhTW),
      "正在複製到 'repo'…"
    )
    assert.strictEqual(
      localizeGitProgressLine(
        "Submodule path 'foo': checked out 'abc123'",
        tZhTW
      ),
      "子模組路徑 'foo'：已簽出 'abc123'"
    )
    assert.strictEqual(
      localizeGitProgressLine(
        "Submodule 'foo' (https://example.com/foo.git) registered for path 'deps/foo'",
        tZhTW
      ),
      "已為路徑 'deps/foo' 註冊子模組 'foo' (https://example.com/foo.git)"
    )
  })

  it('leaves unrecognized lines unchanged', () => {
    const pushTarget = 'To https://github.com/user/repo.git'
    const remotePrBanner =
      'remote: Create a pull request for feature on GitHub by visiting:'
    assert.strictEqual(localizeGitProgressLine(pushTarget, tZhTW), pushTarget)
    assert.strictEqual(
      localizeGitProgressLine(remotePrBanner, tZhTW),
      remotePrBanner
    )
    assert.strictEqual(localizeGitProgressLine('', tZhTW), '')
  })

  it('localizes both IGitProgress and IGitOutput events', () => {
    assert.strictEqual(
      localizeGitProgress(
        {
          kind: 'progress',
          percent: 0.1,
          details: {
            title: 'remote: Compressing objects',
            value: 3,
            total: 3,
            percent: 100,
            done: true,
            text: 'remote: Compressing objects: 100% (3/3), done.',
          },
        },
        tZhTW
      ),
      '遠端：正在壓縮物件：100% (3/3)，完成。'
    )
    assert.strictEqual(
      localizeGitProgress(
        {
          kind: 'context',
          percent: 0,
          text: 'remote: Counting objects: 10, done.',
        },
        tZhTW
      ),
      '遠端：正在計算物件：10，完成。'
    )
  })
})
