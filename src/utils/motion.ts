// Material 3 / HMCL dual-cubic emphasized easing curve (from Codex pre-refactor motion.ts)
function cubic(t: number, x1: number, y1: number, x2: number, y2: number): number {
  const sample = (u: number, a: number, b: number) =>
    3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3;
  let low = 0;
  let high = 1;
  for (let n = 0; n < 32; n++) {
    const mid = (low + high) / 2;
    if (sample(mid, x1, x2) < t) low = mid;
    else high = mid;
  }
  return sample((low + high) / 2, y1, y2);
}

export function emphasized(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped === 0 || clamped === 1) return clamped;
  const mx = 0.166666;
  const my = 0.4;
  return clamped < mx
    ? cubic(clamped / mx, 0.05 / mx, 0, 0.133333 / mx, 0.06 / my) * my
    : cubic(
        (clamped - mx) / (1 - mx),
        (0.208333 - mx) / (1 - mx),
        (0.82 - my) / (1 - my),
        (0.25 - mx) / (1 - mx),
        1
      ) *
        (1 - my) +
        my;
}

export const emphasizedCss = `linear(${Array.from({ length: 101 }, (_, n) => `${emphasized(n / 100).toFixed(6)} ${n}%`).join(",")})`;
