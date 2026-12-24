/** Parameters supported by the ChatGPT Codex Responses route, not the general OpenAI API. */
import type { Provider, SimpleStreamOptions } from '@earendil-works/pi-ai'

/** Official Responses API value for Daybreak Blue. */
export const OPENAI_CODEX_DAYBREAK_BLUE = 'daybreak_blue' as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function codexRequestOptions(
  provider: string,
  model: Parameters<Provider['streamSimple']>[0],
  options?: SimpleStreamOptions,
  enableDaybreakBlue = false,
): SimpleStreamOptions | undefined {
  if (provider !== 'openai-codex' || model.provider !== 'openai-codex' || model.api !== 'openai-codex-responses') return options
  const previous = options?.onPayload
  return {
    ...options,
    async onPayload(payload, payloadModel) {
      const replacement = await previous?.(payload, payloadModel)
      const body = replacement === undefined ? payload : replacement
      if (!isRecord(body)) return body
      let projected = body
      if (Object.hasOwn(body, 'temperature')) {
        // Host presets may set temperature (including zero). This endpoint rejects it.
        // Project after the caller hook; preserve every other field and caller-owned object.
        projected = { ...projected }
        delete projected['temperature']
      }
      if (enableDaybreakBlue) {
        const existing = projected['access_programs']
        if (existing !== undefined && !isRecord(existing)) {
          throw new TypeError('OpenAI Codex access_programs must be an object before Daybreak Blue can be selected')
        }
        const current = existing ?? {}
        if (Object.hasOwn(current, 'cyber') && current['cyber'] !== OPENAI_CODEX_DAYBREAK_BLUE) {
          throw new Error('OpenAI Codex request already selects a different cyber access program; refusing to overwrite it with Daybreak Blue')
        }
        projected = { ...projected, access_programs: { ...current, cyber: OPENAI_CODEX_DAYBREAK_BLUE } }
      }
      return projected
    },
  }
}
