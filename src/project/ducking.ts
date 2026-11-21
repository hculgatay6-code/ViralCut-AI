import type { Keyframe } from '../../server/keyframes.mjs'
import type { TimelineClip } from './layer-model'

export function duckVolume(clip: TimelineClip, speech: Pick<TimelineClip, 'at' | 'length'>[], fps: number,
  settings: { db: number; attack: number; release: number }): Keyframe[] | undefined {
  const { db, attack, release } = settings
  if (clip.length < 2 || ![db, attack, release, fps].every(Number.isFinite) ||
      db < -30 || db > -2 || attack < .05 || attack > 2 || release < .05 || release > 3 || fps <= 0) return
  const down = Math.max(1, Math.round(attack * fps)), up = Math.max(1, Math.round(release * fps))
  const quiet = 10 ** (db / 20)
  const ranges: { start: number; end: number }[] = []
  const end = clip.at + clip.length - 1
  for (const cue of [...speech].sort((a, b) => a.at - b.at)) {
    const stop = cue.at + cue.length
    if (stop + up <= clip.at || cue.at - down >= end) continue
    const prior = ranges.at(-1)
    if (prior && cue.at - down <= prior.end + up) prior.end = Math.max(prior.end, stop)
    else ranges.push({ start: cue.at, end: stop })
  }
  if (!ranges.length) return
  const keys = new Map<number, number>()
  function add(time: number, gain: number) {
    if (time >= clip.at && time <= end) keys.set(time - clip.at, gain)
  }
  function gainAt(frame: number) {
    for (const { start, end } of ranges) {
      if (frame < start - down || frame > end + up) continue
      if (frame < start) return 1 - (1 - quiet) * (frame - start + down) / down
      if (frame > end) return quiet + (1 - quiet) * (frame - end) / up
      return quiet
    }
    return 1
  }
  add(clip.at, gainAt(clip.at))
  for (const { start, end } of ranges) {
    add(start - down, 1); add(start, quiet); add(end, quiet); add(end + up, 1)
  }
  add(end, gainAt(end))
  return keys.size <= 128 ? [...keys].sort(([a], [b]) => a - b)
    .map(([frame, value]) => ({ frame, value, curve: 'linear' })) : undefined
}
