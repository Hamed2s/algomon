export type Scene = { C: number[]; pulse: number };
export const CHART_KINDS: string[];
export function kindIndex(kind: string): number;
/** Still scene when `a` is left out; one animation frame for `a` in [0, 1). */
export function scene(type: number, seed: number, candles: number, a?: number): Scene;
export function draw(cv: HTMLCanvasElement, scene: Scene, rotY: number, rotX: number, dark: boolean, zoom: number): void;
