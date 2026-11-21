import { animationExpression } from './animation-render.mjs'
import { keyframeValue } from './keyframes.mjs'

const hex = value => value.slice(5, 7) + value.slice(3, 5) + value.slice(1, 3)
const fonts = { arial: 'Arial', segoe: 'Segoe UI', verdana: 'Verdana' }
const round = value => Math.round(value * 100) / 100
const segmenter = new Intl.Segmenter()

function vector(kind, w, h) {
  const box = `m 0 0 l ${w} 0 ${w} ${h} 0 ${h}`
  const r = Math.max(1, Math.round(Math.min(w, h) * .18))
  const x = w / 2, y = h / 2, a = round(x * .5523), b = round(y * .5523)
  switch (kind) {
    case 'circle': return `m ${x} 0 b ${x+a} 0 ${w} ${y-b} ${w} ${y} b ${w} ${y+b} ${x+a} ${h} ${x} ${h} b ${x-a} ${h} 0 ${y+b} 0 ${y} b 0 ${y-b} ${x-a} 0 ${x} 0`
    case 'line': return `m 0 0 l ${w} ${h-r} ${w} ${h} 0 ${r}`
    case 'arrow': return `m 0 ${h*.3} l ${w*.7} ${h*.3} ${w*.7} 0 ${w} ${y} ${w*.7} ${h} ${w*.7} ${h*.7} 0 ${h*.7}`
    case 'rounded': return `m ${r} 0 l ${w-r} 0 b ${w} 0 ${w} 0 ${w} ${r} l ${w} ${h-r} b ${w} ${h} ${w} ${h} ${w-r} ${h} l ${r} ${h} b 0 ${h} 0 ${h} 0 ${h-r} l 0 ${r} b 0 0 0 0 ${r} 0`
    case 'bubble': return `m 0 0 l ${w} 0 ${w} ${h*.75} ${w*.35} ${h*.75} ${w*.16} ${h} ${w*.19} ${h*.75} 0 ${h*.75}`
    case 'callout': return `m 0 0 l ${w*.84} 0 ${w} ${y} ${w*.84} ${h} 0 ${h}`
    case 'frame': return box + ` m ${r} ${r} l ${r} ${h-r} ${w-r} ${h-r} ${w-r} ${r}`
    default: return box
  }
}

export function graphicMarkup(graphic, text, animation, offset, canvasWidth, escape) {
  const sample = (key, fallback) => keyframeValue(animation?.[key], offset, fallback)
  const x = round(canvasWidth * sample('x', graphic.x)), y = round(1080 * sample('y', graphic.y))
  const scale = round(sample('scale', 1) * 100)
  const rotation = round(sample('rotation', graphic.rotation))
  const alpha = Math.round((1 - sample('opacity', graphic.opacity)) * 255).toString(16).padStart(2, '0')
  const effect = `\\fscx${scale}\\fscy${scale}\\frz${-rotation}\\alpha&H${alpha}&`
  if (graphic.kind !== 'title') {
    const w = Math.round(graphic.width * canvasWidth), h = Math.round(graphic.height * 1080)
    return [`{\\an5\\pos(${x},${y})${effect}\\bord0\\shad0\\1c&H${hex(graphic.color)}&\\p1}${vector(graphic.kind, w, h)}{\\p0}`]
  }
  const reveal = sample('reveal', 1)
  const glyphs = reveal === 1 ? undefined : [...segmenter.segment(text)]
  const lines = (glyphs ? glyphs.slice(0, Math.ceil(glyphs.length * reveal)).map(part => part.segment).join('') : text).split(/\r?\n/)
  const rowHeight = graphic.size * graphic.lineSpacing * scale / 100
  const align = { left: 4, center: 5, right: 6 }[graphic.align]
  return lines.map((line, i) => {
    const yy = round(y + rowHeight * (i - (lines.length - 1) / 2))
    const outline = hex(graphic.boxed ? graphic.background : graphic.outlineColor)
    return `{\\an${align}\\pos(${x},${yy})${effect}\\fn${fonts[graphic.font]}\\fs${graphic.size}\\fsp${graphic.spacing}\\bord${graphic.outline}\\shad${graphic.shadow}\\1c&H${hex(graphic.color)}&\\3c&H${outline}&}${escape(line)}`
  })
}

export function maskFilter(mask, offset, fps) {
  const time = `round(T*${fps})`
  const x = animationExpression(mask.animation?.x, offset, time, mask.x)
  const y = animationExpression(mask.animation?.y, offset, time, mask.y)
  const horizontal = `abs((X/W-(${x}))*${2 / mask.width})`
  const vertical = `abs((Y/H-(${y}))*${2 / mask.height})`
  const metric = mask.kind === 'ellipse' ? `hypot(${horizontal},${vertical})` : `max(${horizontal},${vertical})`
  const alpha = mask.feather ? `clip((1-${metric})/${mask.feather},0,1)` : `lte(${metric},1)`
  return `format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*${alpha}'`
}
