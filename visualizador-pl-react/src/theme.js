import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0f1117',
      paper: '#161b27',
    },
    primary: {
      main: '#60a5fa',
    },
    secondary: {
      main: '#fb923c',
    },
    success: {
      main: '#4ade80',
    },
    divider: '#1e2d45',
  },
  typography: {
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          textTransform: 'none',
          fontSize: '0.92rem',
        },
      },
    },
  },
})

export default theme
