export const gradeRanges: Record<GradeControl, [number, number]>
export type GradeControl = 'exposure' | 'contrast' | 'brightness' | 'saturation' | 'temperature' | 'tint' | 'highlights' | 'shadows' | 'whites' | 'blacks'
export const wheels: readonly ['lift', 'gamma', 'gain']
export const channels: readonly ['master', 'red', 'green', 'blue']
export type Point = [number, number]
export type Cube = { size: number; data: number[]; amount: number }
export type Grade = Partial<Record<GradeControl, number>> & {
  bypass?: boolean; lift?: number[]; gamma?: number[]; gain?: number[]
  curves?: Partial<Record<typeof channels[number], Point[]>>; lut?: Cube
}
export const cubeSize: number
export const cubeBytes: number
export function parseCube(text: string): Cube
export function gradeDocument(value: unknown): Grade | undefined
export type AudioKind = 'gain' | 'eq' | 'compressor' | 'limiter' | 'denoise' | 'highpass' | 'lowpass' | 'loudness'
export type AudioFilter = { kind: AudioKind; enabled: boolean; params: Record<string, number> }
export const audioControls: Record<AudioKind, Record<string, [number, number, number, number]>>
export function audioChainDocument(value: unknown): AudioFilter[] | undefined
