import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import NavHeader from './components/NavHeader'
import NavDiscogs from './components/NavDiscogs'
import HomeView from './views/HomeView'
import { loadUserDetails, setDiscogUserToLastfmUser } from './api/api'

function App() {
  const [lastfmUser, setLastfmUserState] = useState(localStorage.getItem('lastfm-user') || '')
  const [discogsUser, setDiscogsUserState] = useState(localStorage.getItem('discogs-user') || '')
  const [years, setYearsState] = useState<number[]>(
    JSON.parse(localStorage.getItem('lastfm-years') || '[]')
  )
  const [lastFMSession, setLastFMSessionState] = useState(
    localStorage.getItem('lastfm-session') || ''
  )
  const [theme, setThemeState] = useState(
    localStorage.getItem('charts-theme') || 'palette10'
  )

  const handleSetLastfmUser = async (user: string) => {
    localStorage.setItem('lastfm-user', user)
    const userDetails = await loadUserDetails(user)
    setLastfmUserState(user)
    const sortedYears = JSON.parse(userDetails.years).sort((a: number, b: number) => b - a) || []
    setYearsState(sortedYears)
    localStorage.setItem('lastfm-years', JSON.stringify(sortedYears))
    if (userDetails.discoguser) {
      handleSetDiscogsUser(userDetails.discoguser)
    }
  }

  const handleRemoveLastfmUser = () => {
    localStorage.removeItem('lastfm-user')
    localStorage.removeItem('lastfm-years')
    localStorage.removeItem('lastfm-session')
    localStorage.removeItem('discogs-user')
    setLastfmUserState('')
    setYearsState([])
    setLastFMSessionState('')
    setThemeState('')
    setDiscogsUserState('')
  }

  const handleSetDiscogsUser = (user: string) => {
    localStorage.setItem('discogs-user', user)
    setDiscogUserToLastfmUser(lastfmUser, user)
    setDiscogsUserState(user)
  }

  const handleRemoveDiscogsUser = () => {
    localStorage.removeItem('discogs-user')
    setDiscogUserToLastfmUser(lastfmUser, null)
    setDiscogsUserState('')
  }

  const handleLastFmAuth = (sessionToken: string) => {
    localStorage.setItem('lastfm-session', sessionToken)
    setLastFMSessionState(sessionToken)
  }

  const handleSetTheme = (t: string) => {
    localStorage.setItem('charts-theme', t)
    setThemeState(t)
  }

  return (
    <BrowserRouter basename={import.meta.env.VITE_BASE_URL}>
      <NavHeader user={lastfmUser} onSetUser={handleSetLastfmUser} onClearUser={handleRemoveLastfmUser} />
      <Routes>
        <Route
          path="/"
          element={
            <HomeView
              lastfmUser={lastfmUser}
              years={years}
              theme={theme}
              onHandleLastFmAuth={handleLastFmAuth}
              onSetTheme={handleSetTheme}
            />
          }
        />
      </Routes>
      <NavDiscogs
        user={discogsUser}
        lastfmAuth={lastFMSession}
        onSetUser={handleSetDiscogsUser}
        onClearUser={handleRemoveDiscogsUser}
      />
      <ToastContainer />
    </BrowserRouter>
  )
}

export default App
