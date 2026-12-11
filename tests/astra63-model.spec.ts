import { expect, it } from 'vitest'
import { openaiCodexProvider } from '@earendil-works/pi-ai/providers/openai-codex'
import { createOpenAICodexAdapter, withOpenAICodexModels } from '../src/adapter.ts'
import { openAICodexContextLimitSource } from '../src/model-contract.ts'
import { resolveOpenAICodexModelCatalog } from '../src/model-discovery.ts'
import type { OpenAICodexCredentialStore } from '../src/store.ts'

const id = 'gpt-6.3-astra'

it('appends the missing manual entry once without extending connector capabilities', () => {
  const provider = openaiCodexProvider()
  const baseline = withOpenAICodexModels(provider).getModels().filter(model => model.id !== id)
  const wrapped = withOpenAICodexModels({ ...provider, getModels: () => baseline })
  expect(wrapped.getModels().slice(0, -1)).toEqual(baseline)
  expect(wrapped.getModels().at(-1)).toMatchObject({ id, name: 'GPT-6.3-Astra', api: 'openai-codex-responses',
    reasoning: true, input: ['text', 'image'], contextWindow: 272_000 })
  expect(wrapped.getModels().at(-1)?.compat).toEqual(baseline.find(model => model.id === 'gpt-6.2-astra')?.compat)
  expect(withOpenAICodexModels(wrapped).getModels()).toEqual(wrapped.getModels())
})

it('preserves a future native entry and its position', () => {
  const provider = openaiCodexProvider()
  const native = { ...provider.getModels()[0]!, id, name: 'Native', contextWindow: 600_000 }
  const models = [native, ...provider.getModels().filter(model => model.id !== id && model.id !== 'gpt-6-astra')]
  const wrapped = withOpenAICodexModels({ ...provider, getModels: () => models }, 'bundled-static')
  expect(wrapped.getModels().filter(model => model.id === id)).toEqual([{ ...native,
    thinkingLevelMap: { ...native.thinkingLevelMap, off: null, minimal: null, xhigh: 'xhigh', max: 'max' },
  }])
  expect(wrapped.getModels()[1]?.id).toBe(id) // legacy Astra wrapper prepends its missing entry
})

it('resolves an explicit hidden selection offline with the verified context range', async () => {
  const adapter = createOpenAICodexAdapter({} as OpenAICodexCredentialStore, () => undefined, undefined, () => [])
  expect(await adapter.listModels('openai-codex')).toEqual([])
  expect((await adapter.prepareCall('openai-codex', id)).model.id).toBe(id)
  const entry = (await resolveOpenAICodexModelCatalog(adapter)).find(model => model.id === id)
  expect(entry).toMatchObject({ contextWindow: 272_000, maxContextWindow: 872_000, contextLimitSource: 'codex-catalog' })
  expect(entry?.reasoning?.efforts.map(effort => effort.id)).toEqual(['low', 'medium', 'high', 'xhigh', 'max'])
  expect(openAICodexContextLimitSource(id)).toContain('1e1d715641cf0f54eb2b7cc6402b5e4d6fc9027f')
})
