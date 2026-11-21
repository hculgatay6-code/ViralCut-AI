import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { createProjectStore } from '../desktop/projects.mjs'
import { approveProfessionalPlan } from '../src/editor/approved-shorts.ts'
import { newProject, timeWindow, expected } from './v25-fixtures.mjs'
import { duckVolume } from '../src/project/ducking.ts'
import { curvePreview } from '../src/project/curve-preview.ts'
import { emptyTrack, mediaClip } from '../src/project/layer-model.ts'
import { historyReducer } from '../src/project/model.ts'
import { scopes } from '../src/project/video-scopes.ts'
import { audioFilters, colorFilters, renderCube } from '../server/studio-filters.mjs'
import { audioChainDocument, gradeDocument, parseCube } from '../server/studio-settings.mjs'
import { encodeLayeredSequence, validateLayeredSequence } from '../server/layers.mjs'
import { probe } from '../server/media.mjs'
import { createExportService } from '../server/export.mjs'
import { batchFilename, batchSize } from '../server/shorts-batch.mjs'

const signal = AbortSignal.timeout(180000)
const ff = (...args) => execFileSync(process.env.VIRALCUT_FFMPEG ?? 'ffmpeg',
  ['-v', 'error', '-nostdin', '-filter_threads', '1', ...args], { windowsHide: true, maxBuffer: 4e6, timeout: 60000 })
let directory, store, source, project, sourceBytes
before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'viralcut-v25-'))
  store = createProjectStore(join(directory, 'recovery.viralcut'))
  const input = join(directory, 'take.mp4')
  ff('-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=30', '-f', 'lavfi', '-i', 'sine=frequency=600:sample_rate=48000',
    '-t', '4', '-c:v', 'libx264', '-threads:v', '2', '-c:a', 'aac', input)
  source = await store.register(input)
  sourceBytes = await readFile(input)
  const video = emptyTrack('video', 'V1'), audio = emptyTrack('audio', 'A1')
  video.clips.push(mediaClip(source.id, 'video', 0, 0, 120))
  audio.clips.push(mediaClip(source.id, 'audio', 0, 0, 120))
  project = newProject(source, [video, audio])
})
after(() => directory && rm(directory, { recursive: true, force: true, maxRetries: 5 }))

function pixel(args, filters = []) {
  return ff(...args, ...(filters.length ? ['-vf', filters.join(',')] : []),
    '-frames:v', '1', '-c:v', 'rawvideo', '-threads:v', '1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-')
}
function difference(a, b) { return a.reduce((sum, value, index) => sum + Math.abs(value - b[index]), 0) / a.length }

test('color controls and tonal wheels change real pixels, preserving identity settings', () => {
  const input = ['-f', 'lavfi', '-i', 'testsrc2=s=160x90']
  const plain = pixel(input)
  assert.deepEqual(plain, pixel(input, colorFilters(gradeDocument({ exposure: 0 }))))
  const average = frame => frame.reduce((sum, value) => sum + value, 0) / frame.length
  assert.ok(average(pixel(input, colorFilters(gradeDocument({ exposure: .75 })))) > average(plain) + 8)
  for (const grade of [{ contrast: .6 }, { brightness: .1 }, { saturation: -.8 }, { temperature: .6 }, { tint: .6 },
    { highlights: .6 }, { shadows: .6 }, { whites: -.6 }, { blacks: .6 }, { lift: [.2, -.08, 0] },
    { gamma: [.2, -.08, 0] }, { gain: [.2, -.08, 0] }]) {
    assert.ok(difference(plain, pixel(input, colorFilters(gradeDocument(grade)))) > .8, JSON.stringify(grade))
  }
  assert.ok(difference(plain, pixel(input, colorFilters(gradeDocument({ curves: { red: [[0, 0], [.5, .75], [1, 1]] } })))) > 2)
  const curve = curvePreview([[0, 0], [.5, .75], [1, 1]])
  assert.deepEqual([curve[0], curve[32], curve[64]], [[0, 0], [.5, .75], [1, 1]])
  assert.ok(curve.every(([, y], i) => !i || y >= curve[i - 1][1]))
})

const invert = [0, 1].flatMap(b => [0, 1].flatMap(g => [0, 1].map(r => [1-r, 1-g, 1-b].join(' ')))).join('\n')
const lut = parseCube('LUT_3D_SIZE 2\n' + invert)

test('cube validation rejects foreign instructions, incomplete tables and malformed studio values', () => {
  assert.throws(() => parseCube('LUT_3D_SIZE 100\n' + invert))
  assert.throws(() => parseCube('LUT_3D_SIZE 2\n' + invert + '\nmovie=relative'))
  assert.throws(() => parseCube('LUT_3D_SIZE 2\n0 0 0'))
  assert.throws(() => gradeDocument({ exposure: '-1;null' }))
  assert.throws(() => gradeDocument({ curves: { blue: [[0, 0], [.5, 0], [.5, 1], [1, 1]] } }))
  assert.throws(() => audioChainDocument([{ kind: 'eq', enabled: true, params: { frequency: 1800, db: 3, q: Infinity } }]))
  assert.match(renderCube({ ...lut, amount: 0 }), /0\.000000 0\.000000 0\.000000/)
  assert.match(renderCube({ ...lut, amount: .5 }), /0\.500000 0\.500000 0\.500000/)
})

