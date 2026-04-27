// ── Sutherland-Hodgman half-plane clipping ──────────────────────────────────
// Clips convex polygon to the half-plane  a·x + b·y OP c
// For ≤ constraints: keep points where a·x + b·y ≤ c  (leq = true)
// For ≥ constraints: keep points where a·x + b·y ≥ c  (leq = false)

export function clipHP(poly, a, b, c, leq = true) {
  if (!poly.length) return []
  const EPS = 1e-9
  const out = []
  const inside = (pt) => leq ? a * pt.x + b * pt.y - c <= EPS : a * pt.x + b * pt.y - c >= -EPS

  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i]
    const nxt = poly[(i + 1) % poly.length]
    const curIn = inside(cur)
    const nxtIn = inside(nxt)
    if (curIn) out.push(cur)
    if (curIn !== nxtIn) {
      const denom = a * (nxt.x - cur.x) + b * (nxt.y - cur.y)
      if (Math.abs(denom) > 1e-12) {
        const t = (c - a * cur.x - b * cur.y) / denom
        out.push({ x: cur.x + t * (nxt.x - cur.x), y: cur.y + t * (nxt.y - cur.y) })
      }
    }
  }
  return out
}

// ── Feasible region polygon ──────────────────────────────────────────────────
// constraints: array of { a, b, c, leq }
// leq=true  →  a·x + b·y ≤ c
// leq=false →  a·x + b·y ≥ c

export function feasiblePoly(constraints, view) {
  const M = view * 5
  let poly = [
    { x: 0, y: 0 }, { x: M, y: 0 },
    { x: M, y: M }, { x: 0, y: M },
  ]
  for (const { a, b, c, leq } of constraints) {
    poly = clipHP(poly, a, b, c, leq)
  }
  // x₁ ≥ 0, x₂ ≥ 0
  poly = clipHP(poly, 1, 0, 0, false)
  poly = clipHP(poly, 0, 1, 0, false)
  return poly
}

// ── Optimal vertex ───────────────────────────────────────────────────────────
// mode: 'max' | 'min'
export function optimalVertex(poly, cx, cy, mode = 'max') {
  if (!poly.length) return null
  let best = null
  let bestZ = mode === 'max' ? -Infinity : Infinity
  for (const v of poly) {
    const z = cx * v.x + cy * v.y
    if (mode === 'max' ? z > bestZ : z < bestZ) {
      bestZ = z
      best = v
    }
  }
  return { pt: best, Z: bestZ }
}

// ── Line endpoints clipped to [0, view]² ────────────────────────────────────
export function lineEndpoints(a, b, c, view) {
  const E = 0.02
  let pts = []
  if (Math.abs(b) > 1e-9) {
    const y0 = c / b
    const yM = (c - a * view) / b
    if (y0 >= -E && y0 <= view + E) pts.push({ x: 0, y: y0 })
    if (yM >= -E && yM <= view + E) pts.push({ x: view, y: yM })
  }
  if (Math.abs(a) > 1e-9) {
    const x0 = c / a
    const xM = (c - b * view) / a
    if (x0 >= -E && x0 <= view + E) pts.push({ x: x0, y: 0 })
    if (xM >= -E && xM <= view + E) pts.push({ x: xM, y: view })
  }
  pts = pts.filter((p, i, arr) =>
    arr.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < 0.05) === i
  )
  return pts.length >= 2 ? [pts[0], pts[pts.length - 1]] : []
}

// ── Compute a nice view window from constraints ──────────────────────────────
export function computeView(constraints) {
  const vals = []
  for (const { a, b, c } of constraints) {
    if (c > 0) {
      if (a > 1e-9) vals.push(c / a)
      if (b > 1e-9) vals.push(c / b)
    }
  }
  return Math.max(vals.length ? Math.max(...vals) * 1.5 : 20, 8)
}

// ── Round to 2 decimals ──────────────────────────────────────────────────────
export function r2(v) {
  return Math.round(v * 100) / 100
}
