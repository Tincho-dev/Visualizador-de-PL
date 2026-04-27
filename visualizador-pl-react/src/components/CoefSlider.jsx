import { Box, Slider, Typography } from '@mui/material'

export default function CoefSlider({ label, value, onChange, accentColor }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
      <Typography
        sx={{ width: 22, textAlign: 'right', fontSize: '0.73rem', color: 'text.secondary', flexShrink: 0 }}
      >
        {label}
      </Typography>
      <Slider
        min={-10}
        max={10}
        step={0.5}
        value={value}
        onChange={(_, v) => onChange(v)}
        size="small"
        sx={{
          flex: 1,
          color: accentColor,
          '& .MuiSlider-thumb': { width: 14, height: 14 },
          '& .MuiSlider-rail': { opacity: 0.3 },
        }}
      />
      <Typography
        sx={{
          width: 34,
          textAlign: 'right',
          fontSize: '0.78rem',
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          color: value < 0 ? '#f87171' : 'text.primary',
          flexShrink: 0,
        }}
      >
        {value % 1 === 0 ? value : value.toFixed(1)}
      </Typography>
    </Box>
  )
}
