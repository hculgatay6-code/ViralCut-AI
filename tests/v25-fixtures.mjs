import { defaultAppearance } from '../src/subtitles/model.ts'
import { defaultProfile } from '../src/project/model.ts'

export function newProject(source, tracks) {
  return { version: 4, media: [source], clips: [], timeline: { fps: 30, tracks },
    appearance: defaultAppearance, profile: { ...defaultProfile, resolution: 720 }, burn: true, encoder: 'cpu' }
}

export function timeWindow(pcm) {
  let squares = 0
  for (let i = 0; i < pcm.length; i += 4) squares += pcm.readFloatLE(i) ** 2
  return Math.sqrt(squares / (pcm.length / 4))
}

export function expected(pcm) {
  let peak = 0
  for (let i = 0; i < pcm.length; i += 4) peak = Math.max(peak, Math.abs(pcm.readFloatLE(i)))
  return peak
}
