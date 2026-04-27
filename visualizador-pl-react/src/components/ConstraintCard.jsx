import { Box, Paper, TextField, Typography } from '@mui/material'
import CoefSlider from './CoefSlider'

const fmt = (v) => (v % 1 === 0 ? String(v) : v.toFixed(1))
const fmtA = (v) => (Math.abs(v) % 1 === 0 ? String(Math.abs(v)) : Math.abs(v).toFixed(1))

function InlineFormula({ a, b, c, ineqSign }) {
  const signB = b < 0 ? '−' : '+'
  return (
    <Typography component="span" sx={{ fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}>
      <span style={{ color: a < 0 ? '#f87171' : '#e0e0e0', fontWeight: 700 }}>
        {a < 0 ? '−' : ''}{fmtA(a)}
      </span>
      <span style={{ color: '#4b5563' }}> x₁ </span>
      <span style={{ color: '#4b5563' }}>{signB} </span>
      <span style={{ color: b < 0 ? '#f87171' : '#e0e0e0', fontWeight: 700 }}>{fmtA(b)}</span>
      <span style={{ color: '#4b5563' }}> x₂ {ineqSign} </span>
      <span style={{ color: '#e0e0e0', fontWeight: 700 }}>{fmt(c)}</span>
    </Typography>
  )
}

export default function ConstraintCard({ label, borderColor, accentColor, a, b, c, ineqSign, onChangeA, onChangeB, onChangeC }) {
  return (
    <Paper
      sx={{
        bgcolor: '#0f1117',
        borderRadius: 2,
        p: 1.4,
        mb: 1,
        borderLeft: `3px solid ${borderColor}`,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>{label}:</Typography>
        <InlineFormula a={a} b={b} c={c} ineqSign={ineqSign} />
      </Box>
      <CoefSlider label="x₁" value={a} onChange={onChangeA} accentColor={accentColor} />
      <CoefSlider label="x₂" value={b} onChange={onChangeB} accentColor={accentColor} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, pt: 1, borderTop: '1px solid #1a2035' }}>
        <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>{ineqSign}</Typography>
        <TextField
          type="number"
          size="small"
          value={c}
          onChange={(e) => onChangeC(parseFloat(e.target.value) || 0)}
          inputProps={{ min: 0, step: 1 }}
          sx={{
            width: 80,
            '& .MuiInputBase-input': { textAlign: 'center', fontSize: '0.83rem', py: '5px' },
            '& .MuiOutlinedInput-root': {
              bgcolor: '#1a2035',
              '& fieldset': { borderColor: '#2d3a50' },
              '&:hover fieldset': { borderColor: accentColor },
              '&.Mui-focused fieldset': { borderColor: accentColor },
            },
          }}
        />
      </Box>
    </Paper>
  )
}
