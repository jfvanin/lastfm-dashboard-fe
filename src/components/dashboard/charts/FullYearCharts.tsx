import ChartWrapper from './ChartWrapper'
import LastFmAlbumsDisplay from '../displays/LastFmAlbumsDisplay'
import type { TopAlbumsResponse, TopTracksResponse } from '@/api/lastFmApi'

interface FullYearChartsProps {
  fullDecadesData: { categories: string[]; series: { name: string; data: number[] }[] }
  fullOriginData: { categories: string[]; series: { name: string; data: number[] }[] }
  fullTagsData: { categories: string[]; series: { name: string; data: number[] }[] }
  topAlbums: TopAlbumsResponse
  topTracks: TopTracksResponse
  colors: string[]
}

export default function FullYearCharts({ fullDecadesData, fullOriginData, fullTagsData, topAlbums, topTracks, colors }: FullYearChartsProps) {
  return (
    <div className="ml-3 mr-4">
      <ChartWrapper type="stacked-bar" title="Albums' Decades" stackedData={fullDecadesData} colors={colors} height={350} />
      <ChartWrapper type="stacked-bar" title="Artists' Country of Origin" stackedData={fullOriginData} colors={colors} height={350} />
      <ChartWrapper type="stacked-bar" title="Top 10 Main Tags by Year" stackedData={fullTagsData} colors={colors} height={350} />
    </div>
  )
  /* <LastFmAlbumsDisplay topAlbums={topAlbums} topTracks={topTracks} /> */
}
