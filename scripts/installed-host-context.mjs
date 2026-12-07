/** Start the published DSH profile resolver before importing an installed plugin. */
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const from = (anchor, specifier) => import(pathToFileURL(createRequire(anchor).resolve(specifier)).href)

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
    importHost: specifier => from(hostPath, specifier),
    importProfile: specifier => from(profilePath, specifier),
  }
}
