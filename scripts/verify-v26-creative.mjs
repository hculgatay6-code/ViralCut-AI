import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron } from 'playwright'

const [executable, screenshots] = process.argv.slice(2)
const root = resolve(import.meta.dirname, '..')
const folder = await mkdtemp(join(tmpdir(), 'viralcut-v26-ui-'))
const source = join(folder, 'Studio source.mp4')
const png = join(folder, 'Mark.png')
const project = join(folder, 'Creative.viralcut')
const template = join(folder, 'Creative.json')
const output = join(folder, 'Creative.mp4')
const profile = join(folder, 'profile')
const ff = (...args) => execFileSync(process.env.VIRALCUT_FFMPEG ?? 'ffmpeg',
  ['-v', 'error', '-nostdin', '-filter_threads', '1', ...args], { windowsHide: true, timeout: 90000 })
ff('-f', 'lavfi', '-i', 'testsrc2=s=640x360:r=30', '-f', 'lavfi', '-i', 'sine=frequency=500',
  '-t', '4', '-threads:v', '2', '-c:v', 'libx264', '-c:a', 'aac', source)
ff('-f', 'lavfi', '-i', 'color=black@0:s=160x90,format=rgba,drawbox=x=48:y=24:w=64:h=42:color=green@1:t=fill:replace=1',
  '-frames:v', '1', '-threads:v', '1', '-update', '1', png)

let app, page
const errors = []
async function start() {
  app = await _electron.launch({
    executablePath: executable || join(root, 'node_modules', 'electron', 'dist', 'electron.exe'),
    args: [...(executable ? [] : [root]), '--user-data-dir=' + profile], timeout: 60000,
    env: executable ? { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^path$|^viralcut_|^electron_run_as_node$/i.test(key))),
      Path: join(process.env.SystemRoot, 'System32') + ';' + process.env.SystemRoot } : process.env,
  })
  page = await app.firstWindow()
  page.on('pageerror', error => errors.push(error.message))
  await page.getByText('v26.0.0', { exact: true }).waitFor()
}
async function dialogs(open, save) {
  await app.evaluate(({ dialog }, paths) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [paths.open] })
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: paths.save })
    dialog.showMessageBox = async () => ({ response: 0 })
  }, { open, save })
}
const button = (name, scope = page) => scope.getByRole('button', { name, exact: true })
async function frame(at) {
  const field = page.getByRole('spinbutton', { name: 'İmleç karesi', exact: true })
  await field.fill(String(at))
  await field.press('Enter')
}
async function quit() {
  const event = app.waitForEvent('close', { timeout: 30000 })
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].close())
  await event
  app = undefined
}

