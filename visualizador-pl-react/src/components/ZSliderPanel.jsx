import { Box, Paper, Slider, Typography } from '@mui/material'

export default function ZSliderPanel({ zValue, zMax, zOpt, onChange, accentColor }) {
  return (
    <Paper sx={{ bgcolor: '#0f1117', borderRadius: 2, p: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>Z =</Typography>
        <Typography sx={{ fontSize: '0.92rem', fontWeight: 700, color: accentColor }}>
          {zValue.toFixed(1)}
        </Typography>
      </Box>
      <Slider
        min={0}
        max={zMax}
        step={0.5}
        value={zValue}
        onChange={(_, v) => onChange(v)}
        size="small"
        sx={{
          color: accentColor,
          '& .MuiSlider-thumb': { width: 14, height: 14 },
          '& .MuiSlider-rail': { opacity: 0.3 },
        }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
        <Typography sx={{ fontSize: '0.67rem', color: '#4b5563' }}>0</Typography>
        <Typography sx={{ fontSize: '0.67rem', fontWeight: 700, color: accentColor }}>
          {zOpt !== null ? `Z* = ${zOpt.toFixed(2)}` : 'No factible'}
        </Typography>
      </Box>
    </Paper>
  )
}
