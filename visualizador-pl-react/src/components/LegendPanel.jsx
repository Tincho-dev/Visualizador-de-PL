import { Box, Typography } from '@mui/material'

export default function LegendPanel({ constraintColors, constraintLabels, accentColor, mode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.7 }}>
      {constraintColors.map((color, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 28, height: 3, borderRadius: 1, bgcolor: color, flexShrink: 0 }} />
          <Typography sx={{ fontSize: '0.77rem', color: 'text.secondary' }}>
            {constraintLabels[i]}
          </Typography>
        </Box>
      ))}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            width: 28, height: 3, flexShrink: 0,
            background: `repeating-linear-gradient(to right, ${accentColor} 0, ${accentColor} 6px, transparent 6px, transparent 10px)`,
          }}
        />
        <Typography sx={{ fontSize: '0.77rem', color: 'text.secondary' }}>
          Función objetivo (Z actual)
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            width: 28, height: 3, flexShrink: 0,
            bgcolor: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.25)',
          }}
        />
        <Typography sx={{ fontSize: '0.77rem', color: 'text.secondary' }}>Región factible</Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            width: 12, height: 12, borderRadius: '50%',
            bgcolor: accentColor, border: '2px solid #fff', flexShrink: 0,
          }}
        />
        <Typography sx={{ fontSize: '0.77rem', color: 'text.secondary' }}>Punto óptimo</Typography>
      </Box>
    </Box>
  )
}
