import { useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import DashboardComponent from '../components/DashboardComponent'
import { getLastFMSession } from '../api/lastFmApi'

interface HomeViewProps {
  lastfmUser?: string
  years?: number[]
  theme?: string
  onHandleLastFmAuth: (token: string) => void
  onSetTheme: (theme: string) => void
}

export default function HomeView({ lastfmUser, years, theme, onHandleLastFmAuth, onSetTheme }: HomeViewProps) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    const authToken = searchParams.get('token')
    if (authToken) {
      getLastFMSession(authToken).then((token) => {
        onHandleLastFmAuth(token)
      })
      navigate('/')
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main>
      <DashboardComponent
        user={lastfmUser}
        years={years}
        theme={theme}
        onSetTheme={onSetTheme}
      />
    </main>
  )
}
