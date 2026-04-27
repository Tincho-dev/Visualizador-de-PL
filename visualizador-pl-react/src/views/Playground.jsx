import { useState, useMemo } from 'react'
import {
  Box, Paper, Typography, Button, IconButton, Tooltip,
  ToggleButton, ToggleButtonGroup, Divider, Chip,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'

import CoefSlider from '../components/CoefSlider'
import ObjectiveCard from '../components/ObjectiveCard'
import ZSliderPanel from '../components/ZSliderPanel'
import ResultBox from '../components/ResultBox'
import LegendPanel from '../components/LegendPanel'
import PlCanvas from '../components/PlCanvas'
import { feasiblePoly, optimalVertex, computeView } from '../utils/plMath'

// ── Paleta de colores cíclica para restricciones ─────────────────────────────
const PALETTE = [
  '#f87171', '#60a5fa', '#34d399', '#e879f9',
  '#fbbf24', '#fb923c', '#a78bfa', '#2dd4bf',
  '#f472b6', '#86efac',
]

let nextId = 1
const makeConstraint = (overrides = {}) => ({
  id: nextId++,
  a: 1,
  b: 1,
  c: 10,
  leq: true,
  ...overrides,
})

const DEFAULT_CONSTRAINTS = [
  makeConstraint({ a: 2, b: 1, c: 14, leq: true }),
  makeConstraint({ a: 1, b: 2, c: 14, leq: true }),
  makeConstraint({ a: 1, b: 1, c: 8,  leq: true }),
]

function SectionTitle({ children, color = '#60a5fa' }) {
  return (
    <Typography sx={{
      fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.2px',
      textTransform: 'uppercase', color,
      mb: 1, pb: 0.6, borderBottom: '1px solid', borderColor: 'divider',
    }}>
      {children}
    </Typography>
  )
}

// ── Tarjeta de restricción dinámica ──────────────────────────────────────────
function DynamicConstraintCard({ constraint, index, color, onUpdate, onDelete, canDelete }) {
  const { a, b, c, leq } = constraint
  const fmtA = (v) => Math.abs(v) % 1 === 0 ? String(Math.abs(v)) : Math.abs(v).toFixed(1)
  const signB = b < 0 ? '−' : '+'

  return (
    <Paper sx={{
      bgcolor: '#0f1117', borderRadius: 2, p: 1.4, mb: 1,
      borderLeft: `3px solid ${color}`,
      position: 'relative',
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            label={`R${index + 1}`}
            size="small"
            sx={{ bgcolor: color + '22', color, fontWeight: 700, fontSize: '0.7rem', height: 20, border: `1px solid ${color}44` }}
          />
          {/* Fórmula inline */}
          <Typography sx={{ fontSize: '0.78rem', fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}>
            <span style={{ color: a < 0 ? '#f87171' : '#e0e0e0', fontWeight: 700 }}>
              {a < 0 ? '−' : ''}{fmtA(a)}
            </span>
            <span style={{ color: '#4b5563' }}> x₁ </span>
            <span style={{ color: '#4b5563' }}>{signB} </span>
            <span style={{ color: b < 0 ? '#f87171' : '#e0e0e0', fontWeight: 700 }}>{fmtA(b)}</span>
            <span style={{ color: '#4b5563' }}> x₂ {leq ? '≤' : '≥'} </span>
            <span style={{ color: '#e0e0e0', fontWeight: 700 }}>
              {c % 1 === 0 ? c : c.toFixed(1)}
            </span>
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {/* Toggle ≤ / ≥ */}
          <ToggleButtonGroup
            value={leq ? 'leq' : 'geq'}
            exclusive
            size="small"
            onChange={(_, v) => { if (v) onUpdate('leq', v === 'leq') }}
            sx={{ height: 24 }}
          >
            <ToggleButton value="leq" sx={{
              fontSize: '0.7rem', px: 0.8, py: 0,
              '&.Mui-selected': { bgcolor: color + '33', color },
            }}>≤</ToggleButton>
            <ToggleButton value="geq" sx={{
              fontSize: '0.7rem', px: 0.8, py: 0,
              '&.Mui-selected': { bgcolor: color + '33', color },
            }}>≥</ToggleButton>
          </ToggleButtonGroup>

          {/* Botón eliminar */}
          <Tooltip title="Eliminar restricción">
            <span>
              <IconButton
                size="small"
                disabled={!canDelete}
                onClick={onDelete}
                sx={{ color: canDelete ? '#6b7280' : '#2d3a50', '&:hover': { color: '#f87171' }, p: 0.3 }}
              >
                <DeleteOutlineIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Box>

      {/* Sliders */}
      <CoefSlider label="x₁" value={a} onChange={(v) => onUpdate('a', v)} accentColor={color} />
      <CoefSlider label="x₂" value={b} onChange={(v) => onUpdate('b', v)} accentColor={color} />

      {/* RHS */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, pt: 1, borderTop: '1px solid #1a2035' }}>
        <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary', minWidth: 16 }}>
          {leq ? '≤' : '≥'}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          <Typography sx={{ width: 22, textAlign: 'right', fontSize: '0.73rem', color: 'text.secondary', flexShrink: 0 }}>
            b
          </Typography>
          <Box sx={{ flex: 1 }}>
            <Box component="input"
              type="range" min={0} max={50} step={1} value={c}
              onChange={(e) => onUpdate('c', parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: color, cursor: 'pointer', height: 4 }}
            />
          </Box>
          <Typography sx={{
            width: 34, textAlign: 'right', fontSize: '0.78rem', fontWeight: 600,
            fontVariantNumeric: 'tabular-nums', color: '#e0e0e0', flexShrink: 0,
          }}>
            {c % 1 === 0 ? c : c.toFixed(1)}
          </Typography>
        </Box>
      </Box>
    </Paper>
  )
}

// ── Vista principal Playground ────────────────────────────────────────────────
export default function Playground() {
  const [constraints, setConstraints] = useState(DEFAULT_CONSTRAINTS.map(c => ({ ...c })))
  const [cx, setCx] = useState(3)
  const [cy, setCy] = useState(2)
  const [mode, setMode] = useState('max')
  const [zValue, setZValue] = useState(null)

  // ── Mutadores de restricciones ──
  const addConstraint = () => {
    setConstraints(prev => [...prev, makeConstraint()])
    setZValue(null)
  }

  const deleteConstraint = (id) => {
    setConstraints(prev => prev.filter(c => c.id !== id))
    setZValue(null)
  }

  const updateConstraint = (id, field, val) => {
    setConstraints(prev => prev.map(c => c.id === id ? { ...c, [field]: val } : c))
  }

  const handleReset = () => {
    nextId = 1
    setConstraints(DEFAULT_CONSTRAINTS.map(c => ({ ...c, id: nextId++ })))
    setCx(3); setCy(2); setMode('max'); setZValue(null)
  }

  // ── Cálculo ──
  const fullConstraints = constraints.map(({ a, b, c, leq }) => ({ a, b, c, leq }))

  const poly = useMemo(() => {
    const view = computeView(fullConstraints)
    return feasiblePoly(fullConstraints, view)
  }, [constraints])

  const opt = useMemo(() => optimalVertex(poly, cx, cy, mode), [poly, cx, cy, mode])
  const optZ = opt ? opt.Z : 0

  const zMax = mode === 'max'
    ? Math.max(optZ * 1.4, 10)
    : Math.max(optZ * 3, 10)

  const currentZ = zValue === null
    ? (mode === 'max' ? 0 : zMax)
    : Math.min(Math.max(zValue, 0), zMax)

  const accentColor = mode === 'max' ? '#a78bfa' : '#fb923c'
  const resultColor = mode === 'max' ? '#4ade80' : '#fb923c'

  const constraintColors = constraints.map((_, i) => PALETTE[i % PALETTE.length])

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      {/* ══ Panel lateral ══ */}
      <Paper square sx={{
        width: 340, minWidth: 310,
        bgcolor: 'background.paper',
        borderRight: '1px solid', borderColor: 'divider',
        display: 'flex', flexDirection: 'column', gap: 1.6,
        p: 1.8, overflowY: 'auto',
      }}>

        {/* Modo max / min */}
        <Box>
          <SectionTitle color={accentColor}>Modo</SectionTitle>
          <ToggleButtonGroup
            value={mode}
            exclusive
            fullWidth
            onChange={(_, v) => { if (v) { setMode(v); setZValue(null) } }}
            size="small"
          >
            <ToggleButton value="max" sx={{
              gap: 0.7, fontSize: '0.8rem', fontWeight: 600,
              '&.Mui-selected': { bgcolor: '#a78bfa22', color: '#a78bfa', borderColor: '#a78bfa55' },
            }}>
              <TrendingUpIcon fontSize="small" /> Maximizar
            </ToggleButton>
            <ToggleButton value="min" sx={{
              gap: 0.7, fontSize: '0.8rem', fontWeight: 600,
              '&.Mui-selected': { bgcolor: '#fb923c22', color: '#fb923c', borderColor: '#fb923c55' },
            }}>
              <TrendingDownIcon fontSize="small" /> Minimizar
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Función objetivo */}
        <Box>
          <SectionTitle color={accentColor}>Función Objetivo</SectionTitle>
          <ObjectiveCard
            mode={mode}
            cx={cx} cy={cy}
            onChangeCx={setCx} onChangeCy={setCy}
            accentColor={accentColor}
          />
        </Box>

        {/* Restricciones dinámicas */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, pb: 0.6, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.2px', textTransform: 'uppercase', color: '#60a5fa' }}>
              Restricciones
              <Chip label={constraints.length} size="small" sx={{ ml: 1, height: 16, fontSize: '0.65rem', bgcolor: '#1e2d45', color: '#9ca3af' }} />
            </Typography>
            <Tooltip title="Agregar restricción">
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addConstraint}
                sx={{
                  fontSize: '0.72rem', py: 0.3, px: 1,
                  borderColor: '#2d3a50', color: '#9ca3af',
                  '&:hover': { borderColor: '#60a5fa', color: '#60a5fa' },
                }}
              >
                Agregar
              </Button>
            </Tooltip>
          </Box>

          {constraints.map((c, i) => (
            <DynamicConstraintCard
              key={c.id}
              constraint={c}
              index={i}
              color={PALETTE[i % PALETTE.length]}
              onUpdate={(field, val) => updateConstraint(c.id, field, val)}
              onDelete={() => deleteConstraint(c.id)}
              canDelete={constraints.length > 1}
            />
          ))}
        </Box>

        {/* Slider Z */}
        <Box>
          <SectionTitle color={accentColor}>Desplazar Recta Objetivo</SectionTitle>
          <ZSliderPanel
            zValue={currentZ}
            zMax={zMax}
            zOpt={opt ? optZ : null}
            onChange={setZValue}
            accentColor={accentColor}
          />
        </Box>

        {/* Resultado */}
        <Box>
          <SectionTitle color={accentColor}>Solución Óptima</SectionTitle>
          <ResultBox opt={opt} mode={mode} accentColor={resultColor} />
        </Box>

        {/* Leyenda */}
        <Box>
          <SectionTitle color={accentColor}>Leyenda</SectionTitle>
          <LegendPanel
            constraintColors={constraintColors}
            constraintLabels={constraints.map((_, i) => `Restricción ${i + 1}`)}
            accentColor={accentColor}
            mode={mode}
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
            '&:hover': { borderColor: accentColor, color: 'text.primary' },
          }}
        >
          Restablecer
        </Button>
      </Paper>

      {/* ══ Canvas ══ */}
      <PlCanvas
        constraints={fullConstraints}
        objective={{ cx, cy }}
        zValue={currentZ}
        mode={mode}
        accentColor={accentColor}
      />
    </Box>
  )
}
