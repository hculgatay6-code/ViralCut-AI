export function scopes(pixels: Uint8ClampedArray, width: number, height: number) {
  const bins = [new Uint32Array(64), new Uint32Array(64), new Uint32Array(64), new Uint32Array(64)]
  const waveform = new Uint32Array(width * 64)
  const vectors = new Uint32Array(64 * 64)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const offset = (y * width + x) * 4
    const [r, g, b] = [pixels[offset], pixels[offset + 1], pixels[offset + 2]]
    const luma = .2126 * r + .7152 * g + .0722 * b
    const level = Math.floor(luma / 4)
    bins[0][level]++; bins[1][r >> 2]++; bins[2][g >> 2]++; bins[3][b >> 2]++
    waveform[(63 - level) * width + x]++
    const u = Math.min(63, Math.max(0, Math.round(32 + (b - luma) * 63 / (255 * 1.8556))))
    const v = Math.min(63, Math.max(0, Math.round(32 - (r - luma) * 63 / (255 * 1.5748))))
    vectors[v * 64 + u]++
  }
  return { bins, waveform, vectors }
}
