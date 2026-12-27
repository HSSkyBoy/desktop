import { t, type TranslationValues } from '../i18n'
import { type IGitOutput, type IGitProgress } from './git'

type ProgressTranslator = (key: string, options?: TranslationValues) => string

const gitProgressStepRe =
  /^(Enumerating objects|Counting objects|Compressing objects|Receiving objects|Resolving deltas|Writing objects|Checking out files|Updating files|Filtering content|Finding sources|Checking connectivity|Checking objects|Unpacking objects):\s*(.+)$/

const gitTotalRe =
  /^Total (\d+) \(delta (\d+)\), reused (\d+) \(delta (\d+)\), pack-reused (\d+)(?: \(from (\d+)\))?$/

const gitDeltaCompressionRe = /^Delta compression using up to (\d+) threads?$/

const gitCloningIntoRe = /^Cloning into '(.+)'\.\.\.$/

const gitSubmoduleCheckedOutRe = /^Submodule path '(.+)': checked out '(.+)'$/

const gitSubmoduleRegisteredRe =
  /^Submodule '(.+)' \((.+)\) registered for path '(.+)'$/

/**
 * Localize a single line of Git progress output for display in the UI.
 * Unrecognized lines (such as arbitrary remote hook messages) are returned
 * unchanged.
 */
export function localizeGitProgressLine(
  line: string,
  translate: ProgressTranslator = t
): string {
  const trimmed = line.trim()
  if (!trimmed.length) {
    return line
  }

  const isRemote = trimmed.startsWith('remote: ')
  const body = isRemote ? trimmed.slice('remote: '.length) : trimmed
  const wrapRemote = (message: string) =>
    isRemote ? translate('remote: {{message}}', { message }) : message

  const stepMatch = gitProgressStepRe.exec(body)
  if (stepMatch) {
    const [, step, rawDetails] = stepMatch
    let details = rawDetails.trim()
    details = details.replace(/,\s*done\.?$/, () => translate(', done.'))
    details = details.replace(
      /,\s*completed with (\d+) local objects?\.?$/,
      (_, count: string) =>
        count === '1'
          ? translate(', completed with {{count}} local object.', { count })
          : translate(', completed with {{count}} local objects.', { count })
    )
    return wrapRemote(
      translate('{{step}}: {{details}}', {
        step: translate(step),
        details,
      })
    )
  }

  const totalMatch = gitTotalRe.exec(body)
  if (totalMatch) {
    const [, total, delta, reused, reusedDelta, packReused, from] = totalMatch
    if (from !== undefined) {
      return wrapRemote(
        translate(
          'Total {{total}} (delta {{delta}}), reused {{reused}} (delta {{reusedDelta}}), pack-reused {{packReused}} (from {{from}})',
          { total, delta, reused, reusedDelta, packReused, from }
        )
      )
    }
    return wrapRemote(
      translate(
        'Total {{total}} (delta {{delta}}), reused {{reused}} (delta {{reusedDelta}}), pack-reused {{packReused}}',
        { total, delta, reused, reusedDelta, packReused }
      )
    )
  }

  const deltaCompressionMatch = gitDeltaCompressionRe.exec(body)
  if (deltaCompressionMatch) {
    const [, count] = deltaCompressionMatch
    return wrapRemote(
      count === '1'
        ? translate('Delta compression using up to {{count}} thread', { count })
        : translate('Delta compression using up to {{count}} threads', {
            count,
          })
    )
  }

  if (body === 'Everything up-to-date') {
    return wrapRemote(translate('Everything up-to-date'))
  }

  const cloningIntoMatch = gitCloningIntoRe.exec(body)
  if (cloningIntoMatch) {
    return wrapRemote(
      translate("Cloning into '{{path}}'…", { path: cloningIntoMatch[1] })
    )
  }

  const submoduleCheckedOutMatch = gitSubmoduleCheckedOutRe.exec(body)
  if (submoduleCheckedOutMatch) {
    return wrapRemote(
      translate("Submodule path '{{path}}': checked out '{{sha}}'", {
        path: submoduleCheckedOutMatch[1],
        sha: submoduleCheckedOutMatch[2],
      })
    )
  }

  const submoduleRegisteredMatch = gitSubmoduleRegisteredRe.exec(body)
  if (submoduleRegisteredMatch) {
    return wrapRemote(
      translate(
        "Submodule '{{name}}' ({{url}}) registered for path '{{path}}'",
        {
          name: submoduleRegisteredMatch[1],
          url: submoduleRegisteredMatch[2],
          path: submoduleRegisteredMatch[3],
        }
      )
    )
  }

  return line
}

/**
 * Localize a parsed Git progress or context output event for display.
 */
export function localizeGitProgress(
  progress: IGitProgress | IGitOutput,
  translate: ProgressTranslator = t
): string {
  return localizeGitProgressLine(
    progress.kind === 'progress' ? progress.details.text : progress.text,
    translate
  )
}
