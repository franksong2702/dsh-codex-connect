#!/usr/bin/env node

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { buildCanaryTrackingIssue } from './canary-tracking.mjs'
import { validateDshMatrix } from './check-dsh-matrix.mjs'
import { imageRuntimeService } from './check-installed-images.mjs'
import { ensureNativeToolExecution, installedToolPlugin } from './installed-host-context.mjs'

const workflowPath = fileURLToPath(new URL('../.github/workflows/upstream-dsh-canary.yml', import.meta.url))
const ciWorkflowPath = fileURLToPath(new URL('../.github/workflows/ci.yml', import.meta.url))
const packagePath = fileURLToPath(new URL('../package.json', import.meta.url))
const installCheckPath = fileURLToPath(new URL('./check-dsh-install.mjs', import.meta.url))
const nextCheckPath = fileURLToPath(new URL('./check-dsh-next.mjs', import.meta.url))
const canaryEnvironmentPath = fileURLToPath(new URL('./canary-environment.mjs', import.meta.url))
const workflow = readFileSync(workflowPath, 'utf8')
const ciWorkflow = readFileSync(ciWorkflowPath, 'utf8')
const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'))
const installCheck = readFileSync(installCheckPath, 'utf8')
const nextCheck = readFileSync(nextCheckPath, 'utf8')
const canaryEnvironment = readFileSync(canaryEnvironmentPath, 'utf8')
const declaredWorkflow = readFileSync(new URL('../.github/workflows/compatibility-canary.yml', import.meta.url), 'utf8')

const failures = []
let assertionCount = 0

function assertContract(name, condition) {
  assertionCount += 1
  if (!condition) failures.push(name)
}

assertContract('image fixture selects legacy runtime by declared dependency', imageRuntimeService({ peerDependencies: { '@deepseek-ai/dsh-code-runtime': 'fixture' } }) === 'codeRuntime')
assertContract('image fixture selects current runtime without a version-prefix assumption', imageRuntimeService({ version: '1.0.0', dependencies: { '@deepseek-ai/dsh-ptc-runtime': 'fixture' } }) === 'ptcRuntime')
const executorManifest = { name: '@deepseek-ai/dsh-tool-executor-ptc', version: 'fixture', peerDependencies: { '@deepseek-ai/dsh-ptc-runtime': 'fixture' } }
const registryManifest = { ...executorManifest, name: '@deepseek-ai/dsh-tool-registry-ptc' }
assertContract('image fixture resolves the separated executor from the same Host', imageRuntimeService({ version: 'fixture' }, executorManifest) === 'ptcRuntime')
assertContract('image fixture resolves the separated registry from the same Host', imageRuntimeService({ version: 'fixture' }, registryManifest) === 'ptcRuntime')
for (const [label, manifest, executor] of [
  ['mixed executor version', { version: 'fixture' }, { ...executorManifest, version: 'other' }],
  ['mixed registry version', { version: 'fixture' }, { ...registryManifest, version: 'other' }],
  ['missing tools version', {}, { ...executorManifest, version: undefined }],
  ['wrong executor identity', { version: 'fixture' }, { ...executorManifest, name: '@deepseek-ai/dsh-tool-executor-native' }],
  ['missing separated runtime', { version: 'fixture' }, { ...executorManifest, peerDependencies: {} }],
  ['conflicting runtimes across tools/executor', { version: 'fixture', dependencies: { '@deepseek-ai/dsh-code-runtime': 'fixture' } }, executorManifest],
]) {
  let rejected = false
  try { imageRuntimeService(manifest, executor) } catch { rejected = true }
  assertContract(`image fixture rejects ${label}`, rejected)
}
let executorImports = 0
let executorPlugins = 0
const nativeExecutor = { default: function NativeExecutor() {} }
const importExecutor = async specifier => {
  assertContract('native executor uses the official package', specifier === '@deepseek-ai/dsh-tool-executor-native')
  executorImports++
  return nativeExecutor
}
assertContract('legacy tools retain their internal executor', await ensureNativeToolExecution({ tools: {} }, importExecutor) === false && executorImports === 0)
assertContract('separated tools install their official native executor', await ensureNativeToolExecution({
  tools: { setExecutor() {} }, async plugin(plugin) { executorPlugins++; assertContract('native executor plugin identity is retained', plugin === nativeExecutor) },
}, importExecutor) === true && executorImports === 1 && executorPlugins === 1)
const registryTools = { setRoot() {}, setExecutor() {} }
const nativeRegistry = { apply() {} }
let mountedRegistry
assertContract('Tools root selection uses the official native registry', await ensureNativeToolExecution({
  tools: registryTools, async plugin(plugin) { mountedRegistry = plugin },
}, async specifier => {
  assertContract('native registry uses the official package', specifier === '@deepseek-ai/dsh-tool-registry-native')
  return nativeRegistry
}) === true && mountedRegistry === nativeRegistry)
assertContract('Tools root selection uses the official scoped PTC registry',
  installedToolPlugin(registryTools, 'ptc') === registryManifest.name)
