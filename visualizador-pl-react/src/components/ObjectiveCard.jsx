import { Box, Paper, Typography } from '@mui/material'
import CoefSlider from './CoefSlider'

const fmtA = (v) => (Math.abs(v) % 1 === 0 ? String(Math.abs(v)) : Math.abs(v).toFixed(1))

function InlineFormula({ cx, cy }) {
  const signCy = cy < 0 ? '−' : '+'
  return (
    <Typography component="span" sx={{ fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}>
      <span style={{ color: cx < 0 ? '#f87171' : '#e0e0e0', fontWeight: 700 }}>
        {cx < 0 ? '−' : ''}{fmtA(cx)}
      </span>
      <span style={{ color: '#4b5563' }}> x₁ </span>
      <span style={{ color: '#4b5563' }}>{signCy} </span>
      <span style={{ color: cy < 0 ? '#f87171' : '#e0e0e0', fontWeight: 700 }}>{fmtA(cy)}</span>
      <span style={{ color: '#4b5563' }}> x₂</span>
    </Typography>
  )
}

export default function ObjectiveCard({ mode, cx, cy, onChangeCx, onChangeCy, accentColor }) {
  return (
    <Paper sx={{ bgcolor: '#0f1117', borderRadius: 2, p: 1.4, borderLeft: `3px solid ${accentColor}` }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
          {mode === 'max' ? 'Max' : 'Min'} Z =
        </Typography>
        <InlineFormula cx={cx} cy={cy} />
      </Box>
      <CoefSlider label="x₁" value={cx} onChange={onChangeCx} accentColor={accentColor} />
      <CoefSlider label="x₂" value={cy} onChange={onChangeCy} accentColor={accentColor} />
    </Paper>
  )
}
