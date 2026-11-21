import { useMemo, useState } from 'react'
import { defaultGraphic, defaultMask, shapes, templateBytes, templateDocument, titleText } from '../../server/creative-document.mjs'
import type { Graphic, Mask, Template } from '../../server/creative-document.mjs'
import { StudioNumber } from './ColorStudio'
import { creativeCatalog, exportCreativeTemplate, titleAnimation, titleMotions } from './creative-templates'
import type { TitleMotion } from './creative-templates'
import type { LayerTimeline, TimelineClip, TrackKind } from './layer-model'

type Selected = { clip: TimelineClip; kind: TrackKind; locked: boolean }
export function CreativeStudio({ tr, timeline, aspect, selected, at, insert, adjust }: {
  tr: boolean; timeline: LayerTimeline; aspect: Template['aspect']; selected?: Selected; at: number
  insert: (value: Template) => boolean; adjust: (clip: TimelineClip) => boolean
}) {
  const t = (turkish: string, english: string) => tr ? turkish : english
  const catalog = useMemo(() => creativeCatalog(tr), [tr])
  const [imported, setImported] = useState<Template>()
  const [index, setIndex] = useState(0)
  const [newKind, setNewKind] = useState<Graphic['kind']>('title')
  const [newText, setNewText] = useState('')
  const [newLength, setNewLength] = useState(3)
  const [name, setName] = useState('')
  const [status, setStatus] = useState('')
  const [motion, setMotion] = useState<TitleMotion>('Pop')
  const [speed, setSpeed] = useState(.65)
  const fps = timeline.fps
  const template = index === catalog.length ? imported : catalog[index]
  const labels = tr ? ['Dikdörtgen','Daire','Çizgi','Ok','Yuvarlak kutu','Arka plan bloğu','Konuşma balonu','Vurgu çerçevesi','İşaret etiketi']
    : ['Rectangle','Circle','Line','Arrow','Rounded box','Background block','Speech bubble','Outline frame','Callout']
  const graphic = selected?.kind === 'text' ? selected.clip.graphic : undefined
  const editing = selected?.kind === 'text' ? selected : undefined
  const currentMask = selected?.kind === 'video' ? selected.clip.mask : undefined
  function insertChecked(value: Template) {
    setStatus(insert(value) ? t('Katmanlar imlece eklendi.', 'Layers added at the playhead.')
      : t('Şablon eklenemedi. Katman ve süre sınırlarını kontrol et.', 'Unable to add the template. Check the track and duration limits.'))
  }
  const patch = (values: Partial<Graphic>) => editing && adjust({ ...editing.clip, graphic: { ...defaultGraphic, ...graphic, ...values } })
  const maskPatch = (values?: Partial<Mask>) => selected?.kind === 'video' && adjust({ ...selected.clip,
    mask: values ? { ...defaultMask, ...currentMask, ...values } : undefined })
  return <details className="panel studio-grade">
    <summary>{t('Yaratıcı Stüdyo', 'Creative Studio')}</summary>
    <fieldset>
      <legend>{t('Başlık ve şekil', 'Title and shape')}</legend>
      <label>{t('Tür', 'Type')}<select value={newKind} onChange={event => setNewKind(event.target.value as Graphic['kind'])}>
        <option value="title">{t('Başlık', 'Title')}</option>{shapes.map((kind, i) => <option key={kind} value={kind}>{labels[i]}</option>)}
      </select></label>
      {newKind === 'title' && <label>{t('Başlık metni', 'Title text')}<textarea maxLength={500} value={newText} onChange={event => setNewText(event.target.value)} /></label>}
      <StudioNumber label={t('Grafik süresi (sn)', 'Graphic duration (s)')} value={newLength} limits={[.2, 30]} onChange={setNewLength} />
      <button type="button" disabled={newKind === 'title' && !titleText(newText)} onClick={() => insertChecked({
        version: 1, fps, aspect, name: newKind === 'title' ? t('Başlık', 'Title') : labels[shapes.indexOf(newKind)],
        layers: [{ at: 0, length: Math.round(newLength * fps), graphic: { ...defaultGraphic, kind: newKind },
          text: newKind === 'title' ? newText : labels[shapes.indexOf(newKind)] }],
      })}>{t('Grafiği imlece ekle', 'Add graphic at playhead')}</button>
    </fieldset>
    {editing && <fieldset disabled={editing.locked}><legend>{t('Başlık ve grafik ayarları', 'Title and graphics inspector')}</legend>
      {!graphic && <button type="button" onClick={() => {
        if (titleText(editing.clip.text)) patch({})
      }}>{t('Başlık biçimlendirmesini aç', 'Enable title styling')}</button>}
      {graphic && <>
        <div className="layer-properties-grid">
          {([
            ['x','X','X',.02,.98], ['y','Y','Y',.02,.98], ['rotation','Döndürme','Rotation',-360,360], ['opacity','Opaklık','Opacity',0,1],
            ...(graphic.kind === 'title' ? [
              ['size','Boyut','Size',18,130], ['outline','Kontur','Outline',0,10], ['shadow','Gölge','Shadow',0,8],
              ['spacing','Harf aralığı','Letter spacing',-2,12], ['lineSpacing','Satır aralığı','Line spacing',1,2],
            ] : [['width','Genişlik','Width',.02,1], ['height','Yükseklik','Height',.01,1]]),
          ] as [keyof Graphic,string,string,number,number][]).map(([key, turkish, english, min, max]) =>
            <StudioNumber key={key} label={t(turkish, english)} value={Number(graphic[key])} limits={[min,max]} onChange={value => patch({ [key]: value })} />)}
        </div>
        <label>{t('Grafik rengi', 'Graphic color')}<input type="color" value={graphic.color} onChange={event => patch({ color: event.target.value })} /></label>
        {graphic.kind === 'title' && <>
          <label>{t('Yazı tipi', 'Font')}<select value={graphic.font} onChange={event => patch({ font: event.target.value as Graphic['font'] })}>
            <option value="segoe">Segoe UI</option><option value="arial">Arial</option><option value="verdana">Verdana</option></select></label>
          <label>{t('Hizalama', 'Alignment')}<select value={graphic.align} onChange={event => patch({ align: event.target.value as Graphic['align'] })}>
            <option value="left">{t('Sol', 'Left')}</option><option value="center">{t('Orta', 'Center')}</option><option value="right">{t('Sağ', 'Right')}</option></select></label>
          <label>{t('Kontur rengi', 'Outline color')}<input type="color" value={graphic.outlineColor} onChange={event => patch({ outlineColor: event.target.value })} /></label>
          <label>{t('Arka plan rengi', 'Background color')}<input type="color" value={graphic.background} onChange={event => patch({ background: event.target.value })} /></label>
          <label><input type="checkbox" checked={graphic.boxed} onChange={event => patch({ boxed: event.target.checked })} />{t('Arka plan kutusu', 'Background box')}</label>
        </>}
        <label>{t('Başlık hareketi', 'Title motion')}<select value={motion} onChange={event => setMotion(event.target.value as TitleMotion)}>
          {titleMotions.map(([english, turkish]) => <option key={english} value={english}>{t(turkish, english)}</option>)}</select></label>
        <StudioNumber label={t('Hareket süresi (sn)', 'Motion duration (s)')} value={speed} limits={[.1, 10]} onChange={setSpeed} />
        <button type="button" disabled={editing.clip.length < 2} onClick={() => adjust({ ...editing.clip,
          animation: { ...editing.clip.animation, ...titleAnimation(motion, graphic, editing.clip.length, Math.round(speed * fps)) },
        })}>{t('Başlık hareketini uygula', 'Apply title motion')}</button>
      </>}
    </fieldset>}
    {selected?.kind === 'video' && <fieldset disabled={selected.locked}><legend>{t('Maske', 'Mask')}</legend>
      <label>{t('Maske biçimi', 'Mask shape')}<select value={currentMask?.kind ?? 'none'} onChange={event => {
        const kind = event.target.value
        maskPatch(kind === 'none' ? undefined : { kind: kind as Mask['kind'] })
      }}><option value="none">{t('Kapalı', 'Off')}</option><option value="rectangle">{t('Dikdörtgen', 'Rectangle')}</option>
        <option value="ellipse">{t('Elips', 'Ellipse')}</option></select></label>
      {currentMask && <>
        <div className="layer-properties-grid">{([
          ['x','X','X',0,1],['y','Y','Y',0,1],['width','Genişlik','Width',.05,1],['height','Yükseklik','Height',.05,1],['feather','Yumuşatma','Feather',0,.35],
        ] as ['x'|'y'|'width'|'height'|'feather',string,string,number,number][]).map(([key, turkish, english, min, max]) =>
          <StudioNumber key={key} label={t(turkish, english)} value={currentMask[key]} limits={[min,max]} onChange={value => maskPatch({ [key]: value })} />)}</div>
        <button type="button" disabled={at < selected.clip.at || at >= selected.clip.at + selected.clip.length} onClick={() => {
          const frame = at - selected.clip.at
          const animation: Mask['animation'] = {}
          for (const axis of ['x', 'y'] as const) {
            const keys = currentMask.animation?.[axis] ?? []
            if (keys.length >= 128 && !keys.some(key => key.frame === frame)) return
            animation[axis] = [...keys.filter(key => key.frame !== frame),
              { frame, value: currentMask[axis], curve: 'ease-in-out' as const }].sort((a, b) => a.frame - b.frame)
          }
          maskPatch({ animation })
        }}>{t('Maske konumu anahtar karesi ekle', 'Add mask position keyframe')}</button>
        {currentMask.animation && <button type="button" onClick={() => maskPatch({ animation: undefined })}>
          {t('Maske anahtar karelerini kaldır', 'Clear mask keyframes')}</button>}
      </>}
    </fieldset>}
    <fieldset><legend>{t('Şablon kütüphanesi', 'Template library')}</legend>
      <label>{t('Yaratıcı şablon', 'Creative template')}<select value={index} onChange={event => setIndex(Number(event.target.value))}>
        {catalog.map((row, i) => <option key={row.name} value={i}>{row.name}</option>)}
        {imported && <option value={catalog.length}>{imported.name}</option>}
      </select></label>
      <button type="button" disabled={!template} onClick={() => template && insertChecked(template)}>{t('Şablonu imlece uygula', 'Apply template at playhead')}</button>
      <label>{t('JSON şablonu içe aktar', 'Import JSON template')}<input type="file" accept=".json" onChange={async event => {
        const file = event.currentTarget.files?.[0]
        event.currentTarget.value = ''
        if (!file) return
        try {
          if (file.size > templateBytes || !file.name.toLowerCase().endsWith('.json')) throw Error('badTemplate')
          setImported(templateDocument(JSON.parse(await file.text())))
          setIndex(catalog.length)
          setStatus(t('Şablon doğrulandı.', 'Template validated.'))
        } catch { setStatus(t('Şablon geçersiz veya boyut sınırını aşıyor.', 'Invalid template or file size exceeded.')) }
      }} /></label>
      <label>{t('Şablon adı', 'Template name')}<input maxLength={70} value={name} onChange={event => setName(event.target.value)} /></label>
      <button type="button" disabled={!name.trim() || !timeline.tracks.some(row => row.clips.some(clip => clip.graphic))} onClick={async () => {
        try {
          const value = exportCreativeTemplate(timeline, aspect, name.trim())
          const result = await window.viralCutDesktop?.projects.exportCreative(value)
          if (result?.saved) setStatus(t('Şablon kaydedildi.', 'Template saved.'))
          else if (!result?.cancelled) throw Error('badTemplate')
        } catch { setStatus(t('En fazla 8 grafik ve 30 saniye dışa aktarılabilir.', 'Export supports up to 8 graphics within 30 seconds.')) }
      }}>{t('Grafikleri JSON olarak kaydet', 'Save graphics as JSON')}</button>
    </fieldset>
    {status && <p role="status">{status}</p>}
  </details>
}
