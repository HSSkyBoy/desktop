import { describe, it } from 'node:test'
import assert from 'node:assert'
import { getEditorDisplayName } from '../../src/lib/editors/shared'

describe('getEditorDisplayName', () => {
  it('shortens known long JetBrains editor names', () => {
    assert.equal(
      getEditorDisplayName('JetBrains IntelliJ Idea Community Edition'),
      'IntelliJ IDEA CE'
    )
    assert.equal(
      getEditorDisplayName('JetBrains IntelliJ Idea'),
      'IntelliJ IDEA'
    )
    assert.equal(
      getEditorDisplayName('JetBrains PyCharm Community Edition'),
      'PyCharm CE'
    )
    assert.equal(getEditorDisplayName('JetBrains PyCharm'), 'PyCharm')
    assert.equal(
      getEditorDisplayName('IntelliJ Community Edition'),
      'IntelliJ CE'
    )
    assert.equal(
      getEditorDisplayName('PyCharm Community Edition'),
      'PyCharm CE'
    )
  })

  it('returns the original name for editors without a custom alias', () => {
    assert.equal(
      getEditorDisplayName('Visual Studio Code'),
      'Visual Studio Code'
    )
    assert.equal(getEditorDisplayName('JetBrains Rider'), 'JetBrains Rider')
    assert.equal(getEditorDisplayName('toString'), 'toString')
  })
})