assertContract('executor hosts keep the official scoped PTC executor',
  installedToolPlugin({ setExecutor() {} }, 'ptc') === executorManifest.name)
for (const phase of ['import', 'registration']) {
  const failure = new Error(`fixture ${phase} failure`)
  let rejected = false
  try {
    await ensureNativeToolExecution({ tools: { setExecutor() {} }, async plugin() { throw failure } },
      phase === 'import' ? async () => { throw failure } : importExecutor)
  } catch (error) { rejected = error === failure }
  assertContract(`native executor ${phase} failure is not treated as legacy success`, rejected)
}
for (const dependencies of [{}, { '@deepseek-ai/dsh-code-runtime': 'fixture', '@deepseek-ai/dsh-ptc-runtime': 'fixture' }]) {
  let rejected = false
  try { imageRuntimeService({ dependencies }) } catch { rejected = true }
  assertContract('image fixture rejects missing or ambiguous runtime identity', rejected)
}

assertContract('declared canary runs the same-artifact matrix without a stale version override', /run: pnpm --silent run check:dsh-matrix/u.test(declaredWorkflow) && !/DSH_VERSION:/u.test(declaredWorkflow))
assertContract('package exposes the declared matrix check', packageJson.scripts?.['check:dsh-matrix'] === 'node scripts/check-dsh-matrix.mjs')
const matrixVersions = ['0.2.1-alpha.1', '0.2.2-rc.4']
const matrixReports = matrixVersions.map(dshVersion => ({
  schemaVersion: 1, dshVersion, nodeVersion: 'v24.13.0', plugin: 'dsh-codex-connect', pluginVersion: '0.1.0-alpha.4.43',
  pluginArtifactSha256: 'a'.repeat(64), defaultsUnchanged: true,
  capabilities: { enableProxy: false, enableSearch: false, enableReserveFallback: false, enableNativeCompaction: false, enableImageTool: false, enableImageGeneration: false, enableAutoReview: false },
  runtime: { schemaVersion: 1, cordis: dshVersion === '0.2.2-rc.4' ? '4.1.0' : undefined, provider: 'openai-codex', modelCount: 8, reasoningModelCount: 8, preparedModelCount: 8, disposalVerified: true, reserveRetirement: { syntheticOnly: true, retiredModelBlocked: true, explicitOrdinarySelectionVerified: true, legacyFlagIgnored: true, returnFilePreserved: true, quotaNegotiations: 0, toolExecutions: 0, realProviderRequests: 0 },
    preflightActivity: { syntheticOnly: true, cases: 6, publicProviderCallback: true, lateHeadersFullBudget: true,
      finiteTotalDeadline: true, ordinaryIdlePreserved: true, callerCancellationUnchanged: true, realProviderRequests: 0 },
    retryPolicy: { syntheticOnly: true, cases: 6, preparedPolicyVerified: true, omittedDefaultsPreserved: true,
      disposalVerified: true, realProviderRequests: 0 },
    nativeCompactionLifecycle: { syntheticOnly: true, freshProcesses: 10, encodings: ['none', 'zstd'], phases: ['write', 'resume-fork', 'verify-child', 'failure-paths', 'automatic'] },
    images: { syntheticOnly: true, generated: 2, edited: 2, codeRuns: 2, editSourcesVerified: true, inheritedEditVerified: true, invalidEditRefused: true, selectionHandlesVerified: true, dispatchEvent: 'tool/code-dispatch', originalDownloadVerified: true, inheritedOriginalVerified: true, earlierForkDenied: true, unrelatedSessionDenied: true, realProviderRequests: 0 },
  },
}))
validateDshMatrix(matrixReports, matrixVersions, '0.1.0-alpha.4.43')
for (const [name, change] of [
  ['missing host', reports => reports.pop()],
  ['new host under Node 22', reports => { reports[1].nodeVersion = 'v22.19.0' }],
  ['new host with old Cordis', reports => { reports[1].runtime.cordis = '4.0.2' }],
  ['patched host represented as stock', reports => { reports[0].hostPackageCandidate = { package: '@deepseek-ai/dsh-plugin-manager' } }],
  ['missing enabled image proof', reports => { delete reports[0].runtime.images }],
  ['missing fork denial', reports => { reports[0].runtime.images.earlierForkDenied = false }],
  ['missing edit calls', reports => { delete reports[0].runtime.images.edited }],
  ['missing edit sources', reports => { delete reports[0].runtime.images.editSourcesVerified }],
  ['missing inherited edit', reports => { reports[0].runtime.images.inheritedEditVerified = false }],
  ['missing invalid-edit refusal', reports => { reports[0].runtime.images.invalidEditRefused = false }],
  ['missing cross-route image handles', reports => { delete reports[0].runtime.images.selectionHandlesVerified }],
  ['unexpected real image request', reports => { reports[0].runtime.images.realProviderRequests = 1 }],
  ['invalid package bytes', reports => { reports[0].pluginArtifactSha256 = 'not-a-digest' }],
  ['wrong host version', reports => { reports[0].dshVersion = '0.1.7-alpha.1' }],
  ['wrong plugin version', reports => { reports[0].pluginVersion = '0.1.0-alpha.4.42' }],
  ['failed disposal', reports => { reports[0].runtime.disposalVerified = false }],
  ['missing Reserve retirement contract', reports => { delete reports[0].runtime.reserveRetirement }],
  ...['syntheticOnly', 'retiredModelBlocked', 'explicitOrdinarySelectionVerified', 'legacyFlagIgnored', 'returnFilePreserved'].map(key => [`missing retirement ${key}`, reports => { delete reports[0].runtime.reserveRetirement[key] }]),
  ...['quotaNegotiations', 'toolExecutions', 'realProviderRequests'].map(key => [`unexpected retirement ${key}`, reports => { reports[0].runtime.reserveRetirement[key] = 1 }]),
  ['missing enabled preflight proof', reports => { delete reports[0].runtime.preflightActivity }],
  ['incomplete preflight cases', reports => { reports[0].runtime.preflightActivity.cases = 5 }],
  ['lost late-header budget', reports => { reports[0].runtime.preflightActivity.lateHeadersFullBudget = false }],
  ['changed caller cancellation', reports => { reports[0].runtime.preflightActivity.callerCancellationUnchanged = false }],
  ['unexpected real preflight request', reports => { reports[0].runtime.preflightActivity.realProviderRequests = 1 }],
  ['missing configured retry proof', reports => { delete reports[0].runtime.retryPolicy }],
  ['incomplete retry cases', reports => { reports[0].runtime.retryPolicy.cases = 5 }],
  ['unprepared retry policy', reports => { reports[0].runtime.retryPolicy.preparedPolicyVerified = false }],
  ['changed omitted retry defaults', reports => { reports[0].runtime.retryPolicy.omittedDefaultsPreserved = false }],
  ['retained retry route after disposal', reports => { reports[0].runtime.retryPolicy.disposalVerified = false }],
  ['unexpected real retry request', reports => { reports[0].runtime.retryPolicy.realProviderRequests = 1 }],
  ['missing native lifecycle', reports => { delete reports[0].runtime.nativeCompactionLifecycle }],
  ['in-process-only native lifecycle', reports => { reports[0].runtime.nativeCompactionLifecycle.freshProcesses = 0 }],
  ['missing native encoding', reports => { reports[0].runtime.nativeCompactionLifecycle.encodings.pop() }],
  ['missing automatic trigger phase', reports => { reports[0].runtime.nativeCompactionLifecycle.phases.pop() }],
  ['enabled native default', reports => { reports[0].capabilities.enableNativeCompaction = true }],
  ['missing native default', reports => { delete reports[0].capabilities.enableNativeCompaction }],
  ['unprepared model', reports => { reports[0].runtime.preparedModelCount = 7 }],
  ['missing request preparation', reports => { delete reports[0].runtime.preparedModelCount }],
  ['changed optional default', reports => { reports[0].capabilities.enableSearch = true }],
  ['enabled Reserve default', reports => { reports[0].capabilities.enableReserveFallback = true }],
  ['missing Reserve default', reports => { delete reports[0].capabilities.enableReserveFallback }],
]) {
  const reports = structuredClone(matrixReports)
  change(reports)
  let rejected = false
  try { validateDshMatrix(reports, matrixVersions, '0.1.0-alpha.4.43') } catch { rejected = true }
  assertContract(`declared matrix rejects ${name}`, rejected)
}

