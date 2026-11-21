import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { createProjectStore } from '../desktop/projects.mjs'
import { creativeDocument, defaultGraphic, maskDocument, templateDocument } from '../server/creative-document.mjs'
import { encodeLayeredSequence, validateLayeredSequence } from '../server/layers.mjs'
import { probe } from '../server/media.mjs'
import { approveProfessionalPlan } from '../src/editor/approved-shorts.ts'
import { addCreativeTemplate, creativeCatalog, exportCreativeTemplate, titleAnimation } from '../src/project/creative-templates.ts'
import { emptyTrack, mediaClip, splitLayerClip } from '../src/project/layer-model.ts'
import { historyReducer } from '../src/project/model.ts'
import { newProject } from './v25-fixtures.mjs'

const ff = (...args) => execFileSync(process.env.VIRALCUT_FFMPEG ?? 'ffmpeg',
  ['-v', 'error', '-nostdin', '-filter_threads', '1', ...args], { windowsHide: true, timeout: 90000, maxBuffer: 8e6 })
let folder, store, video, png, original, project
before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'viralcut-v26-'))
  store = createProjectStore(join(folder, 'recovery.viralcut'))
  const take = join(folder, 'talk.mp4')
  ff('-f', 'lavfi', '-i', 'color=0xc02c30:s=480x270:r=30', '-f', 'lavfi', '-i', 'sine=frequency=430:sample_rate=48000',
    '-t', '4', '-c:v', 'libx264', '-threads:v', '2', '-c:a', 'aac', take)
  video = await store.register(take)
  const path = join(folder, 'Logo %d.png')
  ff('-f', 'lavfi', '-i', 'color=black@0:s=160x90,format=rgba,drawbox=x=48:y=24:w=64:h=42:color=green@1:t=fill:replace=1',
    '-frames:v', '1', '-threads:v', '1', '-update', '1', path)
  original = await readFile(path)
  png = await store.register(path, false, false, true)
  const picture = emptyTrack('video', 'V1'), audio = emptyTrack('audio', 'A1')
  picture.clips.push(mediaClip(video.id, 'video', 0, 0, 120))
  audio.clips.push(mediaClip(video.id, 'audio', 0, 0, 120))
  project = newProject(video, [picture, audio])
})
after(() => folder && rm(folder, { recursive: true, force: true, maxRetries: 5 }))

async function render(project, name, preview) {
  const output = join(folder, name + '.mp4')
  const signal = AbortSignal.timeout(90000)
  const settings = validateLayeredSequence({ ...project, preview }, store.resolveMedia)
  const start = performance.now()
  const result = await encodeLayeredSequence({ ...settings, directory: folder, output, signal, onProgress() {} })
  const ms = Math.round(performance.now() - start)
  return { ...result, output, ms, info: await probe(output, 'mp4', signal) }
}
const width = 160, height = 90
const pixels = (file, frame) => ff('-i', file, '-vf', `select=eq(n\\,${frame}),scale=${width}:${height}`,
  '-frames:v', '1', '-pix_fmt', 'rgb24', '-c:v', 'rawvideo', '-threads:v', '1', '-f', 'rawvideo', '-')
const rgb = (image, x, y) => [...image.subarray((y * width + x) * 3, (y * width + x) * 3 + 3)]
const difference = (a, b) => a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / a.length

test('image import validates dimensions and decoders for PNG, JPEG and WebP', async () => {
  assert.deepEqual(png.image, { width: 160, height: 90 })
  const source = store.resolveMedia(png.id).path
  for (const ext of ['jpg', 'webp']) {
    const converted = join(folder, 'converted.' + ext)
    ff('-f', 'png_pipe', '-i', source, '-frames:v', '1', '-threads:v', '1',
      ...(ext === 'webp' ? ['-c:v', 'libwebp', '-lossless', '1', '-f', 'image2', '-update', '1'] : []), converted)
    assert.deepEqual((await store.register(converted, false, false, true)).image, png.image)
  }
  await assert.rejects(store.register(source))
  const broken = join(folder, 'Invalid.png')
  await writeFile(broken, 'invalid data')
  await assert.rejects(store.register(broken, false, false, true))
})

test('transparent PNG and animated rotation/position remain editable and align in preview and real MP4', async t => {
  const value = structuredClone(project)
  const image = emptyTrack('video', 'Logo')
  image.clips.push({ ...mediaClip(png.id, 'video', 24, 0, 72), scale: .74, x: .5, y: .5, grade: { brightness: .05 },
    animation: { rotation: [{ frame: 0, value: 0, curve: 'linear' }, { frame: 71, value: 4, curve: 'linear' }] } })
  value.media.push(png)
  value.timeline.tracks.splice(1, 0, image)
  const saved = join(folder, 'image.viralcut')
  await store.save(saved, value)
  const reopened = await store.open(saved)
  assert.equal(reopened.media.find(item => item.name.endsWith('.png')).image.width, 160)
  const full = await render(reopened, 'transparent')
  const monitor = await render(reopened, 'transparent-preview', { from: 38, to: 64 })
  const late = pixels(full.output, 48)
  assert.ok(rgb(late, 80, 45)[1] > rgb(late, 80, 45)[0] + 25)
  assert.ok(rgb(late, 49, 30)[0] > rgb(late, 49, 30)[1] + 60)
  assert.ok(rgb(pixels(full.output, 3), 80, 45)[0] > 140)
  const mean = difference(late, pixels(monitor.output, 10))
  assert.ok(mean < 4, String(mean))
  const [picture, sound] = full.info.streams
  assert.deepEqual([picture.codec_name, +picture.nb_frames, sound.codec_name], ['h264', 120, 'aac'])
  const driftMs = 1000 * Math.abs(+picture.duration - +sound.duration)
  assert.ok(driftMs < 40)
  assert.deepEqual(await readFile(store.resolveMedia(png.id).path), original)
  t.diagnostic(JSON.stringify({ imageRenderMs: full.ms, previewMs: monitor.ms, meanRgbDifference: mean, driftMs }))
})

