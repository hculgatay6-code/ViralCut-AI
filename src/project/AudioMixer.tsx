import { useState } from 'react'
import { audioControls } from '../../server/studio-settings.mjs'
import type { AudioFilter, AudioKind } from '../../server/studio-settings.mjs'
import { StudioNumber } from './ColorStudio'
import { duckVolume } from './ducking'
import type { LayerTimeline, TimelineClip, Track } from './layer-model'

const names: Record<AudioKind, [string, string]> = {
  gain: ['Kazanç (dB)', 'Gain (dB)'], eq: ['Ekolayzır', 'Equalizer'], compressor: ['Kompresör', 'Compressor'],
  limiter: ['Sınırlayıcı', 'Limiter'], denoise: ['Gürültü azaltma', 'Noise reduction'],
  highpass: ['Yüksek geçiren', 'High-pass'], lowpass: ['Alçak geçiren', 'Low-pass'], loudness: ['LUFS normalizasyonu', 'LUFS normalization'],
}
const paramsNames: Record<string, [string, string]> = {
  db: ['Kazanç (dB)', 'Gain (dB)'], frequency: ['Frekans (Hz)', 'Frequency (Hz)'], q: ['Q', 'Q'],
  threshold: ['Eşik (dBFS)', 'Threshold (dBFS)'], ratio: ['Oran', 'Ratio'], attack: ['Attack (ms)', 'Attack (ms)'],
  release: ['Release (ms)', 'Release (ms)'], peak: ['Tepe sınırı (dB)', 'Peak limit (dB)'],
  target: ['Hedef (LUFS)', 'Target (LUFS)'], reduction: ['Azaltma (dB)', 'Reduction (dB)'],
}
function effect(kind: AudioKind): AudioFilter {
  return { kind, enabled: true, params: Object.fromEntries(Object.entries(audioControls[kind]).map(([key, range]) => [key, range[2]])) }
}

