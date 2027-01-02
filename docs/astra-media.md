# Astra media analysis

In **Codex Connect → Capabilities → Astra media**, select **Enable audio and video analysis** and **Save changes**. Clear the same checkbox and save to remove all three tools and cancel pending requests. This profile setting (`enableMediaTools`) is off by default. Changing it does not change the chat model or send any media. The DSH tools and filesystem services must be available.

Sign in once through Codex Connect. Calls use the active subscription and consume its usage allowance. No Codex CLI, desktop app, second login, API key, local decoder or extra package is needed. The account must have access to `gpt-6.3-astra`; video also requires [OpenAI Video Understanding](https://help.openai.com/en/articles/20001708-analyze-uploaded-videos-with-video-understanding). Availability can vary by account or workspace.

| Tool | Example arguments | Scope |
|---|---|---|
| `read_audio` | `{"source":"tone.wav","question":"What sounds overlap?"}` | Whole WAV/MP3/M4A/OGG, ≤32 MiB. |
| `read_video` | `{"source":"clip.mp4","question":"When do the colors change?"}` | Samples the full clip with its audio (up to 60 seconds). Omit fps for automatic sampling. |
| `inspect_video_segment` | `{"source":"clip.mp4","start":1,"end":2,"fps":8,"question":"What can you see and hear?"}` | Seconds, start inclusive and end exclusive, default 12 fps. |

Use a regular workspace file or attach a file in this conversation. For an attachment, use the exact saved read-only path supplied by DSH. The connector checks it against a user attachment in the active conversation and verifies the size and digest. Reattach if the original message is no longer available. URLs and symlinks are not supported. Video limits: MP4/WebM ≤128 MiB, integer 1–30 fps, at most 60 requested samples (duration × fps), requested short side 240 pixels. `read_video` uses the duration returned after one approved upload. By default it samples at 3 fps through 20 seconds, 2 fps through 30 seconds, and 1 fps through 60 seconds. For example, a 15-second video yields 45 frames, with audio for the full interval if present. Sampling may miss brief events between frames. Use `inspect_video_segment` for closer inspection or clips longer than 60 seconds.

An explicit frame rate is never silently reduced. If the clip cannot fit the sampling budget, the tool reports this after upload without sending a partial analysis to Astra. The result identifies the sampled interval, actual rate, count and audio coverage. Incomplete frame or audio windows fail verification. The question is limited to 2,000 characters. The service may impose tighter limits.

## Privacy and behavior

- **Each call can send the entire file to OpenAI, even for a short segment.** Check the active account, the file (including embedded metadata) and the question before use. Every call requests explicit DSH approval before reading, including under Full Access (`danger-full-access`). If approval is required but unavailable or rejected, nothing is sent. Additional host restrictions still apply. A new call can upload the file again. Stopping a call does not delete data already sent.
- Audio is sent inline. For video the connector verifies both hosted video tools are available before upload. It uses a generic filename and a signed OpenAI storage URL without forwarding OAuth headers to storage. A single upload serves all pages of that call. The connector does not persist the signed URLs or upload reference or attempt remote deletion.
- The same captured OAuth account is used for hosted operations and an isolated Astra analysis on `chatgpt.com`. The analysis includes the question and inline audio or timestamped frames and soundtrack, not session history, tool definitions or upload links. The resulting text is untrusted and becomes a DSH tool result. `store: false` on inference is not a file retention guarantee.
- The hosted Apps protocol is not the public API `video_read` tool. Tool names, availability and response formats can change. Missing capabilities, mismatched sources, timestamps, frame counts or audio, incomplete pagination, or excessive responses fail rather than falling back to local decoding, a text-only answer or API billing. Limit: 12 view pages and a 40 MiB media response budget. A shorter interval or lower frame rate can help.
- The result describes sampled frames, **not every instant**. The first sample can advance to the next source frame. Audio timing from the model is approximate. Do not infer precise synchronization or complete coverage of unsampled motion.

## Verification

`pnpm exec vitest run tests/media-*.spec.ts` runs offline fixtures, including authorization, disabled registration, JSON/SSE discovery and replies, storage isolation, pagination, source rounding, malformed data and cancellation. Run `pnpm run check` for the full repository gate.

For an optional live check, use only authorized synthetic media. In an empty test workspace, a developer with FFmpeg can generate the following fixtures (not a plugin dependency):

```sh
ffmpeg -f lavfi -i 'color=magenta:s=320x180:r=30:d=1' -f lavfi -i 'color=yellow:s=320x180:r=30:d=1' -f lavfi -i 'color=blue:s=320x180:r=30:d=1' -f lavfi -i 'sine=frequency=880:duration=1:sample_rate=24000,adelay=1000:all=1,apad=whole_dur=3' -filter_complex '[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]' -map '[v]' -map 3:a -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart clip.mp4 -map 3:a tone.wav
ffmpeg -i clip.mp4 -vf 'scale=480:270,noise=alls=40:allf=t+u' -c:v libx264 -crf 17 -c:a copy colors.mp4
```

Ask each tool to describe the changes and sound without supplying the answer. In an isolated Cordis run, `read_video` returned 9 frames for the 3-second clip. `inspect_video_segment` on `colors.mp4` with `start: 0`, `end: 3`, `fps: 12` returned 36 frames across 4 pages (11 + 11 + 11 + 3) with one upload. Both matched the tone to yellow between magenta and blue. `read_audio` placed the tone at approximately 1–2.2 seconds; the generated interval is 1–2 seconds. Page counts and model estimates may vary. These checks do not establish support on every account, codec or host.
