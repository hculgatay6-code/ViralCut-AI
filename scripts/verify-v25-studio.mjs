import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron } from 'playwright'
import { createProjectStore } from '../desktop/projects.mjs'
import { emptyTrack, mediaClip } from '../src/project/layer-model.ts'
import { newProject } from '../tests/v25-fixtures.mjs'

const [executable, screenshots] = process.argv.slice(2)
const root = resolve(import.meta.dirname, '..')
const folder = await mkdtemp(join(tmpdir(), 'viralcut-v25-ui-'))
const source = join(folder, 'Studio input.mp4')
const projectPath = join(folder, 'Mixed.viralcut')
const seed = join(folder, 'Studio.viralcut')
const output = join(folder, 'Studio.mp4')
const profile = join(folder, 'profile')
const lut = join(folder, 'invert.cube')
const ff = (...args) => execFileSync(process.env.VIRALCUT_FFMPEG ?? 'ffmpeg', ['-v', 'error', '-nostdin', ...args],
  { windowsHide: true, timeout: 60000 })
ff('-f', 'lavfi', '-i', 'testsrc2=s=640x360:r=30', '-f', 'lavfi', '-i', 'sine=frequency=580',
  '-t', '4', '-threads:v', '2', '-c:v', 'libx264', '-c:a', 'aac', source)
const store = createProjectStore(join(folder, 'seed-recovery.viralcut'))
const media = await store.register(source)
const picture = emptyTrack('video', 'V1')
const voice = emptyTrack('audio', 'Voice')
const music = emptyTrack('audio', 'Music')
const subtitles = emptyTrack('caption', 'CC')
for (const track of [picture, voice, music]) track.clips.push(mediaClip(media.id, track.kind, 0, 0, 120))
subtitles.clips.push({ id: crypto.randomUUID(), at: 36, length: 43, text: 'Konuşma sırasında müziği kıs.' })
await store.save(seed, newProject(media, [picture, voice, music, subtitles]))
await writeFile(lut, 'LUT_3D_SIZE 2\n' + [0, 1].flatMap(b => [0, 1].flatMap(g => [0, 1].map(r => [1-r, 1-g, 1-b].join(' ')))).join('\n'))

