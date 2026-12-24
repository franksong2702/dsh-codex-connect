/** Node-free settings contract shared by the Host plugin and browser card. */

import { parseOpenAICodexSpeedDefault } from './speed-mode-contract.ts'
import type { OpenAICodexSpeedMode } from './speed-mode-contract.ts'
import { OPENAI_CODEX_REASONING_EFFORTS, parseOpenAICodexReasoningEffort } from './reasoning-contract.ts'
import type { OpenAICodexReasoningEffort } from './reasoning-contract.ts'

/** Stable Harness settings namespace owned by this plugin. */
export const OPENAI_CODEX_SETTINGS_NAMESPACE = 'llm-openai-codex'

/** Suggested local HTTP proxy shown by the settings UI; it is never enabled by default. */
export const DEFAULT_OPENAI_CODEX_PROXY_URL = 'http://127.0.0.1:7890'

/** Empty profile setting, which makes image requests use the default route hint. */
export const DEFAULT_OPENAI_CODEX_IMAGE_MODEL_HINT = ''

/** Validate an optional bounded ASCII image route model hint. */
export function isValidOpenAICodexImageModelHint(value: unknown): value is string {
  return typeof value === 'string' && (value === '' || /^(?=.{1,128}$)[A-Za-z0-9][A-Za-z0-9._-]*$/u.test(value))
}

/** Parse an image route model hint without exposing malformed input. */
export function parseOpenAICodexImageModelHint(value: unknown): string {
  if (!isValidOpenAICodexImageModelHint(value)) {
    throw new TypeError('OpenAI Codex imageModelHint must be empty or a bounded ASCII model slug')
  }
  return value
}

/**
 * Normalize the credential-free HTTP proxy URL accepted by Codex Connect.
 * Paths, query strings, fragments, and embedded credentials are rejected so
 * the value remains an origin rather than an opaque request target.
 */
export function normalizeOpenAICodexProxyUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.trim().length === 0) return undefined
  try {
    const parsed = new URL(value.trim())
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined
    if (parsed.username !== '' || parsed.password !== '') return undefined
    if (parsed.pathname !== '/' || parsed.search !== '' || parsed.hash !== '') return undefined
    if (parsed.hostname.length === 0) return undefined
    if (parsed.port !== '' && (!/^\d+$/u.test(parsed.port) || Number(parsed.port) < 1 || Number(parsed.port) > 65_535)) return undefined
    return parsed.origin
  } catch {
    return undefined
  }
}

/** Whether a value is a supported, canonical HTTP(S) proxy origin. */
export function isValidOpenAICodexProxyUrl(value: unknown): value is string {
  return normalizeOpenAICodexProxyUrl(value) !== undefined
}

/** Search modes accepted by the Codex standalone search endpoint. */
export type OpenAICodexSearchMode = 'cached' | 'indexed' | 'live'

/** Search-context sizes accepted by the Codex standalone search endpoint. */
export type OpenAICodexSearchContextSize = 'low' | 'medium' | 'high'

/**
 * Whether a value is a bounded per-model context-window override map. Keys
 * are nonempty, unpadded model ids; values are positive safe integers or null
 * to restore that model's catalog default. The Host also checks catalog
 * membership and the model-specific configuration ceiling.
 */
export function isValidOpenAICodexContextWindowOverrides(value: unknown): value is Readonly<Record<string, number | null>> {
  if (!isRecord(value)) return false
  const entries = Object.entries(value)
  if (entries.length > 256) return false
  return entries.every(([modelId, window]) => modelId.length > 0 && modelId.trim() === modelId
    && (window === null || (typeof window === 'number' && Number.isSafeInteger(window) && window > 0)))
}

/** Preserve per-model null masks until the Host has merged its settings layers. */
export function parseOpenAICodexContextWindowOverrides(value: unknown): Readonly<Record<string, number | null>> | undefined {
  if (value === undefined || value === null) return undefined
  if (!isValidOpenAICodexContextWindowOverrides(value)) {
    throw new TypeError('OpenAI Codex contextWindowOverrides must contain at most 256 nonempty model ids with positive safe-integer token budgets or null resets')
  }
  return { ...value }
}

/** Resolve merged settings; whole-map or per-model null masks use catalog defaults. */
export function resolveOpenAICodexContextWindowOverrides(value: unknown): Readonly<Record<string, number>> | undefined {
  const overrides = parseOpenAICodexContextWindowOverrides(value)
  if (overrides === undefined) return undefined
  return Object.fromEntries(Object.entries(overrides).filter((entry): entry is [string, number] => entry[1] !== null))
}

