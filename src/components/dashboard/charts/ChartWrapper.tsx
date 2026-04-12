import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, Cell, Treemap
} from 'recharts'

export type ChartType = 'bar' | 'stacked-bar' | 'treemap'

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
}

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

export default function ChartWrapper({ type, title, colors, barData, stackedData, treemapData, height = 350, className }: ChartWrapperProps) {
  return (
    <div className={className}>
      <h3 className="text-center text-lg font-semibold text-gray-100 mb-2">{title}</h3>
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
        ) : type === 'stacked-bar' && stackedData ? (
          <BarChart
            data={stackedData.categories.map((cat, i) => {
              const entry: { name: string; [key: string]: string | number } = { name: cat }
              stackedData.series.forEach(s => { entry[s.name] = s.data[i] || 0 })
              return entry
            })}
            margin={{ top: 10, right: 20, left: 0, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" tick={{ fill: '#fff', fontSize: 12 }} angle={-30} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: '#fff' }} tickFormatter={(v) => `${v}%`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ color: '#f0f0f0' }} />
            {stackedData.series.map((s, i) => (
              <Bar key={s.name} dataKey={s.name} stackId="a" fill={colors[i % colors.length]} />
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
