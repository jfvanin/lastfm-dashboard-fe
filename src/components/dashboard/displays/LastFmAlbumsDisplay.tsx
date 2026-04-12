import { useRef, useCallback, useEffect } from 'react'
import type { TopAlbumsResponse, TopTracksResponse } from '@/api/lastFmApi'

interface LastFmAlbumsDisplayProps {
  topAlbums: TopAlbumsResponse
  topTracks: TopTracksResponse
}

export default function LastFmAlbumsDisplay({ topAlbums, topTracks }: LastFmAlbumsDisplayProps) {
  const scrollRef = useRef<HTMLUListElement>(null)

  // drag state refs (no re-render needed)
  const isDragging = useRef(false)
  const dragStartX = useRef(0)
  const scrollStartLeft = useRef(0)

  useEffect(() => {
    console.log('[AlbumsDisplay] mounted – drag+circular-nav v2')
  }, [])

  const scroll = useCallback((direction: 'left' | 'right') => {
    const el = scrollRef.current
    if (!el) return
    const atStart = el.scrollLeft <= 1
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    console.log('[AlbumsDisplay] scroll btn', direction, { scrollLeft: el.scrollLeft, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, atStart, atEnd })
    if (direction === 'left' && atStart) {
      el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' })
      return
    }
    if (direction === 'right' && atEnd) {
      el.scrollTo({ left: 0, behavior: 'smooth' })
      return
    }
    const delta = el.clientWidth * 0.7
    el.scrollBy({ left: direction === 'right' ? delta : -delta, behavior: 'smooth' })
  }, [])

  // ── mouse drag (window-level so drag survives leaving the ul) ─────────────
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    const el = scrollRef.current
    if (!el) return
    e.preventDefault()          // stop browser native image/text drag
    isDragging.current = true
    dragStartX.current = e.clientX
    scrollStartLeft.current = el.scrollLeft
    el.style.cursor = 'grabbing'
    console.log('[AlbumsDisplay] drag start', e.clientX, 'scrollLeft', el.scrollLeft)
  }, [])

  useEffect(() => {
    const onWindowMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !scrollRef.current) return
      const dx = e.clientX - dragStartX.current
      scrollRef.current.scrollLeft = scrollStartLeft.current - dx
    }
    const onWindowMouseUp = () => {
      if (!isDragging.current) return
      isDragging.current = false
      if (scrollRef.current) scrollRef.current.style.cursor = 'grab'
      console.log('[AlbumsDisplay] drag end')
    }
    window.addEventListener('mousemove', onWindowMouseMove)
    window.addEventListener('mouseup', onWindowMouseUp)
    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove)
      window.removeEventListener('mouseup', onWindowMouseUp)
    }
  }, [])

  // ── touch drag ────────────────────────────────────────────────────────────
  const onTouchStart = (e: React.TouchEvent) => {
    const el = scrollRef.current
    if (!el) return
    dragStartX.current = e.touches[0].clientX
    scrollStartLeft.current = el.scrollLeft
  }

  const onTouchMove = (e: React.TouchEvent) => {
    const el = scrollRef.current
    if (!el) return
    const dx = e.touches[0].clientX - dragStartX.current
    el.scrollLeft = scrollStartLeft.current - dx
  }

  if (!topTracks?.toptracks || !topAlbums?.topalbums) return null

  return (
    <div className="mx-6 mb-6 select-none">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xl">Top Albums</span>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('left')}
            className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-white text-sm leading-none"
            aria-label="Scroll left"
          >
            ‹
          </button>
          <button
            onClick={() => scroll('right')}
            className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-white text-sm leading-none"
            aria-label="Scroll right"
          >
            ›
          </button>
        </div>
      </div>

      <ul
        ref={scrollRef}
        className="album-scroll flex my-2 cursor-grab"
        style={{
          overflowX: 'scroll',
          scrollBehavior: 'smooth',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        } as React.CSSProperties}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
      >
        {topAlbums.topalbums.album.map(album => (
          <li key={album.name} className="relative flex-none w-24 m-0">
            <img
              src={album.image[3]['#text']}
              alt="album"
              draggable={false}
              onDragStart={e => e.preventDefault()}
              className="album-thumb w-full border-l-2 border-slate-950"
            />
            <div className="h-14 absolute -mt-14 block w-full bg-gradient-to-t to-transparent from-black">
              <span className="text-xs font-bold mt-4 text-white ml-1 w-full overflow-hidden text-ellipsis whitespace-nowrap block">
                {album.name}
              </span>
              <span className="text-xs text-white ml-1 block">{album.playcount} plays</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
