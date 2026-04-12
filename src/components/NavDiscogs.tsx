import { useState, useEffect, useCallback, useRef } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAnglesDown, faAnglesUp, faCaretLeft, faCaretRight, faCheck, faXmark } from '@fortawesome/free-solid-svg-icons'
import { loadUserLibrary, type DiscogsRelease } from '../api/discogsApi'
import { scrobbleLastFM } from '../api/lastFmApi'
import { toast } from 'react-toastify'
import discogsLogo from '../assets/discogs.svg'

const lastFMKey = import.meta.env.VITE_LASTFM_API_KEY
const callBackUrl = import.meta.env.VITE_LASTFM_CALLBACK_URL
const authLoginUrl = `https://www.last.fm/api/auth/?api_key=${lastFMKey}&cb=${callBackUrl}`

interface NavDiscogsProps {
  user: string
  lastfmAuth: string
  onSetUser: (user: string) => void
  onClearUser: () => void
}

export default function NavDiscogs({ user, lastfmAuth, onSetUser, onClearUser }: NavDiscogsProps) {
  const [userInput, setUserInput] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const isDragging = useRef(false)
  const dragStartX = useRef(0)
  const carouselRef = useRef<HTMLDivElement>(null)
  const [isExpanded, setIsExpanded] = useState(true)
  const [isLastFmLogged, setIsLastFmLogged] = useState(!!(lastfmAuth && lastfmAuth.length > 1))
  const [userLibrary, setUserLibrary] = useState<DiscogsRelease[]>([])

  const fetchUserLibrary = useCallback(async () => {
    if (user) {
      try {
        const response = await loadUserLibrary(user)
        setUserLibrary(response)
      } catch (error) {
        toast.error('Error loading user library')
        console.error('Error loading user library:', error)
      }
    }
  }, [user])

  useEffect(() => {
    if (user) {
      fetchUserLibrary()
      setIsLastFmLogged(!!(lastfmAuth && lastfmAuth.length > 0))
    } else {
      setUserLibrary([])
      setIsLastFmLogged(false)
    }
  }, [user, lastfmAuth, fetchUserLibrary])

  const updateUser = () => {
    onSetUser(userInput)
    setUserInput('')
  }

  const scrobbleAlbum = async (selected: number) => {
    if (!isLastFmLogged) {
      alert('You need to be logged in to LastFm to scrobble albums.')
      return
    }
    const album = userLibrary.find(a => a.id === selected)
    if (album) {
      const confirmScrobble = confirm(`Are you sure you want to scrobble the album "${album.basic_information.title}" by ${album.basic_information.artists.map(x => x.name).join(', ')}?`)
      if (confirmScrobble) {
        try {
          const result = await scrobbleLastFM(selected, album.basic_information.artists.map(x => x.name), album.basic_information.title)
          if (result.accepted > 0 && result.ignored === 0) {
            toast.success(`${result.accepted} tracks scrobbled!`)
          } else if (result.accepted > 0 && result.ignored > 0) {
            toast.warning(`${result.accepted} tracks scrobbled and ${result.ignored} ignored!`)
          } else {
            toast.error(`${result.ignored} tracks ignored!`)
          }
        } catch (error) {
          toast.error('Error scrobbling album')
          console.error('Error scrobbling album:', error)
        }
      }
    }
  }

  const showPrev = useCallback(() => {
    if (carouselRef.current) { carouselRef.current.style.transition = ''; carouselRef.current.style.transform = '' }
    setCurrentIndex(prev => prev > 0 ? Math.max(0, prev - 5) : Math.max(0, userLibrary.length - 5))
  }, [userLibrary.length])

  const showNext = useCallback(() => {
    if (carouselRef.current) { carouselRef.current.style.transition = ''; carouselRef.current.style.transform = '' }
    setCurrentIndex(prev => {
      const lastIndex = userLibrary.length - 1
      if (prev >= lastIndex) return 0
      const next = prev + 5
      return next >= lastIndex ? lastIndex : next
    })
  }, [userLibrary.length])

  // Window-level mouseup so drag survives leaving the carousel area
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !carouselRef.current) return
      const dx = e.clientX - dragStartX.current
      carouselRef.current.style.transition = 'none'
      carouselRef.current.style.transform = `translateX(calc(-${currentIndex * 144}px + ${dx}px))`
    }
    const handleMouseUp = (e: MouseEvent) => {
      if (!isDragging.current) return
      isDragging.current = false
      const dx = e.clientX - dragStartX.current
      if (dx > 50) showPrev()
      else if (dx < -50) showNext()
      else if (carouselRef.current) {
        carouselRef.current.style.transition = ''
        carouselRef.current.style.transform = `translateX(-${currentIndex * 144}px)`
      }
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [showPrev, showNext, currentIndex])

  const footerHeight = isExpanded ? '192px' : '0px'

  return (
    <footer>
      <button
        className={`showButton right-0 bottom-0 -mt-5 mr-2 rounded bg-slate-950 w-8 h-8 z-10 transition-all duration-700 shadow-white shadow-xl hover:shadow-sm hover:text-white fixed ${isExpanded ? 'opacity-0' : ''}`}
        onClick={() => setIsExpanded(true)}
      >
        <FontAwesomeIcon icon={faAnglesUp} title="Discogs" />
      </button>
      <div style={{ height: footerHeight }} className="fixed bottom-0 left-0 w-full bg-slate-950 transition-all duration-500 overflow-hidden">
        <div className="user-data flex h-7">
          <span className="flex-1 p-1">
            <img src={discogsLogo} alt="Discogs" className="inline-block h-5 text-white pl-1" />
          </span>
          {user ? (
            <div className="float-right flex mr-12 w-auto">
              <div className="flex-1 w-54 mt-1 text-right pr-2">
                {isLastFmLogged ? (
                  <span className="font-bold text-green-500">
                    Authenticated on LastFm! <FontAwesomeIcon icon={faCheck} />
                  </span>
                ) : (
                  <span className="font-bold text-red-600 hover:underline cursor-pointer hover:text-red-400">
                    <a href={authLoginUrl}>Click to authenticate on LastFm</a>
                  </span>
                )}
              </div>
              <div>
                <span className="float-right">
                  <strong>Discogs User: </strong> {user}
                  <button onClick={onClearUser} className="text-lg text-white pl-1" title="Clear user">
                    <FontAwesomeIcon icon={faXmark} className="text-xs" />
                  </button>
                </span>
              </div>
            </div>
          ) : (
            <div className="float-right mr-12">
              <form onSubmit={e => { e.preventDefault(); updateUser() }}>
                <strong>User: </strong>
                <input
                  value={userInput}
                  onChange={e => setUserInput(e.target.value)}
                  placeholder="Enter discogs username"
                  className="w-44"
                />
                <button type="submit">
                  <FontAwesomeIcon icon={faCheck} className="pl-1" />
                </button>
              </form>
            </div>
          )}
        </div>
        <button className="hideButton absolute right-0 top-0 mr-2 rounded bg-slate-950 w-8 h-8" onClick={() => setIsExpanded(false)}>
          <FontAwesomeIcon icon={faAnglesDown} />
        </button>
        {userLibrary.length > 0 && (
          <div className="carousel relative w-full overflow-hidden pt-2 cursor-grab select-none"
            onMouseDown={(e) => { isDragging.current = true; dragStartX.current = e.clientX; e.preventDefault() }}
            onTouchStart={(e) => { dragStartX.current = e.touches[0].clientX }}
            onTouchMove={(e) => {
              if (!carouselRef.current) return
              const dx = e.touches[0].clientX - dragStartX.current
              carouselRef.current.style.transition = 'none'
              carouselRef.current.style.transform = `translateX(calc(-${currentIndex * 144}px + ${dx}px))`
            }}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - dragStartX.current
              if (dx > 50) showPrev()
              else if (dx < -50) showNext()
              else if (carouselRef.current) {
                carouselRef.current.style.transition = ''
                carouselRef.current.style.transform = `translateX(-${currentIndex * 144}px)`
              }
            }}
          >
            <div
              ref={carouselRef}
              className="flex transition-all duration-300"
              style={{ transform: `translateX(-${currentIndex * 144}px)` }}
            >
              {userLibrary.map((release) => (
                <div
                  key={release.id}
                  onClick={() => scrobbleAlbum(release.id)}
                  className="relative flex-shrink-0 transition-all duration-300 w-36 h-36 inline-block m-2 box-content hover:-mt-0.5 cursor-pointer"
                >
                  <img className="w-full h-full object-cover" src={release.basic_information.thumb} alt={`${release.basic_information.title} by ${release.basic_information.artists.map(x => x.name).join(', ')}`} />
                  <div className="absolute bottom-0 left-0 right-0 p-0.5 bg-white bg-opacity-50 text-xs text-black h-8 box-content">
                    <strong>{release.basic_information.artists.map(x => x.name).join(', ')}</strong> - {release.basic_information.title}
                  </div>
                </div>
              ))}
              {[0,1,2,3,4].map(i => (
                <div key={`spacer-${i}`} className="flex-shrink-0 w-36 h-36 m-2 box-content" aria-hidden="true" />
              ))}
            </div>
          </div>
        )}
        <button
          onClick={showPrev}
          className="carousel-control-prev absolute top-0 bottom-0 left-0 flex items-center justify-center p-0 text-center border-0 hover:outline-none hover:no-underline focus:outline-none focus:no-underline hover:from-slate-600 w-14 mt-8 bg-gradient-to-r to-transparent from-slate-900 hover:text-white"
          type="button"
        >
          <FontAwesomeIcon icon={faCaretLeft} className="text-4xl" />
        </button>
        <button
          onClick={showNext}
          className="carousel-control-next absolute top-0 bottom-0 right-0 flex items-center justify-center p-0 text-center border-0 hover:outline-none hover:no-underline focus:outline-none focus:no-underline hover:to-slate-600 w-14 mt-8 bg-gradient-to-r from-transparent to-slate-900 hover:text-white"
          type="button"
        >
          <FontAwesomeIcon icon={faCaretRight} className="text-4xl" />
        </button>
      </div>
    </footer>
  )
}
