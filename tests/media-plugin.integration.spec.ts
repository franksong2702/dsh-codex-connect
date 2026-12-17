import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import LocalFileSystem from '@deepseek-ai/dsh-fs-local'
import LlmRuntime, { ToolCallId } from '@deepseek-ai/dsh-llm'
import * as PiAiRuntime from '@deepseek-ai/dsh-llm-pi-ai'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import * as Codex from '../src/index.ts'

it('requires opt-in, authenticates as the connector and fails before upload without the hosted tools', async () => {
  const root = await mkdtemp(join(await realpath(tmpdir()), 'codex-media-integration-'))
  const ctx = new Context()
  const fetch = vi.fn<typeof globalThis.fetch>()
  vi.stubGlobal('fetch', fetch)
  vi.stubEnv('DSH_HOME', root)
  try {
    await ctx.plugin(LlmRuntime)
    await ctx.plugin(PiAiRuntime, {})
    await ctx.plugin(SystemPrompt)
    await ctx.plugin(ToolRuntime, { mode: 'native' })
    await ctx.plugin(LocalFileSystem, { cwd: root })
    ctx.provide('approval', { request: async () => 'allowed-once' } as never)
    const names = ['read_audio', 'read_video', 'inspect_video_segment']
    const off = await ctx.plugin(Codex, {})
    expect(Codex.Config({}).enableMediaTools.get()).toBe(false)
    for (const name of names) expect(ctx.tools.get(name)).toBeUndefined()
    await off.dispose()
    const on = await ctx.plugin(Codex, { enableMediaTools: true })
    await vi.waitFor(() => { for (const name of names) expect(ctx.tools.get(name)).toBeDefined() })
    expect(fetch).not.toHaveBeenCalled()
    const store = new Codex.OpenAICodexCredentialStore()
    await store.modify(Codex.OPENAI_CODEX_PROVIDER, async () => ({ type: 'oauth', access: 'synthetic', refresh: 'fixture', accountId: 'fixture', expires: Date.now() + 3600000 }))
    await writeFile(join(root, 'sample.mp4'), '0000ftypisom')
    fetch.mockResolvedValueOnce(Response.json({ jsonrpc: '2.0', id: 1, result: { protocolVersion: '2025-06-18' } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(Response.json({ jsonrpc: '2.0', id: 2, result: { tools: [] } }))
    const result = await ctx.tools.execute({
      name: 'read_video', callId: ToolCallId('media-integration'), signal: new AbortController().signal,
      arguments: { source: 'sample.mp4', question: 'Private question' },
      agent: { options: {}, session: { header: { cwd: root }, append: () => undefined } } as never,
    })
    expect(result.isError).toBe(true)
    expect(JSON.stringify(result.content)).toContain('No file uploaded')
    expect(fetch).toHaveBeenCalledTimes(3)
    for (const [url, init] of fetch.mock.calls) {
      expect(url).toBe('https://chatgpt.com/backend-api/ps/mcp')
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer synthetic')
      expect(String(init?.body)).not.toMatch(/sample.mp4|Private question|ftypisom/)
    }
    await on.dispose()
    for (const name of names) expect(ctx.tools.get(name)).toBeUndefined()
  } finally {
    await ctx.fiber.dispose()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    await rm(root, { recursive: true, force: true })
  }
})
