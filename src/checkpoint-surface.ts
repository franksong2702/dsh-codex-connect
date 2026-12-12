/** Use the official fold implementation owned by the selected Host SDK. */
import { createRequire } from 'node:module'
import type { foldSurface } from '@deepseek-ai/dsh-session/surface'

type Folder = typeof foldSurface
type Resolver = { (id: string): unknown; resolve(id: string): string }
const LEGACY = '@deepseek-ai/dsh-session/surface'
const SESSION = '@deepseek-ai/dsh-session/package.json'
const STORE = '@deepseek-ai/dsh-session-store'

function versionOf(value: unknown): string | undefined {
  if (typeof value !== 'object' || value === null || !('version' in value)) return undefined
  return typeof value.version === 'string' ? value.version : undefined
}

function folderOf(value: unknown): Folder {
  if (typeof value !== 'object' || value === null || !('foldSurface' in value)
    || typeof value.foldSurface !== 'function') throw new Error('Host session surface folder is unavailable')
  return value.foldSurface as Folder
}

export function resolveCheckpointFolder(
  requireFromPlugin: Resolver = createRequire(import.meta.url),
  requireFromHost: (path: string) => Resolver = createRequire,
): Folder {
  try {
    requireFromPlugin.resolve(LEGACY)
  } catch (error) {
    // A failed module evaluation must not silently select a different package.
    if (typeof error !== 'object' || error === null || !('code' in error)
      || error.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED') throw error
    const requireFromSession = requireFromHost(requireFromPlugin.resolve(SESSION))
    const sessionVersion = versionOf(requireFromSession(SESSION))
    const storeVersion = versionOf(requireFromSession(`${STORE}/package.json`))
    if (!sessionVersion || storeVersion !== sessionVersion) throw new Error('Host session surface SDK versions do not match')
    return folderOf(requireFromSession(STORE))
  }
  return folderOf(requireFromPlugin(LEGACY))
}
