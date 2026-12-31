import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { parseOpenAICodexVerifiedCompatibility } from '../src/update.ts'

const catalog = {
  schemaVersion: 1 as const,
  checkedAt: '2026-10-20',
  latestDshVersion: '0.2.1-rc.2',
  pluginVersions: [
    { version: '0.1.0-alpha.4.14', verifiedDshVersions: ['0.1.0-rc.7'] },
    { version: '0.1.0-alpha.4.15', verifiedDshVersions: ['0.1.1-rc.2'] },
    { version: '0.1.0-alpha.4.16', verifiedDshVersions: ['0.1.1-rc.2'] },
    { version: '0.1.0-alpha.4.17', verifiedDshVersions: ['0.1.1-rc.2'] },
    { version: '0.1.0-alpha.4.18', verifiedDshVersions: ['0.1.1-rc.2'] },
    { version: '0.1.0-alpha.4.19', verifiedDshVersions: ['0.1.1-rc.2'] },
    { version: '0.1.0-alpha.4.20', verifiedDshVersions: ['0.1.1-rc.2'] },
    { version: '0.1.0-alpha.4.21', verifiedDshVersions: ['0.1.1-rc.2'] },
    { version: '0.1.0-alpha.4.22', verifiedDshVersions: ['0.1.2-alpha.2'] },
    { version: '0.1.0-alpha.4.23', verifiedDshVersions: ['0.1.2-alpha.2'] },
    { version: '0.1.0-alpha.4.24', verifiedDshVersions: ['0.1.2-alpha.5'] },
    { version: '0.1.0-alpha.4.25', verifiedDshVersions: ['0.1.2-alpha.5'] },
    { version: '0.1.0-alpha.4.26', verifiedDshVersions: ['0.1.2-rc.1'] },
    { version: '0.1.0-alpha.4.27', verifiedDshVersions: ['0.1.2-rc.1'] },
    { version: '0.1.0-alpha.4.28', verifiedDshVersions: ['0.1.2-rc.1'] },
    { version: '0.1.0-alpha.4.29', verifiedDshVersions: ['0.1.2-rc.1'] },
    { version: '0.1.0-alpha.4.30', verifiedDshVersions: ['0.1.2-rc.1'] },
    { version: '0.1.0-alpha.4.31', verifiedDshVersions: ['0.1.2-rc.1'] },
    { version: '0.1.0-alpha.4.32', verifiedDshVersions: ['0.1.2-rc.1'] },
    { version: '0.1.0-alpha.4.33', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1'] },
    { version: '0.1.0-alpha.4.34', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.35', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.36', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.37', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.38', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.39', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.40', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.41', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.42', verifiedDshVersions: ['0.1.2-rc.1', '0.1.5-alpha.1', '0.1.5-rc.1', '0.1.5-rc.2'] },
    { version: '0.1.0-alpha.4.43', verifiedDshVersions: ['0.1.7-rc.1'] },
    { version: '0.1.0-alpha.4.44', verifiedDshVersions: ['0.1.7-rc.1'] },
    { version: '0.1.0-alpha.4.45', verifiedDshVersions: ['0.1.7-rc.1'] },
    { version: '0.1.0-alpha.4.46', verifiedDshVersions: ['0.1.7-rc.1'] },
    { version: '0.1.0-alpha.4.47', verifiedDshVersions: ['0.1.7-rc.1'] },
    { version: '0.1.0-alpha.4.48', verifiedDshVersions: ['0.1.7-rc.1'] },
    { version: '0.1.0-alpha.4.49', verifiedDshVersions: ['0.1.7-rc.1'] },
    { version: '0.1.0-alpha.4.50', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2'] },
    { version: '0.1.0-alpha.4.51', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2'] },
    { version: '0.1.0-alpha.4.52', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2'] },
    { version: '0.1.0-alpha.4.53', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2'] },
    { version: '0.1.0-alpha.4.54', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2'] },
    { version: '0.2.0-alpha.1', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2'] },
    { version: '0.2.0-alpha.2', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-alpha.1'] },
    { version: '0.2.0-alpha.3', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-alpha.1'] },
    { version: '0.2.0-alpha.4', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3'] },
    { version: '0.2.0-alpha.5', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5', '0.2.1-rc.1'] },
    { version: '0.2.0-alpha.6', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5', '0.2.1-rc.1', '0.2.1-rc.2'] },
    { version: '0.2.0-alpha.7', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5', '0.2.1-rc.1', '0.2.1-rc.2'] },
    { version: '0.2.0-alpha.8', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5', '0.2.1-rc.1', '0.2.1-rc.2'] },
    { version: '0.2.0-alpha.9', verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2', '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5', '0.2.1-rc.1', '0.2.1-rc.2'] },
  ],
}

describe('Codex Connect verified DSH compatibility', () => {
  it('keeps the committed public catalog valid', async () => {
    const contents = await readFile(new URL('../verified-compatibility.json', import.meta.url), 'utf8')
    expect(parseOpenAICodexVerifiedCompatibility(JSON.parse(contents) as unknown)).toMatchObject({
      latestDshVersion: '0.4.0-rc.2',
      pluginVersions: [...catalog.pluginVersions, {
        version: '0.2.0-alpha.10',
        verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2',
          '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5',
          '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3'],
      }, {
        version: '0.2.0-alpha.11',
        verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2',
          '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5',
          '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.1-rc.4', '0.2.1-rc.5'],
      }, {
        version: '0.2.0-alpha.12',
        verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2',
          '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5',
          '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.1-rc.4', '0.2.1-rc.5', '0.2.2-alpha.3'],
      }, {
        version: '0.2.0-alpha.13',
        verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2',
          '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5',
          '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.1-rc.4', '0.2.1-rc.5', '0.2.2-alpha.3', '0.2.2-rc.1'],
      }, {
        version: '0.2.0-alpha.14',
        verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2',
          '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5',
          '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.1-rc.4', '0.2.1-rc.5',
          '0.2.2-alpha.3', '0.2.2-rc.1', '0.2.2-rc.2'],
      }, {
        version: '0.2.0-alpha.15',
        verifiedDshVersions: ['0.1.7-rc.1', '0.1.7-rc.2', '0.2.0-rc.1', '0.2.0-rc.2',
          '0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5',
          '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.1-rc.4', '0.2.1-rc.5',
          '0.2.2-alpha.3', '0.2.2-rc.1', '0.2.2-rc.2', '0.2.2-rc.3'],
      }, {
        version: '0.2.0-alpha.16',
        verifiedDshVersions: ['0.2.2-rc.5'],
      }, {
        version: '0.2.0-alpha.17',
        verifiedDshVersions: ['0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5',
          '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.1-rc.4', '0.2.1-rc.5',
          '0.2.2-alpha.3', '0.2.2-rc.1', '0.2.2-rc.2', '0.2.2-rc.3', '0.2.2-rc.4', '0.2.2-rc.5', '0.2.3-alpha.2'],
      }, {
        version: '0.2.0-alpha.18',
        verifiedDshVersions: ['0.2.1-alpha.1', '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5',
          '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.1-rc.4', '0.2.1-rc.5', '0.2.2-alpha.3',
          '0.2.2-rc.1', '0.2.2-rc.2', '0.2.2-rc.3', '0.2.2-rc.4', '0.2.2-rc.5', '0.2.3-alpha.2', '0.2.3-alpha.3'],
      }, {
        version: '0.2.0-alpha.20',
        verifiedDshVersions: ['0.3.0-rc.1'],
      }, {
        version: '0.2.0-alpha.21',
        verifiedDshVersions: ['0.3.0-rc.2'],
      }, {
        version: '0.2.0-alpha.28',
        verifiedDshVersions: ['0.4.0-rc.1'],
      }, {
        version: '0.2.0-alpha.29',
        verifiedDshVersions: ['0.4.0-rc.2'],
      }],
    })
  })

  it('parses exact plugin-to-DSH verification records', () => {
    expect(parseOpenAICodexVerifiedCompatibility(catalog)).toEqual(catalog)
    expect(parseOpenAICodexVerifiedCompatibility({ ...catalog, schemaVersion: 2 })).toBeUndefined()
    expect(parseOpenAICodexVerifiedCompatibility({
      ...catalog,
      pluginVersions: [catalog.pluginVersions[1], catalog.pluginVersions[1]],
    })).toBeUndefined()
    expect(parseOpenAICodexVerifiedCompatibility({
      ...catalog,
      pluginVersions: [{ version: '0.1.0-alpha.4.15', verifiedDshVersions: ['bad-version'] }],
    })).toBeUndefined()
  })

})
