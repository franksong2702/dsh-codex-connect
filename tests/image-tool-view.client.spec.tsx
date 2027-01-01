// @vitest-environment jsdom

import { StrictMode } from 'react'
import * as desktop from '../src/client/browser-launch.ts'
import { BROWSER_REQUEST_TIMEOUT_MS } from '../src/client/request-json.ts'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ImageAttachmentRef } from '@deepseek-ai/dsh-attachment'
import type { ISessions } from '@deepseek-ai/dsh-api-session-controller/client'
import { en } from '../src/client/locales.ts'
import type { OpenAICodexSettingsKey } from '../src/client/locales.ts'
import { IMAGE_RESULT_PREFIX, IMAGE_RECOVERY_RESULT_PREFIX } from '../src/image-presentation.ts'

vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({
    IconCopyOutlineRegular: () => <svg aria-hidden="true" data-icon="copy" />,
    IconCheckOutlineRegular: () => <svg aria-hidden="true" data-icon="check" />,
    writeClipboard: async (value: string) => {
      if (navigator.clipboard?.writeText !== undefined) {
        await navigator.clipboard.writeText(value)
        return true
      }
      if (typeof document.execCommand !== 'function') return false
      const textarea = document.createElement('textarea')
      textarea.value = value
      document.body.append(textarea)
      textarea.select()
      try {
        return document.execCommand('copy')
      } finally {
        textarea.remove()
      }
    },
}))

import { CodexImageToolView } from '../src/client/CodexImageToolView.tsx'
import type { CodexImageToolViewProps } from '../src/client/CodexImageToolView.tsx'

function t(key: OpenAICodexSettingsKey, params: Record<string, unknown> = {}): string {
  let value: string = en[key]
  for (const [name, replacement] of Object.entries(params)) value = value.replace(`{${name}}`, String(replacement))
  return value
}

const image: ImageAttachmentRef = { attachmentId: 'sha256:one' as ImageAttachmentRef['attachmentId'], mediaType: 'image/png', width: 64, height: 32, bytes: 120, name: 'codex-image-1.png' }
const original = {
  assetId: `img_${'a'.repeat(32)}`,
  mediaType: 'image/png' as const,
  width: 4096,
  height: 2048,
  bytes: 3,
  name: 'codex-image-1.png',
  sha256: 'b'.repeat(64),
}
const sessions = { binding: vi.fn(() => ({ session: { readAttachment: vi.fn(async () => ({ ok: true, value: { attachment: image, data: new Uint8Array([1, 2, 3]) } })) } })) } as unknown as ISessions
const actionPrompt = vi.fn(async () => ({ ok: true as const, value: { accepted: true as const } }))
const actionCancel = vi.fn(async () => ({ ok: true as const, value: { accepted: true as const } }))
const actionSessions = { binding: vi.fn(() => ({ session: {
  readAttachment: vi.fn(async () => ({ ok: true, value: { attachment: image, data: new Uint8Array([1, 2, 3]) } })),
  prompt: actionPrompt,
  cancel: actionCancel,
} })) } as unknown as ISessions
const standard = {
  sessionId: 'session-1' as Parameters<ISessions['binding']>[0],
  callId: 'call-1',
  toolName: 'codex_connect_image_generate',
  cwd: undefined,
  openFile: vi.fn(),
  inspect: undefined,
  useSession: vi.fn(),
  useProjection: vi.fn(),
  useSessions: vi.fn(),
  useWorkspaces: vi.fn(),
} as unknown as Omit<CodexImageToolViewProps, 'block' | 't' | 'sessions'>

