#!/usr/bin/env node

import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import semver from 'semver'
import { dshAdmission } from '../src/dsh-admission.mjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = join(ROOT, '..')
const COMPATIBILITY_FILE = join(REPO_ROOT, 'compatibility.json')
const PACKAGE_FILE = join(REPO_ROOT, 'package.json')
const JSON_SCHEMA_VERSION = 1
const REQUIRED_NODE_RANGE = '^22.19.0 || >=24.0.0'
const REQUIRED_DSH_VERSION = '0.2.1-alpha.1'
const DEV_DSH_VERSION = '0.1.7-rc.1'
const RC4_AND_RC5 = ['0.2.2-rc.4', '0.2.2-rc.5']
const ALPHA2 = '0.2.3-alpha.2'
const ALPHA3 = '0.2.3-alpha.3'
const DSH_03_ALPHA1 = '0.3.0-alpha.1'
const DSH_03_ALPHA1_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '~4.2.0-alpha.4' }
const DSH_03_RC1 = '0.3.0-rc.1'
const DSH_03_RC2 = '0.3.0-rc.2'
const DSH_03_RC3 = '0.3.0-rc.3'
const DSH_03_RC4 = '0.3.0-rc.4'
const DSH_03_RC5 = '0.3.0-rc.5'
const DSH_04_ALPHA1 = '0.4.0-alpha.1'
const DSH_04_ALPHA2 = '0.4.0-alpha.2'
const DSH_04_ALPHA3 = '0.4.0-alpha.3'
const DSH_04_RC1 = '0.4.0-rc.1'
const DSH_04_RC2 = '0.4.0-rc.2'
const DSH_04_ALPHA1_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '~4.2.2-alpha.3' }
const DSH_04_ALPHA2_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '~4.2.2-alpha.4' }
const DSH_04_ALPHA3_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '~4.2.2-alpha.4' }
const DSH_04_RC1_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '~4.3.0' }
const DSH_03_RC3_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '~4.2.1' }
const DSH_03_RC1_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '~4.2.0' }
const ALPHA3_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '~4.2.0-alpha.2' }
const ALPHA2_REQUIREMENTS = { node: '^24.22.3 || >=26.13.1', cordis: '4.2.0-alpha.1' }
const REQUIRED_DSH_VERSIONS = [REQUIRED_DSH_VERSION, '0.2.1-alpha.2', '0.2.1-alpha.3', '0.2.1-alpha.4', '0.2.1-alpha.5', '0.2.1-rc.1', '0.2.1-rc.2', '0.2.1-rc.3', '0.2.1-rc.4', '0.2.1-rc.5', '0.2.2-alpha.3', '0.2.2-rc.1', '0.2.2-rc.2', '0.2.2-rc.3', ...RC4_AND_RC5, ALPHA2, ALPHA3, DSH_03_ALPHA1, DSH_03_RC1, DSH_03_RC2, DSH_03_RC3, DSH_03_RC4, DSH_03_RC5, DSH_04_ALPHA1, DSH_04_ALPHA2, DSH_04_ALPHA3, DSH_04_RC1, DSH_04_RC2]
const REQUIRED_DSH_RANGE = dshAdmission.range
const REQUIRED_PI_AI_RANGE = '0.85.1'
const PI_AI_PACKAGE = '@earendil-works/pi-ai'
const SCHEMASTERY_PACKAGE = '@deepseek-ai/schemastery'
const REQUIRED_SCHEMASTERY_VERSION = '3.18.4'
const MAX_PACKAGE_JSON_SEARCH_DEPTH = 8

function fail(message) {
  throw new Error(message)
}

function parseNodeVersion(value) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:[-+][0-9A-Za-z.-]+)?$/u.exec(value.trim())
  if (match === null) return undefined
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function nodeStatus(value) {
  const parsed = parseNodeVersion(value)
  if (parsed === undefined) return 'unknown'
  const [major, minor, patch] = parsed
  if (major === 22) return minor > 19 || (minor === 19 && patch >= 0) ? 'compatible' : 'incompatible'
  return major >= 24 ? 'compatible' : 'incompatible'
}

function piAiStatus(value) {
  return value.trim() === REQUIRED_PI_AI_RANGE ? 'compatible' : 'incompatible'
}

async function readJson(filename) {
  return JSON.parse(await readFile(filename, 'utf8'))
}