/** Default model used by the standalone search endpoint. */
export const DEFAULT_OPENAI_CODEX_SEARCH_MODEL = 'gpt-5.6-sol'
/** Default search mode, matching the official local Codex client. */
export const DEFAULT_OPENAI_CODEX_SEARCH_MODE: OpenAICodexSearchMode = 'cached'
/** Default provider search-context size. */
export const DEFAULT_OPENAI_CODEX_SEARCH_CONTEXT_SIZE: OpenAICodexSearchContextSize = 'medium'
/** Default output budget for the standalone search response. */
export const DEFAULT_OPENAI_CODEX_SEARCH_MAX_OUTPUT_TOKENS = 10_000

/** Fully resolved user-editable section presented by Plugin configuration. */
export interface OpenAICodexSettingsConfig {
  /** Model ids advertised in selectors; undefined advertises the full catalog. */
  models: string[] | undefined
  /** Optional fallback when a request does not specify reasoning effort. */
  reasoningEffort: OpenAICodexReasoningEffort | undefined
  /** Route Codex Connect requests through the explicitly configured proxy. */
  enableProxy: boolean
  /** Credential-free HTTP(S) proxy origin; inactive while enableProxy is false. */
  proxyUrl: string
  /**
   * Per-model context-window overrides keyed by catalog model id. Each value
   * replaces the advertised `contextWindow` for that model inside the adapter
   * profile for client budgeting. It does not change or verify server capacity,
   * output-token limits, or the deployment's compaction policy.
   */
  contextWindowOverrides: Readonly<Record<string, number>> | undefined
  enableSearch: boolean
  /** @deprecated Inert compatibility field for old Host/browser snapshots; always resolves false. */
  enableReserveFallback: boolean
  /** Default Fast Mode for newly started top-level sessions; existing sessions are unchanged. */
  enableNewSessionFastMode: boolean
  /** Explicit new top-level default; omission retains the legacy Fast preference. */
  newSessionSpeedMode: OpenAICodexSpeedMode | undefined
  /** Independent new-subagent default, with the same legacy omission behavior. */
  newSubagentSpeedMode: OpenAICodexSpeedMode | undefined
  /** Independent default for newly started subagent sessions. */
  enableNewSubagentFastMode: boolean
  /** Use provider-native Responses V2 compaction when DSH requests compaction. */
  enableNativeCompaction: boolean
  enableMediaTools: boolean
  /** Request Daybreak Blue on every eligible ChatGPT Codex Responses turn. */
  enableDaybreakBlue: boolean
  enableImageTool: boolean
  enableImageGeneration: boolean
  /** Optional profile-scoped model hint for image generation; empty uses the route default. */
  imageModelHint: string
  /** Whether this profile accepted the Auto-review data disclosure. */
  autoReviewDisclosureAcknowledged: boolean
  /** Let the hidden Codex reviewer answer eligible DSH approval requests. */
  enableAutoReview: boolean
  searchModel: string
  searchMode: OpenAICodexSearchMode
  searchContextSize: OpenAICodexSearchContextSize
  searchMaxOutputTokens: number
}

export const DEFAULT_OPENAI_CODEX_SETTINGS: Readonly<OpenAICodexSettingsConfig> = Object.freeze({
  models: undefined,
  reasoningEffort: undefined,
  enableProxy: false,
  proxyUrl: DEFAULT_OPENAI_CODEX_PROXY_URL,
  contextWindowOverrides: undefined,
  enableSearch: false,
  enableReserveFallback: false,
  enableNewSessionFastMode: false,
  newSessionSpeedMode: undefined,
  newSubagentSpeedMode: undefined,
  enableNewSubagentFastMode: false,
  enableNativeCompaction: false,
  enableMediaTools: false,
  enableDaybreakBlue: false,
  enableImageTool: false,
  enableImageGeneration: false,
  imageModelHint: DEFAULT_OPENAI_CODEX_IMAGE_MODEL_HINT,
  autoReviewDisclosureAcknowledged: false,
  enableAutoReview: false,
  searchModel: DEFAULT_OPENAI_CODEX_SEARCH_MODEL,
  searchMode: DEFAULT_OPENAI_CODEX_SEARCH_MODE,
  searchContextSize: DEFAULT_OPENAI_CODEX_SEARCH_CONTEXT_SIZE,
  searchMaxOutputTokens: DEFAULT_OPENAI_CODEX_SEARCH_MAX_OUTPUT_TOKENS,
})

