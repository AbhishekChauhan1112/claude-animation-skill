// Fraction of each half-axis used for the rounded corners. 1 gives the V2 ellipse.
export const faceRadius = 0.90

// Radial coordinate on the same rounded rectangle used for the painted mask.
// Intersect the ray with the straight side or the corner ellipse in unit space.
export function faceDistance(x, y) {
  const u = Math.abs(x), v = Math.abs(y)
  const m = Math.max(u, v), k = 1 - faceRadius
  if (Math.min(u, v) <= k * m) return m
  const b = k * (u + v)
  const c = faceRadius ** 2 - 2 * k ** 2
  return (Math.sqrt(b * b + c * (u * u + v * v)) - b) / c
}
