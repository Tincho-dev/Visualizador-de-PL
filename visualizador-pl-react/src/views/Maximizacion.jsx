import { useState, useMemo } from 'react'
import { Box, Paper, Typography, Button, Divider } from '@mui/material'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import ConstraintCard from '../components/ConstraintCard'
import ObjectiveCard from '../components/ObjectiveCard'
import ZSliderPanel from '../components/ZSliderPanel'
import ResultBox from '../components/ResultBox'
import LegendPanel from '../components/LegendPanel'
import PlCanvas from '../components/PlCanvas'
import { feasiblePoly, optimalVertex, computeView } from '../utils/plMath'

const ACCENT = '#4ade80'
const CONSTRAINT_COLORS = ['#f87171', '#fb923c', '#34d399']
const CONSTRAINT_LABELS = ['Restricción 1', 'Restricción 2', 'Restricción 3']

const DEFAULTS = {
  constraints: [
    { a: 2, b: 1, c: 14 },
    { a: 1, b: 2, c: 14 },
    { a: 1, b: 1, c: 8 },
  ],
  cx: 3,
  cy: 2,
}

function sectionTitle(text) {
  return (
    <Typography
      sx={{
        fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.2px',
        textTransform: 'uppercase', color: 'primary.main',
        mb: 1, pb: 0.6, borderBottom: '1px solid', borderColor: 'divider',
      }}
    >
      {text}
    </Typography>
  )
}

export default function Maximizacion() {
  const [constraints, setConstraints] = useState(DEFAULTS.constraints.map((c) => ({ ...c })))
  const [cx, setCx] = useState(DEFAULTS.cx)
  const [cy, setCy] = useState(DEFAULTS.cy)
  const [zValue, setZValue] = useState(0)

  const updateConstraint = (i, field, val) => {
    setConstraints((prev) => prev.map((c, j) => (j === i ? { ...c, [field]: val } : c)))
  }

  const fullConstraints = constraints.map((c) => ({ ...c, leq: true }))

  const poly = useMemo(() => {
    const view = computeView(fullConstraints)
    return feasiblePoly(fullConstraints, view)
  }, [constraints])

  const opt = useMemo(() => optimalVertex(poly, cx, cy, 'max'), [poly, cx, cy])
  const optZ = opt ? opt.Z : 0
  const zMax = Math.max(optZ * 1.3, 10)

  const handleReset = () => {
    setConstraints(DEFAULTS.constraints.map((c) => ({ ...c })))
    setCx(DEFAULTS.cx)
    setCy(DEFAULTS.cy)
    setZValue(0)
  }

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* ── Side panel ── */}
      <Paper
        square
        sx={{
          width: 330, minWidth: 300, bgcolor: 'background.paper',
          borderRight: '1px solid', borderColor: 'divider',
          display: 'flex', flexDirection: 'column', gap: 1.8,
          p: 1.8, overflowY: 'auto',
        }}
      >
        {/* Restricciones */}
        <Box>
          {sectionTitle('Restricciones (≤)')}
          {constraints.map((c, i) => (
            <ConstraintCard
              key={i}
              label={`R${i + 1}`}
              borderColor={CONSTRAINT_COLORS[i]}
              accentColor={CONSTRAINT_COLORS[i]}
              a={c.a} b={c.b} c={c.c}
              ineqSign="≤"
              onChangeA={(v) => updateConstraint(i, 'a', v)}
              onChangeB={(v) => updateConstraint(i, 'b', v)}
              onChangeC={(v) => updateConstraint(i, 'c', v)}
            />
          ))}
        </Box>

        {/* Función objetivo */}
        <Box>
          {sectionTitle('Función Objetivo')}
          <ObjectiveCard
            mode="max"
            cx={cx} cy={cy}
            onChangeCx={setCx} onChangeCy={setCy}
            accentColor="#a78bfa"
          />
        </Box>

        {/* Slider Z */}
        <Box>
          {sectionTitle('Desplazar Recta Objetivo')}
          <ZSliderPanel
            zValue={Math.min(zValue, zMax)}
            zMax={zMax}
            zOpt={opt ? optZ : null}
            onChange={setZValue}
            accentColor="#a78bfa"
          />
        </Box>

        {/* Resultado */}
        <Box>
          {sectionTitle('Solución Óptima')}
          <ResultBox opt={opt} mode="max" accentColor={ACCENT} />
        </Box>

        {/* Leyenda */}
        <Box>
          {sectionTitle('Leyenda')}
          <LegendPanel
            constraintColors={CONSTRAINT_COLORS}
            constraintLabels={CONSTRAINT_LABELS}
            accentColor="#a78bfa"
            mode="max"
          />
        </Box>

        {/* Reset */}
        <Button
          variant="outlined"
          size="small"
          startIcon={<RestartAltIcon />}
          onClick={handleReset}
          sx={{
            borderColor: '#2d3a50', color: 'text.secondary', fontSize: '0.78rem',
            '&:hover': { borderColor: 'primary.main', color: 'text.primary' },
          }}
        >
          Restablecer valores por defecto
        </Button>
      </Paper>

      {/* ── Canvas ── */}
      <PlCanvas
        constraints={fullConstraints}
        objective={{ cx, cy }}
        zValue={Math.min(zValue, zMax)}
        mode="max"
        accentColor="#a78bfa"
      />
    </Box>
  )
}
