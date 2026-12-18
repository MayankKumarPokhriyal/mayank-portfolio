/**
 * The seam between the site and whatever runs the model.
 *
 * The AI Lab is not live yet, but the interface is fixed now so that swapping
 * the mock for real WebLLM (or a server route, or an Anthropic call) is an
 * implementation change behind this type rather than a rewrite of the UI.
 *
 * Design constraint carried over from the mayank-agentic-ai-profile repo: the
 * assistant answers ONLY from a structured profile store. It must be able to
 * say "that isn't in my profile" rather than invent an employer or a date.
 */

export type ChatRole = 'user' | 'assistant'

export type ChatMessage = {
  id: string
  role: ChatRole
  content: string
  /** Which profile fields grounded this answer, for an inline citation chip. */
  groundedIn?: string[]
}

export type EngineStatus =
  | { state: 'unsupported'; reason: string }
  | { state: 'idle' }
  | { state: 'loading'; progress: number; label: string }
  | { state: 'ready'; model: string }
  | { state: 'error'; message: string }

export interface AssistantEngine {
  /** Whether this runtime can work at all — e.g. WebGPU present. */
  probe(): Promise<EngineStatus>
  /** Download and initialise. Reports progress for the loading UI. */
  init(onProgress: (status: EngineStatus) => void): Promise<void>
  /** Stream a grounded answer token by token. */
  ask(question: string, onToken: (chunk: string) => void): Promise<ChatMessage>
  dispose(): void
}

/** Feature flag. Flip in Vercel env when the Lab is ready to go live. */
export const AI_LAB_ENABLED = process.env.NEXT_PUBLIC_ENABLE_AI_LAB === 'true'

/** WebGPU is the gate for fully local inference — no key, no server, no egress. */
export function hasWebGPU(): boolean {
  if (typeof navigator === 'undefined') return false
  return 'gpu' in navigator
}
