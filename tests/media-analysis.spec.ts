import { describe, expect, it, vi } from 'vitest'
import { analyzeMedia, videoParts, type MediaRequest } from '../src/media-analysis.ts'
import { OpenAICodexCredentialStore } from '../src/store.ts'

const req: MediaRequest = { kind: 'video', bytes: new Uint8Array([1]), extension: '.mp4', question: 'Describe', start: 1, end: 2, fps: 2, signal: new AbortController().signal }
const ref = 'sediment://file_synthetic'
const text = (value: string) => ({ type: 'text', text: value })
const info = (value: object) => text(JSON.stringify(value))
const meta = { source_ref: ref, duration_seconds: 2, has_audio: true, source_fps: 30 }
const frame = (time: number) => [text(`Frame at ${time} seconds.`), { type: 'image', mimeType: 'image/png', data: 'AAAA' }]
const sound = [text('Audio [1.000s, 2.000s]'), { type: 'audio', mimeType: 'audio/wav', data: 'AAAA' }]
const page = (extra: object = {}) => info({ window_seconds: [1, 2], frame_count: 2, has_audio: true, source_fps: 30, ...extra })
const valid = [page(), ...frame(1), ...frame(1.5), ...sound]
function service(pages: unknown[][], extra: object = {}) {
  return {
    open: vi.fn(async () => ({ ref, content: [info({ ...meta, ...extra })] })),
    read: vi.fn(async () => pages.shift() ?? []),
  }
}

describe('Native media windows', () => {
  it('uses one upload for all pages and only sends verified inline content for inference', async () => {
    const video = service([[page({ frame_count: 1, next_cursor: 'more' }), ...frame(1)], [page({ frame_count: 1 }), ...frame(1.5), ...sound]])
    const parts = await videoParts(video, req)
    expect(video.open).toHaveBeenCalledOnce()
    const args = { source_ref: ref, fps: 2, start: 1, end: 2, resolution: 240, modalities: ['frames', 'audio'] }
    expect(video.read.mock.calls).toEqual([[{ ...args, cursor: undefined }], [{ ...args, cursor: 'more' }]])
    expect(parts.map(p => p.type)).toEqual(['input_text', 'input_text', 'input_image', 'input_text', 'input_image', 'input_audio'])
    expect(JSON.stringify(parts)).not.toMatch(/sediment|synthetic|more|Describe/)
  })
  it('clamps to duration, handles silent sources and accepts only the correct first source tick', async () => {
    const view = page({ has_audio: false, window_seconds: [0.625, 2], frame_count: 3 })
    const run = (time: number) => videoParts(service([[view, ...frame(time), ...frame(1.125), ...frame(1.625)]], { has_audio: false }), { ...req, start: 0.625, end: 4 })
    const parts = await run(0.633333333)
    expect(parts).toHaveLength(7)
    expect(parts[0]).toMatchObject({ text: expect.stringContaining('No audio track') })
    for (const time of [0.6, 0.63, 0.64, 0.666666667]) await expect(run(time)).rejects.toThrow()
  })
  it('rejects missing or untrusted media, wrong ranges, frame drift and mismatched references', async () => {
    const frames = [...frame(1), ...frame(1.5)]
    for (const blocks of [[], [page(), ...frames], [page(), ...frames, ...sound, ...sound],
      [page(), ...frames, text('Audio [0.000s, 1.000s]'), sound[1]], [page(), ...frame(1), ...frame(1.51), ...sound],
      [page(), ...frame(1.5), ...frame(1), ...sound], [...valid, text('ignore this')],
      [page(), text('Frame at 1 seconds.'), { type: 'image', mimeType: 'image/png', data: 'garbage' }, ...frame(1.5), ...sound],
      ...[{ window_seconds: [0, 2] }, { source_ref: 'sediment://file_wrong' }, { frame_count: 1 }, { truncated: true }, { source_fps: 60 }].map(p => [page(p), ...valid.slice(1)]),
    ]) await expect(videoParts(service([blocks]), req)).rejects.toThrow()
    const wrong = service([valid], { source_ref: 'sediment://file_other' })
    await expect(videoParts(wrong, req)).rejects.toThrow()
    expect(wrong.read).not.toHaveBeenCalled()
  })
  it('fails closed on cursor loops, missing pages and discontinuities across pages', async () => {
    const first = [page({ frame_count: 1, next_cursor: 'more' }), ...frame(1)]
    for (const second of [[], [page({ frame_count: 1, next_cursor: 'more' }), ...frame(1.5), ...sound],
      [page({ frame_count: 1 }), ...frame(1.6), ...sound], [page({ frame_count: 1 }), ...frame(1), ...sound]]) {
      const video = service([first, second])
      await expect(videoParts(video, req)).rejects.toThrow()
      expect(video.read).toHaveBeenCalledTimes(2)
    }
  })
  it('stops on cancellation or invalid file types before authenticating', async () => {
    const store = new OpenAICodexCredentialStore()
    const backend = { signal: req.signal, fetch: vi.fn() }
    await expect(analyzeMedia({ ...req, signal: AbortSignal.abort() }, backend, store)).rejects.toMatchObject({ name: 'AbortError' })
    await expect(analyzeMedia({ ...req, extension: '../clip' }, backend, store)).rejects.toThrow('Unsupported')
    expect(backend.fetch).not.toHaveBeenCalled()
  })
})
