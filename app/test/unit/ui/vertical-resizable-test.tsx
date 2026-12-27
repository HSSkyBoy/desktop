import assert from 'node:assert'
import { beforeEach, describe, it } from 'node:test'
import * as React from 'react'
import { fireEvent, render, screen } from '../../helpers/ui/render'
import {
  PersistedVerticalResizable,
  VerticalResizable,
} from '../../../src/ui/resizable/vertical-resizable'

function mockOffsetHeight(element: HTMLElement, value: number) {
  Object.defineProperty(element, 'offsetHeight', {
    configurable: true,
    get: () => value,
  })
}

describe('VerticalResizable', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('resizes via mouse drag and clamps to min/max bounds', () => {
    const resized: number[] = []
    const view = render(
      <VerticalResizable
        description="commit message"
        minimumHeight={80}
        maximumHeight={240}
        onResize={height => resized.push(height)}
        onReset={() => {}}
      >
        <div>content</div>
      </VerticalResizable>
    )

    const panel = view.container.querySelector('.vertical-resizable-component')
    assert.ok(panel instanceof HTMLElement)
    mockOffsetHeight(panel, 120)

    const handle = screen.getByRole('button', {
      name: 'Resize commit message. Use Up or Down to resize and Enter to reset.',
    })

    fireEvent.mouseDown(handle, { button: 0, clientY: 500 })
    fireEvent.mouseMove(document, { clientY: 460 })
    fireEvent.mouseMove(document, { clientY: 200 })
    fireEvent.mouseMove(document, { clientY: 700 })
    fireEvent.mouseUp(document)

    assert.deepStrictEqual(resized, [160, 240, 80])
  })

  it('resizes with ArrowUp/ArrowDown and resets on Enter, Space, and double-click', () => {
    const resized: number[] = []
    let resets = 0

    const view = render(
      <VerticalResizable
        description="commit message"
        onResize={height => resized.push(height)}
        onReset={() => {
          resets += 1
        }}
      >
        <div>content</div>
      </VerticalResizable>
    )

    const panel = view.container.querySelector('.vertical-resizable-component')
    assert.ok(panel instanceof HTMLElement)
    mockOffsetHeight(panel, 150)

    const handle = screen.getByRole('button', {
      name: 'Resize commit message. Use Up or Down to resize and Enter to reset.',
    })

    fireEvent.keyDown(handle, { key: 'ArrowUp' })
    fireEvent.keyDown(handle, { key: 'ArrowDown' })
    fireEvent.keyDown(handle, { key: 'ArrowUp', shiftKey: true })
    fireEvent.keyDown(handle, { key: 'Enter' })
    fireEvent.keyDown(handle, { key: ' ' })
    fireEvent.doubleClick(handle)

    assert.deepStrictEqual(resized, [155, 145])
    assert.strictEqual(resets, 3)
  })

  it('persists and resets height in localStorage via PersistedVerticalResizable', () => {
    const storageKey = 'test-vertical-resizable-height'
    localStorage.setItem(storageKey, '180')

    const view = render(
      <PersistedVerticalResizable
        id="resizable-commit-message"
        storageKey={storageKey}
        description="commit message"
      >
        <div>content</div>
      </PersistedVerticalResizable>
    )

    const panel = view.container.querySelector('#resizable-commit-message')
    assert.ok(panel instanceof HTMLElement)
    assert.strictEqual(panel.style.height, '180px')
    assert.strictEqual(panel.getAttribute('data-resized'), '')

    mockOffsetHeight(panel, 180)
    const handle = screen.getByRole('button', {
      name: 'Resize commit message. Use Up or Down to resize and Enter to reset.',
    })

    fireEvent.keyDown(handle, { key: 'ArrowUp' })
    assert.strictEqual(localStorage.getItem(storageKey), '185')
    assert.strictEqual(panel.style.height, '185px')

    fireEvent.doubleClick(handle)
    assert.strictEqual(localStorage.getItem(storageKey), null)
    assert.strictEqual(panel.style.height, '')
    assert.strictEqual(panel.getAttribute('data-resized'), null)
  })
})
