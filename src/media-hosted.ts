import { setTimeout as delay } from 'node:timers/promises'
import type { OpenAICodexBackendRunContext } from './backend-request.ts'
import { CODEX_CONNECT_VERSION } from './version.ts'

const base = 'https://chatgpt.com/backend-api'
const protocol = '2025-06-18'
const connector = 'connector_openai_video_tool'
const metadata = 'video_understanding.get_metadata'
const view = 'video_understanding.video_view'
const unavailable = 'Native Video Understanding is unavailable for this connector account.'
const invalid = 'Invalid native video response.'

type ObjectValue = Record<string, unknown>
export function object(value: unknown): ObjectValue {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error(invalid)
  return value as ObjectValue
}

// Bound decoded HTTP bodies, including compressed responses. Never surface provider
// error text, file references, signed URLs or response fragments to the caller.
async function json(response: Response, limit: number, rpc = false): Promise<ObjectValue> {
  const type = response.headers.get('content-type')?.split(';')[0]?.trim()
  if (!response.ok || !response.body || (type !== 'application/json' && !(rpc && type === 'text/event-stream'))) {
    await response.body?.cancel()
    throw new Error(invalid)
  }
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) throw new Error(invalid)
      chunks.push(value)
    }
    const raw = Buffer.concat(chunks).toString('utf8')
    if (type === 'application/json') return object(JSON.parse(raw))
    // The hosted service streams a single RPC result, not a model token stream.
    const events = raw.split(/\r?\n\r?\n/).filter(event => /^data:/m.test(event))
    if (events.length !== 1) throw new Error(invalid)
    const data = events[0]!.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5)).join('\n')
    return object(JSON.parse(data))
  } catch { throw new Error(invalid) }
  finally { await reader.cancel().catch(() => undefined) }
}

