import { useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, Cell, Treemap
} from 'recharts'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChartColumn, faChartLine } from '@fortawesome/free-solid-svg-icons'

export type ChartType = 'bar' | 'stacked-bar' | 'treemap'
type StackedView = 'bars' | 'lines'

interface BarChartData {
  name: string
  value: number
}

interface StackedBarSeries {
  name: string
  data: number[]
}
interface StackedBarChartData {
  categories: string[]
  series: StackedBarSeries[]
}

interface TreemapData {
  name: string
  size: number
}

interface ChartWrapperProps {
  type: ChartType
  title: string
  colors: string[]
  barData?: BarChartData[]
  stackedData?: StackedBarChartData
  treemapData?: TreemapData[]
  height?: number
  className?: string
  // Shows the bars/lines toggle of a stacked chart, and is the name its choice is saved with
  viewKey?: string
}

// ── Shared bar tooltip ──────────────────────────────────────────────────────

interface TooltipPayloadEntry {
  name: string
  value: number
  color: string
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: TooltipPayloadEntry[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-black border border-gray-700 p-2 text-white text-xs">
        <p className="font-bold mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

// ── 100% stacked bar tooltip (shows % + raw) ────────────────────────────────

interface StackedTooltipEntry {
  name: string
  value: number
  color: string
  payload: Record<string, number>
}

const StackedBarTooltip = ({ active, payload, label }: { active?: boolean; payload?: StackedTooltipEntry[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-black border border-gray-700 p-2 text-white text-xs max-w-64">
        <p className="font-bold mb-1">{label}</p>
        {payload.map((entry, index) => {
          const raw = entry.payload[`_raw_${entry.name}`]
          return (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(1)}%{raw !== undefined ? ` (${raw})` : ''}
            </p>
          )
        })}
      </div>
    )
  }
  return null
}

// ── Treemap cell renderer ───────────────────────────────────────────────────

interface TreemapContentProps {
  x?: number
  y?: number
  width?: number
  height?: number
  name?: string
  value?: number
  colors: string[]
  index?: number
}

const CustomTreemapContent = ({ x, y, width, height, name, value, colors, index }: TreemapContentProps) => {
  if (x === undefined || y === undefined || !width || !height) return null
  const color = colors[(index || 0) % colors.length]
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={color} stroke="#1e293b" strokeWidth={2} />
      {width > 50 && height > 30 && (
        <text x={x + width / 2} y={y + height / 2} textAnchor="middle" fill="#fff" fontSize={12} fontWeight="bold">
          {name}
        </text>
      )}
      {width > 50 && height > 50 && (
        <text x={x + width / 2} y={y + height / 2 + 16} textAnchor="middle" fill="#fff" fontSize={10}>
          {value}
        </text>
      )}
    </g>
  )
}

// ── Normalise raw stacked data → 0-100% per column ─────────────────────────

function normalizeStackedData(stackedData: StackedBarChartData): Record<string, string | number>[] {
  return stackedData.categories.map((cat, i) => {
    const total = stackedData.series.reduce((sum, s) => sum + (s.data[i] || 0), 0)
    const entry: Record<string, string | number> = { name: cat }
    stackedData.series.forEach(s => {
      const raw = s.data[i] || 0
      entry[s.name] = total > 0 ? parseFloat(((raw / total) * 100).toFixed(2)) : 0
      entry[`_raw_${s.name}`] = raw
    })
    return entry
  })
}

// ── Bars/lines toggle of the stacked charts ─────────────────────────────────

const VIEW_OPTIONS = [
  { view: 'bars', label: 'Show as bars', icon: faChartColumn },
  { view: 'lines', label: 'Show as lines', icon: faChartLine },
] as const

const ViewToggle = ({ view, onChange }: { view: StackedView; onChange: (view: StackedView) => void }) => (
  <div className="absolute right-0 top-0 flex rounded border border-gray-700 overflow-hidden">
    {VIEW_OPTIONS.map(option => (
      <button
        key={option.view}
        type="button"
        title={option.label}
        aria-label={option.label}
        aria-pressed={view === option.view}
        onClick={() => onChange(option.view)}
        className={`px-2 py-1 text-sm ${view === option.view ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
      >
        <FontAwesomeIcon icon={option.icon} />
      </button>
    ))}
  </div>
)

// ── Main component ──────────────────────────────────────────────────────────

export default function ChartWrapper({ type, title, colors, barData, stackedData, treemapData, height = 350, className, viewKey }: ChartWrapperProps) {
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(new Set())
  const [view, setView] = useState<StackedView>(() =>
    viewKey && localStorage.getItem(`chart-view-${viewKey}`) === 'lines' ? 'lines' : 'bars'
  )

  const changeView = (newView: StackedView) => {
    if (viewKey) localStorage.setItem(`chart-view-${viewKey}`, newView)
    setView(newView)
  }

  const toggleSeries = (dataKey: string) => {
    setHiddenSeries(prev => {
      const next = new Set(prev)
      if (next.has(dataKey)) next.delete(dataKey)
      else next.add(dataKey)
      return next
    })
  }

  const legendFormatter = (value: string) => (
    <span style={{ color: hiddenSeries.has(value) ? '#555' : '#f0f0f0', cursor: 'pointer' }}>
      {value}
    </span>
  )

  return (
    <div className={className}>
      <div className="relative mb-2">
        <h3 className="text-center text-lg font-semibold text-gray-100 px-16">{title}</h3>
        {viewKey && <ViewToggle view={view} onChange={changeView} />}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        {type === 'bar' && barData ? (
          <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" tick={{ fill: '#fff', fontSize: 12 }} angle={-30} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: '#fff' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" label={{ position: 'top', fill: '#fff', fontSize: 11 }}>
              {barData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        ) : type === 'stacked-bar' && stackedData && view === 'lines' ? (
          <LineChart
            data={normalizeStackedData(stackedData)}
            margin={{ top: 10, right: 20, left: 10, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#fff', fontSize: 12 }} angle={-30} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: '#fff' }} tickFormatter={(v: number) => `${v}%`} domain={[0, 'auto']} />
            <Tooltip content={<StackedBarTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: 8 }}
              iconType="circle"
              formatter={legendFormatter}
              onClick={(e) => toggleSeries(String(e.dataKey ?? e.value))}
            />
            {stackedData.series.map((s, i) => (
              <Line
                key={s.name}
                type="linear"
                dataKey={s.name}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                dot={{ r: 4, fill: colors[i % colors.length], stroke: '#1f2937', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
                hide={hiddenSeries.has(s.name)}
              />
            ))}
          </LineChart>
        ) : type === 'stacked-bar' && stackedData ? (
          <BarChart
            data={normalizeStackedData(stackedData)}
            margin={{ top: 10, right: 20, left: 10, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" tick={{ fill: '#fff', fontSize: 12 }} angle={-30} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: '#fff' }} tickFormatter={(v: number) => `${v}%`} domain={[0, 100]} />
            <Tooltip content={<StackedBarTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: 8 }}
              formatter={legendFormatter}
              onClick={(e) => toggleSeries(String(e.dataKey ?? e.value))}
            />
            {stackedData.series.map((s, i) => (
              <Bar
                key={s.name}
                dataKey={s.name}
                stackId="a"
                fill={colors[i % colors.length]}
                hide={hiddenSeries.has(s.name)}
              />
            ))}
          </BarChart>
        ) : type === 'treemap' && treemapData ? (
          <Treemap
            data={treemapData}
            dataKey="size"
            content={<CustomTreemapContent colors={colors} />}
          />
        ) : (
          <BarChart data={[]}><CartesianGrid /></BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