/** Input settings allow null to disable overrides inherited from a lower settings layer. */
export interface OpenAICodexSettingsInput extends Partial<Omit<OpenAICodexSettingsConfig, 'contextWindowOverrides' | 'reasoningEffort' | 'newSessionSpeedMode' | 'newSubagentSpeedMode'>> {
  reasoningEffort?: OpenAICodexReasoningEffort | null | undefined
  newSessionSpeedMode?: OpenAICodexSpeedMode | null | undefined
  newSubagentSpeedMode?: OpenAICodexSpeedMode | null | undefined
  contextWindowOverrides?: Readonly<Record<string, number | null>> | null | undefined
}

/** Fill the schema defaults even when called without Cordis validation. */
export function resolveOpenAICodexSettings(
  value: OpenAICodexSettingsInput,
): OpenAICodexSettingsConfig {
  const resolved = { ...DEFAULT_OPENAI_CODEX_SETTINGS, ...value }
  if (typeof resolved.enableReserveFallback !== 'boolean') {
    throw new TypeError('OpenAI Codex enableReserveFallback must be a boolean')
  }
  if (typeof resolved.enableNewSessionFastMode !== 'boolean' || typeof resolved.enableNewSubagentFastMode !== 'boolean') {
    throw new TypeError('OpenAI Codex new-session Fast Mode defaults must be booleans')
  }
  if (typeof resolved.enableNativeCompaction !== 'boolean') {
    throw new TypeError('OpenAI Codex enableNativeCompaction must be a boolean')
  }
  if (typeof resolved.enableMediaTools !== 'boolean') {
    throw new TypeError('OpenAI Codex enableMediaTools must be a boolean')
  }
  if (typeof resolved.enableDaybreakBlue !== 'boolean') {
    throw new TypeError('OpenAI Codex enableDaybreakBlue must be a boolean')
  }
  if (!isValidOpenAICodexProxyUrl(resolved.proxyUrl)) {
    throw new TypeError('OpenAI Codex proxyUrl must be an HTTP(S) origin without credentials or a path')
  }
  parseOpenAICodexImageModelHint(resolved.imageModelHint)
  return { ...resolved, enableReserveFallback: false, reasoningEffort: parseOpenAICodexReasoningEffort(resolved.reasoningEffort) ?? undefined, newSessionSpeedMode: parseOpenAICodexSpeedDefault(resolved.newSessionSpeedMode) ?? undefined,
    newSubagentSpeedMode: parseOpenAICodexSpeedDefault(resolved.newSubagentSpeedMode) ?? undefined, contextWindowOverrides: resolveOpenAICodexContextWindowOverrides(resolved.contextWindowOverrides) }
}