/** One isolated, stateless hosted Apps session. No general-purpose MCP dispatch. */
export async function hostedVideo(backend: OpenAICodexBackendRunContext, auth: { access: string; accountId: string }) {
  const { signal } = backend
  const headers = { authorization: `Bearer ${auth.access}`, 'chatgpt-account-id': auth.accountId, 'content-type': 'application/json' }
  let sequence = 0
  let budget = 40 * 1024 * 1024
  async function rpc(method: string, params: object): Promise<ObjectValue> {
    signal.throwIfAborted()
    const id = method === 'notifications/initialized' ? undefined : ++sequence
    const response = await backend.fetch(`${base}/ps/mcp`, {
      method: 'POST', redirect: 'error', signal,
      headers: { ...headers, accept: 'application/json, text/event-stream', ...method === 'initialize' ? {} : { 'mcp-protocol-version': protocol } },
      body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    })
    if (id === undefined) {
      await response.body?.cancel()
      if (!response.ok) throw new Error(invalid)
      return {}
    }
    const message = await json(response, method === 'tools/call' ? budget : 8 * 1024 * 1024, true)
    if (message.jsonrpc !== '2.0' || message.id !== id || message.error) throw new Error(invalid)
    const result = object(message.result)
    if (result.isError || result.is_error || result.truncated) throw new Error(invalid)
    if (method === 'tools/call') budget -= Buffer.byteLength(JSON.stringify(result))
    return result
  }
  const init = await rpc('initialize', { protocolVersion: protocol, capabilities: {}, clientInfo: { name: 'dsh-codex-connect', version: CODEX_CONNECT_VERSION } })
  if (init.protocolVersion !== protocol) throw new Error(unavailable)
  await rpc('notifications/initialized', {})
  const routes = new Map<string, ObjectValue>()
  let cursor: unknown
  for (let page = 0; page < 8; page++) {
    const list = await rpc('tools/list', { cursor })
    if (!Array.isArray(list.tools)) throw new Error(unavailable)
    for (const item of list.tools) {
      const tool = object(item)
      const name = tool.name
      if (name !== view && name !== metadata) continue
      const meta = object(tool._meta)
      const apps = object(meta._codex_apps)
      if (routes.has(name) || meta.connector_id !== connector || apps.requires_explicit_link_id
        || typeof meta.link_id !== 'string' || !meta.link_id || typeof apps.resource_uri !== 'string'
        || !apps.resource_uri.endsWith(name === metadata ? '/get_metadata' : '/video_view')
        || (name === metadata && (!Array.isArray(meta['openai/fileParams']) || !meta['openai/fileParams'].includes('path')))) throw new Error(unavailable)
      routes.set(name, { connector_id: connector, link_id: meta.link_id, _codex_apps: { resource_uri: apps.resource_uri } })
    }
    cursor = list.nextCursor
    if (!cursor) break
    if (typeof cursor !== 'string' || cursor.length > 4096) throw new Error(unavailable)
  }
  if (cursor || routes.size !== 2 || routes.get(metadata)?.link_id !== routes.get(view)?.link_id) throw new Error(unavailable)
  async function call(name: typeof metadata | typeof view, args: object) {
    const result = await rpc('tools/call', { name, arguments: args, _meta: routes.get(name) })
    if (!Array.isArray(result.content)) throw new Error(invalid)
    return result.content as unknown[]
  }
  async function post(path: string, body: object) {
    signal.throwIfAborted()
    return json(await backend.fetch(`${base}/files${path}`, {
      method: 'POST', headers, body: JSON.stringify(body), signal, redirect: 'error',
    }), 65536)
  }
  return {
    async open(bytes: Uint8Array, extension: string) {
      const file_name = `clip${extension}`
      const record = await post('', { file_name, file_size: bytes.length, use_case: 'codex',
        codex_connector_id: connector, codex_action_name: 'get_metadata', codex_model: 'gpt-6.3-astra' })
      const id = record.file_id
      if (typeof id !== 'string' || !/^file_[\w-]{1,200}$/.test(id) || typeof record.upload_url !== 'string') throw new Error(invalid)
      await putVideo(new URL(record.upload_url), record.upload_headers, bytes, signal)
      for (let attempt = 0; attempt < 12; attempt++) {
        const file = await post(`/${id}/uploaded`, {})
        if (file.status === 'retry') { await delay(500, undefined, { signal }); continue }
        if (file.status !== 'success' || typeof file.download_url !== 'string' || !file.download_url.startsWith('https://')
          || (file.file_size_bytes != null && file.file_size_bytes !== bytes.length)) throw new Error(invalid)
        const path = { file_id: id, download_url: file.download_url, file_name, mime_type: extension === '.mp4' ? 'video/mp4' : 'video/webm' }
        return { ref: `sediment://${id}`, content: await call(metadata, { path }) }
      }
      throw new Error(invalid)
    },
    read: (args: object) => call(view, args),
  }
}

// Signed storage is deliberately separate from authenticated backend requests.
// Never forward OAuth, cookies, proxy credentials or arbitrary supplied headers.
async function putVideo(url: URL, extra: unknown, bytes: Uint8Array, signal: AbortSignal) {
  if (!/^https:\/\/sdmntpr[a-z0-9-]+\.oaiusercontent\.com$/.test(url.origin) || url.username || url.password || url.hash || !url.search) throw new Error(invalid)
  const headers = new Headers({ 'x-ms-blob-type': 'BlockBlob' })
  for (const [key, value] of Object.entries(object(extra ?? {}))) {
    if (!/^(content-type|x-ms-blob-type|x-ms-version)$/i.test(key) || typeof value !== 'string') throw new Error(invalid)
    headers.set(key, value)
  }
  signal.throwIfAborted()
  const response = await fetch(url, { method: 'PUT', headers, body: Buffer.from(bytes), credentials: 'omit', redirect: 'error', signal })
  await response.body?.cancel()
  if (!response.ok) throw new Error(invalid)
}
