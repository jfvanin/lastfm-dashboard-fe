import type { Top5Statistics } from '@/api/api'

interface TopListsDisplayProps {
  listTop5: Top5Statistics
}

export default function TopListsDisplay({ listTop5 }: TopListsDisplayProps) {
  if (!listTop5?.top5ScrobbleDays) return null

  return (
    <div>
      <div id="topList" className="flex flex-col m-6 ml-3 mr-4">
        <h2 className="text-2xl font-bold text-white mb-4">Top 5 Days with Most Scrobbles from Same Artist</h2>
        <ul className="flex flex-wrap gap-4">
          {listTop5.top5ScrobbleDays.map(day => (
            <li
              key={`${day._id.year}-${day._id.month}-${day._id.day}-${day._id.artist.mbid}`}
              className="bg-gray-800 text-white p-4 rounded-lg shadow-md flex-1 min-w-28"
            >
              <div className="text-lg font-semibold">{day._id.artist['#text']}</div>
              <div className="text-sm">{day._id.day}/{day._id.month}/{day._id.year}</div>
              <div className="text-sm">{day.count} scrobbles</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-6 m-6 ml-3 mr-4">
        <div className="flex-1 bg-gray-800 text-white p-4 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Top 5 Artists</h2>
          <ul className="space-y-2">
            {listTop5.top5MostScrobbleArtists.map(artist => (
              <li key={artist.artist.mbid} className="flex justify-between items-center p-2 bg-gray-700 rounded">
                <span>{artist.artist['#text']}</span>
                <span className="text-sm text-gray-400 text-right min-w-[100px]">{artist.count} scrobbles</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex-1 bg-gray-800 text-white p-4 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Top 5 Albums</h2>
          <ul className="space-y-2">
            {listTop5.top5MostScrobbleAlbums.map(album => (
              <li key={album.album.mbid} className="flex justify-between items-center p-2 bg-gray-700 rounded">
                <span>{album.album['#text']}</span>
                <span className="text-sm text-gray-400 text-right min-w-[100px]">{album.count} scrobbles</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex-1 bg-gray-800 text-white p-4 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Top 5 Tracks</h2>
          <ul className="space-y-2">
            {listTop5.top5MostScrobbleTracks.map(track => (
              <li key={track.name} className="flex justify-between items-center p-2 bg-gray-700 rounded">
                <span>{track.name}</span>
                <span className="text-sm text-gray-400 text-right min-w-[100px]">{track.count} scrobbles</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
