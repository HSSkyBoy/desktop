import { RequestChannels, RequestResponseChannels } from '../lib/ipc-shared'
// eslint-disable-next-line no-restricted-imports
import { ipcMain } from 'electron'
import { IpcMainEvent, IpcMainInvokeEvent } from 'electron/main'
import { isTrustedIPCSender } from './trusted-ipc-sender'

type RequestChannelListener<T extends keyof RequestChannels> = (
  event: IpcMainEvent,
  ...args: Parameters<RequestChannels[T]>
) => void

type RequestResponseChannelListener<T extends keyof RequestResponseChannels> = (
  event: IpcMainInvokeEvent,
  ...args: Parameters<RequestResponseChannels[T]>
) => ReturnType<RequestResponseChannels[T]>

const wrappedListeners = new WeakMap<
  (...args: any[]) => any,
  Map<string, (...args: any[]) => any>
>()

function getOrCreateWrappedListener<
  E extends IpcMainEvent | IpcMainInvokeEvent,
  R
>(channel: string, listener: (event: E, ...a: any) => R) {
  let byChannel = wrappedListeners.get(listener)
  if (byChannel === undefined) {
    byChannel = new Map()
    wrappedListeners.set(listener, byChannel)
  }
  let wrapped = byChannel.get(channel)
  if (wrapped === undefined) {
    wrapped = safeListener(listener)
    byChannel.set(channel, wrapped)
  }
  return wrapped
}

/**
 * Subscribes to the specified IPC channel and provides strong typing of
 * the channel name, and request parameters. This is the equivalent of
 * using ipcMain.on.
 */
export function on<T extends keyof RequestChannels>(
  channel: T,
  listener: RequestChannelListener<T>
) {
  ipcMain.on(channel, getOrCreateWrappedListener(channel, listener))
}

/**
 * Unsubscribes a listener previously registered with `on`.
 */
export function removeListener<T extends keyof RequestChannels>(
  channel: T,
  listener: RequestChannelListener<T>
) {
  const wrapped = wrappedListeners.get(listener)?.get(channel)
  if (wrapped !== undefined) {
    ipcMain.removeListener(channel, wrapped)
    wrappedListeners.get(listener)?.delete(channel)
  }
}

/**
 * Subscribes to the specified IPC channel and provides strong typing of
 * the channel name, and request parameters. This is the equivalent of
 * using ipcMain.once
 */
export function once<T extends keyof RequestChannels>(
  channel: T,
  listener: RequestChannelListener<T>
) {
  ipcMain.once(channel, safeListener(listener))
}

/**
 * Subscribes to the specified invokeable IPC channel and provides strong typing
 * of the channel name, and request parameters. This is the equivalent of using
 * ipcMain.handle.
 */
export function handle<T extends keyof RequestResponseChannels>(
  channel: T,
  listener: RequestResponseChannelListener<T>
) {
  ipcMain.handle(channel, safeListener(listener))
}

function safeListener<E extends IpcMainEvent | IpcMainInvokeEvent, R>(
  listener: (event: E, ...a: any) => R
) {
  return (event: E, ...args: any) => {
    if (!isTrustedIPCSender(event.sender)) {
      log.error(
        `IPC message received from invalid sender: ${event.senderFrame?.url}`
      )
      return
    }

    return listener(event, ...args)
  }
}
