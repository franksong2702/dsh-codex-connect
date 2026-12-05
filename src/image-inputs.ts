/** Resolve all edit inputs through the current host session before any provider request. */
import type { Context } from '@deepseek-ai/cordis'
import type { ImageAttachmentRef } from '@deepseek-ai/dsh-attachment'
import type { ToolRunContext } from '@deepseek-ai/dsh-tools'
import type { OpenAICodexImageAssetStore } from './image-assets.ts'
import type { OpenAICodexOriginalImageRef } from './image-assets-contract.ts'
import { decodeImageEditSources, decodeImageInputAttachment } from './image-input-contract.ts'
import type { ImageInputRef, ImageEditSources } from './image-input-contract.ts'
import { inheritedImageOriginal, sessionImageInventory } from './image-history.ts'
import { detectEncodedImage } from './image-format.ts'
import {
  IMAGE_EDIT_MAX_INPUTS, IMAGE_EDIT_MAX_IMAGE_BYTES, IMAGE_EDIT_MAX_TOTAL_BYTES,
  IMAGE_EDIT_MAX_PIXELS, IMAGE_EDIT_MAX_DIMENSION,
} from './image-edit-request.ts'
import type { ImageEditInputBytes } from './image-edit-request.ts'
import { imageInputFailureMessage } from './image-error-contract.ts'
import type { ImageInputLabel, ImageInputFailureReason } from './image-error-contract.ts'

export class ImageInputError extends Error {}
function fail(label: ImageInputLabel, reason: ImageInputFailureReason): never {
  throw new ImageInputError(imageInputFailureMessage(label, reason))
}

/** Includes no input IDs or raw metadata in error messages. */
export function promptForImageEdit(prompt: string, sources: ImageEditSources): string {
  const roles = ['Image 1 is the target to edit. Preserve aspects not requested to change.',
    ...sources.references.map((ref, index) => `Image ${String(index + 2)} is a reference only. Reference purpose: ${ref.purpose}`)]
  const value = `${roles.join('\n')}\n\nRequested edit:\n${prompt}`
  if (value.length > 32_000) fail('Edit instructions', 'shorten the instructions or reference descriptions.')
  return value
}

interface Candidate {
  label: ImageInputLabel
  source: ImageInputRef
  ref: ImageAttachmentRef | OpenAICodexOriginalImageRef
}

