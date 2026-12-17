import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hostedVideo } from '../src/media-hosted.ts'

const auth = { access: 'fixture-access', accountId: 'fixture-account' }
const base = 'https://chatgpt.com/backend-api'
const signed = 'https://sdmntprnorthcentralus.oaiusercontent.com/clip?sig=fixture'
const bytes = new Uint8Array([1, 2, 3])
const record = { file_id: 'file_fixture', upload_url: signed }
const uploaded = { status: 'success', file_size_bytes: bytes.length, download_url: 'https://example.test/clip' }
const route = (action: string) => ({ connector_id: 'connector_openai_video_tool', link_id: 'link_fixture',
  _codex_apps: { resource_uri: `app://video/${action}` } })
const metadata = { name: 'video_understanding.get_metadata', _meta: { ...route('get_metadata'), 'openai/fileParams': ['path'] } }
const view = { name: 'video_understanding.video_view', _meta: route('video_view') }
const rpc = (id: number, result: object) => ({ jsonrpc: '2.0', id, result })
const reply = (id: number, result: object) => Response.json(rpc(id, result))
const sse = (body: string) => new Response(body, { headers: { 'content-type': 'text/event-stream; charset=utf-8' } })
const storage = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', storage.mockReset().mockResolvedValueOnce(new Response(null, { status: 201 })))
})
afterEach(() => { vi.unstubAllGlobals() })

function session(list = reply(2, { tools: [metadata, view] })) {
  const controller = new AbortController()
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(reply(1, { protocolVersion: '2025-06-18' }))
    .mockResolvedValueOnce(new Response(null, { status: 202 }))
    .mockResolvedValueOnce(list)
  const start = () => hostedVideo({ fetch, signal: controller.signal }, auth)
  return { controller, fetch, start }
}

