import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { scopes } from './video-scopes'
import { frameCode } from './layer-model'

export function VideoScopes({ video, frame, fps, tr, proxy }: {
  video: RefObject<HTMLVideoElement | null>; frame: number; fps: number; tr: boolean; proxy: boolean
}) {
  const histogram = useRef<HTMLCanvasElement>(null)
  const waveform = useRef<HTMLCanvasElement>(null)
  const vector = useRef<HTMLCanvasElement>(null)
  const scratch = useRef<HTMLCanvasElement>(null)
  const panel = useRef<HTMLDetailsElement>(null)
  const measure = useRef(() => {
    if (!panel.current?.open) return
    const player = video.current, sample = scratch.current
    const context = sample?.getContext('2d', { willReadFrequently: true })
    if (!player || player.readyState < 2 || !context || !sample) return
    const { width, height } = sample
    context.drawImage(player, 0, 0, width, height)
    const data = scopes(context.getImageData(0, 0, width, height).data, width, height)
    const hist = histogram.current?.getContext('2d')
    if (hist) {
      hist.clearRect(0, 0, width, 64)
      const scale = Math.max(1, ...data.bins.flatMap(row => [...row]))
      for (const [i, color] of ['#ecf0ee', '#ff8585', '#82e793', '#82b9ff'].entries()) {
        hist.beginPath(); hist.strokeStyle = color
        data.bins[i].forEach((value, x) => hist.lineTo(x * (width - 1) / 63, 63 - value / scale * 63))
        hist.stroke()
      }
    }
    for (const [surface, values, cols] of [[waveform.current, data.waveform, width], [vector.current, data.vectors, 64]] as const) {
      const graph = surface?.getContext('2d')
      if (!graph) continue
      graph.clearRect(0, 0, cols, 64)
      values.forEach((value, i) => {
        if (!value) return
        graph.fillStyle = 'rgba(164, 247, 149, ' + Math.min(1, .24 + Math.log1p(value) / 5) + ')'
        graph.fillRect(i % cols, Math.floor(i / cols), 1, 1)
      })
    }
  }).current
  useEffect(() => {
    const player = video.current
    player?.addEventListener('loadeddata', measure)
    player?.addEventListener('seeked', measure)
    player?.addEventListener('pause', measure)
    measure()
    return () => {
      player?.removeEventListener('loadeddata', measure)
      player?.removeEventListener('seeked', measure)
      player?.removeEventListener('pause', measure)
    }
  }, [measure, video])
  return <details ref={panel} className="studio-scopes" onToggle={event => { if (event.currentTarget.open) measure() }}>
    <summary>{tr ? 'Renk ölçümleri' : 'Video scopes'}</summary>
    <p>{tr ? 'Önizleme karesi' : 'Preview frame'} · {frameCode(frame, fps)}{proxy ? tr ? ' · Proxy: renk farkı olabilir.' : ' · Proxy: color may differ.' : ''}</p>
    <div>
      <canvas ref={histogram} width={160} height={64} aria-label={tr ? 'Luma ve RGB histogramı' : 'Luma and RGB histogram'} />
      <canvas ref={waveform} width={160} height={64} aria-label={tr ? 'Luma dalga biçimi' : 'Luma waveform'} />
      <canvas ref={vector} width={64} height={64} aria-label="Vectorscope" />
    </div><canvas ref={scratch} width={160} height={90} hidden />
  </details>
}