/** Resolve the active proxy without treating a disabled value as a route. */
export function resolveOpenAICodexProxyUrl(
  value: OpenAICodexSettingsInput,
): string | undefined {
  const resolved = resolveOpenAICodexSettings(value)
  return resolved.enableProxy ? normalizeOpenAICodexProxyUrl(resolved.proxyUrl) : undefined
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Narrow the redacted settings wire payload before it enters React state. */
export function decodeOpenAICodexSettings(value: unknown): OpenAICodexSettingsConfig | undefined {
  if (!isRecord(value)) return undefined
  const newSessionSpeedMode = value['newSessionSpeedMode']
  const newSubagentSpeedMode = value['newSubagentSpeedMode']
  for (const speed of [newSessionSpeedMode, newSubagentSpeedMode]) {
    if (speed !== undefined && speed !== null && speed !== 'standard' && speed !== 'fast' && speed !== 'ultrafast') return undefined
  }
  const reasoningEffort = value['reasoningEffort']
  if (reasoningEffort !== undefined && reasoningEffort !== null && (typeof reasoningEffort !== 'string' || !OPENAI_CODEX_REASONING_EFFORTS.some(effort => effort === reasoningEffort))) return undefined
  const models = value['models']
  const enableProxy = value['enableProxy']
  const proxyUrl = value['proxyUrl']
  const contextWindowOverrides = value['contextWindowOverrides']
  const enableSearch = value['enableSearch']
  const enableReserveFallback = value['enableReserveFallback']
  const enableNewSessionFastMode = value['enableNewSessionFastMode']
  const enableNewSubagentFastMode = value['enableNewSubagentFastMode']
  const enableNativeCompaction = value['enableNativeCompaction']
  const enableMediaTools = value['enableMediaTools']
  const enableDaybreakBlue = value['enableDaybreakBlue']
  const enableImageTool = value['enableImageTool']
  const enableImageGeneration = value['enableImageGeneration']
  const imageModelHint = value['imageModelHint']
  const autoReviewDisclosureAcknowledged = value['autoReviewDisclosureAcknowledged']
  const enableAutoReview = value['enableAutoReview']
  const searchModel = value['searchModel']
  const searchMode = value['searchMode']
  const searchContextSize = value['searchContextSize']
  const searchMaxOutputTokens = value['searchMaxOutputTokens']
  if (models !== undefined && (!Array.isArray(models) || models.some(model => typeof model !== 'string'))) return undefined
  if (enableProxy !== undefined && typeof enableProxy !== 'boolean') return undefined
  if (proxyUrl !== undefined && (typeof proxyUrl !== 'string' || !isValidOpenAICodexProxyUrl(proxyUrl))) return undefined
  if (contextWindowOverrides !== undefined && contextWindowOverrides !== null && !isValidOpenAICodexContextWindowOverrides(contextWindowOverrides)) return undefined
  if (typeof enableSearch !== 'boolean' || typeof enableImageTool !== 'boolean') return undefined
  if (enableReserveFallback !== undefined && typeof enableReserveFallback !== 'boolean') return undefined
  if (enableNewSessionFastMode !== undefined && typeof enableNewSessionFastMode !== 'boolean') return undefined
  if (enableNewSubagentFastMode !== undefined && typeof enableNewSubagentFastMode !== 'boolean') return undefined
  if (enableNativeCompaction !== undefined && typeof enableNativeCompaction !== 'boolean') return undefined
  if (enableMediaTools !== undefined && typeof enableMediaTools !== 'boolean') return undefined
  // Older Host snapshots predate Daybreak selection; absence preserves standard safeguards.
  if (enableDaybreakBlue !== undefined && typeof enableDaybreakBlue !== 'boolean') return undefined
  // Older Host snapshots predate image generation; absence maps to its safe default.
  if (enableImageGeneration !== undefined && typeof enableImageGeneration !== 'boolean') return undefined
  if (imageModelHint !== undefined && !isValidOpenAICodexImageModelHint(imageModelHint)) return undefined
  // Older Host snapshots predate the disclosure acknowledgement; absence requires confirmation.
  if (autoReviewDisclosureAcknowledged !== undefined && typeof autoReviewDisclosureAcknowledged !== 'boolean') return undefined
  // Older Host snapshots predate Auto-review; absence maps to its safe default.
  if (enableAutoReview !== undefined && typeof enableAutoReview !== 'boolean') return undefined
  if (typeof searchModel !== 'string' || searchModel.trim().length === 0) return undefined
  if (searchMode !== 'cached' && searchMode !== 'indexed' && searchMode !== 'live') return undefined
  if (searchContextSize !== 'low' && searchContextSize !== 'medium' && searchContextSize !== 'high') return undefined
  if (typeof searchMaxOutputTokens !== 'number' || !Number.isInteger(searchMaxOutputTokens) || searchMaxOutputTokens < 1) return undefined
  const overrides = resolveOpenAICodexContextWindowOverrides(contextWindowOverrides)
  return {
    newSessionSpeedMode: parseOpenAICodexSpeedDefault(newSessionSpeedMode) ?? undefined,
    newSubagentSpeedMode: parseOpenAICodexSpeedDefault(newSubagentSpeedMode) ?? undefined,
    reasoningEffort: parseOpenAICodexReasoningEffort(reasoningEffort) ?? undefined,
    models: models === undefined ? undefined : [...new Set(models)],
    enableProxy: enableProxy ?? false,
    proxyUrl: proxyUrl === undefined ? DEFAULT_OPENAI_CODEX_PROXY_URL : normalizeOpenAICodexProxyUrl(proxyUrl)!,
    contextWindowOverrides: overrides === undefined ? undefined : Object.freeze(overrides),
    enableSearch,
    enableReserveFallback: false,
    enableNewSessionFastMode: enableNewSessionFastMode ?? false,
    enableNewSubagentFastMode: enableNewSubagentFastMode ?? false,
    enableNativeCompaction: enableNativeCompaction ?? false,
    enableMediaTools: enableMediaTools ?? false,
    enableDaybreakBlue: enableDaybreakBlue ?? false,
    enableImageTool,
    enableImageGeneration: enableImageGeneration ?? false,
    imageModelHint: imageModelHint ?? DEFAULT_OPENAI_CODEX_IMAGE_MODEL_HINT,
    autoReviewDisclosureAcknowledged: autoReviewDisclosureAcknowledged ?? false,
    enableAutoReview: enableAutoReview ?? false,
    searchModel,
    searchMode,
    searchContextSize,
    searchMaxOutputTokens,
  }
}
