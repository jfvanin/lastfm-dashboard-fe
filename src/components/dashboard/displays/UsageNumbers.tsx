import type { UsageStatistics } from '@/api/api'

interface UsageNumbersProps {
  usage: UsageStatistics
}

const format = (value: number, decimals = 0) =>
  value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

const percentage = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0)

export default function UsageNumbers({ usage }: UsageNumbersProps) {
  if (!usage.scrobbles) return null

  const numbers = [
    {
      label: 'Scrobbles',
      value: format(usage.scrobbles),
      detail: `${format(usage.scrobbles / Math.max(usage.daysWithMusic, 1))} per day with music`,
    },
    {
      label: 'Days with music',
      value: format(usage.daysWithMusic),
      detail: `${percentage(usage.daysWithMusic, usage.daysOfYear)}% of ${usage.daysOfYear} days`,
    },
    {
      label: 'Artists',
      value: format(usage.artists),
      detail: `${format(usage.scrobbles / Math.max(usage.artists, 1))} scrobbles each on average`,
    },
    // There is no way to know which artists are new on the first year with data
    ...(usage.newArtists === null ? [] : [{
      label: 'New artists',
      value: format(usage.newArtists),
      detail: `${percentage(usage.newArtists, usage.artists)}% of the artists`,
    }]),
    ...(usage.averageAge === null ? [] : [{
      label: 'Average music age',
      value: `${format(usage.averageAge)} years`,
      detail: `from ${percentage(usage.scrobblesWithAge, usage.scrobbles)}% of the scrobbles, the ones with album year`,
    }]),
  ]

  return (
    <ul className="flex flex-wrap gap-4 m-6 ml-3 mr-4">
      {numbers.map(number => (
        <li key={number.label} className="bg-gray-800 text-white p-4 rounded-lg shadow-md flex-1 min-w-40">
          <div className="text-sm text-gray-400">{number.label}</div>
          <div className="text-2xl font-bold">{number.value}</div>
          <div className="text-xs text-gray-400">{number.detail}</div>
        </li>
      ))}
    </ul>
  )
}
