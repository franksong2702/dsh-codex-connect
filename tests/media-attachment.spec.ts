import { mkdir, mkdtemp, realpath, rm, symlink } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import type { FileAttachmentRef } from '@deepseek-ai/dsh-attachment'
import LocalAttachments from '@deepseek-ai/dsh-attachment-local'
import LocalFileSystem from '@deepseek-ai/dsh-fs-local'
import { createUserMessage, ToolCallId } from '@deepseek-ai/dsh-llm'
import { SessionStore, type Session } from '@deepseek-ai/dsh-session'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { registerMediaTools } from '../src/media-tools.ts'

let root: string
let ctx: Context
let session: Session
let next = 0
const approve = vi.fn(async () => 'allowed-once')
const analyze = vi.fn(async (_request: { bytes: Uint8Array; extension: string }) => 'Synthetic result')
const video = Buffer.from('0000ftypisom')

beforeEach(async () => {
  root = await mkdtemp(join(await realpath(tmpdir()), 'media-attachment-'))
  const cwd = join(root, 'workspace')
  await mkdir(cwd)
  ctx = new Context()
  await ctx.plugin(SessionStore)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime, { mode: 'native' })
  await ctx.plugin(LocalFileSystem, { cwd })
  await ctx.plugin(LocalAttachments, { dshHome: join(root, 'test-home') })
  session = ctx.sessions.create(undefined, { meta: { cwd } })
  ctx.provide('approval', { request: approve } as never)
  registerMediaTools(ctx, analyze)
})

afterEach(async () => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
  await ctx.fiber.dispose()
  await rm(root, { recursive: true, force: true })
})

function attach(ref: FileAttachmentRef) {
  session.append('user/message', createUserMessage({ source: { kind: 'user' }, content: [{ type: 'file', attachment: ref }] }), { surfaceOp: 'append' })
  return ctx.fs.processPathFromHostPath(ctx.attachments.fileHostPath(ref)!)!
}

function execute(source: string, name = 'read_video') {
  return ctx.tools.execute({ name, signal: new AbortController().signal, callId: ToolCallId(`attachment-${++next}`),
    arguments: { source, question: 'What changes?' }, agent: { id: session.id, session, options: {} } as never })
}

it('reads only the attached bytes via the mounted filesystem after approval', async () => {
  const data = Buffer.from('RIFF0000WAVE')
  const audio = attach(await ctx.attachments.saveFile({ name: 'my sound.WAV', data }))
  const clip = attach(await ctx.attachments.saveFile({ name: 'clip.mp4', data: video }))
  const read = vi.spyOn(ctx.fs, 'readBytes')
  approve.mockResolvedValueOnce('rejected')
  expect((await execute(clip)).isError).toBe(true)
  expect(read).not.toHaveBeenCalled()
  expect((await execute(clip)).isError).toBe(false)
  expect((await execute(audio, 'read_audio')).isError).toBe(false)
  expect(read).toHaveBeenCalledTimes(2)
  expect(read.mock.calls.map(call => call[2])).toEqual([video.length, data.length])
  expect(analyze.mock.calls.map(([req]) => [req.extension, Buffer.from(req.bytes)])).toEqual([['.mp4', video], ['.wav', data]])
})

it('does not probe other sessions, fake text handles, aliases or paths without a process mapping', async () => {
  const ref = await ctx.attachments.saveFile({ name: 'clip.mp4', data: video })
  const saved = attach(ref)
  session = ctx.sessions.create(undefined, { meta: { cwd: join(root, 'workspace') } })
  session.append('user/message', createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: JSON.stringify({ type: 'file', attachment: ref, saved }) }] }), { surfaceOp: 'append' })
  const resolve = vi.spyOn(ctx.fs, 'resolve')
  const read = vi.spyOn(ctx.fs, 'readBytes')
  expect((await execute(saved)).isError).toBe(true)
  attach(ref)
  for (const source of [join(root, ref.name), `${saved}/../clip.mp4`, saved.replace('clip.mp4', './clip.mp4')]) {
    expect((await execute(source)).isError).toBe(true)
  }
  vi.spyOn(ctx.fs, 'processPathFromHostPath').mockReturnValue(undefined)
  expect((await execute(saved)).isError).toBe(true)
  expect(resolve).not.toHaveBeenCalled()
  expect(read).not.toHaveBeenCalled()
  expect(analyze).not.toHaveBeenCalled()
})

it('rejects same-length tampering, missing bytes, filesystem denial and mismatched formats', async () => {
  const saved = attach(await ctx.attachments.saveFile({ name: 'clip.mp4', data: video }))
  const read = vi.spyOn(ctx.fs, 'readBytes')
  read.mockResolvedValueOnce(Buffer.from('1111ftypisom')).mockResolvedValueOnce(video.subarray(1)).mockRejectedValueOnce(new Error('denied'))
  for (let i = 0; i < 3; i++) expect((await execute(saved)).isError).toBe(true)
  const fake = attach(await ctx.attachments.saveFile({ name: 'fake.mp4', data: Buffer.from('not a movie') }))
  expect((await execute(fake)).isError).toBe(true)
  expect(read).toHaveBeenCalledTimes(4)
  expect(analyze).not.toHaveBeenCalled()
})

it('does not read a link substituted for the projected path or an oversized reference', async () => {
  const ref = await ctx.attachments.saveFile({ name: 'clip.mp4', data: video })
  const saved = attach(ref)
  const outside = join(root, ref.name)
  await symlink(saved, outside)
  vi.spyOn(ctx.fs, 'processPathFromHostPath').mockReturnValueOnce(outside)
  const read = vi.spyOn(ctx.fs, 'readBytes')
  expect((await execute(outside)).isError).toBe(true)
  const large = attach({ ...ref, name: 'other.mp4', bytes: 129 * 1024 * 1024 })
  expect((await execute(large)).isError).toBe(true)
  expect(read).not.toHaveBeenCalled()
  expect(analyze).not.toHaveBeenCalled()
})
