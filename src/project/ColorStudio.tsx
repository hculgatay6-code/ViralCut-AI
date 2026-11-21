import { useEffect, useRef, useState } from 'react'
import type { PointerEvent, RefObject } from 'react'
import { channels, cubeBytes, gradeRanges, parseCube, wheels } from '../../server/studio-settings.mjs'
import type { Grade, GradeControl, Point } from '../../server/studio-settings.mjs'
import { curvePreview } from './curve-preview'

const controls: Record<GradeControl, [string, string]> = {
  exposure: ['Pozlama (EV)', 'Exposure (EV)'], contrast: ['Kontrast', 'Contrast'], brightness: ['Parlaklık', 'Brightness'],
  saturation: ['Doygunluk', 'Saturation'], temperature: ['Sıcaklık', 'Temperature'], tint: ['Renk tonu', 'Tint'],
  highlights: ['Parlak bölgeler', 'Highlights'], shadows: ['Gölgeler', 'Shadows'], whites: ['Beyazlar', 'Whites'], blacks: ['Siyahlar', 'Blacks'],
}
const identity: Point[] = [[0, 0], [1, 1]]
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const rounded = (number: number) => Math.round(number * 1000) / 1000

export function StudioNumber({ label, value, limits, onChange }: {
  label: string; value: number; limits: [number, number]; onChange: (value: number) => void
}) {
  return <label>{label}<input type="number" key={value} min={limits[0]} max={limits[1]} step="any" defaultValue={value}
    onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
    onBlur={event => {
      const input = event.currentTarget
      const next = input.valueAsNumber
      input.value = String(value)
      if (Number.isFinite(next) && next >= limits[0] && next <= limits[1] && next !== value) onChange(next)
    }} /></label>
}