assertContract('workflow runs daily', /^\s+schedule:\s*\n\s+- cron: ["']0 3 \* \* \*["']/m.test(workflow))
assertContract('workflow supports manual dispatch', /^\s+workflow_dispatch:\s*$/m.test(workflow))
assertContract('push and pull request triggers are absent', !/^\s+(?:push|pull_request):/m.test(workflow))
assertContract('overlapping canaries do not cancel each other', /group:\s*upstream-dsh-canary[\s\S]*?cancel-in-progress:\s*false/.test(workflow))

const permissionBlock = workflow.match(/^permissions:\s*\n((?:^[ \t]+[^\n]*\n?)+)/m)?.[1] ?? ''
const permissionNames = [...permissionBlock.matchAll(/^\s+([a-z-]+):/gm)].map(match => match[1])
assertContract(
  'default permissions are limited to contents read',
  permissionNames.length === 1
    && permissionNames[0] === 'contents'
    && /\bcontents:\s*read\b/.test(permissionBlock),
)
assertContract('only candidate jobs receive issue write permission', /^  canary:\s*$[\s\S]*?^    permissions:\s*$\n      contents: read\n      issues: write$/m.test(workflow))
assertContract('all actions are pinned to full commit SHAs', (() => {
  const uses = [...workflow.matchAll(/^\s+uses:\s+([^\s#]+)/gm)].map(match => match[1])
  return uses.length > 0 && uses.every(ref => /@[0-9a-f]{40}$/.test(ref))
})())
assertContract('candidate job pins Node 24.22.3', /^  canary:\s*$[\s\S]*?node-version:\s*24\.22\.3\s*$/m.test(workflow))
assertContract('pnpm version is pinned', /pnpm\/action-setup@[0-9a-f]{40}[\s\S]*?version:\s*10\.30\.3/.test(workflow))
assertContract('dependency installation is frozen', /pnpm\s+--config\.minimum-release-age=0\s+install\s+--frozen-lockfile/.test(workflow))
assertContract('latest, next, and alpha channels are monitored', /channel:\s*latest[\s\S]*?channel:\s*next[\s\S]*?channel:\s*alpha/.test(workflow))
assertContract('next deduplicates a candidate already owned by latest', /channel:\s*next[\s\S]*?dedupe_args:\s*--dedupe-against latest/.test(workflow))
assertContract('alpha deduplicates candidates owned by stable channels', /channel:\s*alpha[\s\S]*?dedupe_args:\s*--dedupe-against latest --dedupe-against next/.test(workflow))
assertContract('one resolve job owns the immutable dist-tag snapshot', /^  resolve:\s*$[\s\S]*?outputs:[\s\S]*?latest: \$\{\{ steps\.dist-tags\.outputs\.latest \}\}[\s\S]*?next: \$\{\{ steps\.dist-tags\.outputs\.next \}\}[\s\S]*?alpha: \$\{\{ steps\.dist-tags\.outputs\.alpha \}\}[\s\S]*?--dist-tags-output "\$GITHUB_OUTPUT"/m.test(workflow))
assertContract('candidate jobs depend on the shared snapshot', /^  canary:\s*$[\s\S]*?needs:\s*resolve/m.test(workflow))
assertContract('each channel has a sixty minute retry budget', /timeout-minutes:\s*60/.test(workflow))
assertContract('the job budget covers two candidate timeouts plus ten minutes', (() => {
  const jobMinutes = Number(workflow.match(/^  canary:\s*$[\s\S]*?timeout-minutes:\s*(\d+)/mu)?.[1])
  const candidateMinutes = Number(nextCheck.match(/CANDIDATE_CHECK_TIMEOUT_MS\s*=\s*(\d+) \* 60 \* 1000/u)?.[1])
  return Number.isFinite(jobMinutes) && Number.isFinite(candidateMinutes) && jobMinutes >= candidateMinutes * 2 + 10
})())
assertContract('daily workflow leaves the declared baseline to its existing gate', !/check:dsh-install/.test(workflow))
assertContract('candidate check consumes the shared snapshot and writes a first report', /check:dsh-next -- --channel "\$\{\{ matrix\.channel \}\}"[^\n]*?--resolved-latest "\$\{\{ needs\.resolve\.outputs\.latest \}\}" --resolved-next "\$\{\{ needs\.resolve\.outputs\.next \}\}" --resolved-alpha "\$\{\{ needs\.resolve\.outputs\.alpha \}\}" --report \.canary\/first\.json/.test(workflow))
assertContract('candidate failure retries the same shared snapshot once', /steps\.first-canary\.outcome == 'failure'[\s\S]*?check:dsh-next -- --channel "\$\{\{ matrix\.channel \}\}"[^\n]*?--resolved-latest "\$\{\{ needs\.resolve\.outputs\.latest \}\}" --resolved-next "\$\{\{ needs\.resolve\.outputs\.next \}\}" --resolved-alpha "\$\{\{ needs\.resolve\.outputs\.alpha \}\}" --report \.canary\/second\.json/.test(workflow))
assertContract('candidate tracking runs after successful and failed checks', /Record candidate tracking state[\s\S]*?if: always\(\) && steps\.first-canary\.outcome != 'skipped'/.test(workflow))
assertContract('candidate tracking reads an optional retry report through the tested helper', /canary-tracking\.mjs[\s\S]*?existsSync\(process\.env\.SECOND_REPORT\)[\s\S]*?buildCanaryTrackingIssue\(first, second/.test(workflow))
assertContract('issues are deduplicated by candidate version', /listForRepo[\s\S]*?issue\.body\?\.includes\(tracking\.marker\)/.test(workflow))
assertContract('eligible closed alerts are reopened instead of duplicated', /action === 'reopen'[\s\S]*?state: 'open'/.test(workflow))
assertContract('tracker reconciliation uses evidence and respects not-planned decisions', /canaryTrackerAction\(existing, tracking\)[\s\S]*?action === 'suppressed'[\s\S]*?action === 'unchanged'/.test(workflow))
assertContract('tracker state changes preserve unrelated labels', /new Set\(existing\.labels[\s\S]*?labels\.delete\('bug'\)[\s\S]*?labels\.delete\('enhancement'\)[\s\S]*?labels\.add\(tracking\.label\)/.test(workflow))
assertContract('open trackers receive a changed bounded state', /github\.rest\.issues\.update\([\s\S]*?issue_number: existing\.number,[\s\S]*?body: tracking\.body,[\s\S]*?Updated DSH candidate tracker/.test(workflow))
assertContract('confirmed failure leaves the workflow failed', /Fail after two unsuccessful checks[\s\S]*?run: exit 1/.test(workflow))

const trackingMetadata = {
  runUrl: 'https://github.com/franksong2702/dsh-codex-connect/actions/runs/123',
  pluginCommit: '0123456789abcdef',
}
const candidateReport = overrides => ({
  status: 'pass',
  classification: 'candidate-compatible',
  channel: 'next',
  supportedVersion: '0.2.1-alpha.1',
  candidateVersion: '0.2.2-rc.6',
  stage: 'isolated-install',
  nodeVersion: 'v24.15.0',
  pluginCommit: null,
  summary: 'candidate check passed',
  ...overrides,
})
const passedTracking = buildCanaryTrackingIssue(candidateReport(), undefined, trackingMetadata)
assertContract(
  'a passing newer candidate becomes a preliminary validation tracker',
  passedTracking?.state === 'passed-needs-full-validation'
    && passedTracking.marker === '<!-- dsh-canary:0.2.2-rc.6 -->'
    && passedTracking.label === 'enhancement'
    && passedTracking.body.includes('preliminary evidence only'),
)
const compatibilityTracking = buildCanaryTrackingIssue(
  candidateReport({ status: 'fail', classification: 'compatibility', summary: 'first failure' }),
  candidateReport({ status: 'fail', classification: 'compatibility', summary: 'second failure' }),
  trackingMetadata,
)
assertContract(
  'two matching compatibility failures become an adaptation tracker',
  compatibilityTracking?.state === 'compatibility-failed'
    && compatibilityTracking.label === 'bug'
    && compatibilityTracking.body.includes('failed twice'),
)
const infrastructureTracking = buildCanaryTrackingIssue(
  candidateReport({ status: 'fail', classification: 'infrastructure', summary: 'registry timeout' }),
  candidateReport({ status: 'fail', classification: 'infrastructure', summary: 'registry timeout' }),
  trackingMetadata,
)
assertContract(
  'repeated infrastructure failures remain distinct from compatibility failures',
  infrastructureTracking?.state === 'infrastructure-blocked'
    && infrastructureTracking.label === 'enhancement'
    && infrastructureTracking.body.includes('infrastructure failure'),
)
const recoveredTracking = buildCanaryTrackingIssue(
  candidateReport({ status: 'fail', classification: 'infrastructure', summary: 'transient timeout' }),
  candidateReport(),
  trackingMetadata,
)
assertContract('a successful retry records preliminary success', recoveredTracking?.state === 'passed-needs-full-validation')
assertContract(
  'unchanged and deduplicated channel results do not create trackers',
  buildCanaryTrackingIssue(candidateReport({ classification: 'unchanged' }), undefined, trackingMetadata) === undefined
    && buildCanaryTrackingIssue(candidateReport({ classification: 'duplicate' }), undefined, trackingMetadata) === undefined,
)
assertContract('mismatched retry candidates fail closed', (() => {
  try {
    buildCanaryTrackingIssue(candidateReport(), candidateReport({ candidateVersion: '0.1.2-alpha.7' }), trackingMetadata)
    return false
  } catch {
    return true
  }
})())
assertContract('only undeclared candidates opt into warning-tolerant validation', /delete checkEnvironment\.DSH_UNDECLARED_CANARY_VERSION[\s\S]*?if \(!declaredSupport\) checkEnvironment\.DSH_UNDECLARED_CANARY_VERSION = '1'/.test(nextCheck))
assertContract('declared versions and candidates newer than the baseline reach isolated installation', /compareSemanticVersions\(candidateVersion, supportedVersion\) > 0[\s\S]*?versionClassification === 'not-newer'[\s\S]*?const candidateCheck/u.test(nextCheck))
assertContract('candidate classification is driven by fail-closed exit codes', /classifyCandidateCheckStatus\(candidateCheck\.status\)/.test(nextCheck) && /error instanceof CompatibilityCheckError \? 1 : 2/.test(installCheck))
assertContract('registry and candidate subprocesses have explicit timeouts', /REGISTRY_TIMEOUT_MS\s*=\s*60 \* 1000[\s\S]*?CANDIDATE_CHECK_TIMEOUT_MS\s*=\s*25 \* 60 \* 1000/.test(nextCheck) && /timeoutMs:\s*COMMAND_TIMEOUT_MS/.test(installCheck))
assertContract('candidate subprocesses receive a scrubbed environment', /scrubCanaryEnvironment\(process\.env\)/.test(nextCheck) && /allowUndeclaredCanaryVersion[\s\S]*?scrubCanaryEnvironment\(process\.env\)/.test(installCheck))
assertContract('credential-bearing environment names are filtered', /AUTH\|BEARER\|COOKIE\|CREDENTIAL\|JWT\|KEY\|PASS\|SECRET\|SESSION\|TOKEN/.test(canaryEnvironment))
assertContract('declared and undeclared checks install a hashed packed artifact', /'pack'[\s\S]*?pluginSpec = `file:[\s\S]*?createHash\('sha256'\)/u.test(installCheck) && !/link:\$\{REPO_ROOT\}/u.test(installCheck))
assertContract(
  'candidate checks boot the installed model runtime',
  /check-installed-runtime/.test(installCheck) && /installed runtime contract/.test(installCheck),
)
assertContract(
  'candidate checks compose the installed profile before plugin commands',
  /\['web', '--help'\][\s\S]*?installed profile boot[\s\S]*?validateDoctorResult\(doctor[\s\S]*?installed runtime contract/u.test(installCheck),
)
assertContract('publishing and deployment commands are absent', !/npm publish|gh release create|\bdeploy\b|3080|3081/iu.test(workflow))
assertContract(
  'credential-bearing secrets are not requested',
  !/\$\{\{\s*secrets\.|DEEPSEEK_API_KEY|OPENAI_API_KEY|NPM_TOKEN|NODE_AUTH_TOKEN/iu.test(workflow),
)
assertContract('package exposes the workflow contract check', packageJson.scripts?.['check:canary-workflow'] === 'node scripts/check-canary-workflow.mjs && node scripts/check-dsh-next-contract.mjs')
assertContract('full check includes the canary workflow contract', /(?:^|&&)\s*pnpm run check:canary-workflow(?:\s|$)/.test(packageJson.scripts?.check ?? ''))
// Match a dedicated, required step in validate, not a comment or another job.
const ciValidateJob = ciWorkflow.match(/^  validate:\s*\n([\s\S]*?)(?=^  \S|(?![\s\S]))/m)?.[1] ?? ''
const ciValidateSteps = [...ciValidateJob.matchAll(/^      - [\s\S]*?(?=^      - |(?![\s\S]))/gm)]
assertContract(
  'PR CI requires the same-artifact matrix on each supported Node line',
  ciValidateSteps.some(([step]) =>
    /^        run: pnpm --silent run check:dsh-matrix[ \t]*$/m.test(step) &&
    !step.split('\n').some(line => /^(?:      - |        )(?:if|continue-on-error):/.test(line)),
  ),
)
assertContract(
  'PR CI validate runs the canary workflow contract as a required step',
  !/^    (?:if|continue-on-error):/m.test(ciValidateJob) && ciValidateSteps.some(([step]) =>
    /^        run: pnpm run check:canary-workflow[ \t]*$/m.test(step) &&
    !step.split('\n').some(line => /^(?:      - |        )(?:if|continue-on-error):/.test(line)),
  ),
)
const ciWindowsJob = ciWorkflow.match(/^  windows-canary-contract:\s*\n([\s\S]*?)(?=^  \S|(?![\s\S]))/m)?.[1] ?? ''
assertContract(
  'CI executes Windows command-script and process-tree contracts after the frozen install',
  /^    runs-on: windows-latest\s*$[\s\S]*?^      - run: pnpm --config\.minimum-release-age=0 install --frozen-lockfile\s*$[\s\S]*?^        run: node scripts\/check-dsh-next-contract\.mjs\s*$/mu.test(ciWindowsJob),
)

if (failures.length > 0) {
  console.error(`canary workflow contract failed (${failures.length}/${assertionCount}):`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(`canary workflow contract: ${assertionCount}/${assertionCount} assertions passed`)
