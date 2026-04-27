import { useRef, useEffect } from 'react'
import { Box } from '@mui/material'
import { feasiblePoly, optimalVertex, lineEndpoints, computeView, r2 } from '../utils/plMath'

const PAD = { left: 58, right: 32, top: 32, bottom: 52 }

export default function PlCanvas({ constraints, objective, zValue, mode, accentColor }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const CW = W - PAD.left - PAD.right
    const CH = H - PAD.top - PAD.bottom

    const view = computeView(constraints)
    const wx = (x) => PAD.left + (x / view) * CW
    const wy = (y) => PAD.top + CH - (y / view) * CH

    // ── Clear ──
    ctx.clearRect(0, 0, W, H)

    // ── Grid ──
    const step = view <= 20 ? 2 : view <= 50 ? 5 : 10
    ctx.strokeStyle = '#1e2a3a'
    ctx.lineWidth = 1
    for (let v = 0; v <= view; v += step) {
      ctx.beginPath(); ctx.moveTo(wx(v), wy(0)); ctx.lineTo(wx(v), wy(view)); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(wx(0), wy(v)); ctx.lineTo(wx(view), wy(v)); ctx.stroke()
    }

    // ── Axes ──
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(wx(0), wy(0)); ctx.lineTo(wx(view), wy(0)); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(wx(0), wy(0)); ctx.lineTo(wx(0), wy(view)); ctx.stroke()

    ctx.fillStyle = '#6b7280'
    ctx.font = '11px Inter, Segoe UI'
    ctx.textAlign = 'center'
    for (let x = step; x <= view; x += step) {
      ctx.fillText(x % 1 === 0 ? x : x.toFixed(1), wx(x), wy(0) + 17)
      ctx.strokeStyle = '#2d3a50'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(wx(x), wy(0)); ctx.lineTo(wx(x), wy(0) + 5); ctx.stroke()
    }
    ctx.textAlign = 'right'
    for (let y = step; y <= view; y += step) {
      ctx.fillText(y % 1 === 0 ? y : y.toFixed(1), wx(0) - 6, wy(y) + 4)
      ctx.strokeStyle = '#2d3a50'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(wx(0), wy(y)); ctx.lineTo(wx(0) - 5, wy(y)); ctx.stroke()
    }
    ctx.fillStyle = '#9ca3af'; ctx.font = 'bold 13px Inter, Segoe UI'; ctx.textAlign = 'center'
    ctx.fillText('x₁', wx(view) + 18, wy(0) + 5)
    ctx.fillText('x₂', wx(0), wy(view) - 14)
    ctx.fillStyle = '#4b5563'; ctx.font = '11px Inter'; ctx.textAlign = 'right'
    ctx.fillText('0', wx(0) - 5, wy(0) + 15)

    // ── Feasible region ──
    const poly = feasiblePoly(constraints, view)
    if (poly.length >= 3) {
      ctx.beginPath()
      ctx.moveTo(wx(poly[0].x), wy(poly[0].y))
      for (let i = 1; i < poly.length; i++) ctx.lineTo(wx(poly[i].x), wy(poly[i].y))
      ctx.closePath()
      const grd = ctx.createLinearGradient(wx(0), wy(view), wx(view), wy(0))
      grd.addColorStop(0, 'rgba(96,165,250,0.11)')
      grd.addColorStop(1, 'rgba(167,139,250,0.08)')
      ctx.fillStyle = grd; ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.5
      ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([])
    }

    // ── Constraint lines ──
    const lineColors = ['#f87171', '#60a5fa', '#34d399', '#e879f9', '#fbbf24']
    constraints.forEach(({ a, b, c }, i) => {
      const pts = lineEndpoints(a, b, c, view)
      if (pts.length < 2) return
      ctx.strokeStyle = lineColors[i % lineColors.length]
      ctx.lineWidth = 2; ctx.setLineDash([])
      ctx.beginPath(); ctx.moveTo(wx(pts[0].x), wy(pts[0].y)); ctx.lineTo(wx(pts[1].x), wy(pts[1].y)); ctx.stroke()
    })

    // ── Objective line ──
    const { cx, cy } = objective
    if (Math.abs(cx) + Math.abs(cy) > 1e-9) {
      const pts = lineEndpoints(cx, cy, zValue, view)
      if (pts.length >= 2) {
        ctx.shadowColor = accentColor; ctx.shadowBlur = 8
        ctx.strokeStyle = accentColor; ctx.lineWidth = 2.5; ctx.setLineDash([9, 5])
        ctx.beginPath(); ctx.moveTo(wx(pts[0].x), wy(pts[0].y)); ctx.lineTo(wx(pts[1].x), wy(pts[1].y)); ctx.stroke()
        ctx.setLineDash([]); ctx.shadowBlur = 0
        const mx = (pts[0].x + pts[1].x) / 2, my = (pts[0].y + pts[1].y) / 2
        ctx.fillStyle = accentColor; ctx.font = 'bold 11px Inter'; ctx.textAlign = 'left'
        ctx.fillText(`Z = ${zValue.toFixed(1)}`, wx(mx) + 7, wy(my) - 7)
      }
    }

    // ── Vertices ──
    const opt = optimalVertex(poly, cx, cy, mode)
    for (const v of poly) {
      if (opt && Math.abs(v.x - opt.pt.x) < 0.01 && Math.abs(v.y - opt.pt.y) < 0.01) continue
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.arc(wx(v.x), wy(v.y), 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    }

    // ── Optimal point ──
    if (opt) {
      ctx.shadowColor = accentColor; ctx.shadowBlur = 14
      ctx.fillStyle = accentColor
      ctx.beginPath(); ctx.arc(wx(opt.pt.x), wy(opt.pt.y), 8, 0, Math.PI * 2); ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke()
      ctx.fillStyle = accentColor; ctx.font = 'bold 11px Inter'; ctx.textAlign = 'left'
      ctx.fillText(`(${r2(opt.pt.x)}, ${r2(opt.pt.y)})`, wx(opt.pt.x) + 12, wy(opt.pt.y) - 8)
    }
  }, [constraints, objective, zValue, mode, accentColor])

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2.5,
        bgcolor: 'background.default',
      }}
    >
      <canvas
        ref={canvasRef}
        width={640}
        height={560}
        style={{
          borderRadius: 10,
          border: '1px solid #1e2d45',
          boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
          background: '#0d1117',
          display: 'block',
        }}
      />
    </Box>
  )
}
