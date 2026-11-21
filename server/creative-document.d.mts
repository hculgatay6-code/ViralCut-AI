import type { Animation } from './keyframes.mjs'
export const shapes: readonly ['rectangle', 'circle', 'line', 'arrow', 'rounded', 'block', 'bubble', 'frame', 'callout']
export type Graphic = {
  kind: 'title' | typeof shapes[number]; font: 'arial' | 'segoe' | 'verdana'; size: number; color: string
  outlineColor: string; background: string; boxed: boolean; outline: number; shadow: number; spacing: number; lineSpacing: number
  align: 'left' | 'center' | 'right'; x: number; y: number; width: number; height: number; rotation: number; opacity: number
}
export type Mask = { kind: 'rectangle' | 'ellipse'; x: number; y: number; width: number; height: number; feather: number; animation?: Animation }
export type Template = { version: 1; name: string; fps: 24 | 25 | 30 | 50 | 60; aspect: 'landscape' | 'vertical' | 'square'
  layers: { at: number; length: number; text: string; graphic: Graphic; animation?: Animation }[] }
export const defaultGraphic: Graphic
export const defaultMask: Mask
export const templateBytes: number
export function titleText(value: unknown): value is string
export function creativeDocument(value: unknown): Graphic | undefined
export function maskDocument(value: unknown, length: number): Mask | undefined
export function templateDocument(value: unknown): Template