async function encode(name, value, preview) {
  const output = join(directory, name + '.mp4')
  const settings = validateLayeredSequence({ ...value, preview }, store.resolveMedia)
  const start = performance.now()
  const result = await encodeLayeredSequence({ ...settings, signal, directory, output, onProgress() {} })
  const info = await probe(output, 'mp4', signal)
  return { ...result, output, info, ms: Math.round(performance.now() - start) }
}
const frame = (file, at) => pixel(['-ss', String(at), '-i', file], ['scale=128:72'])

test('PCHIP RGB curves and an embedded 3D LUT survive recovery and match a real preview and MP4', async t => {
  const changed = structuredClone(project)
  changed.timeline.tracks[0].clips[0].grade = { exposure: .15, curves: { red: [[0, 0], [.5, .75], [1, 1]] }, lut }
  changed.timeline.master = { gain: .75, peak: -2 }
  const history = historyReducer({ present: project, previous: [], next: [] }, { type: 'update', apply: () => changed })
  assert.equal(historyReducer(history, { type: 'undo' }).present, project)
  const saved = join(directory, 'studio.viralcut')
  await store.save(saved, changed)
  const reopened = await store.open(saved)
  assert.deepEqual(reopened.timeline.tracks[0].clips[0].grade.lut, lut)
  await store.autosave(reopened)
  assert.deepEqual((await store.recover()).timeline.master, changed.timeline.master)
  const full = await encode('graded', reopened)
  const after = await encode('processed', reopened, { from: 30, to: 90 })
  const before = await encode('original', reopened, { from: 30, to: 90, comparison: 'original' })
  const both = await encode('split', reopened, { from: 30, to: 90, comparison: 'split' })
  const final = frame(full.output, 1.5), monitor = frame(after.output, .5)
  const raw = frame(before.output, .5), split = frame(both.output, .5)
  assert.ok(difference(final, monitor) < 5, String(difference(final, monitor)))
  assert.ok(difference(raw, monitor) > 25)
  const side = (buffer, left) => buffer.filter((_, index) => left === (index % (128 * 3) < 128 * 3 / 2))
  assert.ok(difference(side(split, true), side(raw, true)) < 8)
  assert.ok(difference(side(split, false), side(monitor, false)) < 9)
  assert.ok(full.loudness.integrated < 0 && full.loudness.peak < -2)
  assert.deepEqual(await readFile(store.resolveMedia(source.id).path), sourceBytes)
  const [video, audio] = full.info.streams
  assert.equal(Number(video.nb_frames), 120)
  assert.ok(Math.abs(Number(video.duration) - Number(audio.duration)) < .04)
  t.diagnostic(JSON.stringify({ fullMs: full.ms, previewMs: after.ms, bytes: full.size, frames: video.nb_frames,
    pixelDifference: difference(final, monitor), transformedDifference: difference(raw, monitor), ...full.loudness }))
})

test('measured scopes histogram, waveform and vectorscope count actual decoded pixels', () => {
  const rgba = ff('-f', 'lavfi', '-i', 'color=red:s=16x16', '-frames:v', '1', '-pix_fmt', 'rgba', '-c:v', 'rawvideo', '-threads:v', '1', '-f', 'rawvideo', '-')
  const result = scopes(new Uint8ClampedArray(rgba), 16, 16)
  for (const values of [...result.bins, result.waveform, result.vectors]) assert.equal(values.reduce((sum, value) => sum + value, 0), 256)
  assert.ok(result.bins[1][63] + result.bins[1][62] === 256)
  assert.equal(result.bins[2][0], 256)
})

test('gain, EQ, compressor and limiter have measurable effects on decoded tone', () => {
  const input = 'aevalsrc=0.48*sin(2*PI*600*t):s=48000:d=1'
  const tone = chain => ff('-f', 'lavfi', '-i', input,
    '-af', [...audioFilters(audioChainDocument(chain)), 'atrim=start=0.4:end=0.8'].join(','),
    '-ac', '1', '-c:a', 'pcm_f32le', '-f', 'f32le', '-')
  const e = (kind, params) => ({ kind, enabled: true, params })
  const base = timeWindow(tone([]))
  assert.ok(timeWindow(tone([e('gain', { db: -6 })])) < base * .52)
  assert.ok(timeWindow(tone([e('eq', { frequency: 600, db: -12, q: 1 })])) < base * .3)
  assert.ok(timeWindow(tone([e('compressor', { threshold: -20, ratio: 8, attack: 10, release: 150 })])) < base * .45)
  const peak = expected(tone([e('limiter', { peak: -12 })]))
  assert.ok(peak <= .254 && peak >= .24, String(peak))
  const filtered = tone([e('highpass', {frequency: 85}), e('lowpass', {frequency: 2500}),
    e('denoise', {reduction: 7}), e('loudness', {target: -16, peak: -2})])
  assert.ok(filtered.length > 0)
})

