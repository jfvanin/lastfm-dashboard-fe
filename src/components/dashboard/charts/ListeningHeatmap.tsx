import type { HeatmapCell } from '@/api/api'

interface ListeningHeatmapProps {
  data: HeatmapCell[]
  color: string
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
const LEGEND_LEVELS = [0, 0.25, 0.5, 0.75, 1]

// Any scrobble has to be visible, so the scale starts at 15%
const getCellStyle = (level: number, color: string) =>
  level > 0 ? { backgroundColor: color, opacity: 0.15 + level * 0.85 } : { backgroundColor: '#1f2937' }

export default function ListeningHeatmap({ data, color }: ListeningHeatmapProps) {
  if (!data.length) return null

  const counts = new Map(data.map(cell => [`${cell.weekday}-${cell.hour}`, cell.count]))
  const max = Math.max(...data.map(cell => cell.count))

  return (
    <div className="m-6 ml-3 mr-4">
      <h3 className="text-center text-lg font-semibold text-gray-100 mb-2">When You Listen to Music</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] table-fixed border-separate border-spacing-0.5 text-xs text-gray-300">
          <thead>
            <tr>
              <th className="w-10" aria-label="Weekday" />
              {HOURS.map(hour => (
                <th key={hour} scope="col" className="font-normal">{hour}h</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WEEKDAYS.map((weekday, index) => (
              <tr key={weekday}>
                <th scope="row" className="font-normal text-left">{weekday}</th>
                {HOURS.map(hour => {
                  const count = counts.get(`${index + 1}-${hour}`) ?? 0
                  const label = `${weekday} ${hour}h: ${count} scrobbles`
                  return (
                    <td key={hour} title={label} className="p-0">
                      <div role="img" aria-label={label} className="h-7 rounded-sm" style={getCellStyle(count / max, color)} />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-end gap-1 mt-2 text-xs text-gray-400">
        <span>0</span>
        {LEGEND_LEVELS.map(level => (
          <div key={level} className="w-4 h-4 rounded-sm" style={getCellStyle(level, color)} />
        ))}
        <span>{max} scrobbles</span>
      </div>
    </div>
  )
}
