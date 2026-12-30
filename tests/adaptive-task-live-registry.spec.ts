/** Ordinary requests while unrelated agents start and end during the ownership reads. */
import { afterEach, expect, it, vi } from 'vitest'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { SessionId } from '@deepseek-ai/dsh-session'
import { AtomicTaskDocumentStore, taskIdentity } from '../src/adaptive-task-store.ts'
import type { TaskLedgerDocument } from '../src/adaptive-task-delegation-contract.ts'
import { dshAdmission } from '../src/dsh-admission.mjs'
import { cleanupRecoveryFixtures, model, owner, setupRecoverySource } from './adaptive-task-recovery-setup.ts'

afterEach(async () => { vi.restoreAllMocks(); await cleanupRecoveryFixtures() })

type Fixture = Awaited<ReturnType<typeof setupRecoverySource>>
const start = (f: Fixture, id: string) => f.ctx.agents.create({ sessionId: SessionId(id),
  agentOptions: { provider: 'openai-codex', model } })
const lastTurn = ({ agent }: { agent: Agent }) => agent.session.snapshotEvents().findLast(event => event.type === 'turn/end')
const refused = (code: string) => ({ data: { reason: { kind: 'error', error: { message: expect.stringContaining(code) } } } })

/** Run `change` once, while the state of the live agent `id` is being read. */
function duringRead(id: string, change: () => Promise<unknown>) {
  const read = AtomicTaskDocumentStore.prototype.read
  let changed = false
  vi.spyOn(AtomicTaskDocumentStore.prototype, 'read').mockImplementation(async function (this: AtomicTaskDocumentStore<unknown>, requested) {
    if (requested === id && !changed) {
      changed = true
      await change()
    }
    return read.call(this, requested)
  })
}

/** Start an agent and save version 2 Task state for its exact session. */
async function startRetained(f: Fixture, id: string) {
  const handle = await start(f, id)
  const h = handle.agent.session.header
  const document: TaskLedgerDocument = {
    version: 2, sessionId: id, owner, runtime: taskIdentity('prior-process'), revision: 7, mode: 'auto',
    sessionKey: taskIdentity(JSON.stringify([h.id, h.createdAt, h.cwd ?? '', h.isSeeded, h.parentSession ?? ''])),
    route: { model, effort: 'medium' }, capabilities: [{ model, efforts: ['medium'] }], reserved: 3, maximumRequests: 12,
    selectionSeq: -1, portable: false, handoffSeq: -1, receipts: [{ id: 'old-operation-0001', digest: taskIdentity('old-input') }],
    delegation: { grant: null, grantRevision: 0, revocationGeneration: 0, runs: [] },
  }
  await f.store.update(id, () => document)
  return handle
}

async function unverifiedHost() {
  vi.spyOn(dshAdmission, 'classify').mockReturnValue('unverified-in-range')
  return setupRecoverySource()
}

it('completes an ordinary request when an unrelated agent starts meanwhile', async () => {
  const f = await unverifiedHost()
  await start(f, 'neighbour')
  duringRead('neighbour', () => start(f, 'started-meanwhile'))
  await f.send()
  expect(f.calls()).toBe(1)
  expect(lastTurn(f)).toMatchObject({ data: { reason: { kind: 'completed' } } })
})

it('completes an ordinary request when an unrelated agent ends meanwhile', async () => {
  const f = await unverifiedHost()
  const other = await start(f, 'ended-meanwhile')
  duringRead('ended-meanwhile', () => other.dispose())
  await f.send()
  expect(f.calls()).toBe(1)
  expect(lastTurn(f)).toMatchObject({ data: { reason: { kind: 'completed' } } })
})

it('still refuses when the agent that starts meanwhile retains Task state', async () => {
  const f = await unverifiedHost()
  await start(f, 'neighbour')
  duringRead('neighbour', () => startRetained(f, 'retained-meanwhile'))
  await f.send()
  expect(f.calls()).toBe(0)
  expect(lastTurn(f)).toMatchObject(refused('TASK_HOST_OWNERSHIP_UNVERIFIED'))
})

it('still refuses when an ancestor of the requesting agent is loaded meanwhile', async () => {
  const f = await unverifiedHost()
  const child = await f.ctx.agents.create({
    sessionId: SessionId('child-of-unloaded'), meta: { parentSession: SessionId('unloaded-parent') },
    agentOptions: { provider: 'openai-codex', model },
  })
  await start(f, 'neighbour')
  duringRead('neighbour', () => start(f, 'unloaded-parent'))
  child.agent.followup(createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Ordinary request.' }] }))
  await child.agent.whenIdle()
  expect(f.calls()).toBe(0)
  expect(lastTurn(child)).toMatchObject(refused('TASK_CHILD_BINDING_MISMATCH'))
})

it('refuses instead of waiting forever while agents never stop starting', async () => {
  const f = await unverifiedHost()
  let started = 0
  const list = f.ctx.agents.list.bind(f.ctx.agents)
  vi.spyOn(f.ctx.agents, 'list').mockImplementation(() => [...list(), { id: SessionId(`endless-${String(++started)}`) } as Agent])
  await f.send()
  expect(f.calls()).toBe(0)
  expect(started).toBeLessThan(200)
  expect(lastTurn(f)).toMatchObject(refused('TASK_CHILD_BINDING_MISMATCH'))
})

it('still refuses when an agent that retained Task state ends during the first read', async () => {
  const f = await unverifiedHost()
  const other = await startRetained(f, 'retained-then-ended')
  duringRead(f.agent.id, () => other.dispose())
  await f.send()
  expect(f.calls()).toBe(0)
  expect(lastTurn(f)).toMatchObject(refused('TASK_HOST_OWNERSHIP_UNVERIFIED'))
})

it.each(['host', 'separate'])('refuses a %s session when an unread agent becomes visible right after the last registry read', async kind => {
  const f = await unverifiedHost()
  await start(f, 'neighbour')
  const late = (await startRetained(f, 'visible-after-reads')).agent
  if (kind === 'separate') {
    const get = f.ctx.sessions.get.bind(f.ctx.sessions)
    vi.spyOn(f.ctx.sessions, 'get').mockImplementation(id => id === f.agent.id ? undefined : get(id))
  }
  const list = f.ctx.agents.list.bind(f.ctx.agents)
  let lastRead = false, visible = false
  duringRead('neighbour', async () => { lastRead = true })
  vi.spyOn(f.ctx.agents, 'list').mockImplementation(() => {
    if (lastRead) queueMicrotask(() => { visible = true })
    return visible ? list() : list().filter(agent => agent !== late)
  })
  await expect(f.ctx.agents.withInitiator(f.agent, () => f.runtime().reserveAuxiliary())).rejects.toThrow('TASK_CHILD_BINDING_MISMATCH')
  expect(visible).toBe(true)
})
