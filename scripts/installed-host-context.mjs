/** Start the published DSH profile resolver before importing an installed plugin. */
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const from = (anchor, specifier) => import(pathToFileURL(createRequire(anchor).resolve(specifier)).href)

// The installed SDK split its session log contracts from the actual store.
async function installedHostModule(anchor, specifier) {
  const module = await from(anchor, specifier)
  if (specifier !== '@deepseek-ai/dsh-session' || module.default !== undefined) return module
  const req = createRequire(anchor)
  const sessionVersion = req('@deepseek-ai/dsh-session/package.json').version
  const storeVersion = req('@deepseek-ai/dsh-session-store/package.json').version
  if (!sessionVersion || storeVersion !== sessionVersion) throw new Error('Installed session SDK and session store versions do not match')
  const store = await from(anchor, '@deepseek-ai/dsh-session-store')
  if (typeof store.default !== 'function' || typeof store.Session !== 'function') throw new Error('Installed session store does not provide the Host session plugin')
  return { ...module, default: store.default, Session: store.Session }
}


/** Select the official execution plugin for the installed Tools service. */
export function installedToolPlugin(tools, mode) {
  if (typeof tools.setRoot === 'function') return `@deepseek-ai/dsh-tool-registry-${mode}`
  if (typeof tools.setExecutor === 'function') return `@deepseek-ai/dsh-tool-executor-${mode}`
  return undefined
}

/** Mount the host's native execution plugin when Tools separates execution. */
export async function ensureNativeToolExecution(ctx, importHost) {
  const specifier = installedToolPlugin(ctx.tools, 'native')
  if (specifier === undefined) return false
  await ctx.plugin(await importHost(specifier))
  return true
}

/** Mount the Host persistence-backed session data service only where the SDK requires it. */
export async function ensureInstalledSessionData(ctx, importHost, projections) {
  if (!Array.isArray(projections.inject) || !projections.inject.includes('sessionData')) return false
  const { default: SessionData } = await importHost('@deepseek-ai/dsh-session-data-persisted')
  if (typeof SessionData !== 'function') throw new Error('Installed SDK requires its persisted session data service')
  await ctx.plugin(SessionData)
  return true
}

/** Use the unmodified host's own runtime resolution for one installed-profile check. */
export async function createInstalledHostContext(profilePackagePath, hostPackagePath) {
  const profilePath = resolve(profilePackagePath)
  const hostPath = resolve(hostPackagePath)
  const [{ Context }, { PluginPackages, createRuntimeResolution, loadProfileDirectory }] = await Promise.all([
    from(hostPath, '@deepseek-ai/cordis'),
    from(hostPath, '@deepseek-ai/dsh-app-boot'),
  ])
  const profileDir = dirname(profilePath)
  const profile = loadProfileDirectory('dsh', profileDir, hostPath, { userLayer: false })
  const resolution = await createRuntimeResolution({
    installAnchor: hostPath,
    profile,
    home: dirname(dirname(profileDir)),
  })
  const ctx = new Context()
  try {
    await ctx.plugin(PluginPackages, { resolution })
  } catch (error) {
    await ctx.fiber.dispose()
    throw error
  }
  return {
    ctx,
    importHost: specifier => installedHostModule(hostPath, specifier),
    importProfile: specifier => from(profilePath, specifier),
  }
}

/** Create a real fixture agent through the installed Host contract.
 * 0.4.0-alpha.2 removes AgentLoop.create; the registry handle belongs to the
 * caller context and is disposed with its fiber. Retain the old host path.
 */
export async function createInstalledFixtureAgent(ctx, sessionId, agentOptions, meta) {
  if (typeof ctx.agentLoop?.create === 'function') return ctx.agentLoop.create(sessionId, agentOptions, meta)
  const handle = await ctx.agents.create({ sessionId, agentOptions, ...(meta === undefined ? {} : { meta }) })
  if (ctx.agents.get(sessionId) !== handle.agent) throw new Error('Installed Host did not register the fixture Agent')
  return handle.agent
}

/** Fork a completed, flushed Session through the published Host, retaining its exact inherited prefix.
 * 0.4 rejects seeded AgentRegistry.create(); the modern data fork owns persistence and transfers the writer.
 * Older hosts retain the established seeded create path. No fallback after a real fork error.
 */
export async function forkInstalledAgent(ctx, parent, childId, agentOptions, toOffset) {
  const seed = parent.session.snapshotEvents()
  const last = seed.at(-1)
  if (last === undefined || last.seq !== seed.length - 1) throw new Error('Cannot fork a missing or non-contiguous session prefix')
  const view = typeof parent.session.readonlyView === 'function' ? parent.session.readonlyView() : undefined
  if (typeof view?.fork === 'function' && typeof ctx.agents.createFromData === 'function') {
    await ctx.sessions.flush(parent.session)
    const data = await view.fork(childId, { at: last.seq, meta: { parentSession: parent.id } })
    return ctx.agents.createFromData(data, { agentOptions })
  }
  return ctx.agents.create({
    sessionId: childId, seed, inheritedEventCount: toOffset(seed.length),
    meta: { parentSession: parent.id, isSeeded: true }, agentOptions,
  })
}