export function AudioMixer({ timeline, selected, changeTrack, changeClip, changeMaster, tr }: {
  timeline: LayerTimeline; selected?: { track: Track; clip: TimelineClip }; changeTrack: (id: string, patch: Partial<Track>) => void
  changeClip: (clip: TimelineClip) => void; changeMaster: (master?: LayerTimeline['master']) => void; tr: boolean
}) {
  const t = (turkish: string, english: string) => tr ? turkish : english
  const [kind, setKind] = useState<AudioKind>('eq')
  const [duck, setDuck] = useState({ db: -12, attack: .2, release: .5 })
  const [notice, setNotice] = useState('')
  const captions = timeline.tracks.filter(track => track.kind === 'caption' && !track.hidden)
  const tracks = timeline.tracks.filter(track => track.kind === 'audio')
  if (!tracks.length) return null
  const chain = selected?.clip.audioFilters ?? []
  const master = timeline.master ?? { gain: 1, peak: -2 }
  const update = (audioFilters: AudioFilter[]) => selected && changeClip({ ...selected.clip, audioFilters })
  const patch = (index: number, values: Partial<AudioFilter>) => update(chain.map((item, i) => i === index ? { ...item, ...values } : item))
  return <details className="panel studio-grade">
    <summary>{t('Ses Miksajı', 'Audio Mixer')}</summary>
    {tracks.map(row => <fieldset key={row.id} disabled={row.locked}>
      <legend>{row.name}</legend>
      <div className="layer-properties-grid">
        <StudioNumber label={row.name + ' · ' + t('Seviye %', 'Volume %')} value={row.gain * 100} limits={[0, 200]}
          onChange={value => changeTrack(row.id, { gain: value / 100 })} />
        <StudioNumber label={row.name + ' · ' + t('Denge', 'Balance')} value={row.balance ?? 0} limits={[-1, 1]}
          onChange={balance => changeTrack(row.id, { balance })} />
        <label><input type="checkbox" checked={row.muted} onChange={event => changeTrack(row.id, { muted: event.target.checked })} />Mute</label>
        <label><input type="checkbox" checked={row.solo} onChange={event => changeTrack(row.id, { solo: event.target.checked })} />Solo</label>
      </div>
    </fieldset>)}
    <fieldset><legend>Master</legend>
      <div className="layer-properties-grid">
        <StudioNumber label={t('Master seviye %', 'Master volume %')} value={master.gain * 100} limits={[0, 200]}
          onChange={value => changeMaster({ ...master, gain: value / 100 })} />
        <StudioNumber label={t('Master limiter (dBFS)', 'Master limiter (dBFS)')} value={master.peak} limits={[-18, -1]}
          onChange={peak => changeMaster({ ...master, peak })} />
      </div>
      <button type="button" onClick={() => changeMaster(timeline.master ? undefined : master)}>
        {timeline.master ? t('Varsayılan master’a dön', 'Restore default master') : t('Master ölçümünü aç', 'Enable master metering')}</button>
    </fieldset>
    {selected && <fieldset disabled={selected.track.locked}><legend>{t('Klip filtreleri', 'Clip filters')}</legend>
      <label>{t('Filtre', 'Filter')}<select value={kind} onChange={event => setKind(event.target.value as AudioKind)}>
        {(Object.keys(names) as AudioKind[]).map(name => <option key={name} value={name}>{names[name][tr ? 0 : 1]}</option>)}
      </select></label>
      <button type="button" disabled={chain.length >= 12} onClick={() => update([...chain, effect(kind)])}>{t('Filtre ekle', 'Add filter')}</button>
      <button type="button" disabled={chain.length > 8} onClick={() => update([...chain, ...(['highpass', 'denoise', 'compressor', 'limiter'] as const).map(effect)])}>
        {t('Konuşmayı iyileştir', 'Enhance voice')}</button>
      {chain.map((item, index) => <fieldset key={index + ':' + item.kind}>
        <legend>{names[item.kind][tr ? 0 : 1]}</legend>
        <label><input type="checkbox" checked={item.enabled} onChange={event => patch(index, { enabled: event.target.checked })} />{t('Etkin', 'Enabled')}</label>
        <div className="layer-properties-grid">{Object.entries(audioControls[item.kind]).map(([key, [min, max]]) =>
          <StudioNumber key={key} label={paramsNames[key][tr ? 0 : 1]} value={item.params[key]} limits={[min, max]}
            onChange={value => patch(index, { params: { ...item.params, [key]: value } })} />)}</div>
        <div className="studio-actions">{[-1, 1].map(step => <button type="button" key={step} disabled={!chain[index + step]} onClick={() => {
          const next = [...chain]; [next[index], next[index + step]] = [next[index + step], next[index]]; update(next)
        }}>{step < 0 ? t('Yukarı', 'Move up') : t('Aşağı', 'Move down')}</button>)}
        <button type="button" onClick={() => update(chain.filter((_, i) => i !== index))}>{t('Filtreyi çıkar', 'Remove filter')}</button></div>
      </fieldset>)}
      <fieldset><legend>{t('Konuşmada müziği kıs', 'Duck music under speech')}</legend>
        <p>{t('Altyazı katmanındaki konuşma aralıkları seçili ses klibine kazanç anahtar kareleri olarak uygulanır.',
          'Caption speech ranges become editable volume keyframes on the selected audio clip.')}</p>
        <StudioNumber label={t('Azaltma (dB)', 'Reduction (dB)')} value={duck.db} limits={[-30, -2]} onChange={db => setDuck({ ...duck, db })} />
        <StudioNumber label="Attack (s)" value={duck.attack} limits={[.05, 2]} onChange={attack => setDuck({ ...duck, attack })} />
        <StudioNumber label="Release (s)" value={duck.release} limits={[.05, 3]} onChange={release => setDuck({ ...duck, release })} />
        <button type="button" disabled={!captions.some(row => row.clips.length)} onClick={() => {
          const points = duckVolume(selected.clip, captions.flatMap(row => row.clips), timeline.fps, duck)
          if (points) changeClip({ ...selected.clip, animation: { ...selected.clip.animation, volume: points } })
          setNotice(points ? t('Kazanç anahtar kareleri uygulandı.', 'Volume keyframes applied.') :
            t('Konuşma örtüşmüyor veya anahtar kare sınırı aşıldı.', 'Speech does not overlap or the keyframe limit was exceeded.'))
        }}>{selected.clip.animation?.volume ? t('Kazanç anahtar karelerini değiştir', 'Replace volume keyframes') : t('Ducking uygula', 'Apply ducking')}</button>
        {notice && <p role="status">{notice}</p>}
      </fieldset>
    </fieldset>}
  </details>
}