try {
  await start()
  await dialogs(source, project)
  await button('Projeye video ekle').click()
  await page.locator('.sequence-strip button').first().waitFor()
  await button('Profesyonel Editör').click()
  const video = page.locator('.layer-lane[data-kind=video]').getByRole('button', { name: 'Studio source.mp4', exact: true })
  await video.first().click()
  await frame(60)
  await button('Böl').click()
  await video.nth(1).click()
  await page.locator('.studio-tools').getByRole('button', { name: 'Efektler', exact: true }).click()
  const library = page.locator('.effect-library-host')
  await library.getByRole('textbox', { name: 'Efekt ara' }).fill('Işık parlaması')
  await button('+ Işık parlaması', library).click()
  await page.getByRole('combobox', { name: 'Geçiş türü' }).selectOption('blur')
  await page.locator('.studio-tools').getByRole('button', { name: 'Medya', exact: true }).click()
  await dialogs(png, project)
  await frame(0)
  await button('+ Video').click()
  await button('Görsel içe aktar').click()
  await page.locator('.media-row').getByRole('button', { name: 'Mark.png', exact: true }).waitFor()
  await page.locator('.media-row').getByRole('button', { name: 'Mark.png', exact: true }).dragTo(
    page.locator('.layer-lane[data-kind=video]').first(), { targetPosition: { x: 3, y: 12 } })
  const image = page.locator('.layer-lane').getByRole('button', { name: 'Mark.png', exact: true })
  await image.waitFor({ timeout: 12000 })
  const studio = page.locator('details.studio-grade').filter({ has: page.locator('summary').filter({ hasText: 'Yaratıcı Stüdyo' }) })
  await studio.locator('summary').click()
  await studio.getByRole('combobox', { name: 'Yaratıcı şablon', exact: true }).selectOption('9')
  await button('Şablonu imlece uygula', studio).click()
  await page.locator('[data-kind=text] .layer-clip').nth(1).waitFor()
  await studio.getByRole('combobox', { name: 'Başlık hareketi', exact: true }).selectOption('Text reveal')
  await button('Başlık hareketini uygula', studio).click()
  await studio.getByRole('textbox', { name: 'Şablon adı' }).fill('Kurgu şablonu')
  await dialogs(source, template)
  await button('Grafikleri JSON olarak kaydet', studio).click()
  await studio.getByText('Şablon kaydedildi.', { exact: true }).waitFor()
  assert.equal(JSON.parse(await readFile(template, 'utf8')).layers.length, 2)
  await studio.locator('input[type=file]').setInputFiles(template)
  await studio.getByText('Şablon doğrulandı.', { exact: true }).waitFor()
  for (const [width, height] of [[1366, 768], [1920, 1080]]) {
    await app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0].setContentSize(size.width, size.height), { width, height })
    await page.waitForFunction(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    assert.ok(await studio.evaluate(element => element.scrollWidth <= element.clientWidth + 2))
  }
  await dialogs(source, project)
  await button('Projeyi kaydet').click()
  await page.getByText('Kaydedildi Creative.viralcut', { exact: true }).waitFor()
  const document = JSON.parse(await readFile(project, 'utf8'))
  assert.ok(document.media.some(row => row.path.endsWith('Mark.png')))
  assert.equal(document.timeline.tracks[0].clips[1].incoming.id, 'blur')
  assert.equal(document.timeline.tracks[0].clips[1].effects[0].id, 'lightflash')
  assert.equal(document.timeline.tracks.at(-1).clips[0].animation.reveal.at(-1).value, 1)

  const cold = performance.now()
  await button('Buradan 8 sn önizle').click()
  await page.waitForFunction(() => document.querySelector('.layer-monitor video')?.readyState >= 2, undefined, { timeout: 120000 })
  const previewMs = Math.round(performance.now() - cold)
  if (screenshots) {
    await mkdir(screenshots, { recursive: true })
    await page.locator('.layer-monitor video').evaluate(video => { video.currentTime = 1 })
    await page.waitForFunction(() => {
      const video = document.querySelector('.layer-monitor video')
      return video && !video.seeking && video.readyState >= 2
    })
    const shot = await app.evaluate(async ({ BrowserWindow }) => (await BrowserWindow.getAllWindows()[0].capturePage()).toPNG().toString('base64'))
    await writeFile(join(screenshots, 'v26-creative.png'), Buffer.from(shot, 'base64'))
  }
  await button('Kapat', page.locator('.layer-monitor')).click()
  await dialogs(project, output)
  const started = performance.now()
  await button('Katmanları MP4 hazırla').click()
  await button('Proje MP4 dosyasını kaydet').click({ timeout: 180000 })
  await page.getByText('Kaydedildi Creative.mp4', { exact: true }).waitFor()
  const exportMs = Math.round(performance.now() - started)
  const info = JSON.parse(execFileSync(process.env.VIRALCUT_FFPROBE ?? 'ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', output], { windowsHide: true }))
  const [picture, audio] = info.streams
  assert.deepEqual([picture.codec_name, +picture.nb_frames, audio.codec_name], ['h264', 120, 'aac'])
  const driftMs = Math.abs(+picture.duration - +audio.duration) * 1000
  assert.ok(driftMs < 50)
  await quit()
  await start()
  await dialogs(project, output)
  await button('Proje aç').click()
  await page.locator('.layer-lane').getByRole('button', { name: 'Mark.png', exact: true }).waitFor()
  await page.locator('[data-kind=text] .layer-clip').nth(1).waitFor()
  assert.deepEqual(errors, [])
  console.log(JSON.stringify({ previewMs, exportMs, driftMs, width: picture.width, height: picture.height, frames: +picture.nb_frames }))
  await quit()
} finally {
  await app?.close().catch(() => {})
  await rm(folder, { recursive: true, force: true, maxRetries: 5 })
}
