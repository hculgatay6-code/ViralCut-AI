import { effectDocument, transitionDocument } from './effect-document.mjs'
import { keyframeDocument, keyframeLimits } from './keyframes.mjs'
import { validateEdit } from './shorts.mjs'
import { validateEffects } from './effects.mjs'
import { audioChainDocument, gradeDocument } from './studio-settings.mjs'
import { creativeDocument, maskDocument, titleText } from './creative-document.mjs'

const kinds = ['video', 'audio', 'caption', 'text']
const frameRates = [24, 25, 30, 50, 60]
const idPattern = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i
const between = (number, min, max) => Number.isFinite(number) && number >= min && number <= max

export const layerLimits = Object.freeze({ tracks: 24, clips: 500, video: 5, audio: 8, seconds: 86400 })

function requireValid(condition) {
  if (!condition) throw Error('badTimeline')
}

export function timelineDocument(value, hasMedia) {
  requireValid(value && frameRates.includes(value.fps) && Array.isArray(value.tracks) &&
    value.tracks.length <= layerLimits.tracks)
  const max = value.fps * layerLimits.seconds
  const ids = new Set()
  let count = 0
  let keyframes = 0
  let lutSamples = 0
  function identifier(id) {
    requireValid(typeof id === 'string' && idPattern.test(id) && !ids.has(id))
    ids.add(id)
    return id
  }
  const tracks = value.tracks.map(track => {
    requireValid(track && kinds.includes(track.kind) && typeof track.name === 'string' &&
      track.name.trim() && track.name.length <= 60 && Array.isArray(track.clips))
    count += track.clips.length
    requireValid(count <= layerLimits.clips)
    const id = identifier(track.id)
    const { kind, name, locked, hidden, muted, solo, gain } = track
    requireValid([locked, hidden, muted, solo].every(flag => typeof flag === 'boolean') && between(gain, 0, 2))
    const clips = track.clips.map(clip => {
      requireValid(clip && [clip.at, clip.length].every(Number.isSafeInteger) &&
        clip.at >= 0 && clip.length >= 1 && clip.at + clip.length <= max)
      const animation = keyframeDocument(clip.animation, kind, clip.length)
      for (const points of Object.values(animation ?? {})) keyframes += points.length
      requireValid(keyframes <= keyframeLimits.project)
      const effects = effectDocument(clip.effects, clip.length)
      const transition = transitionDocument(clip.incoming, clip.length, value.fps)
      requireValid(kind === 'video' || (!effects?.length && !transition))
      for (const effect of effects ?? []) keyframes += effect.keys?.length ?? 0
      requireValid(keyframes <= keyframeLimits.project)
      const base = { ...(effects?.length ? {effects} : {}), ...(transition ? {incoming:transition} : {}), id: identifier(clip.id), at: clip.at, length: clip.length, ...(animation ? { animation } : {}) }
      if (kind === 'caption' || kind === 'text') {
        requireValid(typeof clip.text === 'string' && clip.text.trim() && clip.text.length <= 500)
        const words = clip.words
        let previous = 0
        const valid = kind === 'caption' && Array.isArray(words) && words.length > 0 && words.length <= 120 &&
          words.every(word => {
            if (!word || !between(word.start, previous, clip.length / value.fps) || !between(word.end, word.start, clip.length / value.fps) ||
                word.start === word.end || typeof word.text !== 'string' || !word.text || word.text.length > 160) return false
            previous = word.end
            return true
          }) && words.map(word => word.text).join('') === clip.text
        const graphic = kind === 'text' ? creativeDocument(clip.graphic) : undefined
        requireValid(!graphic || titleText(clip.text))
        return { ...base, text: clip.text, ...(graphic ? { graphic } : {}),
          ...(valid ? { words: words.map(({ start, end, text }) => ({ start, end, text })) } : {}) }
      }
      requireValid(typeof clip.mediaId === 'string' && hasMedia(clip.mediaId, kind) &&
        Number.isSafeInteger(clip.inFrame) && clip.inFrame >= 0 && clip.inFrame + clip.length <= max)
      const source = { ...base, mediaId: clip.mediaId, inFrame: clip.inFrame }
      if (kind === 'audio') {
        const treatment = validateEffects(clip.audioTreatment)
        const audioFilters = audioChainDocument(clip.audioFilters)
        if (audioFilters?.length) source.audioFilters = audioFilters
        if (treatment) {
          const { noise, voice, normalize, fadeIn, fadeOut } = treatment
          source.audioTreatment = { noise, voice, normalize, fadeIn, fadeOut }
        }
        return source
      }
      let reframe
      if (clip.reframe !== undefined) {
        const { mode: _mode, ...crop } = validateEdit({ frame: { ...clip.reframe, mode: 'vertical' } }).frame
        reframe = crop
      }
      requireValid(between(clip.x, 0, 1) && between(clip.y, 0, 1) &&
        between(clip.scale, 0.1, 2) && between(clip.opacity, 0, 1))
      const grade = gradeDocument(clip.grade)
      const mask = maskDocument(clip.mask, clip.length)
      for (const points of Object.values(mask?.animation ?? {})) keyframes += points.length
      requireValid(keyframes <= keyframeLimits.project)
      lutSamples += grade?.lut?.data.length ?? 0
      requireValid(lutSamples <= 430000)
      return { ...source, ...(grade ? { grade } : {}), ...(mask ? { mask } : {}), ...(reframe ? { reframe } : {}), x: clip.x, y: clip.y, scale: clip.scale, opacity: clip.opacity }
    }).sort((a, b) => a.at - b.at)
    requireValid(clips.every((clip, i) => !i || clips[i - 1].at + clips[i - 1].length <= clip.at))
    requireValid(clips.every((clip, i) => !clip.incoming || (i > 0 && clips[i-1].at + clips[i-1].length === clip.at)))
    requireValid(track.balance === undefined || kind === 'audio' && between(track.balance, -1, 1))
    return { id, kind, name, locked, hidden, muted, solo, gain, clips, ...(track.balance ? { balance: track.balance } : {}) }
  })
  const master = value.master
  requireValid(master === undefined || between(master.gain, 0, 2) && between(master.peak, -18, -1))
  return { fps: value.fps, tracks, ...(master ? { master: { gain: master.gain, peak: master.peak } } : {}) }
}

export function remapTimeline(timeline, mediaIds) {
  return {
    ...timeline,
    tracks: timeline.tracks.map(track => ({
      ...track,
      clips: track.clips.map(clip => clip.mediaId ? { ...clip, mediaId: mediaIds.get(clip.mediaId) } : clip),
    })),
  }
}
