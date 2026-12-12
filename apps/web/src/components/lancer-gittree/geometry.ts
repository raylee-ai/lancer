export interface Point {
  readonly x: number;
  readonly y: number;
}
export type Cubic = readonly [Point, Point, Point, Point];
export interface CurveRoute {
  readonly id: string;
  readonly eventId: string;
  readonly source: string;
  readonly target: string;
  readonly kind: "selection" | "reference" | "retry" | "flight";
  readonly points: Cubic;
  readonly color: string;
  readonly opacity: number;
  readonly dashed?: boolean;
  readonly progress?: number;
}
export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const segment = (value: number, start: number, end: number) =>
  clamp((value - start) / (end - start));
export const smoothstep = (value: number) => value * value * (3 - 2 * value);
function cubicEase(x1: number, y1: number, x2: number, y2: number) {
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let a = 0,
      b = 1,
      u = t;
    for (let i = 0; i < 22; i++) {
      u = (a + b) / 2;
      const x = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3;
      if (x < t) a = u;
      else b = u;
    }
    return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3;
  };
}
export const outEase = cubicEase(0.16, 1, 0.3, 1);
export const springEase = cubicEase(0.3, 1.5, 0.5, 1);
export const cubicPath = ([a, c, d, b]: Cubic) =>
  `M ${a.x} ${a.y} C ${c.x} ${c.y} ${d.x} ${d.y} ${b.x} ${b.y}`;