test('original template catalog round-trips strict JSON and maps editable keyframes across FPS', () => {
  const catalog = creativeCatalog(true)
  assert.equal(catalog.length, 10)
  for (const row of catalog) assert.deepEqual(templateDocument(JSON.parse(JSON.stringify(row))), row)
  assert.throws(() => templateDocument({ ...catalog[0], executable: 'shell' }))
  assert.throws(() => templateDocument({ ...catalog[0], layers: [{ ...catalog[0].layers[0], path: 'C:/unknown' }] }))
  assert.throws(() => creativeDocument({ ...defaultGraphic, color: 'x\nStyle: invalid' }))
  const timeline = { ...project.timeline, fps: 25 }
  const next = addCreativeTemplate(timeline, catalog[0], 12)
  assert.equal(next.tracks.at(-1).clips[0].at, 12)
  assert.equal(next.tracks.at(-1).clips[0].length, 100)
  const exported = exportCreativeTemplate(next, 'landscape', 'Yeni Şablon')
  assert.equal(exported.layers.length, 2)
  assert.equal(exported.layers[1].at, 0)
  const history = historyReducer({ previous: [], present: project, next: [] }, { type: 'update', apply: () => ({ ...project, timeline: next }) })
  const undone = historyReducer(history, { type: 'undo' })
  assert.equal(undone.present, project)
  assert.equal(historyReducer(undone, { type: 'redo' }).present.timeline, next)
})

test('title, vector backing and motion presets render over an approved AI timeline', async t => {
  const base = { ...project, media: [], timeline: { fps: 30, tracks: [] } }
  const frame = { mode: 'landscape', zoom: 1, x: 0, y: 0 }
  const cue = { start: 0.6, end: 1.8, text: 'Türkçe altyazı',
    words: [{ start: .6, end: 1.1, text: 'Türkçe ' }, { start: 1.1, end: 1.8, text: 'altyazı' }] }
  const approved = approveProfessionalPlan(base, video, { resolution: 720, encoder: 'cpu', items: [
    { start: 0, end: 4, remove: [], frame, overlay: { appearance: { ...project.appearance, highlight: true, highlightMode: 'karaoke', motion: 'wordPop' }, cues: [cue] } },
  ] })
  const template = creativeCatalog(true)[9]
  template.layers[1].text = 'Özgün başlık\nİkinci satır 🎬'
  template.layers[1].animation = titleAnimation('Text reveal', template.layers[1].graphic, 120, 35)
  const next = { ...approved, timeline: addCreativeTemplate(approved.timeline, template, 0) }
  assert.equal(next.timeline.tracks.find(row => row.kind === 'caption').clips[0].words.length, 2)
  const clean = await render(approved, 'ai-only')
  const full = await render(next, 'ai-template')
  const preview = await render(next, 'ai-template-preview', { from: 22, to: 46 })
  const start = pixels(full.output, 7), late = pixels(full.output, 42)
  const mean = difference(late, pixels(preview.output, 20))
  assert.ok(mean < 4, String(mean))
  assert.ok(difference(late, pixels(clean.output, 42)) > 4)
  assert.ok(difference(start, late) > 1.1)
  t.diagnostic(JSON.stringify({ templateRenderMs: full.ms, previewMs: preview.ms, meanRgbDifference: mean, ...full.verification }))
})

test('animated mask opens the expected side in real render and survives timeline split', async t => {
  const value = structuredClone(project)
  const track = value.timeline.tracks[0], clip = track.clips[0]
  clip.mask = { kind: 'ellipse', x: .3, y: .5, width: .3, height: .5, feather: .07,
    animation: { x: [{ frame: 0, value: .3, curve: 'linear' }, { frame: 119, value: .7, curve: 'linear' }] } }
  assert.throws(() => maskDocument({ ...clip.mask, x: -2 }, 120))
  const split = splitLayerClip(value.timeline, track, clip, 60)
  assert.equal(split.tracks[0].clips[1].mask.animation.x[0].frame, 0)
  // Keep the input small and render a two-second slice at the true source frame rate.
  const result = await render(value, 'mask', { from: 30, to: 90 })
  const early = pixels(result.output, 5), late = pixels(result.output, 55)
  assert.ok(rgb(early, 61, 45)[0] > 130 && rgb(early, 111, 45)[0] < 25)
  assert.ok(rgb(late, 103, 45)[0] > 130 && rgb(late, 61, 45)[0] < 25)
  t.diagnostic(JSON.stringify({ maskPreviewMs: result.ms }))
})

test('missing artwork reopens as a relinkable placeholder and cannot produce an accidental export', async () => {
  const value = structuredClone(project)
  value.media.push(png)
  const track = emptyTrack('video', 'Still')
  track.clips.push(mediaClip(png.id, 'video', 0, 0, 60))
  value.timeline.tracks.push(track)
  const saved = join(folder, 'missing.viralcut'), before = store.resolveMedia(png.id).path, after = join(folder, 'Relocated.png')
  await store.save(saved, value)
  await rename(before, after)
  try {
    const reopened = await store.open(saved)
    const missing = reopened.media.find(item => item.image)
    assert.ok(missing.missing)
    assert.throws(() => validateLayeredSequence(reopened, store.resolveMedia), /missingProjectMedia/)
    assert.equal((await store.relink(missing.id, after)).missing, false)
  } finally { await rename(after, before) }
})