let app, page
const errors = []
async function start() {
  app = await _electron.launch({
    executablePath: executable || join(root, 'node_modules', 'electron', 'dist', 'electron.exe'),
    args: [...(executable ? [] : [root]), '--user-data-dir=' + profile], timeout: 60000,
    env: executable ? { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^path$|^viralcut_/i.test(key))),
      Path: join(process.env.SystemRoot, 'System32') + ';' + process.env.SystemRoot } : process.env,
  })
  page = await app.firstWindow()
  page.on('pageerror', error => errors.push(error.message))
  const version = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')).version
  await page.getByText('v' + version, { exact: true }).waitFor()
}
async function dialogs(open, save) {
  await app.evaluate(({ dialog }, paths) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [paths.open] })
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: paths.save })
    dialog.showMessageBox = async () => ({ response: 0 })
  }, { open, save })
}
const button = (name, within = page) => within.getByRole('button', { name, exact: true })
async function number(scope, name, value) {
  const field = scope.getByRole('spinbutton', { name, exact: true })
  await field.fill(String(value))
  await field.press('Enter')
}
async function capture(name) {
  if (!screenshots) return
  await mkdir(screenshots, { recursive: true })
  const png = await app.evaluate(async ({ BrowserWindow }) => (await BrowserWindow.getAllWindows()[0].capturePage()).toPNG().toString('base64'))
  await writeFile(join(screenshots, name), Buffer.from(png, 'base64'))
}
async function quit() {
  const closed = app.waitForEvent('close', { timeout: 30000 })
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].close())
  await closed
  app = undefined
}
const clip = (type, index = 0) => page.locator('[data-kind=' + type + '] .layer-clip').nth(index)
const studio = (name) => page.locator('details.studio-grade').filter({ has: page.locator('summary').filter({ hasText: name }) })
try {
  await start()
  await dialogs(seed, projectPath)
  await button('Proje aç').click()
  await clip('video').click()
  const color = studio('Renk Stüdyosu')
  await color.locator('summary').first().click()
  await number(color, 'Pozlama (EV)', .35)
  await color.locator('summary').filter({ hasText: 'RGB eğrileri' }).click()
  await button('Nokta ekle', color).click()
  await number(color, 'Y', .65)
  await color.locator('summary').filter({ hasText: '3B LUT' }).click()
  await color.locator('input[type=file]').setInputFiles(lut)
  await number(color, 'LUT yoğunluğu %', 45)
  await page.getByRole('combobox', { name: 'Stüdyo karşılaştırması' }).selectOption('split')
  await button('Buradan 8 sn önizle').click()
  await page.waitForFunction(() => document.querySelector('.layer-monitor video')?.readyState >= 2, undefined, { timeout: 90000 })
  await page.locator('.studio-scopes summary').click()
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.studio-scopes canvas')
    return canvas?.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data.some(value => value !== 0)
  })
  for (const [width, height] of [[1366, 768], [1920, 1080]]) {
    await app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0].setContentSize(size.width, size.height), { width, height })
    await page.waitForFunction(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    assert.ok(await color.evaluate(element => element.scrollWidth <= element.clientWidth + 2), 'Color controls overflow horizontally')
  }
  await capture('v25-color.png')
  await button('Kapat', page.locator('.layer-monitor')).click()
  await clip('audio', 1).click()
  const audio = studio('Ses Miksajı')
  if (!await audio.evaluate(element => element.open)) await audio.locator('summary').first().click()
  await number(audio, 'Music · Seviye %', 60)
  await number(audio, 'Voice · Denge', -.25)
  await audio.getByRole('combobox', { name: 'Filtre', exact: true }).selectOption('eq')
  await button('Filtre ekle', audio).click()
  await button('Ducking uygula', audio).click()
  await button('Master ölçümünü aç', audio).click()
  await capture('v25-audio.png')
  for (const [width, height] of [[1366, 768], [1920, 1080]]) {
    await app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0].setContentSize(size.width, size.height), { width, height })
    await page.waitForFunction(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    assert.ok(await audio.evaluate(element => element.scrollWidth <= element.clientWidth + 2), 'Audio controls overflow horizontally')
  }
  await button('Projeyi kaydet').click()
  await page.getByText('Kaydedildi Mixed.viralcut', { exact: true }).waitFor()
  const saved = JSON.parse(await readFile(projectPath, 'utf8'))
  assert.equal(saved.timeline.tracks[0].clips[0].grade.exposure, .35)
  assert.equal(saved.timeline.tracks[0].clips[0].grade.lut.amount, .45)
  assert.ok(saved.timeline.tracks[2].clips[0].animation.volume.length >= 4)
  assert.equal(saved.timeline.tracks[2].clips[0].audioFilters[0].kind, 'eq')
  await dialogs(projectPath, output)
  const started = performance.now()
  await button('Katmanları MP4 hazırla').click()
  await button('Proje MP4 dosyasını kaydet').click({ timeout: 120000 })
  await page.getByText('Kaydedildi Studio.mp4', { exact: true }).waitFor()
  const exportMs = Math.round(performance.now() - started)
  const info = JSON.parse(execFileSync(process.env.VIRALCUT_FFPROBE ?? 'ffprobe',
    ['-v', 'error', '-show_streams', '-of', 'json', output], { windowsHide: true }))
  const [video, sound] = info.streams
  assert.deepEqual([video.codec_name, video.width, video.height, +video.nb_frames, sound.codec_name], ['h264', 1280, 720, 120, 'aac'])
  const driftMs = 1000 * Math.abs(+video.duration - +sound.duration)
  assert.ok(driftMs < 40)
  await quit()
  await start()
  await dialogs(projectPath, output)
  await button('Proje aç').click()
  await clip('video').click()
  await studio('Renk Stüdyosu').locator('summary').first().click()
  assert.equal(await page.getByRole('spinbutton', { name: 'Pozlama (EV)' }).inputValue(), '0.35')
  assert.deepEqual(errors, [])
  console.log(JSON.stringify({ exportMs, driftMs, video: [video.width, video.height], frames: +video.nb_frames }))
  await quit()
} finally {
  await app?.close().catch(() => {})
  await rm(folder, { recursive: true, force: true, maxRetries: 5 })
}
