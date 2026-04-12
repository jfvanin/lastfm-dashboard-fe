import { useRef, useCallback } from 'react'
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

  const scroll = useCallback((direction: 'left' | 'right') => {
    const el = scrollRef.current
    if (!el) return
    const atStart = el.scrollLeft <= 1
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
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

  // ── mouse drag ────────────────────────────────────────────────────────────
  const onMouseDown = (e: React.MouseEvent) => {
    const el = scrollRef.current
    if (!el) return
    isDragging.current = true
    dragStartX.current = e.clientX
    scrollStartLeft.current = el.scrollLeft
    el.style.cursor = 'grabbing'
    el.style.userSelect = 'none'
  }

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !scrollRef.current) return
    const dx = e.clientX - dragStartX.current
    scrollRef.current.scrollLeft = scrollStartLeft.current - dx
  }

  const endMouseDrag = () => {
    if (!scrollRef.current) return
    isDragging.current = false
    scrollRef.current.style.cursor = 'grab'
    scrollRef.current.style.userSelect = ''
  }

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
          scrollbarWidth: 'none',        /* Firefox */
          msOverflowStyle: 'none',       /* IE/Edge */
        } as React.CSSProperties}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={endMouseDrag}
        onMouseLeave={endMouseDrag}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
      >
        {topAlbums.topalbums.album.map(album => (
          <li key={album.name} className="relative flex-none w-24 m-0">
            <img src={album.image[3]['#text']} alt="album" className="album-thumb w-full border-l-2 border-slate-950" />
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
