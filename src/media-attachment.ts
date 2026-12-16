import { createHash } from 'node:crypto'
import { basename, isAbsolute } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import type { FileAttachmentRef } from '@deepseek-ai/dsh-attachment'
import type {} from '@deepseek-ai/dsh-fs'
import type { ToolExecution } from '@deepseek-ai/dsh-tools'

/** Match the exact read-only path projected by dsh-llm for a current user file.
 * Never parse handle text, guess a storage layout, or search other sessions. */
function attachedFile(ctx: Context, exec: ToolExecution, source: string): FileAttachmentRef | undefined {
  const session = exec.agent?.session
  const store = ctx.get('attachments')
  if (!session || typeof store?.fileHostPath !== 'function' || typeof ctx.fs.processPathFromHostPath !== 'function') return
  for (const message of session.deriveMessages()) {
    if (message.role !== 'user' || message.source.kind !== 'user') continue
    for (const block of message.content) {
      if (block.type !== 'file') continue
      const ref = block.attachment
      if (ref?.name !== basename(source) || typeof ref.attachmentId !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(ref.attachmentId)) continue
      const host = store.fileHostPath(ref)
      if (host && isAbsolute(host) && ctx.fs.processPathFromHostPath(host) === source) return ref
    }
  }
}

/** Read through the execution filesystem, never directly through the host path.
 * Do not mark a read-only attachment as an observed workspace edit target. */
export async function readMediaAttachment(ctx: Context, exec: ToolExecution, source: string, limit: number): Promise<Uint8Array> {
  const ref = attachedFile(ctx, exec, source)
  if (!ref) throw new Error('Expected the exact saved path of a file attached to this session')
  if (!Number.isSafeInteger(ref.bytes) || ref.bytes < 1 || ref.bytes > limit) throw new Error('Empty, oversized or invalid attachment')
  const { signal } = exec
  const target = await ctx.fs.resolve(source, { signal })
  if (ctx.fs.processPath(target) !== source) throw new Error('Expected an attachment without symlinks')
  const info = await ctx.fs.lstat(source, {}, signal)
  if (info?.type !== 'file' || info.size !== ref.bytes) throw new Error('Missing or changed attachment')
  const bytes = await ctx.fs.readBytes(target, signal, ref.bytes)
  if (bytes.length !== ref.bytes || `sha256:${createHash('sha256').update(bytes).digest('hex')}` !== ref.attachmentId) {
    throw new Error('Attachment failed integrity verification')
  }
  return bytes
}
