/** Actual rc.2 composition regressions; no real provider or credentials. */
import { afterEach, expect, it, vi } from 'vitest'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { LlmAdapter, createUserMessage } from '@deepseek-ai/dsh-llm'
import type { GenerateOptions, LlmResolvedModelInfo, StreamChunk } from '@deepseek-ai/dsh-llm'
import { SessionId, SessionLogOffset } from '@deepseek-ai/dsh-session'
import { AtomicTaskDocumentStore, taskIdentity } from '../src/adaptive-task-store.ts'
import { setup, cleanupRecoveryFixtures, model } from './adaptive-task-recovery-setup.ts'
afterEach(async () => { vi.restoreAllMocks(); await cleanupRecoveryFixtures() })
async function send(agent: Agent) {
  agent.followup(createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Synthetic rc2 request' }] }))
  await agent.whenIdle()
}
async function child(f: Awaited<ReturnType<typeof setup>>, id: string, parent = f.agent.id) {
  return f.ctx.agents.create({ sessionId: SessionId(id), meta: { parentSession: parent, origin: 'subagent' },
    agentOptions: { provider: 'openai-codex', model } })
}
function excludeHostSession(f: Awaited<ReturnType<typeof setup>>, agent: Agent) {
  const get = f.ctx.sessions.get.bind(f.ctx.sessions)
  vi.spyOn(f.ctx.sessions, 'get').mockImplementation(id => id === agent.id ? undefined : get(id))
  expect(f.ctx.agents.get(agent.id)).toBe(agent)
  expect(f.ctx.sessions.get(agent.id)).toBeUndefined()
}
const start = (f: Awaited<ReturnType<typeof setup>>, id: string) => f.ctx.agents.create({
  sessionId: SessionId(id), agentOptions: { provider: 'openai-codex', model },
})
/** Change the live registry once, while the first saved Task state is being read. */
function duringFirstRead(change: () => Promise<unknown>) {
  const read = AtomicTaskDocumentStore.prototype.read
  vi.spyOn(AtomicTaskDocumentStore.prototype, 'read').mockImplementationOnce(async function (this: AtomicTaskDocumentStore<unknown>, id) {
    await change()
    return read.call(this, id)
  })
}
it('rc2 ordinary requests can use a session outside the host store without Task state', async () => {
  const f = await setup()
  excludeHostSession(f, f.agent)
  await send(f.agent)
  expect(f.calls(), JSON.stringify(f.agent.session.snapshotEvents().findLast(e => e.type === 'turn/end'))).toBe(1)
  expect(await f.store.read(f.agent.id)).toBeUndefined()
})
it('rc2 auxiliary requests can use a session outside the host store without Task state', async () => {
  const f = await setup()
  excludeHostSession(f, f.agent)
  await expect(f.ctx.agents.withInitiator(f.agent, () => f.runtime().reserveAuxiliary())).resolves.toBeUndefined()
  expect(await f.store.read(f.agent.id)).toBeUndefined()
})
it.each(['caller', 'another live agent'])('rc2 missing host session refuses dispatch with v2 state on %s', async scope => {
  const f = await setup(2)
  const agent = scope === 'caller' ? f.agent : (await f.ctx.agents.create({
    sessionId: SessionId('ambiguous-separate-session'), agentOptions: { provider: 'openai-codex', model },
  })).agent
  const before = await f.store.read(f.agent.id)
  excludeHostSession(f, agent)
  await send(agent)
  expect(f.calls()).toBe(0)
  expect(agent.session.snapshotEvents().findLast(e => e.type === 'turn/end')?.data)
    .toMatchObject({ reason: { kind: 'error', error: { message: 'TASK_LIVE_ROOT_REQUIRED' } } })
  await expect(f.ctx.agents.withInitiator(agent, () => f.runtime().reserveAuxiliary())).rejects.toThrow('TASK_LIVE_ROOT_REQUIRED')
  expect(await f.store.read(f.agent.id)).toEqual(before)
})
async function separateObserver(f: Awaited<ReturnType<typeof setup>>, seeded = false) {
  const source = f.agent
  const seed = seeded ? source.session.snapshotEvents() : undefined
  const observer = (await f.ctx.agents.create({
    sessionId: SessionId('plugin-owned-observer'),
    ...(seed === undefined ? {} : { seed, inheritedEventCount: SessionLogOffset(seed.length) }),
    meta: { parentSession: source.id, isSeeded: seeded },
    agentOptions: { provider: 'openai-codex', model },
  })).agent
  excludeHostSession(f, observer)
  return observer
}
it.each(['starts', 'ends'])('rc2 completes a separate-session request when an unrelated agent %s during Task reads', async change => {
  const f = await setup()
  const other = change === 'ends' ? await start(f, 'unrelated-agent') : undefined
  excludeHostSession(f, f.agent)
  duringFirstRead(() => other?.dispose() ?? start(f, 'unrelated-agent'))
  await send(f.agent)
  expect(f.calls(), JSON.stringify(f.agent.session.snapshotEvents().findLast(e => e.type === 'turn/end'))).toBe(1)
  expect(await f.store.read(f.agent.id)).toBeUndefined()
})
it('rc2 refuses a separate-session request when an agent with v2 state starts during Task reads', async () => {
  const f = await setup(2)
  const source = await f.store.read(f.agent.id)
  if (source?.version !== 2) throw new Error('v2 required')
  const caller = (await start(f, 'separate-caller')).agent
  excludeHostSession(f, caller)
  await f.handle.dispose()
  duringFirstRead(async () => {
    const h = (await start(f, 'late-retained-agent')).agent.session.header
    await f.store.update(h.id, () => ({ ...source, sessionId: h.id,
      sessionKey: taskIdentity(JSON.stringify([h.id, h.createdAt, h.cwd ?? '', h.isSeeded, h.parentSession ?? ''])) }))
  })
  await send(caller)
  expect(f.calls()).toBe(0)
  expect(caller.session.snapshotEvents().findLast(e => e.type === 'turn/end')?.data)
    .toMatchObject({ reason: { kind: 'error', error: { message: 'TASK_LIVE_ROOT_REQUIRED' } } })
})
it('rc2 permits independent observer ordinary and auxiliary requests without Task state', async () => {
  const f = await setup()
  const observer = await separateObserver(f)
  await send(observer)
  expect(f.calls()).toBe(1)
  await expect(f.ctx.agents.withInitiator(observer, () => f.runtime().reserveAuxiliary())).resolves.toBeUndefined()
  expect(await f.store.read(observer.id)).toBeUndefined()
})
it.each([1, 2] as const)('rc2 rejects independent observer requests when the source retains Task v%s state', async version => {
  const f = await setup(version)
  const observer = await separateObserver(f)
  await send(observer)
  expect(f.calls()).toBe(0)
  await expect(f.ctx.agents.withInitiator(observer, () => f.runtime().reserveAuxiliary())).rejects.toThrow('TASK_LIVE_ROOT_REQUIRED')
})
it('rc2 rejects seeded history in a detached observer session', async () => {
  const f = await setup()
  const observer = await separateObserver(f, true)
  await send(observer)
  expect(f.calls()).toBe(0)
  await expect(f.ctx.agents.withInitiator(observer, () => f.runtime().reserveAuxiliary())).rejects.toThrow('TASK_LIVE_ROOT_REQUIRED')
})
it('rc2 rejects a detached observer whose source is no longer live', async () => {
  const f = await setup()
  const observer = await separateObserver(f)
  await f.handle.dispose()
  await send(observer)
  expect(f.calls()).toBe(0)
  await expect(f.ctx.agents.withInitiator(observer, () => f.runtime().reserveAuxiliary())).rejects.toThrow('TASK_LIVE_ROOT_REQUIRED')
})
it('rc2 a child missing its host session cannot use the ordinary root fallback', async () => {
  const f = await setup()
  const { agent } = await child(f, 'separate-session-child')
  excludeHostSession(f, agent)
  await send(agent)
  expect(f.calls()).toBe(0)
  expect(agent.session.snapshotEvents().findLast(e => e.type === 'turn/end')?.data)
    .toMatchObject({ reason: { kind: 'error', error: { message: 'TASK_LIVE_ROOT_REQUIRED' } } })
})
it('rc2 a separate session must still belong to the initiating agent after Task reads', async () => {
  const f = await setup()
  excludeHostSession(f, f.agent)
  const read = AtomicTaskDocumentStore.prototype.read
  let replaced = false
  vi.spyOn(AtomicTaskDocumentStore.prototype, 'read').mockImplementation(async function (this: AtomicTaskDocumentStore<unknown>, id) {
    if (id === f.agent.id && !replaced) {
      replaced = true
      await f.handle.dispose()
      await f.ctx.agents.create({ sessionId: f.agent.id, agentOptions: { provider: 'openai-codex', model } })
    }
    return read.call(this, id)
  })
  await expect(f.ctx.agents.withInitiator(f.agent, () => f.runtime().reserveAuxiliary())).rejects.toThrow('TASK_LIVE_ROOT_REQUIRED')
  expect(replaced).toBe(true)
})
it('rc2 orphan with its own v2 ledger never falls through to the legacy provider', async () => {
  const f = await setup(2)
  const c = await f.ctx.agents.create({ sessionId: SessionId('orphan'), meta: { origin: 'subagent' }, agentOptions: { provider: 'openai-codex', model } })
  const source = await f.store.read(f.agent.id), h = c.agent.session.header
  if (source?.version !== 2) throw new Error('v2 required')
  await f.store.update(c.agent.id, () => ({ ...source, sessionId: c.agent.id,
    sessionKey: taskIdentity(JSON.stringify([h.id, h.createdAt, h.cwd ?? '', h.isSeeded, h.parentSession ?? ''])) }))
  await f.handle.dispose()
  expect(f.ctx.agents.list()).toEqual([c.agent])
  const before = await f.store.read(c.agent.id)
  await send(c.agent)
  expect(await f.store.read(c.agent.id)).toEqual(before)
  expect(f.calls()).toBe(0)
  expect(c.agent.session.snapshotEvents().findLast(e => e.type === 'turn/end')?.data).toMatchObject({ reason: { kind: 'error' } })
  expect((await f.store.read(c.agent.id))?.reserved).toBe(3)
})
it('rc2 disposed durable ancestor v2 never becomes an ordinary child request', async () => {
  const f = await setup(2), c = await child(f, 'orphan-after-root-disposal')
  await f.handle.dispose()
  expect(f.ctx.agents.get(f.agent.id)).toBeUndefined()
  await send(c.agent)
  expect(f.calls()).toBe(0)
  expect(c.agent.session.snapshotEvents().findLast(e => e.type === 'turn/end')?.data).toMatchObject({ reason: { kind: 'error' } })
  expect((await f.store.read(f.agent.id))?.reserved).toBe(3)
})
it('rc2 missing optional ownership service with no v2 state leaves ordinary requests alone', async () => {
  const f = await setup(1)
  await f.ownershipFiber?.dispose()
  const other = await f.ctx.agents.create({ sessionId: SessionId('ordinary-no-subagents'), agentOptions: { provider: 'openai-codex', model } })
  await send(other.agent)
  expect(f.calls()).toBe(1)
  await expect(f.state()).rejects.toThrow('TASK_HOST_OWNERSHIP_UNAVAILABLE')
})
it('rc2 unmanaged delegated agent without any v2 state is not blocked by a Task hook', async () => {
  const f = await setup(1)
  const parent = await f.ctx.agents.create({ sessionId: SessionId('untasked-parent'), agentOptions: { provider: 'openai-codex', model } })
  const c = await child(f, 'ordinary-unmanaged', parent.agent.id)
  await send(c.agent)
  expect(f.calls(), JSON.stringify(c.agent.session.snapshotEvents().findLast(e => e.type === 'turn/end'))).toBe(1)
  expect((await f.store.read(f.agent.id))?.reserved).toBe(3)
})
it('rc2 missing ownership service with a live v2 ledger refuses ambiguous dispatch', async () => {
  const f = await setup(2)
  await f.ownershipFiber?.dispose()
  const other = await f.ctx.agents.create({ sessionId: SessionId('ambiguous-no-subagents'), agentOptions: { provider: 'openai-codex', model } })
  await send(other.agent)
  expect(f.calls()).toBe(0)
  expect(other.agent.session.snapshotEvents().findLast(e => e.type === 'turn/end')?.data).toMatchObject({ reason: { kind: 'error' } })
})
it('rc2 unrelated non-Codex ordinary turn is not intercepted by retained Task state', async () => {
  const f = await setup(2); let calls = 0
  const info: LlmResolvedModelInfo = { provider: 'fixture-other', id: 'ordinary', name: 'Synthetic other' }
  class Other extends LlmAdapter {
    providerInfo(provider: string) { return { id: provider, name: 'Synthetic other' } }
    async listModels() { return [info] }
    async resolveModel() { return info }
    async *stream(_options: GenerateOptions): AsyncIterable<StreamChunk> { calls++; yield { type: 'finish', reason: { kind: 'stop' } } }
  }
  f.ctx.llm.registerAdapter(['fixture-other'], new Other())
  const other = await f.ctx.agents.create({ sessionId: SessionId('ordinary-other-provider'), agentOptions: { provider: 'fixture-other', model: 'ordinary' } })
  await send(other.agent)
  expect(calls).toBe(1); expect(f.calls()).toBe(0)
  expect((await f.store.read(f.agent.id))?.reserved).toBe(3)
})

it('rc2 revalidates the exact live caller after asynchronous empty-state reads', async () => {
  const f = await setup(1)
  await f.ownershipFiber?.dispose()
  const first = await f.ctx.agents.create({ sessionId: SessionId('replaced-during-read'), agentOptions: { provider: 'openai-codex', model } })
  const read = AtomicTaskDocumentStore.prototype.read
  let replaced = false
  vi.spyOn(AtomicTaskDocumentStore.prototype, 'read').mockImplementation(async function (this: AtomicTaskDocumentStore<unknown>, id) {
    if (id === first.agent.id && !replaced) {
      replaced = true
      await first.dispose()
      await f.ctx.agents.create({ sessionId: first.agent.id, agentOptions: { provider: 'openai-codex', model } })
    }
    return read.call(this, id)
  })
  let calls = 0
  const delegate = async function* (): AsyncIterable<StreamChunk> { calls++; yield { type: 'finish', reason: { kind: 'stop' } } }
  const stream = f.runtime().stream({ sessionId: first.agent.id } as GenerateOptions, delegate)
  await expect(stream[Symbol.asyncIterator]().next()).rejects.toThrow('TASK_LIVE_ROOT_REQUIRED')
  expect(calls).toBe(0); expect(replaced).toBe(true)
})
