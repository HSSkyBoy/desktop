const leadingWhitespacePattern = /^\s*/
const autosquashPrefixPattern = /^(?:(?:fixup|squash|amend)![ \t]+)+/
const wrapperPrefixPattern = /^(?:Merge|Revert|Reapply)[ \t]+"?/
const horizontalWhitespacePattern = /^[ \t]*/
const conventionalHeaderPattern =
  /^([A-Za-z][A-Za-z0-9_-]{0,19})(?:\(([^)\r\n]+)\))?(!)?:[ \t]+/

/** A parsed Conventional Commit prefix. */
export interface IConventionalCommit {
  /** The raw, lower-case type (e.g. `feat`). Used to pick the badge color. */
  readonly rawType: string

  /** The display label shown in the badge (preserving original casing, plus `!` if breaking). */
  readonly label: string

  /** The optional scope (the text inside the parentheses), or null. */
  readonly scope: string | null

  /** Plain text rendered before the badge: `Merge `, `Revert "`, autosquash prefixes, etc. */
  readonly leftSideText: string

  /** The remainder of the summary rendered after the badge, with the prefix stripped. */
  readonly rightSideText: string
}

/**
 * Parses a commit summary as a Conventional Commit.
 *
 * Returns the parsed prefix (type, scope, breaking-change marker, leading wrapper text,
 * and remaining summary) when the summary starts with a valid Conventional Commit prefix,
 * or `null` otherwise. Uses linear-time anchored regex steps to avoid backtracking risk.
 */
export function parseConventionalCommit(
  summary: string
): IConventionalCommit | null {
  let cursor = 0
  const leadingMatch = leadingWhitespacePattern.exec(summary)
  if (leadingMatch !== null) {
    cursor += leadingMatch[0].length
  }

  let leftSideText = ''
  const autosquashMatch = autosquashPrefixPattern.exec(summary.slice(cursor))
  if (autosquashMatch !== null) {
    leftSideText += autosquashMatch[0]
    cursor += autosquashMatch[0].length
  }

  const wrapperMatch = wrapperPrefixPattern.exec(summary.slice(cursor))
  if (wrapperMatch !== null) {
    leftSideText += wrapperMatch[0]
    cursor += wrapperMatch[0].length
  }

  const gapMatch = horizontalWhitespacePattern.exec(summary.slice(cursor))
  if (gapMatch !== null) {
    cursor += gapMatch[0].length
  }

  const headerMatch = conventionalHeaderPattern.exec(summary.slice(cursor))
  if (headerMatch === null) {
    return null
  }

  const matchedType = headerMatch[1]
  const matchedScope = headerMatch[2]
  const isBreaking = headerMatch[3] !== undefined

  if (matchedScope !== undefined && matchedScope.trim().length === 0) {
    return null
  }

  const rightSideText = summary.slice(cursor + headerMatch[0].length)
  if (rightSideText.trim().length === 0) {
    return null
  }

  return {
    rawType: matchedType.toLowerCase(),
    label: isBreaking ? `${matchedType}!` : matchedType,
    scope: matchedScope ?? null,
    leftSideText,
    rightSideText,
  }
}
