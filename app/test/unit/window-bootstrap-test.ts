import assert from 'node:assert'
import { describe, it } from 'node:test'
import {
  encodeWindowBootstrapHash,
  parseWindowBootstrapHash,
} from '../../src/lib/window-bootstrap'

describe('window-bootstrap', () => {
  it('round-trips coordinator window with default repository restoration', () => {
    const hash = encodeWindowBootstrapHash({
      localeCountryCode: 'TW',
      openRepositoryListOnLoad: false,
      isCoordinator: true,
    })

    assert.deepStrictEqual(parseWindowBootstrapHash(hash), {
      localeCountryCode: 'TW',
      initialRepositoryId: undefined,
      openRepositoryListOnLoad: false,
      isCoordinator: true,
    })
  })

  it('round-trips blank new window with repository list open', () => {
    const hash = encodeWindowBootstrapHash({
      localeCountryCode: 'US',
      initialRepositoryId: null,
      openRepositoryListOnLoad: true,
      isCoordinator: false,
    })

    assert.deepStrictEqual(parseWindowBootstrapHash(hash), {
      localeCountryCode: 'US',
      initialRepositoryId: null,
      openRepositoryListOnLoad: true,
      isCoordinator: false,
    })
  })

  it('round-trips explicit repository id for secondary window', () => {
    const hash = encodeWindowBootstrapHash({
      localeCountryCode: 'JP',
      initialRepositoryId: 42,
      openRepositoryListOnLoad: false,
      isCoordinator: false,
    })

    assert.deepStrictEqual(parseWindowBootstrapHash(hash), {
      localeCountryCode: 'JP',
      initialRepositoryId: 42,
      openRepositoryListOnLoad: false,
      isCoordinator: false,
    })
  })

  it('defaults isCoordinator to true and ignores invalid repo ids', () => {
    assert.deepStrictEqual(parseWindowBootstrapHash('#lc=CN&repoId=abc'), {
      localeCountryCode: 'CN',
      initialRepositoryId: undefined,
      openRepositoryListOnLoad: false,
      isCoordinator: true,
    })
  })
})