describe('hosted video transport', () => {
  it('discovers both routes across JSON pages and uses each only for its own call', async () => {
    const { fetch, start, controller } = session(reply(2, { tools: [metadata], nextCursor: 'next' }))
    const content = [{ type: 'text', text: 'metadata' }]
    const frames = [{ type: 'image', data: 'AAAA', mimeType: 'image/png' }]
    fetch.mockResolvedValueOnce(reply(3, { tools: [view] }))
      .mockResolvedValueOnce(Response.json({ ...record, upload_headers: { 'Content-Type': 'video/mp4' } }))
      .mockResolvedValueOnce(Response.json({ status: 'retry' })).mockResolvedValueOnce(Response.json(uploaded))
      .mockResolvedValueOnce(reply(4, { content })).mockResolvedValueOnce(reply(5, { content: frames }))
    const video = await start()
    const clip = await video.open(bytes, '.mp4')
    expect(clip).toEqual({ ref: 'sediment://file_fixture', content })
    const args = { source_ref: clip.ref, fps: 2 }
    await expect(video.read(args)).resolves.toEqual(frames)

    const requests = fetch.mock.calls.map(([url, init]) => {
      expect(init).toMatchObject({ method: 'POST', redirect: 'error', signal: controller.signal })
      const headers = new Headers(init?.headers)
      expect(headers.get('authorization')).toBe(`Bearer ${auth.access}`)
      expect(headers.get('chatgpt-account-id')).toBe(auth.accountId)
      return [url, JSON.parse(String(init?.body))]
    })
    const mcp = `${base}/ps/mcp`
    const confirm = `${base}/files/file_fixture/uploaded`
    const path = { file_id: record.file_id, download_url: uploaded.download_url, file_name: 'clip.mp4', mime_type: 'video/mp4' }
    expect(requests).toMatchObject([
      [mcp, { method: 'initialize' }], [mcp, { method: 'notifications/initialized' }],
      [mcp, { method: 'tools/list' }], [mcp, { method: 'tools/list', params: { cursor: 'next' } }],
      [`${base}/files`, { file_name: 'clip.mp4', file_size: bytes.length, codex_action_name: 'get_metadata' }],
      [confirm, {}], [confirm, {}],
      [mcp, { method: 'tools/call', params: { name: metadata.name, arguments: { path }, _meta: route('get_metadata') } }],
      [mcp, { method: 'tools/call', params: { ...view, arguments: args } }],
    ])
    expect(storage).toHaveBeenCalledOnce()
    const [url, init] = storage.mock.calls[0]!
    expect(String(url)).toBe(signed)
    expect(init).toMatchObject({ method: 'PUT', credentials: 'omit', redirect: 'error', body: Buffer.from(bytes) })
    expect(init?.signal).toBe(controller.signal)
    const sent: Record<string, string> = {}
    new Headers(init?.headers).forEach((value, key) => { sent[key] = value })
    expect(sent).toEqual({ 'content-type': 'video/mp4', 'x-ms-blob-type': 'BlockBlob' })
  })

  it('accepts one multiline SSE reply with CRLF and keepalives', async () => {
    const list = JSON.stringify({ tools: [metadata, view] })
    const { start } = session(sse(`: ping\r\n\r\nevent: message\r\ndata: {"jsonrpc":"2.0","id":2,\r\ndata: "result":${list}}\r\n\r\n`))
    await expect(start()).resolves.toMatchObject({ open: expect.any(Function), read: expect.any(Function) })
  })

  it('rejects ambiguous, malformed and failed replies without disclosing provider text', async () => {
    const valid = rpc(2, { tools: [metadata, view] })
    const event = `data: ${JSON.stringify(valid)}\n\n`
    for (const list of [sse(': ping\n\n'), sse(event + event), sse('data: private details\n\n'),
      Response.json({ ...valid, id: 99 }), Response.json({ ...valid, error: { message: 'private details' } }),
      reply(2, { ...valid.result, truncated: true }), new Response('private details', { status: 502 })]) {
      await expect(session(list).start()).rejects.toThrow(/^Invalid native video response\.$/)
    }
  })

  it('cancels discovery above 8 MiB even without a Content-Length', async () => {
    const cancel = vi.fn()
    const chunk = new Uint8Array(1024 * 1024).fill(32)
    const body = new ReadableStream<Uint8Array>({
      start(stream) {
        for (let i = 0; i < 8; i++) stream.enqueue(chunk)
        stream.enqueue(Buffer.from(JSON.stringify(rpc(2, { tools: [metadata, view] }))))
      },
      pull(stream) { stream.close() },
      cancel,
    }, { highWaterMark: 0 })
    const list = new Response(body, { headers: { 'content-type': 'application/json' } })
    await expect(session(list).start()).rejects.toThrow('Invalid native video response')
    expect(cancel).toHaveBeenCalledOnce()
  })

  it('fails closed on missing, duplicate, mislinked or misdirected routes', async () => {
    const changed = (patch: object) => ({ ...view, _meta: { ...view._meta, ...patch } })
    for (const tools of [[metadata], [metadata, view, view], [metadata, changed({ connector_id: 'other' })],
      [metadata, changed({ link_id: 'other' })], [metadata, changed({ _codex_apps: metadata._meta._codex_apps })],
      [metadata, changed({ _codex_apps: { ...view._meta._codex_apps, requires_explicit_link_id: true } })],
      [{ ...metadata, _meta: route('get_metadata') }, view]]) {
      await expect(session(reply(2, { tools })).start()).rejects.toThrow()
    }
  })

  it('rejects oversized file records, off-origin destinations and unsafe headers before PUT', async () => {
    for (const patch of [{ padding: 'x'.repeat(65536) }, { upload_url: signed.replace('.com/', '.com.example.test/') },
      ...['Authorization', 'Cookie', 'Proxy-Authorization', 'X-Other'].map(key => ({ upload_headers: { [key]: 'fixture' } }))]) {
      const { fetch, start } = session()
      fetch.mockResolvedValueOnce(Response.json({ ...record, ...patch }))
      await expect((await start()).open(bytes, '.mp4')).rejects.toThrow('Invalid native video response')
      expect(storage).not.toHaveBeenCalled()
    }
  })

  it('honors cancellation before discovery and while waiting to retry upload confirmation', async () => {
    const stopped = session()
    stopped.controller.abort()
    await expect(stopped.start()).rejects.toMatchObject({ name: 'AbortError' })
    expect(stopped.fetch).not.toHaveBeenCalled()
    const { fetch, controller, start } = session()
    fetch.mockResolvedValueOnce(Response.json(record)).mockImplementationOnce(async () => {
      controller.abort()
      return Response.json({ status: 'retry' })
    })
    await expect((await start()).open(bytes, '.mp4')).rejects.toMatchObject({ name: 'AbortError' })
    expect(fetch).toHaveBeenCalledTimes(5)
    expect(storage).toHaveBeenCalledOnce()
  })
})
