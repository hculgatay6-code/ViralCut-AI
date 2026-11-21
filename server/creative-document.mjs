import { keyframeDocument } from './keyframes.mjs'

const color = /^#[\da-f]{6}$/i
const within = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi
export const shapes = ['rectangle', 'circle', 'line', 'arrow', 'rounded', 'block', 'bubble', 'frame', 'callout']
export const defaultGraphic = {
  kind: 'title', font: 'segoe', size: 56, color: '#ffffff', outlineColor: '#151915', background: '#25342a',
  boxed: false, outline: 2, shadow: 1, spacing: 0, lineSpacing: 1.15, align: 'center',
  x: .5, y: .25, width: .54, height: .13, rotation: 0, opacity: 1,
}
const graphicRanges = { size: [18, 130], outline: [0, 10], shadow: [0, 8], spacing: [-2, 12], lineSpacing: [1, 2],
  x: [.02, .98], y: [.02, .98], width: [.02, 1], height: [.01, 1], rotation: [-360, 360], opacity: [0, 1] }

export function titleText(text) {
  return typeof text === 'string' && !!text.trim() && text.length <= 500 && text.split(/\r?\n/).length <= 5 &&
    // oxlint-disable-next-line no-control-regex -- Line breaks are handled explicitly in ASS.
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)
}

export function creativeDocument(value) {
  if (value === undefined) return
  if (!value || !['title', ...shapes].includes(value.kind) || !['arial', 'segoe', 'verdana'].includes(value.font) ||
      !['left', 'center', 'right'].includes(value.align) || !['color', 'outlineColor', 'background'].every(key =>
        typeof value[key] === 'string' && color.test(value[key])) || typeof value.boxed !== 'boolean') throw Error('badCreative')
  const { kind, font, align, boxed, color: fill, outlineColor, background } = value
  const result = { kind, font, align, boxed, color: fill, outlineColor, background }
  for (const [key, [lo, hi]] of Object.entries(graphicRanges)) {
    if (!within(value[key], lo, hi)) throw Error('badCreative')
    result[key] = value[key]
  }
  return result
}

export const defaultMask = { kind: 'ellipse', x: .5, y: .5, width: .75, height: .75, feather: .06 }
export function maskDocument(value, length) {
  if (value === undefined) return
  if (!value || !['rectangle', 'ellipse'].includes(value.kind) ||
      !['x', 'y'].every(key => within(value[key], 0, 1)) ||
      !['width', 'height'].every(key => within(value[key], .05, 1)) || !within(value.feather, 0, .35)) throw Error('badCreative')
  const { kind, x, y, width, height, feather } = value
  const animation = keyframeDocument(value.animation, 'video', length)
  if (Object.keys(animation ?? {}).some(key => !['x', 'y'].includes(key))) throw Error('badCreative')
  return { kind, x, y, width, height, feather, ...(animation ? { animation } : {}) }
}

export const templateBytes = 64 * 1024
const only = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).every(key => keys.includes(key))

export function templateDocument(value) {
  if (!only(value, ['version', 'name', 'fps', 'aspect', 'layers']) || value.version !== 1 ||
      !titleText(value.name) || value.name.length > 70 || /[\r\n]/.test(value.name) ||
      ![24, 25, 30, 50, 60].includes(value.fps) || !['landscape', 'vertical', 'square'].includes(value.aspect) ||
      !Array.isArray(value.layers) || !value.layers.length || value.layers.length > 8) throw Error('badTemplate')
  return { version: 1, name: value.name, fps: value.fps, aspect: value.aspect, layers: value.layers.map(layer => {
    if (!only(layer, ['at','length','text','graphic','animation']) || !Number.isInteger(layer.at) || !Number.isInteger(layer.length) ||
        layer.at < 0 || layer.length < 1 || layer.at + layer.length > value.fps * 30 || !titleText(layer.text) ||
        !only(layer.graphic, Object.keys(defaultGraphic))) throw Error('badTemplate')
    const animation = keyframeDocument(layer.animation, 'text', layer.length)
    return { at: layer.at, length: layer.length, text: layer.text, graphic: creativeDocument(layer.graphic), ...(animation ? { animation } : {}) }
  }) }
}
