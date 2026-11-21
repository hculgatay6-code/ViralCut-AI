import type { Point } from '../../server/studio-settings.mjs'

export function curvePreview(points: Point[], samples = 64): Point[] {
  const widths = points.slice(1).map(([x], i) => x - points[i][0])
  const slope = widths.map((width, i) => (points[i + 1][1] - points[i][1]) / width)
  const edge = (a: number, b: number) => {
    const result = ((2 * widths[a] + widths[b]) * slope[a] - widths[a] * slope[b]) / (widths[a] + widths[b])
    if (Math.sign(result) !== Math.sign(slope[a])) return 0
    return Math.sign(slope[a]) !== Math.sign(slope[b]) && Math.abs(result) > 3 * Math.abs(slope[a]) ? 3 * slope[a] : result
  }
  const tangent = points.map((_, i) => {
    if (points.length === 2) return slope[0]
    if (i === 0) return edge(0, 1)
    if (i === points.length - 1) return edge(i - 1, i - 2)
    const [left, right] = [slope[i - 1], slope[i]]
    if (!left || !right || Math.sign(left) !== Math.sign(right)) return 0
    const a = 2 * widths[i] + widths[i - 1], b = widths[i] + 2 * widths[i - 1]
    return (a + b) / (a / left + b / right)
  })
  let interval = 0
  return Array.from({ length: samples + 1 }, (_, i) => {
    const x = i / samples
    while (interval < points.length - 2 && x > points[interval + 1][0]) interval++
    const h = widths[interval], u = (x - points[interval][0]) / h
    const first = points[interval][1], last = points[interval + 1][1]
    const y = (1 + 2 * u) * (1 - u) ** 2 * first + u * (1 - u) ** 2 * h * tangent[interval] +
      u ** 2 * (3 - 2 * u) * last + u ** 2 * (u - 1) * h * tangent[interval + 1]
    return [x, Math.min(1, Math.max(0, y))]
  })
}