export async function resolveImageEditInputs(
  ctx: Context,
  assets: OpenAICodexImageAssetStore,
  sources: ImageEditSources,
  exec: ToolRunContext,
): Promise<{ images: ImageEditInputBytes[]; edit: ImageEditSources }> {
  exec.signal.throwIfAborted()
  const snapshot = decodeImageEditSources(sources)
  if (snapshot === undefined) fail('Image editing', 'requires valid, bounded image selections.')
  sources = snapshot
  const session = exec.agent?.session
  if (session === undefined || typeof session.snapshotEvents !== 'function' || session.id !== exec.agent?.id) {
    fail('Image editing', 'requires the current session and its image history.')
  }
  const inventory = sessionImageInventory(session)
  const limits = ctx.attachments.imageLimits
  if (![limits.maxImageBytes, limits.maxMessageImageBytes, limits.maxImagesPerMessage, limits.maxImagePixels, limits.maxImageDimension]
    .every(value => Number.isSafeInteger(value) && value > 0)) fail('Image editing', 'requires complete host image limits.')
  const inputs = [sources.target, ...sources.references.map(ref => ref.image)]
  if (inputs.length > Math.min(IMAGE_EDIT_MAX_INPUTS, limits.maxImagesPerMessage)) fail('Image batch', 'too many inputs for this deployment.')
  // Bridge replays may omit structured result metadata. Recover only explicitly
  // selected originals belonging to this session, never attachments or preview IDs.
  const owned = new Map<string, OpenAICodexOriginalImageRef>()
  for (const source of inputs) {
    if (!('assetId' in source) || inventory.originals.has(source.assetId) || owned.has(source.assetId)) continue
    exec.signal.throwIfAborted()
    const ref = await assets.ownedMetadata(String(session.id), source.assetId)
    exec.signal.throwIfAborted()
    if (ref !== undefined) owned.set(source.assetId, ref)
  }
  const candidates: Candidate[] = inputs.map((source, index) => {
    const label: ImageInputLabel = index === 0 ? 'Target image' : `Reference image ${index}`
    if ('assetId' in source) {
      const ref = inventory.originals.get(source.assetId) ?? owned.get(source.assetId)
      if (ref === undefined) fail(label, 'is unavailable in this session. Select or attach the image again.')
      return { label, source: { assetId: ref.assetId }, ref }
    }
    const id = 'attachment' in source ? String(source.attachment.attachmentId) : source.attachmentId
    const occurrences = inventory.attachments.get(id)
    const selectorKey = 'attachment' in source ? JSON.stringify(source.attachment) : undefined
    const ref = selectorKey === undefined ? occurrences?.values().next().value : occurrences?.get(selectorKey)
    if (ref === undefined) fail(label, 'is unavailable or does not match a reference in this session. Select or attach the image again.')
    const uploads = inventory.uploads.get(id)
    const allResults = [...(inventory.results.get(id)?.values() ?? [])]
    if (selectorKey === undefined && source.usePreview !== true && uploads !== undefined && allResults.length > 0) {
      fail(label, 'identifies both an upload and a generated result. Select the uploaded attachment explicitly or choose an exact original image.')
    }
    // A complete recorded upload reference means these attachment bytes, not an older original.
    const explicitUpload = selectorKey !== undefined && uploads?.has(selectorKey) === true
    const results = explicitUpload ? [] : allResults.filter(result =>
      selectorKey === undefined || JSON.stringify(result.preview) === selectorKey)
    const result = results[0]
    if (result !== undefined && source.usePreview !== true) {
      if (new Set(results.map(item => item.original?.assetId)).size > 1) {
        fail(label, 'matches several original results. Select one exact original image.')
      }
      if (result.original === undefined) fail(label, 'only a preview is available. Explicitly choose that preview or attach an original.')
      return { label, source: { assetId: result.original.assetId }, ref: result.original }
    }
    const attachment = decodeImageInputAttachment(ref)
    if (attachment === undefined) fail(label, 'has unsupported attachment metadata.')
    return { label, source: { attachment, ...(source.usePreview === true ? { usePreview: true as const } : {}) }, ref }
  })

  let total = 0
  for (const candidate of candidates) {
    const ref = candidate.ref
    if (ref.bytes > Math.min(IMAGE_EDIT_MAX_IMAGE_BYTES, limits.maxImageBytes)
      || ref.width * ref.height > Math.min(IMAGE_EDIT_MAX_PIXELS, limits.maxImagePixels)
      || Math.max(ref.width, ref.height) > Math.min(IMAGE_EDIT_MAX_DIMENSION, limits.maxImageDimension)
      || !limits.mediaTypes.includes(ref.mediaType)) fail(candidate.label, 'exceeds this deployment\'s image limits or uses an unsupported format.')
    total += ref.bytes
    if (!Number.isSafeInteger(total) || total > Math.min(IMAGE_EDIT_MAX_TOTAL_BYTES, limits.maxMessageImageBytes)) {
      fail('Image batch', 'exceeds this deployment\'s total input limit.')
    }
  }
  const images: ImageEditInputBytes[] = []
  for (const candidate of candidates) {
    exec.signal.throwIfAborted()
    let data: Uint8Array
    try {
      if ('assetId' in candidate.ref) {
        const inherited = owned.has(candidate.ref.assetId) ? undefined : inheritedImageOriginal(session, candidate.ref.assetId)
        const stored = await assets.read(String(session.id), candidate.ref.assetId, inherited, candidate.ref)
        if (stored === undefined || JSON.stringify(stored.ref) !== JSON.stringify(candidate.ref)) {
          fail(candidate.label, 'the original is unavailable or failed integrity checks; no preview was substituted.')
        }
        data = stored.data
      } else {
        const stored = await ctx.attachments.readImage(candidate.ref, exec.signal)
        data = stored.data
      }
      const actual = detectEncodedImage(data)
      if (actual === undefined || actual.mediaType !== candidate.ref.mediaType || actual.width !== candidate.ref.width
        || actual.height !== candidate.ref.height || data.byteLength !== candidate.ref.bytes) {
        fail(candidate.label, 'the stored bytes do not match the image reference.')
      }
      await ctx.attachments.validateImage({ data, mediaType: actual.mediaType })
      exec.signal.throwIfAborted()
      images.push({ data: Uint8Array.from(data), mediaType: actual.mediaType })
    } catch (error) {
      exec.signal.throwIfAborted()
      if (error instanceof ImageInputError) throw error
      fail(candidate.label, 'cannot be read or validated. No image request was sent.')
    }
  }
  const target = candidates[0]?.source
  if (target === undefined) fail('Target image', 'is required.')
  return { images, edit: { target, references: sources.references.map((ref, index) => ({
    image: candidates[index + 1]!.source, purpose: ref.purpose,
  })) } }
}
