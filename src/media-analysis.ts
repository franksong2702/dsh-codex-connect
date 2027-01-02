import { readOpenAICodexRequestAuth } from './auth.ts'
import type { OpenAICodexBackendRunContext } from './backend-request.ts'
import type { OpenAICodexCredentialStore } from './store.ts'
import { hostedVideo, object } from './media-hosted.ts'
import { inferMedia, type MediaPart } from './media-inference.ts'

export interface MediaRequest {
  kind: 'audio' | 'video'
  extension: string
  bytes: Uint8Array
  question: string
  start: number
  end?: number | undefined
  fps?: number | undefined
  signal: AbortSignal
}

const mime = new Map([['.wav', 'wav'], ['.mp3', 'mpeg'], ['.m4a', 'mp4'], ['.ogg', 'ogg']])
class VideoBudgetError extends Error {}
const invalid = 'Native Video Understanding did not return a complete verified window. Try a shorter segment.'

function text(block: unknown): string {
  const item = object(block)
  if (item.type !== 'text' || typeof item.text !== 'string') throw new Error(invalid)
  return item.text
}

function inline(block: unknown, type: 'image' | 'audio'): string {
  const { type: kind, mimeType, data } = object(block)
  const allowed = type === 'image' ? /^image\/(png|jpeg|webp)$/ : /^audio\/(wav|mpeg|mp4|ogg|webm)$/
  if (kind !== type || typeof mimeType !== 'string' || !allowed.test(mimeType)
    || typeof data !== 'string' || !data || Buffer.from(data, 'base64').toString('base64') !== data) throw new Error(invalid)
  return `data:${mimeType};base64,${data}`
}

/** Keep the uploaded reference private to one request. Every page must continue
 * the original grid; audio may arrive only after the last frame page. */
export async function videoParts(video: Awaited<ReturnType<typeof hostedVideo>>, req: MediaRequest): Promise<MediaPart[]> {
  const { ref, content } = await video.open(req.bytes, req.extension)
  const meta = object(JSON.parse(text(content[0])))
  const { source_fps: rate, duration_seconds: duration, has_audio: audio } = meta
  if (content.length !== 1 || meta.source_ref !== ref || typeof duration !== 'number' || !Number.isFinite(duration)
    || typeof audio !== 'boolean' || typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) throw new Error(invalid)
  const { start } = req
  const end = Math.min(req.end ?? duration, duration)
  const span = end - start
  if (!Number.isFinite(span) || start < 0 || span <= 0) throw new Error(invalid)
  // Decide after metadata, without a separate upload. Never silently shorten a window or change an explicit rate.
  const fps = req.fps ?? Math.min(3, Math.floor(60 / span))
  if (span > 60 || span * fps > 60 + 1e-8) {
    const remedy = span > 60
      ? 'Use inspect_video_segment for shorter intervals.'
      : 'Omit fps for automatic sampling or use inspect_video_segment.'
    throw new VideoBudgetError(`Video uploaded but not analyzed: ${span}s exceeds the 60-frame sampling budget. ${remedy}`)
  }
  if (!Number.isInteger(fps) || fps < 1 || fps > 30) throw new Error(invalid)
  const expected = Math.ceil(span * fps - 1e-8)
  if (expected < 1 || expected > 60) throw new Error(invalid)
  const coverage = start === 0 && end === duration ? 'Full duration sampled' : 'Segment sampled'
  const parts: MediaPart[] = [{ type: 'input_text', text: `Source duration ${duration}s. Source window [${start}, ${end}) seconds. ${coverage} at ${fps} fps. ${audio ? 'Audio included for this window.' : 'No audio track.'}` }]
  const args = { source_ref: ref, start, end, fps, resolution: 240, modalities: audio ? ['frames', 'audio'] : ['frames'] }
  const seen = new Set<string>()
  let cursor: string | undefined
  let count = 0
  let previous = -1
  let sound = false
  do {
    req.signal.throwIfAborted()
    const blocks = await video.read({ ...args, cursor })
    const info = object(JSON.parse(text(blocks[0])))
    const window = info.window_seconds
    if (!Array.isArray(window) || window.length !== 2 || window[0] !== start || typeof window[1] !== 'number' || Math.abs(window[1] - end) > 0.002
      || info.truncated || info.has_audio !== audio || info.source_fps !== rate || (info.source_ref !== undefined && info.source_ref !== ref)) throw new Error(invalid)
    const before = count
    for (let i = 1; i < blocks.length; i += 2) {
      const label = text(blocks[i])
      const frame = /^Frame at (\d+(?:\.\d+)?) seconds\.$/.exec(label)
      if (frame) {
        const time = Number(frame[1])
        const grid = start + count / fps
        // The first decoded frame can be rounded up to the next source tick.
        const firstTick = Math.ceil(start * rate - 1e-8) / rate
        const rounded = count === 0 && Math.abs(time - firstTick) <= 0.001
        if (count >= expected || time <= previous || time < start - 0.001 || time >= end
          || (!rounded && Math.abs(time - grid) > 0.001)) throw new Error(invalid)
        previous = time
        count++
        parts.push({ type: 'input_text', text: label }, { type: 'input_image', image_url: inline(blocks[i + 1], 'image'), detail: 'auto' })
      } else {
        const range = /^Audio \[(\d+(?:\.\d+)?)s, (\d+(?:\.\d+)?)s\]$/.exec(label)
        if (!audio || sound || !range || Math.abs(Number(range[1]) - start) > 0.001 || Math.abs(Number(range[2]) - end) > 0.002) throw new Error(invalid)
        parts.push({ type: 'input_audio', audio_url: inline(blocks[i + 1], 'audio') })
        sound = true
      }
    }
    if (info.frame_count !== count - before) throw new Error(invalid)
    if (info.next_cursor == null) break
    const next = info.next_cursor
    if (typeof next !== 'string' || !next || next.length > 96 || seen.has(next) || seen.size >= 11 || count === before) throw new Error(invalid)
    cursor = next
    seen.add(next)
  } while (cursor)
  if (count !== expected || sound !== audio) throw new Error(invalid)
  return parts
}

export async function analyzeMedia(
  req: MediaRequest, backend: OpenAICodexBackendRunContext, credentials: OpenAICodexCredentialStore,
): Promise<string> {
  req.signal.throwIfAborted()
  const format = mime.get(req.extension)
  if (req.kind === 'audio' ? !format : !['.mp4', '.webm'].includes(req.extension)) throw new Error('Unsupported media format.')
  const auth = await readOpenAICodexRequestAuth(credentials, req.signal)
  if (req.kind === 'audio') {
    const audio = `data:audio/${format};base64,${Buffer.from(req.bytes).toString('base64')}`
    return inferMedia([{ type: 'input_audio', audio_url: audio }], req.question, backend, auth.access)
  }
  let parts: MediaPart[]
  let stage = 'discovery'
  try {
    const video = await hostedVideo(backend, auth)
    stage = 'media'
    parts = await videoParts(video, req)
  } catch (error) {
    req.signal.throwIfAborted()
    if (error instanceof VideoBudgetError) throw error
    if (stage === 'discovery') throw new Error('Native Video Understanding is unavailable for this connector account. No file uploaded.')
    throw new Error(invalid)
  }
  const answer = await inferMedia(parts, req.question, backend, auth.access)
  return `Codex Video Understanding: ${parts[0]?.type === 'input_text' ? parts[0].text : ''} ${parts.filter(p => p.type === 'input_image').length} frames.\n${answer}`
}