async function installedPackageVersion(name) {
  let entry
  try {
    const resolved = import.meta.resolve(name)
    if (!resolved.startsWith('file:')) return undefined
    entry = fileURLToPath(resolved)
  } catch {
    return undefined
  }
  let directory = dirname(entry)
  for (let depth = 0; depth < MAX_PACKAGE_JSON_SEARCH_DEPTH; depth += 1) {
    try {
      const metadata = await readJson(join(directory, 'package.json'))
      if (metadata.name === name && typeof metadata.version === 'string') return metadata.version
    } catch {
      // Missing or unrelated metadata is an unknown install, not a path to print.
    }
    const parent = dirname(directory)
    if (parent === directory) break
    directory = parent
  }
  return undefined
}

function packageEntry(supported, installed) {
  return {
    supported,
    installed: installed ?? null,
    status: installed === undefined || installed === null || installed === ''
      ? 'unknown'
      : installed === supported ? 'compatible' : 'incompatible',
  }
}

function aggregateStatus(entries) {
  if (entries.some(entry => entry.status === 'incompatible')) return 'incompatible'
  if (entries.some(entry => entry.status === 'unknown')) return 'unknown'
  return 'compatible'
}

async function main() {
  const [compatibility, packageJson] = await Promise.all([
    readJson(COMPATIBILITY_FILE),
    readJson(PACKAGE_FILE),
  ])
  if (compatibility.schemaVersion !== JSON_SCHEMA_VERSION) fail('compatibility.json schemaVersion must be 1')
  if (compatibility.engines?.node !== REQUIRED_NODE_RANGE) fail('compatibility.json Node engine mismatch')
  if (compatibility.dshPluginApi?.version !== REQUIRED_DSH_VERSION) fail('compatibility.json DSH plugin API version mismatch')
  if (JSON.stringify(compatibility.dshPluginApi?.versions) !== JSON.stringify(REQUIRED_DSH_VERSIONS)) fail('compatibility.json DSH plugin API versions mismatch')
  if (!Array.isArray(compatibility.dshPluginApi?.packages) || compatibility.dshPluginApi.packages.length === 0) {
    fail('compatibility.json must list DSH plugin API packages')
  }
  if (new Set(compatibility.dshPluginApi.packages).size !== compatibility.dshPluginApi.packages.length) {
    fail('compatibility.json DSH plugin API package list contains duplicates')
  }
  if (compatibility.piAi?.package !== PI_AI_PACKAGE || compatibility.piAi?.version !== REQUIRED_PI_AI_RANGE) {
    fail('compatibility.json pi-ai contract mismatch')
  }
  if (packageJson.engines?.node !== REQUIRED_NODE_RANGE) fail('package.json Node engine mismatch')

  const peers = packageJson.peerDependencies ?? {}
  if (JSON.stringify(compatibility.dshPluginApi.hostRequirements) !== JSON.stringify({ [ALPHA2]: ALPHA2_REQUIREMENTS, [ALPHA3]: ALPHA3_REQUIREMENTS, [DSH_03_ALPHA1]: DSH_03_ALPHA1_REQUIREMENTS, [DSH_03_RC1]: DSH_03_RC1_REQUIREMENTS, [DSH_03_RC2]: DSH_03_RC1_REQUIREMENTS, [DSH_03_RC3]: DSH_03_RC3_REQUIREMENTS, [DSH_03_RC4]: DSH_03_RC3_REQUIREMENTS, [DSH_03_RC5]: DSH_03_RC3_REQUIREMENTS, [DSH_04_ALPHA1]: DSH_04_ALPHA1_REQUIREMENTS, [DSH_04_ALPHA2]: DSH_04_ALPHA2_REQUIREMENTS, [DSH_04_ALPHA3]: DSH_04_ALPHA3_REQUIREMENTS, [DSH_04_RC1]: DSH_04_RC1_REQUIREMENTS, [DSH_04_RC2]: DSH_04_RC1_REQUIREMENTS })) {
    fail('compatibility.json must declare the exact runtime requirements for the declared DSH preview releases')
  }
  const hostNode = compatibility.dshPluginApi.node
  if (hostNode?.range !== '>=24.9.0' || JSON.stringify(hostNode.dshVersions) !== JSON.stringify(RC4_AND_RC5)
    || ![hostNode.range, ALPHA2_REQUIREMENTS.node, ALPHA3_REQUIREMENTS.node, DSH_03_ALPHA1_REQUIREMENTS.node, DSH_03_RC1_REQUIREMENTS.node, DSH_03_RC3_REQUIREMENTS.node, DSH_04_ALPHA1_REQUIREMENTS.node, DSH_04_ALPHA2_REQUIREMENTS.node, DSH_04_ALPHA3_REQUIREMENTS.node, DSH_04_RC1_REQUIREMENTS.node].every(range => semver.subset(range, REQUIRED_NODE_RANGE))) {
    fail('Node engine requirements must match the declared DSH Hosts')
  }
  const cordis = compatibility.dshPluginApi.cordis
  const cordisPeer = peers['@deepseek-ai/cordis']
  if (cordis?.range !== '^4.1.0' || JSON.stringify(cordis.dshVersions) !== JSON.stringify(RC4_AND_RC5)
    || typeof cordisPeer !== 'string'
    || ![cordis.range, ALPHA2_REQUIREMENTS.cordis, ALPHA3_REQUIREMENTS.cordis, DSH_03_ALPHA1_REQUIREMENTS.cordis, DSH_03_RC1_REQUIREMENTS.cordis, DSH_03_RC3_REQUIREMENTS.cordis, DSH_04_ALPHA1_REQUIREMENTS.cordis, DSH_04_ALPHA2_REQUIREMENTS.cordis, DSH_04_ALPHA3_REQUIREMENTS.cordis, DSH_04_RC1_REQUIREMENTS.cordis].every(range => semver.subset(range, cordisPeer))) {
    fail('Cordis peer range must admit the declared DSH Host requirements')
  }
  for (const [name, version] of Object.entries(peers)) {
    if (name.startsWith('@deepseek-ai/dsh-') && version !== REQUIRED_DSH_RANGE) {
      fail(`peer dependency ${name} must match ${REQUIRED_DSH_RANGE}`)
    }
  }
  const dependencies = packageJson.dependencies ?? {}
  if (dependencies[PI_AI_PACKAGE] !== REQUIRED_PI_AI_RANGE) fail(`runtime dependency ${PI_AI_PACKAGE} must match ${REQUIRED_PI_AI_RANGE}`)
  if (dependencies[SCHEMASTERY_PACKAGE] !== REQUIRED_SCHEMASTERY_VERSION) fail(`runtime dependency ${SCHEMASTERY_PACKAGE} must match ${REQUIRED_SCHEMASTERY_VERSION}`)
  if (peers[PI_AI_PACKAGE] !== undefined || peers[SCHEMASTERY_PACKAGE] !== undefined) {
    fail('plugin-owned runtime dependencies must not also be peer dependencies')
  }

  const declaredPackages = compatibility.dshPluginApi.packages
  const mandatoryPeers = Object.keys(peers).filter(name => name.startsWith('@deepseek-ai/dsh-')
    && packageJson.peerDependenciesMeta?.[name]?.optional !== true).sort()
  if (JSON.stringify([...declaredPackages].sort()) !== JSON.stringify(mandatoryPeers)) {
    fail('compatibility API package list must cover every mandatory DSH peer exactly once')
  }
  const installedDeclared = Object.fromEntries(await Promise.all(declaredPackages.map(async name => [name, await installedPackageVersion(name)])))
  const installedDshVersion = installedDeclared['@deepseek-ai/dsh-llm']
  if (installedDshVersion !== DEV_DSH_VERSION) fail('installed development SDK does not match its exact pin')
  for (const name of declaredPackages) {
    if (packageJson.devDependencies?.[name] !== DEV_DSH_VERSION) fail(`development SDK ${name} must match ${DEV_DSH_VERSION}`)
    if (installedDeclared[name] !== installedDshVersion) fail(`installed ${name} does not match the other DSH API packages`)
  }
  const installedPiAi = await installedPackageVersion(PI_AI_PACKAGE)
  if (installedPiAi === undefined || piAiStatus(installedPiAi) !== 'compatible') {
    fail(`installed ${PI_AI_PACKAGE} does not match ${REQUIRED_PI_AI_RANGE}`)
  }

  const node = {
    supported: REQUIRED_NODE_RANGE,
    installed: process.version,
    status: nodeStatus(process.version),
  }
  const packages = Object.fromEntries([
    ['@deepseek-ai/dsh-llm', packageEntry(DEV_DSH_VERSION, installedDeclared['@deepseek-ai/dsh-llm'])],
    ['@deepseek-ai/dsh-llm-pi-ai', packageEntry(DEV_DSH_VERSION, installedDeclared['@deepseek-ai/dsh-llm-pi-ai'])],
    ['@deepseek-ai/dsh-compaction', packageEntry(DEV_DSH_VERSION, installedDeclared['@deepseek-ai/dsh-compaction'])],
    [PI_AI_PACKAGE, { supported: REQUIRED_PI_AI_RANGE, installed: installedPiAi, status: piAiStatus(installedPiAi) }],
  ])
  const report = {
    schemaVersion: JSON_SCHEMA_VERSION,
    status: aggregateStatus([node, ...Object.values(packages)]),
    node,
    packages,
  }
  if (report.status !== 'compatible') fail(`compatibility status is ${report.status}`)
  process.stdout.write(`${JSON.stringify(report)}\n`)
}

try {
  await main()
} catch (error) {
  process.stderr.write(`check-compatibility: ${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
}
