import TrackRow from './TrackRow';
import EmptyState from '../shared/EmptyState';

export default function TrackList({ tracks, label = 'Songs', playlistId }) {
  if (!tracks.length)
    return (
      <EmptyState
        title="No songs yet"
        message="Songs will appear here when they are available."
        back={false}
      />
    );
  return (
    <table className="w-full table-fixed border-collapse text-left" aria-label={label}>
      <thead className="border-b border-spotify-silver/10 text-xs font-normal text-spotify-silver">
        <tr>
          <th className="w-12 py-3 pl-4 font-normal">#</th>
          <th className="py-3 font-normal">Title</th>
          <th className="hidden w-1/4 py-3 font-normal @min-[600px]:table-cell">Album</th>
          <th className="w-16 py-3 pr-2 text-right font-normal md:pr-4">Time</th>
        </tr>
      </thead>
      <tbody>
        {tracks.map((track, index) => (
          <TrackRow
            key={track.id}
            track={track}
            number={index + 1}
            queue={tracks}
            playlistId={playlistId}
          />
        ))}
      </tbody>
    </table>
  );
}
