import { zstdDecompressSync } from 'node:zlib'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readOpenAICodexRequestAuth } from '../src/auth.ts'
import { analyzeMedia } from '../src/media-analysis.ts'
import { OpenAICodexCredentialStore } from '../src/store.ts'
import { inferMedia as infer, type MediaPart } from '../src/media-inference.ts'

vi.mock('../src/auth.ts', () => ({ readOpenAICodexRequestAuth: vi.fn() }))

const parts: MediaPart[] = [
  { type: 'input_text', text: 'Frame at 0.25s' },
  { type: 'input_image', image_url: 'data:image/jpeg;base64,AA==', detail: 'auto' },
  { type: 'input_audio', audio_url: 'data:audio/wav;base64,AA==' },
]
const payload = Buffer.from(JSON.stringify({ 'https://api.openai.com/auth': { chatgpt_account_id: 'fixture' } })).toString('base64url')
const access = `e30.${payload}.fixture`
const request = vi.fn<typeof fetch>()

function inferMedia(content: MediaPart[], question: string, signal: AbortSignal) {
  return infer(content, question, { signal, fetch: request }, access)
}

beforeEach(() => {
  vi.stubGlobal('fetch', request)
  vi.mocked(readOpenAICodexRequestAuth).mockResolvedValue({ access, accountId: 'fixture' })
})
afterEach(() => { vi.unstubAllGlobals(); vi.resetAllMocks() })

describe('Astra media inference', () => {
  it('sends isolated native media through pi-ai SSE with the captured account and no tools', async () => {
    const item = { type: 'message', id: 'msg_fixture', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: 'A bell.', annotations: [] }] }
    const events = [
      { type: 'response.output_item.added', output_index: 0, item: { ...item, content: [] } },
      { type: 'response.output_text.delta', item_id: item.id, output_index: 0, content_index: 0, delta: 'A bell.' },
      { type: 'response.output_item.done', output_index: 0, item },
      { type: 'response.completed', response: { id: 'resp_fixture', status: 'completed', output: [item], usage: { input_tokens: 10, output_tokens: 2, total_tokens: 12 } } },
    ]
    request.mockResolvedValueOnce(new Response(events.map(e => `data: ${JSON.stringify(e)}\n\n`).join('') + 'data: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } }))
    await expect(inferMedia(parts, 'What sound?', new AbortController().signal)).resolves.toBe('A bell.')
    expect(request).toHaveBeenCalledOnce()
    const [url, init] = request.mock.calls[0]!
    expect(url).toBe('https://chatgpt.com/backend-api/codex/responses')
    expect(init?.redirect).toBe('error')
    const headers = new Headers(init?.headers)
    expect(headers.get('authorization')).toBe(`Bearer ${access}`)
    const raw = headers.get('content-encoding') === 'zstd' ? zstdDecompressSync(init?.body as Uint8Array).toString() : String(init?.body)
    const body = JSON.parse(raw)
    expect(body).toMatchObject({ model: 'gpt-6.3-astra', tools: [], stream: true, store: false })
    expect(body.input).toEqual([{ role: 'user', content: [...parts, { type: 'input_text', text: 'What sound?' }] }])
  })

  it('rejects a remote input before sending a request', async () => {
    await expect(inferMedia([{ type: 'input_audio', audio_url: 'https://example.org/a' }], '', new AbortController().signal)).rejects.toThrow('inline')
    expect(readOpenAICodexRequestAuth).not.toHaveBeenCalled()
    expect(request).not.toHaveBeenCalled()
  })

  it('never falls back to environment API keys', async () => {
    vi.mocked(readOpenAICodexRequestAuth).mockRejectedValueOnce(new Error('Sign in required'))
    const signal = new AbortController().signal
    await expect(analyzeMedia({ kind: 'audio', extension: '.wav', bytes: new Uint8Array([1]),
      question: 'describe', start: 0, fps: 0, signal }, { signal, fetch: request },
    new OpenAICodexCredentialStore())).rejects.toThrow('Sign in required')
    expect(request).not.toHaveBeenCalled()
  })

  it('does not expose error bodies or retry failures', async () => {
    request.mockResolvedValueOnce(new Response('private upstream details', { status: 400 }))
    await expect(inferMedia(parts, '', new AbortController().signal)).rejects.toThrow(/^Astra media analysis failed \(HTTP 400\)\.$/)
    expect(request).toHaveBeenCalledOnce()
  })

  it('respects cancellation before authentication and during transport', async () => {
    const controller = new AbortController()
    await expect(inferMedia(parts, '', AbortSignal.abort())).rejects.toMatchObject({ name: 'AbortError' })
    expect(readOpenAICodexRequestAuth).not.toHaveBeenCalled()
    request.mockImplementationOnce(async () => { controller.abort(); throw new Error('private details') })
    await expect(inferMedia(parts, '', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
    expect(request).toHaveBeenCalledOnce()
  })
})