afterEach(() => { cleanup(); vi.useRealTimers(); actionPrompt.mockClear(); actionCancel.mockClear(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('Codex image Tool view', () => {
  it.each(['native', 'ptc'])('downloads and continues an original-only %s result without reading a fake preview or regenerating', async mode => {
    const meta = { kind: 'codex-connect-images', schemaVersion: 3, prompt: 'A blue mug',
      images: [{ original, previewStatus: 'unavailable' }] }
    const readAttachment = vi.fn()
    const prompt = vi.fn(async () => ({ ok: true as const, value: { accepted: true as const } }))
    const recoveredSessions = { binding: vi.fn(() => ({ session: { readAttachment, prompt } })) } as unknown as ISessions
    const fetchOriginal = vi.fn(async () => ({ ok: true, blob: async () => new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }) }))
    const createObjectURL = vi.fn(() => 'blob:recovered-original')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    vi.stubGlobal('fetch', fetchOriginal)
    const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    render(<CodexImageToolView {...standard} t={t} sessions={recoveredSessions} block={{
      kind: 'tool-result', seq: 2, time: 2, callId: 'recovered', callTime: 1, subCalls: [], isError: false,
      call: { name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt: meta.prompt }) },
      content: [{ type: 'text', text: IMAGE_RECOVERY_RESULT_PREFIX + JSON.stringify(meta) }],
      ...(mode === 'native' ? { meta } : {}),
    }} />)
    expect(screen.getByText(en.imagePreviewUnavailable)).toBeTruthy()
    expect(screen.queryByRole('button', { name: en.downloadPreview })).toBeNull()
    expect(screen.queryByTestId('codex-image-gallery')).toBeNull()
    expect(readAttachment).not.toHaveBeenCalled()
    expect(prompt).not.toHaveBeenCalled()
    expect(fetchOriginal).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: en.downloadOriginal }))
    await waitFor(() => expect(download).toHaveBeenCalledOnce())
    expect(fetchOriginal).toHaveBeenCalledWith(
      `/plugins/dsh-codex-connect/images/original?sessionId=session-1&assetId=${original.assetId}`,
      expect.objectContaining({ credentials: 'same-origin' }),
    )
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:recovered-original')
    fireEvent.click(screen.getByRole('button', { name: en.editImage }))
    fireEvent.change(screen.getByRole('textbox', { name: en.editInstructions }), { target: { value: 'Make the mug red' } })
    fireEvent.click(screen.getByRole('button', { name: en.submitImageEdit }))
    await waitFor(() => expect(prompt).toHaveBeenCalledOnce())
    const followup = JSON.stringify(prompt.mock.calls)
    expect(followup).toContain(original.assetId)
    expect(followup).toContain('Make the mug red')
    expect(followup).not.toContain('attachmentId')
    expect(followup).toContain('edit')
    expect(readAttachment).not.toHaveBeenCalled()
  })

  it('PR272 review: shows the safe actionable reason for a rejected edit selection', () => {
    const reason = 'Error: Target image: is unavailable or does not match a reference in this session. Select or attach the image again.'
    render(<CodexImageToolView {...standard} t={t} sessions={actionSessions} block={{
      kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', callTime: 1, subCalls: [], isError: true,
      call: { name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ operation: 'edit', prompt: 'Change the sky', target: { attachmentId: 'sha256:absent' } }) },
      content: [{ type: 'text', text: reason }], error: { name: 'Error', code: 'UNKNOWN' },
    }} />)
    expect(screen.getByText(en.failed)).toBeTruthy()
    expect(screen.getByText(reason)).toBeTruthy()
    expect(screen.getByText(en.imageInputRecovery)).toBeTruthy()
    expect(screen.queryByRole('button', { name: en.retryImageEdit })).toBeNull()
  })

  it.each([false, true])('renders and downloads a nested PTC result (exact original: %s)', async (exact) => {
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:ptc'), revokeObjectURL: vi.fn() })
    const content = [
      ...(exact ? [{ type: 'text' as const, text: IMAGE_RESULT_PREFIX + JSON.stringify([{ original, preview: image }]) }] : []),
      { type: 'image' as const, attachment: image },
    ]
    render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={{
      kind: 'tool-result', seq: 2, time: 2, callId: 'call-1:ptc:1', callTime: 1, isError: false, content, subCalls: [],
      call: { name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt: 'A blue whale' }) },
    }} />)
    expect(screen.queryByText(en.unknownResult)).toBeNull()
    expect(screen.getByTestId('codex-image-gallery')).toBeTruthy()
    expect(screen.getByRole('button', { name: exact ? en.downloadOriginal : en.download })).toBeTruthy()
    if (exact) expect(screen.getByRole('button', { name: en.downloadPreview })).toBeTruthy()
    await waitFor(() => { expect(URL.createObjectURL).toHaveBeenCalled() })
  })
  it('uses a responsive two-region card and an icon-only prompt copy control while generating', async () => {
    const writeText = vi.fn(async () => undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const prompt = 'A detailed city at sunset\nwith flying trains'
    render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={{ phase: 'start', callId: 'call-1', name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt }), turn: 1, step: 1, time: 1, subCalls: [] }} />)
    expect(screen.getByTestId('image-generation-layout').getAttribute('data-responsive-layout')).toBe('visual-prompt')
    expect(screen.getByTestId('image-generation-visual')).toBeTruthy()
    expect(screen.getByTestId('image-generation-prompt')).toBeTruthy()
    expect(screen.getByText(en.generatingDetail)).toBeTruthy()
    expect(screen.getByRole('progressbar', { name: en.generating })).toBeTruthy()
    const promptText = screen.getByText((_content, element) => element?.tagName === 'PRE' && element.textContent === prompt)
    expect(promptText.style.maxHeight).toBe('96px')
    expect(promptText.style.overflowY).toBe('auto')
    const copy = screen.getByRole('button', { name: en.copyPrompt })
    expect(copy.textContent).toBe('')
    expect(copy.querySelector('svg')).toBeTruthy()
    expect(copy.style.opacity).toBe('0')
    fireEvent.mouseEnter(promptText.parentElement as HTMLElement)
    expect(copy.style.opacity).toBe('1')
    fireEvent.mouseEnter(copy)
    expect((await screen.findByRole('tooltip')).textContent).toBe(en.copyPrompt)
    fireEvent.click(copy)
    await waitFor(() => { expect(writeText).toHaveBeenCalledWith(prompt) })
    const copied = screen.getByRole('button', { name: en.promptCopied })
    expect(copied.querySelector('svg')).toBeTruthy()
  })

  it('renders durable references through its own gallery and cleans Blob URLs', async () => {
    const createObjectURL = vi.fn(() => 'blob:session-image')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    const { unmount } = render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={{ kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1, content: [], isError: false, meta: { kind: 'codex-connect-images', prompt: 'draw a pixel', images: [image] }, subCalls: [] }} />)
    expect(screen.getByTestId('codex-image-gallery')).toBeTruthy()
    expect(screen.getByTestId('image-generation-layout').getAttribute('data-responsive-layout')).toBe('visual-prompt')
    expect(screen.getByText('draw a pixel')).toBeTruthy()
    await waitFor(() => { expect(createObjectURL).toHaveBeenCalledOnce() })
    expect(sessions.binding).toHaveBeenCalledWith('session-1')
    expect(screen.getByRole('button', { name: en.openNamed.replace('{name}', image.name ?? en.image) })).toBeTruthy()
    expect(screen.getByRole('button', { name: en.download })).toBeTruthy()
    expect(screen.getByText(en.imageDetails)).toBeTruthy()
    expect(screen.getByText('codex-image-1.png: PNG · 64 × 32 · 120 B')).toBeTruthy()
    unmount()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:session-image')
  })

  it('keeps the Session receiver and renders bytes returned by the host', async () => {
    const createObjectURL = vi.fn(() => 'blob:host-preview')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    const send = vi.fn(async (input: { sessionId: string; attachment: ImageAttachmentRef }) => ({
      ok: true as const, value: { attachment: input.attachment, data: new Uint8Array([1, 2, 3]) },
    }))
    class TestSession {
      sessionId = 'session-1'
      remote = { session: { attachment: send } }
      async readAttachment(attachment: ImageAttachmentRef) {
        return this.remote.session.attachment({ sessionId: this.sessionId, attachment })
      }
    }
    const bound = { binding: () => ({ session: new TestSession() }) } as unknown as ISessions
    render(<CodexImageToolView {...standard} t={t} sessions={bound} block={{
      kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1, content: [], isError: false, subCalls: [],
      meta: { kind: 'codex-connect-images', schemaVersion: 1, prompt: 'draw a pixel', images: [{ original, preview: image }] },
    }} />)
    await waitFor(() => expect(send).toHaveBeenCalledWith({ sessionId: 'session-1', attachment: image }))
    await waitFor(() => expect(createObjectURL).toHaveBeenCalledOnce())
  })

  it('targets an ID-only DSH session after a matching attachment request schema rejection', async () => {
    const createObjectURL = vi.fn(() => 'blob:legacy')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    const readAttachment = vi.fn(async (ref: unknown) => typeof ref === 'string'
      ? { ok: true, value: { attachment: image, data: new Uint8Array([1, 2, 3]) } }
      : { ok: false, error: { code: 'gateway/input-invalid', details: { endpoint: 'session/attachment', field: 'request' } } })
    const session = { readAttachment }
    const host = { binding: () => ({ session }) } as unknown as ISessions
    render(<CodexImageToolView {...standard} t={t} sessions={host} block={originalBlock()} />)
    await waitFor(() => expect(createObjectURL).toHaveBeenCalledOnce())
    expect(readAttachment.mock.calls).toEqual([[image], [image.attachmentId]])
    expect(readAttachment.mock.contexts.every(receiver => receiver === session)).toBe(true)
  })

  it.each([
    ['gateway/input-invalid', 'session/attachment', 'other'],
    ['gateway/input-invalid', 'other', 'request'],
    ['gateway/cancelled', 'session/attachment', 'request'],
    ['gateway/internal', 'session/attachment', 'request'],
    ['session/attachment-invalid', 'session/attachment', 'request'],
    ['gateway/forbidden', 'session/attachment', 'request'],
  ])('does not retry an attachment by ID on %s (%s, %s)', async (code, endpoint, field) => {
    const readAttachment = vi.fn(async () => ({ ok: false, error: { code, details: { endpoint, field } } }))
    const host = { binding: () => ({ session: { readAttachment } }) } as unknown as ISessions
    render(<CodexImageToolView {...standard} t={t} sessions={host} block={originalBlock()} />)
    await screen.findByRole('button', { name: en.loadFailed })
    expect(readAttachment).toHaveBeenCalledOnce()
  })

  it('does not request a legacy preview after unmount', async () => {
    let rejectSchema!: (result: unknown) => void
    const pending = new Promise(resolve => { rejectSchema = resolve })
    const readAttachment = vi.fn(() => pending)
    const host = { binding: () => ({ session: { readAttachment } }) } as unknown as ISessions
    const view = render(<CodexImageToolView {...standard} t={t} sessions={host} block={originalBlock()} />)
    await waitFor(() => expect(readAttachment).toHaveBeenCalledOnce())
    view.unmount()
    await act(async () => {
      rejectSchema({ ok: false, error: { code: 'gateway/input-invalid', details: { endpoint: 'session/attachment', field: 'request' } } })
      await pending
    })
    expect(readAttachment).toHaveBeenCalledOnce()
  })

  it('rejects an ID-only response for a different attachment', async () => {
    const createObjectURL = vi.fn(() => 'blob:wrong')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    const readAttachment = vi.fn()
      .mockResolvedValueOnce({ ok: false, error: { code: 'gateway/input-invalid', details: { endpoint: 'session/attachment', field: 'request' } } })
      .mockResolvedValueOnce({ ok: true, value: { attachment: { ...image, attachmentId: 'sha256:other' }, data: new Uint8Array([9]) } })
    const host = { binding: () => ({ session: { readAttachment } }) } as unknown as ISessions
    render(<CodexImageToolView {...standard} t={t} sessions={host} block={originalBlock()} />)
    await screen.findByRole('button', { name: en.loadFailed })
    expect(readAttachment.mock.calls).toEqual([[image], [image.attachmentId]])
    expect(createObjectURL).not.toHaveBeenCalled()
  })

  it('reads a preview through its complete image reference', async () => {
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:reference'), revokeObjectURL: vi.fn() })
    const readAttachment = vi.fn(async (ref: ImageAttachmentRef) => ({ ok: true as const, value: { attachment: ref, data: new Uint8Array([1, 2, 3]) } }))
    const referenceSessions = { binding: vi.fn(() => ({ session: { readAttachment } })) } as unknown as ISessions
    render(<CodexImageToolView {...standard} t={t} sessions={referenceSessions} block={{
      kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1, content: [], isError: false, subCalls: [],
      meta: { kind: 'codex-connect-images', schemaVersion: 1, prompt: 'draw a pixel', images: [{ original, preview: image }] },
    }} />)
    await waitFor(() => expect(readAttachment).toHaveBeenCalledWith(image))
  })

  it('downloads exact originals through the session-owned route and labels the normalized preview', async () => {
    const createObjectURL = vi.fn()
      .mockReturnValueOnce('blob:preview-image')
      .mockReturnValueOnce('blob:original-image')
    const revokeObjectURL = vi.fn()
    const fetchOriginal = vi.fn(async () => ({
      ok: true,
      blob: async () => new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }),
    }))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    vi.stubGlobal('fetch', fetchOriginal)
    render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={{
      kind: 'tool-result',
      seq: 2,
      time: 2,
      callId: 'call-1',
      call: null,
      callTime: 1,
      content: [],
      isError: false,
      meta: {
        kind: 'codex-connect-images',
        schemaVersion: 1,
        prompt: 'draw a 4K image',
        images: [{ original, preview: image }],
      },
      subCalls: [],
    }} />)
    await waitFor(() => { expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob)) })
    expect(screen.getByRole('button', { name: en.downloadOriginal })).toBeTruthy()
    expect(screen.getByRole('button', { name: en.downloadPreview })).toBeTruthy()
    expect(screen.getByText('Original codex-image-1.png: PNG · 4096 × 2048 · 3 B')).toBeTruthy()
    expect(screen.getByText('Conversation preview: PNG · 64 × 32 · 120 B')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: en.downloadOriginal }))
    await waitFor(() => { expect(fetchOriginal).toHaveBeenCalledOnce() })
    expect(fetchOriginal).toHaveBeenCalledWith(
      `/plugins/dsh-codex-connect/images/original?sessionId=session-1&assetId=${original.assetId}`,
      { method: 'GET', headers: { accept: 'image/png' }, credentials: 'same-origin', signal: expect.any(AbortSignal) },
    )
    await waitFor(() => { expect(click).toHaveBeenCalledOnce() })
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:original-image')
  })

  it('tracks download pending state per image', async () => {
    const createObjectURL = vi.fn(() => 'blob:session-image')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    let resolveRead!: (result: unknown) => void
    const read = new Promise(resolve => { resolveRead = resolve })
    const first = image
    const second: ImageAttachmentRef = { ...image, attachmentId: 'sha256:two' as ImageAttachmentRef['attachmentId'], name: 'codex-image-2.png' }
    const readAttachment = vi.fn(async () => read)
    const downloadSessions = { binding: vi.fn(() => ({ session: { readAttachment } })) } as unknown as ISessions
    render(<CodexImageToolView {...standard} t={t} sessions={downloadSessions} block={{ kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1, content: [], isError: false, meta: { kind: 'codex-connect-images', prompt: 'two images', images: [first, second] }, subCalls: [] }} />)
    await waitFor(() => { expect(readAttachment).toHaveBeenCalled() })
    const buttons = screen.getAllByRole('button', { name: /^Download / })
    expect(buttons).toHaveLength(2)
    const [firstButton, secondButton] = buttons
    if (firstButton === undefined || secondButton === undefined) throw new Error('Expected two download buttons')
    fireEvent.click(firstButton)
    expect(firstButton.getAttribute('aria-busy')).toBe('true')
    expect(firstButton.getAttribute('data-download-state')).toBe('pending')
    expect(firstButton).toHaveProperty('disabled', true)
    expect(secondButton.getAttribute('aria-busy')).toBe('false')
    resolveRead({ ok: true, value: { attachment: first, data: new Uint8Array([1, 2, 3]) } })
    await waitFor(() => { expect(firstButton.getAttribute('data-download-state')).toBe('idle') })
  })

  it('shows a retryable download error and clears it after success', async () => {
    const createObjectURL = vi.fn(() => 'blob:session-image')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    let fail = true
    const readAttachment = vi.fn(async () => {
      if (fail) throw new Error('attachment unavailable')
      return { ok: true as const, value: { attachment: image, data: new Uint8Array([1, 2, 3]) } }
    })
    const downloadSessions = { binding: vi.fn(() => ({ session: { readAttachment } })) } as unknown as ISessions
    render(<CodexImageToolView {...standard} t={t} sessions={downloadSessions} block={{ kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1, content: [], isError: false, meta: { kind: 'codex-connect-images', prompt: 'retry this download', images: [image] }, subCalls: [] }} />)
    await waitFor(() => { expect(readAttachment).toHaveBeenCalled() })
    const download = screen.getByRole('button', { name: en.download })
    fireEvent.click(download)
    await waitFor(() => { expect(screen.getByRole('button', { name: en.downloadFailed })).toBeTruthy() })
    expect(screen.getAllByRole('status').some(status => status.textContent === en.downloadFailed)).toBe(true)
    fail = false
    fireEvent.click(screen.getByRole('button', { name: en.downloadFailed }))
    await waitFor(() => { expect(screen.getByRole('button', { name: en.download })).toBeTruthy() })
    expect(screen.getAllByRole('status').some(status => status.textContent === en.downloadFailed)).toBe(false)
  })

  it('removes the temporary anchor when the browser download action fails', async () => {
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:session-image'), revokeObjectURL: vi.fn() })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => { throw new Error('download blocked') })
    const readAttachment = vi.fn(async () => ({ ok: true as const, value: { attachment: image, data: new Uint8Array([1, 2, 3]) } }))
    const downloadSessions = { binding: vi.fn(() => ({ session: { readAttachment } })) } as unknown as ISessions
    render(<CodexImageToolView {...standard} t={t} sessions={downloadSessions} block={{ kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1, content: [], isError: false, meta: { kind: 'codex-connect-images', prompt: 'blocked download', images: [image] }, subCalls: [] }} />)
    await waitFor(() => { expect(readAttachment).toHaveBeenCalled() })

    fireEvent.click(screen.getByRole('button', { name: en.download }))

    await waitFor(() => { expect(screen.getByRole('button', { name: en.downloadFailed })).toBeTruthy() })
    expect(document.querySelector('a[download]')).toBeNull()
  })

  it('keeps hook order stable when a running result settles into an image result', () => {
    const createObjectURL = vi.fn(() => 'blob:session-image')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    const running = { phase: 'start' as const, callId: 'call-1', name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt: 'settle this image' }), turn: 1, step: 1, time: 1, subCalls: [] }
    const settled = { kind: 'tool-result' as const, seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1, content: [], isError: false, meta: { kind: 'codex-connect-images' as const, prompt: 'settle this image', images: [image] }, subCalls: [] }
    const { rerender } = render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={running} />)
    expect(screen.getByText(en.generatingDetail)).toBeTruthy()
    rerender(<CodexImageToolView {...standard} t={t} sessions={sessions} block={settled} />)
    expect(screen.getByTestId('codex-image-gallery')).toBeTruthy()
  })

  it('copies the prompt on an HTTP page without the async clipboard API', async () => {
    const originalExecCommand = document.execCommand
    const execCommand = vi.fn(() => true)
    Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand })
    vi.stubGlobal('navigator', {})
    try {
      render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={{ phase: 'start', callId: 'call-1', name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt: 'copy on LAN' }), turn: 1, step: 1, time: 1, subCalls: [] }} />)
      fireEvent.click(screen.getByRole('button', { name: en.copyPrompt }))
      await waitFor(() => { expect(execCommand).toHaveBeenCalledWith('copy') })
      expect(screen.getByRole('button', { name: en.promptCopied })).toBeTruthy()
    } finally {
      Object.defineProperty(document, 'execCommand', { configurable: true, value: originalExecCommand })
    }
  })

  it('can stop a running generation through the owning session', async () => {
    const prompt = 'a quiet mountain lake'
    render(<CodexImageToolView {...standard} t={t} sessions={actionSessions} block={{ phase: 'start', callId: 'call-1', name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt }), turn: 1, step: 1, time: 1, subCalls: [] }} />)
    fireEvent.click(screen.getByRole('button', { name: en.cancelGeneration }))
    await waitFor(() => { expect(actionCancel).toHaveBeenCalledOnce() })
    expect(actionPrompt).not.toHaveBeenCalled()
  })

  it('offers retry after failure and queues the original prompt', async () => {
    const prompt = 'a red paper boat'
    render(<CodexImageToolView {...standard} t={t} sessions={actionSessions} block={{ kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: { name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt }) }, callTime: 1, content: [], isError: true, error: { name: 'Error', code: 'UNKNOWN' }, subCalls: [] }} />)
    fireEvent.click(screen.getByRole('button', { name: en.retryGeneration }))
    await waitFor(() => { expect(actionPrompt).toHaveBeenCalledOnce() })
    expect(actionPrompt).toHaveBeenCalledWith([{ type: 'text', text: prompt }], 'queue')
  })

  it('keeps an old failed card bound to its own prompt after a later image', async () => {
    const failedPrompt = 'the original failed prompt'
    const laterPrompt = 'a later unrelated prompt'
    render(<>
      <CodexImageToolView {...standard} t={t} sessions={actionSessions} block={{ kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: { name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt: failedPrompt }) }, callTime: 1, content: [], isError: true, error: { name: 'Error', code: 'UNKNOWN' }, subCalls: [] }} />
      <CodexImageToolView {...standard} t={t} sessions={actionSessions} block={{ kind: 'tool-result', seq: 4, time: 4, callId: 'call-2', call: null, callTime: 3, content: [], isError: false, meta: { kind: 'codex-connect-images', prompt: laterPrompt, images: [image] }, subCalls: [] }} />
    </>)
    fireEvent.click(screen.getByRole('button', { name: en.retryGeneration }))
    await waitFor(() => { expect(actionPrompt).toHaveBeenCalledOnce() })
    expect(actionPrompt).toHaveBeenCalledWith([{ type: 'text', text: failedPrompt }], 'queue')
    expect(actionPrompt).not.toHaveBeenCalledWith([{ type: 'text', text: laterPrompt }], 'queue')
  })

  it('prepares an explicit selected preview edit without submitting on click', async () => {
    const prompt = 'a glass city at dawn'
    render(<CodexImageToolView {...standard} t={t} sessions={actionSessions} block={{ kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1, content: [], isError: false, meta: { kind: 'codex-connect-images', prompt, images: [image] }, subCalls: [] }} />)
    fireEvent.click(screen.getByRole('button', { name: en.regenerate }))
    await waitFor(() => { expect(actionPrompt).toHaveBeenCalledOnce() })
    expect(actionPrompt).toHaveBeenCalledWith([{ type: 'text', text: prompt }], 'queue')
    actionPrompt.mockClear()
    fireEvent.click(screen.getByRole('button', { name: en.editImage }))
    expect(actionPrompt).not.toHaveBeenCalled()
    fireEvent.change(screen.getByRole('textbox', { name: en.editInstructions }), { target: { value: 'change only the sky' } })
    expect(screen.getByRole('button', { name: en.submitImageEdit })).toHaveProperty('disabled', true)
    fireEvent.click(screen.getByRole('checkbox', { name: en.choosePreviewEdit }))
    fireEvent.click(screen.getByRole('button', { name: en.submitImageEdit }))
    await waitFor(() => { expect(actionPrompt).toHaveBeenCalledOnce() })
    const text = (actionPrompt.mock.calls[0] as unknown as [Array<{ text: string }>])[0][0]!.text
    expect(JSON.parse(text.slice(text.indexOf('\n') + 1))).toEqual({ operation: 'edit', prompt: 'change only the sky',
      target: { attachmentId: image.attachmentId, usePreview: true }, references: [] })
  })

  it('renders fixed canceled and redacted failure states', () => {
    const base = { kind: 'tool-result' as const, seq: 2, time: 2, callId: 'call-1', call: { name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ prompt: 'private but user-visible prompt' }) }, callTime: 1, subCalls: [] }
    const { rerender } = render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={{ ...base, content: [{ type: 'text', text: 'raw secret' }], isError: true, error: { name: 'HarnessError', code: 'ABORTED' } }} />)
    expect(screen.getByText(en.canceledDetail)).toBeTruthy()
    expect(screen.getByText('private but user-visible prompt')).toBeTruthy()
    expect(screen.queryByText('raw secret')).toBeNull()
    rerender(<CodexImageToolView {...standard} t={t} sessions={sessions} block={{ ...base, content: [{ type: 'text', text: 'private response' }], isError: true, error: { name: 'Error', code: 'UNKNOWN' } }} />)
    expect(screen.getByText(en.failed)).toBeTruthy()
    expect(screen.queryByText('private response')).toBeNull()
  })
  it('does not render raw upstream content even when it begins with a known safe reason', () => {
    const secret = 'Bearer PRIVATE_TEST_TOKEN /Users/private-account/image.png'
    const raw = 'Error: Target image: is unavailable or does not match a reference in this session. Select or attach the image again. ' + secret
    render(<CodexImageToolView {...standard} t={t} sessions={actionSessions} block={{
      kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', callTime: 1, subCalls: [], isError: true,
      call: { name: 'codex_connect_image_generate', argsRaw: JSON.stringify({ operation: 'edit', prompt: 'Change the sky', target: { attachmentId: 'sha256:absent' } }) },
      content: [{ type: 'text', text: raw }], error: { name: 'Error', code: 'UNKNOWN' },
    }} />)
    expect(screen.getByText(en.imageUnknownFailure)).toBeTruthy()
    expect(document.body.textContent).not.toContain(secret)
    expect(document.body.textContent).not.toContain(raw)
  })

})