export function ColorStudio({ grade, apply, clipboard, locked, tr }: {
  grade?: Grade; apply: (grade?: Grade) => void; clipboard: RefObject<Grade | null>; locked: boolean; tr: boolean
}) {
  const t = (turkish: string, english: string) => tr ? turkish : english
  const [channel, setChannel] = useState<typeof channels[number]>('master')
  const [point, setPoint] = useState(0)
  const [error, setError] = useState('')
  const [, setCopied] = useState(false)
  const [draft, setDraft] = useState<Point[]>()
  const draggedPoint = useRef<number>(undefined)
  const fileRequest = useRef(0)
  const current = grade ?? {}
  const latest = useRef({ current, apply, locked })
  useEffect(() => { latest.current = { current, apply, locked } }, [current, apply, locked])
  useEffect(() => () => { fileRequest.current++ }, [])
  const points = draft ?? current.curves?.[channel] ?? identity
  const selected = Math.min(point, points.length - 1)
  const update = (patch: Grade) => apply({ ...current, ...patch })
  const setPoints = (value: Point[]) => update({ curves: { ...current.curves, [channel]: value } })
  function position(event: PointerEvent<SVGSVGElement>): Point {
    const box = event.currentTarget.getBoundingClientRect()
    return [rounded(clamp((event.clientX - box.left) / box.width, 0, 1)),
      rounded(clamp(1 - (event.clientY - box.top) / box.height, 0, 1))]
  }
  function move(index: number, [x, y]: Point, source: Point[]): Point[] {
    const left = index === 0 ? 0 : source[index - 1][0] + .006
    const right = index === source.length - 1 ? 1 : source[index + 1][0] - .006
    return source.map((old, i) => i !== index ? old : [index === 0 ? 0 : index === source.length - 1 ? 1 :
      rounded(clamp(x, left, right)), y])
  }
  return <details className="panel studio-grade">
    <summary>{t('Renk Stüdyosu', 'Color Studio')}</summary>
    <fieldset disabled={locked}>
      <div className="layer-tools">
        <label><input type="checkbox" checked={!!current.bypass} onChange={event => update({ bypass: event.target.checked })} />{t('Rengi devre dışı bırak', 'Bypass color grade')}</label>
        <button type="button" disabled={!grade} onClick={() => { clipboard.current = grade ?? null; setCopied(value => !value) }}>{t('Rengi kopyala', 'Copy grade')}</button>
        <button type="button" disabled={!clipboard.current} onClick={() => apply(clipboard.current ?? undefined)}>{t('Rengi yapıştır', 'Paste grade')}</button>
        <button type="button" disabled={!grade} onClick={() => apply()}>{t('Rengi sıfırla', 'Reset grade')}</button>
      </div>
      <div className="layer-properties-grid">{(Object.keys(gradeRanges) as GradeControl[]).map(key =>
        <StudioNumber key={key} label={controls[key][tr ? 0 : 1]} value={current[key] ?? 0} limits={gradeRanges[key]}
          onChange={value => update({ [key]: value })} />)}</div>
      <details><summary>{t('Renk tekerlekleri', 'Color wheels')}</summary>
        {wheels.map((wheel, index) => {
          const name = tr ? ['Lift · Gölgeler', 'Gamma · Orta tonlar', 'Gain · Parlak bölgeler'][index] : ['Lift · Shadows', 'Gamma · Midtones', 'Gain · Highlights'][index]
          const values = current[wheel] ?? [0, 0, 0]
          const wheelValue = (event: PointerEvent<HTMLButtonElement>) => {
            const box = event.currentTarget.getBoundingClientRect()
            const x = (event.clientX - box.left) / box.width * 2 - 1
            const y = 1 - (event.clientY - box.top) / box.height * 2
            const radius = Math.min(.35, Math.hypot(x, y) * .35)
            const angle = Math.atan2(y, x)
            update({ [wheel]: [0, 1, 2].map(axis => rounded(radius * Math.cos(angle - axis * 2 * Math.PI / 3))) })
          }
          return <fieldset key={wheel}><legend>{name}</legend>
            <button type="button" className="studio-wheel" aria-label={name} disabled={locked}
              onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
              onPointerUp={wheelValue} onKeyDown={event => {
                if (event.key === 'Delete' || event.key === 'Home') update({ [wheel]: [0, 0, 0] })
              }}><span style={{ left: (50 + (values[0] - (values[1] + values[2]) / 2) * 80) + '%',
                top: (50 - (values[1] - values[2]) * 69) + '%' }} /></button>
            <div className="layer-properties-grid">{['R', 'G', 'B'].map((color, i) => <StudioNumber key={color} label={name + ' · ' + color}
              limits={[-.35, .35]} value={values[i]} onChange={value => update({ [wheel]: values.map((old, j) => i === j ? value : old) })} />)}</div>
          </fieldset>
        })}
      </details>
      <details><summary>{t('RGB eğrileri', 'RGB curves')}</summary>
        <label>{t('Kanal', 'Channel')}<select value={channel} onChange={event => { setChannel(event.target.value as typeof channel); setPoint(0) }}>
          {channels.map(name => <option key={name}>{name}</option>)}</select></label>
        <svg className="studio-curve" viewBox="0 0 100 100" role="img" aria-label={t('RGB eğrisi', 'RGB curve')}
          onPointerDown={event => {
            if (locked) return
            const [x, y] = position(event)
            const nearest = points.findIndex(([px, py]) => Math.hypot(x - px, y - py) < .07)
            if (nearest < 0) {
              if (points.length >= 12 || points.some(([px]) => Math.abs(px - x) < .006)) return
              const next = [...points, [x, y] as Point].sort(([a], [b]) => a - b)
              draggedPoint.current = next.findIndex(([px]) => px === x); setDraft(next)
            } else { draggedPoint.current = nearest; setDraft(points) }
            setPoint(draggedPoint.current)
            event.currentTarget.setPointerCapture(event.pointerId)
          }} onPointerMove={event => {
            if (draggedPoint.current === undefined) return
            const index = draggedPoint.current, next = position(event)
            setDraft(value => move(index, next, value ?? points))
          }} onPointerUp={() => {
            if (draft && draggedPoint.current !== undefined) setPoints(draft)
            draggedPoint.current = undefined; setDraft(undefined)
          }} onPointerCancel={() => { draggedPoint.current = undefined; setDraft(undefined) }}>
          <polyline fill="none" stroke="currentColor" points={curvePreview(points).map(([x, y]) => `${100*x},${100-100*y}`).join(' ')} />
          {points.map(([x, y], index) => <circle key={index} cx={100*x} cy={100-100*y} r={index === selected ? 3 : 2} fill="currentColor" />)}
        </svg>
        <label>{t('Nokta', 'Point')}<select value={selected} onChange={event => setPoint(Number(event.target.value))}>
          {points.map((_, i) => <option key={i} value={i}>{i + 1}</option>)}</select></label>
        <div className="layer-properties-grid">
          <StudioNumber label="X" value={points[selected][0]} limits={[0, 1]} onChange={value => setPoints(move(selected, [value, points[selected][1]], points))} />
          <StudioNumber label="Y" value={points[selected][1]} limits={[0, 1]} onChange={value => setPoints(move(selected, [points[selected][0], value], points))} />
        </div>
        <div className="studio-actions"><button type="button" disabled={points.length >= 12} onClick={() => {
          const gaps = points.slice(1).map(([x], i) => ({ index: i, size: x - points[i][0] }))
          const { index, size } = gaps.reduce((largest, gap) => gap.size > largest.size ? gap : largest)
          if (size < .012) return
          const [x, y] = points[index], [, rightY] = points[index + 1]
          const next = [...points]; next.splice(index + 1, 0, [rounded(x + size / 2), rounded((y + rightY) / 2)])
          setPoints(next); setPoint(index + 1)
        }}>{t('Nokta ekle', 'Add point')}</button>
        <button type="button" disabled={selected === 0 || selected === points.length - 1}
          onClick={() => { setPoints(points.filter((_, i) => selected !== i)); setPoint(selected - 1) }}>{t('Noktayı sil', 'Delete point')}</button>
        <button type="button" onClick={() => { setPoints(identity); setPoint(0) }}>{t('Eğriyi sıfırla', 'Reset curve')}</button></div>
      </details>
      <details><summary>{t('3B LUT', '3D LUT')}</summary>
        <label>{t('Cube dosyası aç', 'Open cube file')}<input type="file" accept=".cube" onChange={async event => {
          const input = event.currentTarget, file = input.files?.[0]
          input.value = ''; setError('')
          if (!file) return
          const request = ++fileRequest.current
          try {
            if (!file.name.toLowerCase().endsWith('.cube') || file.size > cubeBytes) throw Error('LUT')
            const lut = parseCube(await file.text())
            if (request === fileRequest.current && !latest.current.locked) latest.current.apply({ ...latest.current.current, lut })
          } catch {
            if (request === fileRequest.current) setError(t('Geçersiz LUT. 2–33 boyutunda ve 0–1 değerli 3B .cube kullan.', 'Invalid LUT. Use a 2–33 size 3D .cube with 0–1 values.'))
          }
        }} /></label>
        {current.lut && <>
          <StudioNumber label={t('LUT yoğunluğu %', 'LUT intensity %')} value={current.lut.amount * 100} limits={[0, 100]}
            onChange={value => update({ lut: { ...current.lut!, amount: value / 100 } })} />
          <button type="button" onClick={() => update({ lut: undefined })}>{t('LUT’u kaldır', 'Remove LUT')}</button>
        </>}
        {error && <p role="alert">{error}</p>}
      </details>
    </fieldset>
  </details>
}
