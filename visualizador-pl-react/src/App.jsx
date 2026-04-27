import { useState } from 'react'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { Box, Tabs, Tab, Typography } from '@mui/material'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import TuneIcon from '@mui/icons-material/Tune'
import theme from './theme'
import Maximizacion from './views/Maximizacion'
import Minimizacion from './views/Minimizacion'
import Playground from './views/Playground'

function App() {
  const [tab, setTab] = useState(0)

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: 'background.default' }}>
        {/* Header */}
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderBottom: '2px solid',
            borderColor: 'divider',
            px: 3,
            py: 1.2,
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            flexShrink: 0,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main', fontSize: '1.1rem' }}>
            Visualizador de Programación Lineal
          </Typography>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{ minHeight: 0 }}
            TabIndicatorProps={{ sx: { height: 3, borderRadius: 2 } }}
          >
            <Tab
              icon={<TrendingUpIcon fontSize="small" />}
              iconPosition="start"
              label="Maximización"
              sx={{ minHeight: 0, py: 1, color: tab === 0 ? 'primary.main' : 'text.secondary' }}
            />
            <Tab
              icon={<TrendingDownIcon fontSize="small" />}
              iconPosition="start"
              label="Minimización"
              sx={{ minHeight: 0, py: 1, color: tab === 1 ? 'secondary.main' : 'text.secondary' }}
            />
            <Tab
              icon={<TuneIcon fontSize="small" />}
              iconPosition="start"
              label="Playground"
              sx={{ minHeight: 0, py: 1, color: tab === 2 ? '#a78bfa' : 'text.secondary' }}
            />
          </Tabs>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          {tab === 0 && <Maximizacion />}
          {tab === 1 && <Minimizacion />}
          {tab === 2 && <Playground />}
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default App
