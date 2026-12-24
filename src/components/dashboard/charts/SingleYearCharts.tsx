import ChartWrapper from './ChartWrapper'
import ListeningHeatmap from './ListeningHeatmap'
import TopListsDisplay from '../displays/TopListsDisplay'
import UsageNumbers from '../displays/UsageNumbers'
import type { Top5Statistics, UsageStatistics } from '@/api/api'

interface SingleYearChartsProps {
  decadesData: { name: string; value: number }[]
  originData: { name: string; value: number }[]
  tagData: { name: string; size: number }[]
  listTop5: Top5Statistics
  usage: UsageStatistics | null
  colors: string[]
}

export default function SingleYearCharts({ decadesData, originData, tagData, listTop5, usage, colors }: SingleYearChartsProps) {
  return (
    <div>
      {usage && <UsageNumbers usage={usage} />}
      <div className="flex flex-wrap ml-3 mr-4">
        <ChartWrapper type="bar" title="Albums' Decades" barData={decadesData} colors={colors} className="flex-1 min-w-[380px]" />
        <ChartWrapper type="bar" title="Artists' Country of Origin" barData={originData} colors={colors} className="flex-1 min-w-[380px]" />
        <ChartWrapper type="treemap" title="Music Main Tags" treemapData={tagData} colors={colors} className="flex-1 min-w-[380px]" />
      </div>
      {usage && <ListeningHeatmap data={usage.heatmap} color={colors[0]} />}
      <TopListsDisplay listTop5={listTop5} />
    </div>
  )
}
