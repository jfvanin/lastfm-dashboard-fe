import { useState, useEffect, useRef } from 'react'
import YearTabs from './dashboard/displays/YearTabs'
import FullYearCharts from './dashboard/charts/FullYearCharts'
import SingleYearCharts from './dashboard/charts/SingleYearCharts'
import ThemeSelector from './dashboard/displays/ThemeSelector'
import { useChartData } from '../hooks/useChartData'
import { useYearManagement } from '../hooks/useYearManagement'

const CHART_PALETTES: Record<string, string[]> = {
  palette1: ['#008FFB', '#00E396', '#FEB019', '#FF4560', '#775DD0', '#3F51B5', '#546E7A', '#D4526E', '#13D8AA', '#A5978B'],
  palette2: ['#3F51B5', '#03A9F4', '#4CAF50', '#F9CE1D', '#FF9800', '#FF5722', '#9C27B0', '#00BCD4', '#8BC34A', '#795548'],
  palette3: ['#33B2DF', '#546E7A', '#D4526E', '#13D8AA', '#A5978B', '#4ECDC4', '#C7F464', '#81D4FA', '#FD6575', '#FF9800'],
  palette4: ['#4ECDC4', '#C7F464', '#81D4FA', '#546E7A', '#FD6575', '#33B2DF', '#D4526E', '#13D8AA', '#A5978B', '#FF9800'],
  palette5: ['#2B908F', '#F9A3A4', '#90EE7E', '#FA4443', '#449DD1', '#F86624', '#EA3546', '#662E9B', '#D7263D', '#1B998B'],
  palette6: ['#D7263D', '#1B998B', '#2E294E', '#F46036', '#E2C044', '#A3D977', '#F08030', '#2196F3', '#FF5722', '#9C27B0'],
  palette7: ['#662E9B', '#F86624', '#F9C80E', '#EA3546', '#43BCCD', '#5C4742', '#A5978B', '#8D5B4C', '#A300D6', '#7D02EB'],
  palette8: ['#5C4742', '#A5978B', '#8D5B4C', '#662E9B', '#F86624', '#F9C80E', '#EA3546', '#43BCCD', '#A300D6', '#7D02EB'],
  palette9: ['#A300D6', '#7D02EB', '#5653FE', '#2983FF', '#00B1F2', '#00E396', '#008FFB', '#FEB019', '#FF4560', '#775DD0'],
  palette10: ['#4CAF50', '#8BC34A', '#CDDC39', '#FFEB3B', '#FF9800', '#FF5722', '#F44336', '#E91E63', '#9C27B0', '#673AB7'],
}

interface DashboardProps {
  user?: string
  years?: number[]
  theme?: string
  onSetTheme: (theme: string) => void
}

export default function DashboardComponent({ user, years: propYears, theme: propTheme, onSetTheme }: DashboardProps) {
  const [currentTheme, setCurrentTheme] = useState(propTheme || 'palette10')
  const colors = CHART_PALETTES[currentTheme] || CHART_PALETTES.palette10

  const { selectedYear, years, addYear, setYears, selectYear } = useYearManagement(propYears || [])
  const { loading, data, fetchAllData } = useChartData()

  const prevUserRef = useRef<string | undefined>()
  const prevYearRef = useRef<number>()

  useEffect(() => {
    if (propYears) setYears(propYears)
  }, [propYears, setYears])

  useEffect(() => {
    if (propTheme) {
      setCurrentTheme(propTheme)
    }
  }, [propTheme])

  useEffect(() => {
    if (user && (user !== prevUserRef.current || selectedYear !== prevYearRef.current)) {
      prevUserRef.current = user
      prevYearRef.current = selectedYear
      fetchAllData(user, selectedYear)
    }
  }, [user, selectedYear, fetchAllData])

  const handleThemeUpdate = (theme: string) => {
    onSetTheme(theme)
    setCurrentTheme(theme)
  }

  const handleAddYear = () => {
    if (user) addYear(user)
  }

  return (
    <div>
      <YearTabs selectedYear={selectedYear} years={years} onSelectYear={selectYear} onAddYear={handleAddYear} />
      {loading ? (
        <div className="text-center">
          <div className="text-center m-auto mb-3 mt-24 flex justify-center">
            <div className="w-10 h-10 border-4 border-gray-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <p>Fetching data...</p>
        </div>
      ) : selectedYear === -1 ? (
        <FullYearCharts
          fullDecadesData={data.fullDecadesData}
          fullOriginData={data.fullOriginData}
          fullTagsData={data.fullTagsData}
          topAlbums={data.topAlbums}
          topTracks={data.topTracks}
          colors={colors}
        />
      ) : (
        <SingleYearCharts
          decadesData={data.decadesData}
          originData={data.originData}
          tagData={data.tagData}
          listTop5={data.listTop5}
          usage={data.usage}
          colors={colors}
        />
      )}
      <ThemeSelector currentTheme={currentTheme} onUpdateTheme={handleThemeUpdate} />
    </div>
  )
}
