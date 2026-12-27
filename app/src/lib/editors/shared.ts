/**
 * A found external editor on the user's machine
 */
export type FoundEditor = {
  /**
   * The friendly name of the editor, to be used in labels
   */
  editor: string
  /**
   * The executable associated with the editor to launch
   */
  path: string
}

interface IErrorMetadata {
  /** The error dialog should link off to the default editor's website */
  suggestDefaultEditor?: boolean

  /** The error dialog should direct the user to open Preferences */
  openPreferences?: boolean
}

export class ExternalEditorError extends Error {
  /** The error's metadata. */
  public readonly metadata: IErrorMetadata

  public constructor(message: string, metadata: IErrorMetadata = {}) {
    super(message)

    this.metadata = metadata
  }
}

export const suggestedExternalEditor = {
  name: 'Visual Studio Code',
  url: 'https://code.visualstudio.com',
}

const editorDisplayNames = new Map<string, string>([
  ['JetBrains IntelliJ Idea', 'IntelliJ IDEA'],
  ['JetBrains IntelliJ Idea Community Edition', 'IntelliJ IDEA CE'],
  ['JetBrains PyCharm', 'PyCharm'],
  ['JetBrains PyCharm Community Edition', 'PyCharm CE'],
  ['IntelliJ Community Edition', 'IntelliJ CE'],
  ['PyCharm Community Edition', 'PyCharm CE'],
])

/**
 * Return a concise display label for a known external editor name while
 * keeping the underlying identifier stored in preferences unchanged.
 */
export function getEditorDisplayName(name: string): string {
  return editorDisplayNames.get(name) ?? name
}
