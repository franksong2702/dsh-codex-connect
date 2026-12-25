/** Parameters supported by the ChatGPT Codex Responses route, not the general OpenAI API. */
import type { Provider, SimpleStreamOptions } from '@earendil-works/pi-ai'

/**
 * GPT-6.2 and later append top-level `instructions` after `input` and bill them as uncached on every request.
 * A leading developer item stays in the cacheable prefix, and earlier models cache it as well.
 */
function withCacheableSystemPrompt(body: object): Record<string, unknown> {
  const { instructions, ...rest } = body as Record<string, unknown>
  const input = rest['input']
  if (typeof instructions !== 'string' || instructions.length === 0 || !Array.isArray(input)) return { ...body }
  return { ...rest, input: [{ role: 'developer', content: instructions }, ...input as unknown[]] }
}

export function codexRequestOptions(provider: string, model: Parameters<Provider['streamSimple']>[0], options?: SimpleStreamOptions): SimpleStreamOptions | undefined {
  if (provider !== 'openai-codex' || model.provider !== 'openai-codex' || model.api !== 'openai-codex-responses') return options
  const previous = options?.onPayload
  return {
    ...options,
    async onPayload(payload, payloadModel) {
      const replacement = await previous?.(payload, payloadModel)
      const body = replacement === undefined ? payload : replacement
      if (body === null || typeof body !== 'object' || Array.isArray(body)) return body
      // Project after the caller hook; preserve every other field and caller-owned object.
      const projected = withCacheableSystemPrompt(body)
      // Host presets may set temperature (including zero). This endpoint rejects it.
      delete projected['temperature']
      return projected
    },
  }
}
