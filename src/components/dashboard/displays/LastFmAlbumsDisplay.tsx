import type { TopAlbumsResponse, TopTracksResponse } from '@/api/lastFmApi'

interface LastFmAlbumsDisplayProps {
  topAlbums: TopAlbumsResponse
  topTracks: TopTracksResponse
}

export default function LastFmAlbumsDisplay({ topAlbums, topTracks }: LastFmAlbumsDisplayProps) {
  if (!topTracks?.toptracks || !topAlbums?.topalbums) return null

  return (
    <div className="mx-6 mb-6">
      <span className="text-xl">Top Albums</span>
      <ul className="flex flex-wrap my-2 justify-center lg:justify-start">
        {topAlbums.topalbums.album.map(album => (
          <li key={album.name} className="relative min-w-24 w-24 lg:flex-1 lg:basis-24 lg:max-w-44 m-0">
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
