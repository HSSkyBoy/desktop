import { IAPIAgentMergeEnrollment } from './api'
import { APIError } from './http'
import { HttpStatusCode } from './http-status-code'
import { t } from './i18n'

/** An action Copilot agent merge may take, as named by GitHub's REST API. */
export type AgentMergeAction =
  | 'fix_ci'
  | 'resolve_merge_conflicts'
  | 'respond_to_reviewers'

/** The agent merge actions, in display order. */
export const agentMergeActions: ReadonlyArray<AgentMergeAction> = [
  'fix_ci',
  'resolve_merge_conflicts',
  'respond_to_reviewers',
]

/** Get the user-facing label for an agent merge action, matching GitHub.com. */
export function getAgentMergeActionLabel(action: AgentMergeAction): string {
  switch (action) {
    case 'fix_ci':
      return t('Fix failed Actions workflows')
    case 'resolve_merge_conflicts':
      return t('Resolve merge conflicts')
    case 'respond_to_reviewers':
      return t('Address review feedback')
  }
}

/** A pull request's enabled Copilot agent merge enrollment. */
export interface IAgentMergeEnrollment {
  /** The saved actions Desktop knows, in display order. */
  readonly actions: ReadonlyArray<AgentMergeAction>
  /** Saved actions Desktop doesn't know, which it must preserve. */
  readonly unknownActions: ReadonlyArray<string>
  /** The id of the user who enrolled the pull request. */
  readonly userId: number
}

/** Split an enrollment's saved actions into known and unknown actions. */
export function parseAgentMergeEnrollment(
  enrollment: IAPIAgentMergeEnrollment
): IAgentMergeEnrollment {
  const saved = enrollment.allowed_actions
  return {
    actions: agentMergeActions.filter(a => saved.includes(a)),
    unknownActions: saved.filter(a => !agentMergeActions.some(k => k === a)),
    userId: enrollment.user.id,
  }
}

/** The enrollment request that failed. */
export type AgentMergeOperation = 'read' | 'update' | 'disable'

/** Failures reported by agent merge requests. */
export type AgentMergeErrorKind =
  | 'unauthenticated'
  | 'forbidden'
  | 'not-found'
  | 'conflict'
  | 'invalid-request'
  | 'unavailable'
  | 'unknown'

/** Classify a thrown request error. GET returns null rather than throwing on 404. */
export function getAgentMergeErrorKind(error: unknown): AgentMergeErrorKind {
  if (!(error instanceof APIError)) {
    // Fetch rejects with a TypeError on network failures.
    return error instanceof TypeError ? 'unavailable' : 'unknown'
  }

  switch (error.responseStatus) {
    case HttpStatusCode.Unauthorized:
      return 'unauthenticated'
    case HttpStatusCode.Forbidden:
      return 'forbidden'
    case HttpStatusCode.NotFound:
      return 'not-found'
    case 409:
      return 'conflict'
    case HttpStatusCode.BadRequest:
    case 422:
      return 'invalid-request'
    case HttpStatusCode.TooManyRequests:
      return 'unavailable'
    default:
      return error.responseStatus >= 500 ? 'unavailable' : 'unknown'
  }
}

/** Explain a failed request without exposing the raw API response. */
export function getAgentMergeErrorMessage(
  kind: AgentMergeErrorKind,
  operation: AgentMergeOperation
): string {
  switch (kind) {
    case 'unauthenticated':
      return t('Sign in to GitHub again to use Copilot agent merge.')
    case 'forbidden':
      switch (operation) {
        case 'read':
          return t(
            "GitHub didn't allow you to view agent merge settings for this pull request."
          )
        case 'update':
          return t(
            "GitHub didn't allow you to change agent merge settings for this pull request."
          )
        case 'disable':
          return t(
            "GitHub didn't allow you to unassign Copilot from this pull request."
          )
      }
    case 'not-found':
      return t(
        'This pull request may not be enrolled in agent merge, or you may not have access.'
      )
    case 'conflict':
      return t(
        'Agent merge settings conflict with the current state of this pull request. Refresh and try again.'
      )
    case 'invalid-request':
      return t(
        "GitHub couldn't accept this agent merge request. Check the pull request on GitHub."
      )
    case 'unavailable':
      return t('Copilot agent merge is unavailable. Try again later.')
    case 'unknown':
      return t('Something went wrong with Copilot agent merge.')
  }
}
