import { channels } from './studio-settings.mjs'

const decimal = number => number.toFixed(6)
const level = db => decimal(10 ** (db / 20))

// The LUT blue index advances slowest, followed by green, then red.
export function renderCube({ size, data, amount }) {
  const lines = ['LUT_3D_SIZE ' + size]
  for (let i = 0; i < data.length; i += 3) {
    const index = i / 3
    const rgb = [index % size, Math.floor(index / size) % size, Math.floor(index / size ** 2)]
    lines.push(rgb.map((value, channel) => decimal(value / (size - 1) * (1 - amount) + data[i + channel] * amount)).join(' '))
  }
  return lines.join('\n') + '\n'
}

export function colorFilters(grade, lutName) {
  if (!grade || grade.bypass) return []
  const { exposure = 0, contrast = 0, brightness = 0, temperature = 0, tint = 0, saturation = 0,
    highlights = 0, shadows = 0, whites = 0, blacks = 0, lift = [], gamma = [], gain = [] } = grade
  const filters = []
  if ([exposure, contrast, brightness, temperature, tint, highlights, shadows, whites, blacks, ...lift, ...gamma, ...gain].some(Boolean)) {
    const x = '(val/maxval)'
    const options = ['r', 'g', 'b'].map((color, i) => {
      const base = `((${x}*${decimal(2 ** exposure)}-.5)*${decimal(1 + .6 * contrast)}+.5+${decimal(brightness)})`
      const terms = [
        `${decimal(.25 * shadows + (lift[i] ?? 0))}*(1-${x})*(1-${x})`,
        `${decimal(.25 * highlights + (gain[i] ?? 0))}*${x}*${x}`,
        `${decimal(.2 * blacks)}*pow(1-${x},6)`,
        `${decimal(.2 * whites)}*pow(${x},6)`,
        decimal(([temperature, 0, -temperature][i] + [tint / 2, -tint, tint / 2][i]) * .09),
      ]
      const corrected = `pow(clip(${base}+${terms.join('+')},0,1),${decimal(2 ** -(gamma[i] ?? 0))})`
      return `${color}='${corrected}*maxval'`
    })
    filters.push('format=gbrp', 'lutrgb=' + options.join(':'))
  }
  const curves = channels.filter(channel => grade.curves?.[channel]?.some(([x, y]) => x !== y))
  if (curves.length) filters.push('format=gbrp', 'curves=interp=pchip:' + curves.map(channel =>
    channel + "='" + grade.curves[channel].map(([x, y]) => decimal(x) + '/' + decimal(y)).join(' ') + "'").join(':'))
  if (grade.lut?.amount && lutName) filters.push('format=gbrp', 'lut3d=file=' + lutName + ':interp=tetrahedral')
  if (saturation) filters.push('eq=saturation=' + decimal(1 + saturation))
  return filters
}

export function balanceFilter(balance) {
  // Stereo balance attenuates the opposite side without summing or boosting.
  return balance ? `pan=stereo|c0=${decimal(1 - Math.max(0, balance))}*c0|c1=${decimal(1 + Math.min(0, balance))}*c1` : ''
}

export function limiterFilter(peak) {
  return `alimiter=limit=${level(peak)}:level=0:latency=1`
}

export function audioFilters(chain = []) {
  return chain.filter(effect => effect.enabled).map(({ kind, params: p }) => {
    switch (kind) {
      case 'gain': return 'volume=' + level(p.db)
      case 'eq': return `equalizer=f=${p.frequency}:t=q:w=${p.q}:g=${p.db}`
      case 'compressor': return `acompressor=threshold=${level(p.threshold)}:ratio=${p.ratio}:attack=${p.attack}:release=${p.release}:link=maximum`
      case 'limiter': return limiterFilter(p.peak)
      case 'denoise': return `afftdn=nr=${p.reduction}:nf=-45:tn=1:gs=5`
      case 'highpass': return `highpass=f=${p.frequency}`
      case 'lowpass': return `lowpass=f=${p.frequency}`
      case 'loudness': return `loudnorm=I=${p.target}:TP=${p.peak}:LRA=11,aresample=48000`
      default: throw Error('badStudioSettings')
    }
  })
}