function originalBlock(ref = original, preview = image): CodexImageToolViewProps['block'] {
  return { kind: 'tool-result', seq: 2, time: 2, callId: 'call-1', call: null, callTime: 1,
    content: [], isError: false, subCalls: [], meta: { kind: 'codex-connect-images', schemaVersion: 1,
      prompt: 'original download', images: [{ original: ref, preview }] } }
}

describe('bounded original image recovery', () => {
  it.each([
    { native: true, same: true, recovered: true },
    { native: true, same: false, recovered: false },
    { native: false, same: true, recovered: false },
  ])('uses only an exact preview alias on Desktop: %j', async ({ native, same, recovered }) => {
    vi.spyOn(desktop, 'isOfficialDesktopShell').mockReturnValue(native)
    const preview = { ...image, width: original.width, height: original.height, bytes: original.bytes,
      attachmentId: `sha256:${same ? original.sha256 : 'c'.repeat(64)}` as ImageAttachmentRef['attachmentId'] }
    const readAttachment = vi.fn(async () => ({ ok: false }))
    const rejectedSessions = { binding: vi.fn(() => ({ session: { readAttachment } })) } as unknown as ISessions
    const blob = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' })
    const fetchMock = vi.fn(async () => ({ ok: true, blob: async () => blob }))
    const createObjectURL = vi.fn(() => 'blob:desktop-preview')
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })

    render(<CodexImageToolView {...standard} t={t} sessions={rejectedSessions} block={originalBlock(original, preview)} />)

    if (recovered) {
      await waitFor(() => expect(createObjectURL).toHaveBeenCalledWith(blob))
      expect(fetchMock).toHaveBeenCalledWith(
        `/plugins/dsh-codex-connect/images/original?sessionId=session-1&assetId=${original.assetId}`,
        expect.objectContaining({ method: 'GET', credentials: 'same-origin' }),
      )
      expect(screen.getByRole('img', { name: original.name }).getAttribute('src')).toBe('blob:desktop-preview')
    } else {
      await waitFor(() => expect(screen.getByRole('button', { name: en.loadFailed })).toBeTruthy())
      expect(fetchMock).not.toHaveBeenCalled()
    }
  })

  it.each(['headers', 'blob'] as const)('times out hung %s, ignores late completion and retries explicitly in StrictMode', async phase => {
    vi.useFakeTimers()
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:image'), revokeObjectURL: vi.fn() })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    let resolve!: (value: any) => void
    let signal: AbortSignal | null | undefined
    const stalled = new Promise<any>(done => { resolve = done })
    const blob = new Blob([new Uint8Array([1, 2, 3])])
    const response = { ok: true, blob: async () => blob }
    const fetchMock = vi.fn((_path: string, init: RequestInit) => {
      signal = init.signal
      return phase === 'headers' ? stalled : Promise.resolve({ ok: true, blob: () => stalled })
    })
    vi.stubGlobal('fetch', fetchMock)
    render(<StrictMode><CodexImageToolView {...standard} t={t} sessions={sessions} block={originalBlock()} /></StrictMode>)
    await act(async () => {})
    const created = vi.mocked(URL.createObjectURL).mock.calls.length
    fireEvent.click(screen.getByRole('button', { name: en.downloadOriginal }))
    await act(async () => { await vi.advanceTimersByTimeAsync(BROWSER_REQUEST_TIMEOUT_MS) })
    expect(signal?.aborted).toBe(true)
    expect(screen.getByRole('button', { name: en.downloadFailed })).toHaveProperty('disabled', false)
    await act(async () => { resolve(phase === 'headers' ? response : blob) })
    expect(click).not.toHaveBeenCalled()
    expect(URL.createObjectURL).toHaveBeenCalledTimes(created)
    fetchMock.mockImplementation(() => Promise.resolve(response))
    fireEvent.click(screen.getByRole('button', { name: en.downloadFailed }))
    await act(async () => {})
    expect(click).toHaveBeenCalledOnce()
    expect(URL.createObjectURL).toHaveBeenCalledTimes(created + 1)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:image')
    expect(screen.getByRole('button', { name: en.downloadOriginal })).toHaveProperty('disabled', false)
  })

  it.each([
    ['unmount', 'headers'], ['unmount', 'blob'], ['session', 'headers'],
    ['session', 'blob'], ['asset', 'headers'], ['asset', 'blob'],
  ] as const)('aborts on %s and never downloads late %s', async (replacement, phase) => {
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:image'), revokeObjectURL: vi.fn() })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    let resolve!: (value: any) => void
    let signal: AbortSignal | null | undefined
    const body = vi.fn(() => new Promise<Blob>(done => { resolve = done }))
    vi.stubGlobal('fetch', vi.fn((_path: string, init: RequestInit) => {
      signal = init.signal
      return phase === 'headers' ? new Promise<Response>(done => { resolve = done })
        : Promise.resolve({ ok: true, blob: body })
    }))
    const view = render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={originalBlock()} />)
    await act(async () => {})
    fireEvent.click(screen.getByRole('button', { name: en.downloadOriginal }))
    await act(async () => {})
    const created = vi.mocked(URL.createObjectURL).mock.calls.length
    if (replacement === 'unmount') view.unmount()
    else view.rerender(<CodexImageToolView {...standard} sessionId={replacement === 'session' ? 'session-2' as typeof standard.sessionId : standard.sessionId}
      t={t} sessions={sessions} block={originalBlock(replacement === 'asset' ? { ...original, assetId: `img_${'c'.repeat(32)}` } : original)} />)
    expect(signal?.aborted).toBe(true)
    await act(async () => { resolve(phase === 'headers' ? { ok: true, blob: body } : new Blob([new Uint8Array([1, 2, 3])])) })
    if (phase === 'headers') expect(body).not.toHaveBeenCalled()
    expect(click).not.toHaveBeenCalled()
    // Session replacement can create its own preview, but not an original URL.
    expect(vi.mocked(URL.createObjectURL).mock.calls.slice(created).every(([blob]) => blob instanceof Blob && blob.type === 'image/png')).toBe(true)
    view.unmount()
    expect(vi.mocked(URL.revokeObjectURL).mock.calls.length).toBe(vi.mocked(URL.createObjectURL).mock.calls.length)
  })

  it('rejects incomplete original bytes without creating a URL or clicking', async () => {
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:image'), revokeObjectURL: vi.fn() })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, blob: async () => new Blob([new Uint8Array([1, 2])]) })))
    render(<CodexImageToolView {...standard} t={t} sessions={sessions} block={originalBlock()} />)
    await act(async () => {})
    const created = vi.mocked(URL.createObjectURL).mock.calls.length
    fireEvent.click(screen.getByRole('button', { name: en.downloadOriginal }))
    await screen.findByRole('button', { name: en.downloadFailed })
    expect(click).not.toHaveBeenCalled()
    expect(URL.createObjectURL).toHaveBeenCalledTimes(created)
  })
})
