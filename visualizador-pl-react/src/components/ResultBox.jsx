import { Box, Paper, Typography } from '@mui/material'
import { r2 } from '../utils/plMath'

export default function ResultBox({ opt, mode, accentColor }) {
  return (
    <Paper sx={{ bgcolor: '#0f1117', borderRadius: 2, p: 1.8, textAlign: 'center' }}>
      <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: accentColor, lineHeight: 1 }}>
        {opt ? opt.Z.toFixed(2) : '—'}
      </Typography>
      <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.4 }}>
        Z* (valor {mode === 'max' ? 'máximo' : 'mínimo'})
      </Typography>
      <Typography sx={{ fontSize: '0.86rem', color: 'text.primary', mt: 1 }}>
        {opt
          ? `x₁* = ${r2(opt.pt.x)}    x₂* = ${r2(opt.pt.y)}`
          : <span style={{ color: '#f87171', fontSize: '0.85rem' }}>Sin región factible</span>
        }
      </Typography>
    </Paper>
  )
}
