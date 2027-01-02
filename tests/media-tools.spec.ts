import { mkdir, mkdtemp, rm, symlink, truncate, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import LocalFileSystem from '@deepseek-ai/dsh-fs-local'
import { ToolCallId } from '@deepseek-ai/dsh-llm'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { registerMediaTools } from '../src/media-tools.ts'

let ctx: Context
let workspace: string
let lifetime: AbortController
const approve = vi.fn(async () => 'allowed-once')
const analyze = vi.fn(async () => 'Three sounds')
const options = { question: 'Describe this clip', source: 'clip.mp4' }
let counter = 0

beforeEach(async () => {
  workspace = await mkdtemp(join(tmpdir(), 'codex-media-tools-'))
  ctx = new Context()
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime, { mode: 'native' })
  await ctx.plugin(LocalFileSystem, { cwd: workspace })
  ctx.provide('approval', { request: approve } as never)
  lifetime = new AbortController()
  registerMediaTools(ctx, analyze, lifetime.signal)
  await writeFile(join(workspace, 'clip.mp4'), '0000ftypisom')
  await writeFile(join(workspace, 'sound.WAV'), 'RIFF0000WAVE')
})

afterEach(async () => {
  await ctx.fiber.dispose()
  await rm(workspace, { force: true, recursive: true })
  vi.clearAllMocks()
})

function execute(name: string, args: object) {
  return ctx.tools.execute({
    signal: new AbortController().signal,
    callId: ToolCallId(`media-${++counter}`), name, arguments: args,
    agent: { options: {}, session: { header: { cwd: workspace }, append: () => undefined } } as never,
  })
}

it.each([
  ['read_audio', { ...options, source: 'sound.WAV' }],
  ['read_video', options],
  ['inspect_video_segment', { ...options, start: 1, end: 2 }],
] as const)('requires whole-file upload consent under Full Access for %s', async (name, args) => {
  ctx.provide('sandboxPolicy', { resolve: () => ({ mode: 'danger-full-access' }) } as never)
  approve.mockResolvedValueOnce('rejected').mockResolvedValueOnce('unavailable')
  const read = vi.spyOn(ctx.fs, 'readBytes')
  expect((await execute(name, args)).isError).toBe(true)
  expect((await execute(name, args)).isError).toBe(true)
  expect(read).not.toHaveBeenCalled()
  expect(analyze).not.toHaveBeenCalled()
  expect((await execute(name, args)).isError).toBe(false)
  expect(approve).toHaveBeenCalledTimes(3)
  expect(approve).toHaveBeenLastCalledWith(expect.objectContaining({ reason: expect.stringMatching(/entire.*OpenAI/u) }))
  expect(analyze).toHaveBeenCalledOnce()
})

it.each(['ask', 'deny', 'cancel'] as const)('preserves a stricter host %s under Full Access', async (kind) => {
  ctx.provide('sandboxPolicy', { resolve: () => ({ mode: 'danger-full-access' }) } as never)
  ctx.on('tools/pre-execute', async () => ({ kind, reason: 'Host policy' }))
  const read = vi.spyOn(ctx.fs, 'readBytes')
  if (kind === 'ask') approve.mockResolvedValueOnce('rejected')
  await execute('read_video', options)
  if (kind === 'ask') expect(approve).toHaveBeenCalledWith(expect.objectContaining({ reason: expect.stringMatching(/Host policy.*entire.*OpenAI/u) }))
  else expect(approve).not.toHaveBeenCalled()
  expect(read).not.toHaveBeenCalled()
  expect(analyze).not.toHaveBeenCalled()
})

it('asks before reading and sends no media on rejection', async () => {
  const read = vi.spyOn(ctx.fs, 'readBytes')
  approve.mockResolvedValueOnce('rejected')
  const result = await execute('inspect_video_segment', { ...options, start: 1, end: 2 })
  expect(result.isError).toBe(true)
  expect(approve).toHaveBeenCalledWith(expect.objectContaining({ reason: expect.stringMatching(/entire file.*OpenAI.*connector.*subscription/u) }))
  expect(read).not.toHaveBeenCalled()
  expect(analyze).not.toHaveBeenCalled()
})

it('cannot use a stale approval after media analysis has been disabled', async () => {
  const read = vi.spyOn(ctx.fs, 'readBytes')
  approve.mockImplementationOnce(async () => { lifetime.abort(); return 'allowed-once' })
  expect((await execute('read_video', options)).isError).toBe(true)
  expect(approve).toHaveBeenCalledOnce()
  expect(read).not.toHaveBeenCalled()
  expect(analyze).not.toHaveBeenCalled()
})

it('issues bounded requests for the three tools with separate approvals', async () => {
  await execute('read_audio', { ...options, source: 'sound.WAV' })
  await execute('read_video', options)
  await execute('inspect_video_segment', { ...options, start: 1, end: 3, fps: 30 })
  expect(approve).toHaveBeenCalledTimes(3)
  expect(analyze).toHaveBeenNthCalledWith(1, expect.objectContaining({ kind: 'audio', extension: '.wav', start: 0 }))
  expect(analyze).toHaveBeenNthCalledWith(2, expect.objectContaining({ kind: 'video', start: 0, end: undefined, fps: undefined }))
  expect(analyze).toHaveBeenNthCalledWith(3, expect.objectContaining({ start: 1, end: 3, fps: 30 }))
})

it('forwards explicit whole-video fps without inventing an eight-second interval', async () => {
  await execute('read_video', { ...options, fps: 10 })
  expect(analyze).toHaveBeenCalledWith(expect.objectContaining({ start: 0, end: undefined, fps: 10 }))
  await execute('inspect_video_segment', { ...options, start: 9, end: 13 })
  expect(analyze).toHaveBeenLastCalledWith(expect.objectContaining({ start: 9, end: 13, fps: 12 }))
  for (const fps of [0, 31, 1.5]) expect((await execute('read_video', { ...options, fps })).isError).toBe(true)
  expect(analyze).toHaveBeenCalledTimes(2)
})

it('blocks traversal, links, non-media, oversized files and invalid intervals', async () => {
  await mkdir(join(workspace, 'real'))
  await writeFile(join(workspace, 'real', 'video.mp4'), '0000ftypisom')
  await writeFile(join(workspace, 'text.mp4'), 'not a video')
  await symlink(join(workspace, 'clip.mp4'), join(workspace, 'link.mp4'))
  await symlink(join(workspace, 'real'), join(workspace, 'link'))
  for (const source of ['../clip.mp4', tmpdir(), 'link.mp4', 'link/video.mp4', 'text.mp4', 'sound.WAV']) {
    expect((await execute('read_video', { ...options, source })).isError).toBe(true)
  }
  for (const [start, end, fps] of [[2, 1, 1], [0, 5, 15], [0, 1, 31], [-1, 1, 1]]) {
    expect((await execute('inspect_video_segment', { ...options, start, end, fps })).isError).toBe(true)
  }
  await truncate(join(workspace, 'clip.mp4'), 129 * 1024 * 1024)
  expect((await execute('read_video', options)).isError).toBe(true)
  expect(analyze).not.toHaveBeenCalled()
})