test('caption-driven ducking and mixer balance survive an actual mixed MP4', async t => {
  const settings = structuredClone(project)
  const tracks = settings.timeline.tracks
  const music = emptyTrack('audio', 'Music')
  music.balance = 1
  tracks[1].balance = -1
  music.clips.push(mediaClip(source.id, 'audio', 0, 0, 120))
  const keys = duckVolume(music.clips[0], [{ at: 36, length: 43 }], 30, { db: -14, attack: .2, release: .3 })
  assert.ok(keys.length >= 4)
  music.clips[0].animation = { volume: keys }
  tracks.push(music)
  const output = await encode('ducking', settings)
  const pcm = (from, side) => ff('-ss', String(from), '-i', output.output, '-t', '0.22', '-vn', '-af', 'pan=mono|c0=c' + side, '-c:a', 'pcm_f32le', '-f', 'f32le', '-')
  const levels = [0, 1].map(channel => [.35, 1.7, 3.3].map(time => timeWindow(pcm(time, channel))))
  assert.ok(levels[1][1] < levels[1][0] * .25 && levels[1][2] > levels[1][0] * .85, JSON.stringify(levels))
  assert.ok(Math.abs(levels[0][1] - levels[0][0]) < .015)
  const monitor = await encode('solo-bed', settings, { from: 0, to: 120, audioTrack: music.id })
  assert.ok(monitor.loudness.peak < 0)
  assert.ok(monitor.loudness.integrated < 0)
  t.diagnostic(JSON.stringify({ rms: levels, outputMs: output.ms }))
})

test('preview cache invalidates the modified color range and reuses unaffected range', async t => {
  const edit = structuredClone(project)
  const [video] = edit.timeline.tracks
  video.clips[0].length = 60
  video.clips.push(mediaClip(source.id, 'video', 60, 60, 60))
  const service = createExportService({ desktop: true, resolveMedia: store.resolveMedia, toolsReady: true })
  const server = createServer((req, res) => service.middleware(req, res, () => res.writeHead(404).end(), server.address()))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(async () => { await service.close(); await new Promise(resolve => server.close(resolve)) })
  const request = (path, method = 'GET', body) => fetch('http://127.0.0.1:' + server.address().port + '/api/export' + path,
    { method, headers: { 'x-viralcut': '2', 'content-type': 'application/json' }, body: body && JSON.stringify(body), signal })
  async function run(from, to) {
    const initial = await request('', 'POST', { ...edit, kind: 'sequence', preview: { from, to } })
    assert.equal(initial.status, 201)
    const { id } = await initial.json()
    for (;;) {
      const data = await (await request('/' + id)).json()
      assert.notEqual(data.phase, 'failed', data.error)
      if (data.phase === 'ready') {
        await request('/' + id, 'DELETE')
        return !!data.cacheHit
      }
      await delay(40, undefined, { signal })
    }
  }
  assert.equal(await run(0, 45), false)
  assert.equal(await run(75, 119), false)
  video.clips[0].grade = { saturation: -.5 }
  assert.equal(await run(0, 45), false)
  assert.equal(await run(75, 119), true)
})

test('approved AI word timing follows the source cut and safe batch names cannot escape the folder', () => {
  const text = 'sarı mavi'
  const cue = { start: 1.5, end: 2.5, text, words: [{start: 1.5, end: 1.9, text:'sarı '}, {start: 2, end: 2.5, text:'mavi'}] }
  const next = approveProfessionalPlan(newProject(source, []), source, { resolution: 720, encoder: 'cpu', items: [
    { start: 0, end: 4, remove: [{ start: .5, end: 1 }], frame: {mode:'landscape', zoom: 1, x: 0, y: 0},
      overlay: { appearance: project.appearance, cues: [cue] } },
  ] })
  const validated = validateLayeredSequence(next, store.resolveMedia)
  assert.equal(validated.overlay.cues[0].words[0].start, 1)
  assert.equal(validated.overlay.cues[0].words[1].end, 2)
  const request = { resolution: 720, encoder: 'cpu', items: [{}] }
  assert.ok(batchSize({ ...request, namePattern: 'Eğitim-{index}-{ratio}' }))
  assert.equal(batchFilename('Eğitim-{index}-{ratio}', 2, 'square', 'deadbeef'), 'Eğitim-03-1x1-deadbeef.mp4')
  assert.equal(batchSize({ ...request, namePattern: '..\\{index}' }), false)
})
