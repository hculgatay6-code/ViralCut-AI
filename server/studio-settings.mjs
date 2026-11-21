const record = value => value && typeof value === 'object' && !Array.isArray(value)
function range(value, min, max) {
  if (!Number.isFinite(value) || value < min || value > max) throw Error('badStudioSettings')
  return value
}

export const gradeRanges = {
  exposure: [-2, 2], contrast: [-1, 1], brightness: [-.25, .25], saturation: [-1, 1],
  temperature: [-1, 1], tint: [-1, 1], highlights: [-1, 1], shadows: [-1, 1],
  whites: [-1, 1], blacks: [-1, 1],
}
export const wheels = ['lift', 'gamma', 'gain']
export const channels = ['master', 'red', 'green', 'blue']
export const cubeSize = 33
export const cubeBytes = 2 * 1024 * 1024

export function cubeDocument(value) {
  const { size, data, amount } = value ?? {}
  if (!Number.isInteger(size) || size < 2 || size > cubeSize ||
      !Array.isArray(data) || data.length !== 3 * size ** 3) throw Error('badStudioSettings')
  return { size, data: data.map(number => range(number, 0, 1)), amount: range(amount, 0, 1) }
}

export function parseCube(text) {
  if (typeof text !== 'string' || text.length > cubeBytes) throw Error('badStudioSettings')
  let size
  const data = []
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.split('#', 1)[0].trim()
    if (!line || /^TITLE\s+"[^"]+"$/.test(line)) continue
    const [first, ...parts] = line.split(/\s+/)
    if (first === 'LUT_3D_SIZE' && size === undefined && !data.length && parts.length === 1 && /^\d+$/.test(parts[0])) {
      size = range(Number(parts[0]), 2, cubeSize)
    } else if ((first === 'DOMAIN_MIN' || first === 'DOMAIN_MAX') && parts.length === 3 && !data.length &&
        parts.every(value => value === (first === 'DOMAIN_MIN' ? '0' : '1') || (first === 'DOMAIN_MIN' ? /^0\.0+$/ : /^1\.0+$/).test(value))) {
      continue
    } else {
      const row = [first, ...parts]
      if (!size || row.length !== 3 || data.length >= size ** 3 * 3 ||
          !row.every(value => /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(value))) throw Error('badStudioSettings')
      data.push(...row.map(value => +range(Number(value), 0, 1).toFixed(6)))
    }
  }
  return cubeDocument({ size, data, amount: 1 })
}

export function gradeDocument(value) {
  if (value === undefined) return
  if (!record(value) || value.bypass !== undefined && typeof value.bypass !== 'boolean') throw Error('badStudioSettings')
  const result = {}
  if (value.bypass) result.bypass = true
  for (const [key, [min, max]] of Object.entries(gradeRanges)) {
    if (value[key] !== undefined) result[key] = range(value[key], min, max)
  }
  for (const wheel of wheels) {
    const values = value[wheel]
    if (values === undefined) continue
    if (!Array.isArray(values) || values.length !== 3) throw Error('badStudioSettings')
    result[wheel] = values.map(number => range(number, -.35, .35))
  }
  if (value.curves !== undefined) {
    if (!record(value.curves)) throw Error('badStudioSettings')
    result.curves = {}
    for (const channel of channels) {
      const points = value.curves[channel]
      if (points === undefined) continue
      if (!Array.isArray(points) || points.length < 2 || points.length > 12) throw Error('badStudioSettings')
      let last = -1
      result.curves[channel] = points.map((point, index) => {
        if (!Array.isArray(point) || point.length !== 2) throw Error('badStudioSettings')
        const [x, y] = point.map(number => range(number, 0, 1))
        if (x - last < .005 || (!index && x !== 0) || (index === points.length - 1 && x !== 1)) throw Error('badStudioSettings')
        last = x
        return [x, y]
      })
    }
  }
  if (value.lut !== undefined) result.lut = cubeDocument(value.lut)
  return Object.keys(result).length ? result : undefined
}

export const audioControls = {
  gain: { db: [-30, 18, 0, .5] },
  eq: { frequency: [40, 14000, 2800, 1], db: [-18, 18, 3, .5], q: [.2, 10, 1.1, .1] },
  compressor: { threshold: [-54, 0, -20, .5], ratio: [1, 20, 3, .1], attack: [1, 250, 20, 1], release: [15, 2000, 250, 1] },
  limiter: { peak: [-18, 0, -2, .5] },
  denoise: { reduction: [1, 24, 7, 1] },
  highpass: { frequency: [25, 400, 85, 1] },
  lowpass: { frequency: [800, 22000, 12000, 1] },
  loudness: { target: [-24, -14, -16, .5], peak: [-8, -1, -2, .5] },
}

export function audioChainDocument(chain) {
  if (chain === undefined) return
  if (!Array.isArray(chain) || chain.length > 12) throw Error('badStudioSettings')
  return chain.map(effect => {
    if (!record(effect) || !Object.hasOwn(audioControls, effect.kind) || typeof effect.enabled !== 'boolean' ||
        !record(effect.params)) throw Error('badStudioSettings')
    return { kind: effect.kind, enabled: effect.enabled,
      params: Object.fromEntries(Object.entries(audioControls[effect.kind]).map(([key, [min, max]]) =>
        [key, range(effect.params[key], min, max)])) }
  })
}
