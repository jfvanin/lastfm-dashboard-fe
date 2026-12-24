import { useState, useCallback } from 'react'
import {
  loadDecadeStatistics,
  loadGeneralStatistics,
  loadOriginStatistics,
  loadTagStatistics,
  loadUsageStatistics,
  type Top5Statistics,
  type UsageStatistics
} from '@/api/api'
import {
  type TopAlbumsResponse,
  type TopTracksResponse
} from '@/api/lastFmApi'
import { processDecadeData, processCountryData, processTagData } from '@/components/dashboard/utils/chartHelpers'

export interface BarDataItem {
  name: string
  value: number
}

export interface StackedDataItem {
  name: string
  [key: string]: string | number
}

export interface TreemapDataItem {
  name: string
  size: number
}

export interface ChartData {
  decadesData: BarDataItem[]
  originData: BarDataItem[]
  tagData: TreemapDataItem[]
  listTop5: Top5Statistics
  usage: UsageStatistics | null
  fullDecadesData: { categories: string[], series: { name: string; data: number[] }[] }
  fullOriginData: { categories: string[], series: { name: string; data: number[] }[] }
  fullTagsData: { categories: string[], series: { name: string; data: number[] }[] }
  topAlbums: TopAlbumsResponse
  topTracks: TopTracksResponse
}

const initialData: ChartData = {
  decadesData: [],
  originData: [],
  tagData: [],
  listTop5: { top5ScrobbleDays: [], top5Streaks: [], top5MostScrobbleArtists: [], top5MostScrobbleAlbums: [], top5MostScrobbleTracks: [] },
  usage: null,
  fullDecadesData: { categories: [], series: [] },
  fullOriginData: { categories: [], series: [] },
  fullTagsData: { categories: [], series: [] },
  topAlbums: {} as TopAlbumsResponse,
  topTracks: {} as TopTracksResponse,
}

export function useChartData() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ChartData>(initialData)

  const fetchAllData = useCallback(async (user: string, selectedYear: number) => {
    if (!user) return
    setLoading(true)

    try {
      const [decadeRes, originRes, tagRes] = await Promise.all([
        loadDecadeStatistics(user, selectedYear > 0 ? selectedYear : null),
        loadOriginStatistics(user, selectedYear > 0 ? selectedYear : null),
        loadTagStatistics(user, selectedYear > 0 ? selectedYear : null),
      ])

      if (selectedYear === -1) {
        const decadeCategories = decadeRes.map((x: { _id: string }) => x._id)
        const originCategories = originRes.map((x: { _id: string }) => x._id)
        const tagCategories = tagRes.map((x: { _id: string }) => x._id)

        const fullDecadesData = {
          categories: decadeCategories,
          series: processDecadeData(decadeRes, decadeCategories)
        }
        const fullOriginData = {
          categories: originCategories,
          series: processCountryData(originRes, originCategories)
        }
        const fullTagsData = {
          categories: tagCategories,
          series: processTagData(tagRes, tagCategories)
        }

        /*const [topAlbums, topTracks] = await Promise.all([
          getTopAlbums(user),
          getTopTracks(user),
        ])*/

        setData(prev => ({
          ...prev,
          fullDecadesData,
          fullOriginData,
          fullTagsData,
          /*topAlbums,
          topTracks,*/
        }))
      } else {
        const decadesData: BarDataItem[] = decadeRes.map((x: { _id: string; count: number }) => ({ name: x._id, value: x.count }))
        const originData: BarDataItem[] = originRes.map((x: { _id: string; count: number }) => ({ name: x._id, value: x.count }))
        const tagData: TreemapDataItem[] = tagRes.map((x: { _id: string; count: number }) => ({ name: x._id, size: x.count }))

        const [listTop5, usage] = await Promise.all([
          loadGeneralStatistics(user, selectedYear),
          // The rest of the page doesn't depend on it
          loadUsageStatistics(user, selectedYear).catch(() => null),
        ])

        setData(prev => ({
          ...prev,
          decadesData,
          originData,
          tagData,
          listTop5,
          usage,
        }))
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  return { loading, data, fetchAllData }
}
