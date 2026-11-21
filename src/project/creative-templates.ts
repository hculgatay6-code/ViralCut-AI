import { defaultGraphic, templateDocument } from '../../server/creative-document.mjs'
import type { Graphic, Template } from '../../server/creative-document.mjs'
import type { Animation } from '../../server/keyframes.mjs'
import { addLayerClips, emptyTrack } from './layer-model.ts'
import type { LayerTimeline } from './layer-model'
import { motionPresets, presetAnimation } from './motion-presets.ts'

export const titleMotions = [
  ['Fade in', 'Belirerek açıl'], ['Fade out', 'Solup kapan'], ['Slide right', 'Sağa kayarak gir'],
  ['Slide out', 'Sağa kayarak çık'], ['Pop', 'Belirip büyü'], ['Scale up', 'Ölçeği büyüt'],
  ['Scale down', 'Ölçeği küçült'], ['Text reveal', 'Daktilo / açığa çıkar'], ['Bounce', 'Zıpla'],
  ['Smooth zoom', 'Yumuşak yakınlaş'], ['Lower third', 'Alt bant girişi'], ['Cinematic', 'Sinematik giriş'],
] as const
export type TitleMotion = typeof titleMotions[number][0]

export function titleAnimation(name: TitleMotion, graphic: Graphic, length: number, frames: number): Animation {
  const span = Math.max(1, Math.min(length - 1, frames))
  const actual = name === 'Lower third' ? 'Slide right' : name === 'Cinematic' ? 'Fade in' : name
  const extra = actual === 'Slide out' ? { parameter: 'x', values: [0, .30], offset: true, curve: 'ease-in' }
    : actual === 'Scale up' ? { parameter: 'scale', values: [.65, 1], curve: 'ease-out' }
      : actual === 'Scale down' ? { parameter: 'scale', values: [1, .65], curve: 'ease-in' } : undefined
  const preset = motionPresets.find(item => item.en === actual) ?? (extra ? { ...extra, en: '', tr: '' } as Parameters<typeof presetAnimation>[0] : undefined)
  if (!preset || length <= 1) return {}
  const key = preset.parameter
  const base = key === 'x' || key === 'y' || key === 'opacity' || key === 'rotation' ? graphic[key] : 1
  const last = actual === 'Fade out' || actual === 'Slide out' || actual === 'Scale down'
  const animation = presetAnimation(preset, base, last ? length - 1 - span : 0, span, 1)
  if (name === 'Cinematic') animation.scale = [{ frame: 0, value: .94, curve: 'ease-in-out' },
    { frame: length - 1, value: 1.06, curve: 'linear' }]
  return animation
}

const catalog = [
  ['YouTube Açılış', 'YouTube Intro', 'landscape', 'Cinematic', '#bfecaa', .28, 'rounded'],
  ['YouTube Kapanış', 'YouTube Outro', 'landscape', 'Fade out', '#c4d4ff', .79, 'block'],
  ['YouTube Shorts', 'YouTube Shorts', 'vertical', 'Pop', '#f5dc8e', .22, 'rounded'],
  ['TikTok', 'TikTok', 'vertical', 'Bounce', '#99e5ec', .24, 'callout'],
  ['Instagram Reels', 'Instagram Reels', 'vertical', 'Text reveal', '#ebc0e8', .22, 'rounded'],
  ['Oyun Öne Çıkanlar', 'Gaming Highlights', 'landscape', 'Slide right', '#f0b292', .24, 'arrow'],
  ['Podcast Klipleri', 'Podcast Clips', 'square', 'Lower third', '#ade6ba', .76, 'rectangle'],
  ['Sinematik Başlıklar', 'Cinematic Titles', 'landscape', 'Cinematic', '#eee1c2', .50, 'frame'],
  ['Ürün Tanıtımı', 'Product Showcase', 'vertical', 'Scale up', '#f1b582', .72, 'callout'],
  ['Alt Bantlar', 'Lower Thirds', 'landscape', 'Lower third', '#b9dfbf', .76, 'rounded'],
] as const

export function creativeCatalog(tr: boolean): Template[] {
  return catalog.map(([turkish, english, aspect, motion, color, y, kind]) => {
    const name = tr ? turkish : english, length = 120
    const title = { ...defaultGraphic, color, y, size: aspect === 'vertical' ? 40 : 62, spacing: motion === 'Cinematic' ? 4 : 0 }
    const backing: Graphic = { ...title, kind, color: '#182623', opacity: .88, width: aspect === 'vertical' ? .76 : .63, height: .16 }
    return { version: 1, name, fps: 30, aspect, layers: [
      { at: 0, length, text: tr ? 'Grafik' : 'Graphic', graphic: backing,
        animation: titleAnimation(motion === 'Text reveal' ? 'Fade in' : motion, backing, length, 22) },
      { at: 0, length, text: name, graphic: title, animation: titleAnimation(motion, title, length, 22) },
    ] }
  })
}

export function addCreativeTemplate(timeline: LayerTimeline, value: Template, frame: number) {
  let template
  try { template = templateDocument(value) } catch { return null }
  if (timeline.tracks.length + template.layers.length > 24) return null
  const fpsRatio = timeline.fps / template.fps
  const entries = template.layers.map((layer, index) => {
    const length = Math.max(1, Math.round(layer.length * fpsRatio))
    const animation = Object.fromEntries(Object.entries(layer.animation ?? {}).map(([key, points]) => [key,
      [...new Map(points.map(point => {
        const at = Math.min(length - 1, Math.round(point.frame * fpsRatio))
        return [at, { ...point, frame: at }]
      })).values()],
    ])) as Animation
    return { track: emptyTrack('text', (template.name.slice(0, 54) + ' ' + (index + 1))),
      clip: { id: crypto.randomUUID(), at: frame + Math.round(layer.at * fpsRatio), length,
        text: layer.text, graphic: layer.graphic, ...(Object.keys(animation).length ? { animation } : {}) } }
  })
  return addLayerClips({ ...timeline, tracks: [...timeline.tracks, ...entries.map(row => row.track)] }, entries)
}

export function exportCreativeTemplate(timeline: LayerTimeline, aspect: Template['aspect'], name: string) {
  const clips = timeline.tracks.filter(track => track.kind === 'text' && !track.hidden).flatMap(track => track.clips.filter(clip => clip.graphic))
  const base = Math.min(...clips.map(clip => clip.at))
  return templateDocument({ version: 1, name, fps: timeline.fps, aspect, layers: clips.map(clip => ({
    at: clip.at - base, length: clip.length, graphic: clip.graphic, text: clip.text, ...(clip.animation ? { animation: clip.animation } : {}),
  })) })
}
