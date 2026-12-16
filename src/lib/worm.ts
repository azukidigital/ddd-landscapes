const HEAD = 112; // x of the head; the body bunches up towards it
const TAIL = 12;
const MID = 24; // the body's resting height
const WAVE = 5; // how far the wave lifts the body
export const WORM_HEAD = 10;
const POINTS = WORM_HEAD + 1;

type Point = [number, number];
// The body at a moment in the crawl, as points from tail to head.
const body = (phase: number): Point[] => {
  // Bunch up (shorter) and stretch out (full length) once per wave.
  const squeeze = 1 - 0.07 * (0.5 + 0.5 * Math.sin(phase));
  return Array.from({ length: POINTS }, (_, i) => {
    const u = i / (POINTS - 1);
    const x = HEAD - (HEAD - (TAIL + u * (HEAD - TAIL))) * squeeze;
    // Less movement at the very ends.
    const ends = 0.55 + 0.45 * Math.sin(Math.PI * u);
    return [x, MID + WAVE * ends * Math.sin(u * 2 * Math.PI * 1.2 - phase)];
  });
};
// A smooth path through the points (Catmull-Rom as cubic curves), always
// with the same commands, so one frame can morph into the next.
const smooth = (p: Point[]) => {
  const f = (n: number) => n.toFixed(2);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(i - 1, 0)];
    const b = p[i];
    const c = p[i + 1];
    const e = p[Math.min(i + 2, p.length - 1)];
    d +=
      `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)}` +
      ` ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)}` +
      ` ${f(c[0])} ${f(c[1])}`;
  }
  return d;
};
export function wormPose(progress: number) {
  const points = body(progress * 2 * Math.PI);
  return { points, outline: smooth(points) };
}
