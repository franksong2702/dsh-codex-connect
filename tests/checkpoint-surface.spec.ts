import { describe, expect, it, vi } from 'vitest'
import { resolveCheckpointFolder } from '../src/checkpoint-surface.ts'

const legacy = '@deepseek-ai/dsh-session/surface'
const session = '@deepseek-ai/dsh-session/package.json'
const store = '@deepseek-ai/dsh-session-store'
const runtimeRoot = '/host/session/package.json'
const missing = Object.assign(new Error('not exported'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' })
const fake = (modules: Record<string, unknown>, legacyFailure?: unknown) => Object.assign(
  vi.fn((id: string) => {
    if (!(id in modules)) throw new Error('unexpected module: ' + id)
    return modules[id]
  }),
  { resolve: vi.fn((id: string) => {
    if (id === legacy && legacyFailure) throw legacyFailure
    return id === session ? runtimeRoot : '/host/session/surface.js'
  }) },
)

describe('official checkpoint surface folder', () => {
  it('keeps the original verified Host path when exported', () => {
    const foldSurface = vi.fn()
    const host = vi.fn()
    expect(resolveCheckpointFolder(fake({ [legacy]: { foldSurface } }), host)).toBe(foldSurface)
    expect(host).not.toHaveBeenCalled()
  })

  it('loads the official replacement from the matching Host tree', () => {
    const foldSurface = vi.fn()
    const fromHost = fake({ [session]: { version: '0.3.0-alpha.1' }, [store + '/package.json']: { version: '0.3.0-alpha.1' }, [store]: { foldSurface } })
    const host = vi.fn(() => fromHost)
    expect(resolveCheckpointFolder(fake({}, missing), host)).toBe(foldSurface)
    expect(host).toHaveBeenCalledWith(runtimeRoot)
  })

  it('rejects mixed versions and does not fall back after a module evaluation failure', () => {
    const mixed = fake({ [session]: { version: '0.3.0-alpha.1' }, [store + '/package.json']: { version: '0.2.3-alpha.4' } })
    expect(() => resolveCheckpointFolder(fake({}, missing), () => mixed)).toThrow('SDK versions do not match')
    const host = vi.fn()
    expect(() => resolveCheckpointFolder(fake({}), host)).toThrow('unexpected module')
    expect(host).not.toHaveBeenCalled()
  })
})
