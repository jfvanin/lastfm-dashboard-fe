import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark, faExpand, faCompress } from '@fortawesome/free-solid-svg-icons'
import { faGithub } from '@fortawesome/free-brands-svg-icons'

interface NavHeaderProps {
  user: string
  onSetUser: (user: string) => void
  onClearUser: () => void
}

export default function NavHeader({ user, onSetUser, onClearUser }: NavHeaderProps) {
  const [userInput, setUserInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true)
      }).catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`)
      })
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false)
      }).catch(err => {
        console.error(`Error attempting to exit fullscreen: ${err.message}`)
      })
    }
  }

  const updateUser = () => {
    if (userInput) {
      setLoading(true)
      onSetUser(userInput)
      setUserInput('')
    }
  }

  useEffect(() => {
    if (user && loading) {
      setLoading(false)
    }
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <header className="shadow-md shadow-stone-600 flex justify-between items-center h-10 bg-gradient-to-l from-transparent to-red-950">
      <span className="wrapper flex-1 font-sans text-xl ml-3">
        <strong>LastFm</strong> Mene Dashboard
      </span>
      <div className="float-right mr-3 mt-1 flex items-center gap-4">
        <button onClick={toggleFullscreen} className="text-white" title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}>
          <FontAwesomeIcon icon={isFullscreen ? faCompress : faExpand} className="text-xl" />
        </button>
        <a href="https://github.com/jfvanin/lastfm-dashboard-fe" target="_blank" className="text-white" title="GitHub">
          <FontAwesomeIcon icon={faGithub} className="text-2xl" />
        </a>
      </div>
      <div className="user-data float-right">
        {loading ? (
          <div className="mr-8"><span>Setting user...</span></div>
        ) : user ? (
          <div className="mr-8">
            User {user}
            <button onClick={onClearUser} className="text-lg text-white pl-1" title="Clear user">
              <FontAwesomeIcon icon={faXmark} className="text-xs" />
            </button>
          </div>
        ) : (
          <div className="mr-8">
            <form onSubmit={e => { e.preventDefault(); updateUser() }}>
              <input
                value={userInput}
                onChange={e => setUserInput(e.target.value)}
                placeholder="Enter Username"
                className="w-32"
              />
              <button type="submit" className="pl-2">Set LastFM User</button>
            </form>
          </div>
        )}
      </div>
    </header>
  )
}
