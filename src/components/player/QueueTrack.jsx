import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';

import { formatTime } from '../../services/time';

export default function QueueTrack({ track, queue }) {
  const { currentSong, play, playlistId } = usePlayback();
  return (
    <li>
      <button
        className="flex w-full cursor-pointer items-center gap-3 rounded p-2 text-left hover:bg-spotify-highlight"
        onClick={() => play(track, queue, { playlistId })}
      >
        <Artwork src={track.cover} alt="" className="size-10 rounded object-cover" />
        <span className="min-w-0">
          <strong
            className={`block truncate text-sm font-medium ${currentSong?.id === track.id ? 'text-spotify-green-bright' : ''}`}
          >
            {track.name}
          </strong>
          <small className="block truncate text-xs text-spotify-silver">
            {track.artist}
          </small>
        </span>
        <span className="ml-auto shrink-0 text-xs text-spotify-silver">
          {formatTime(track.duration)}
        </span>
      </button>
    </li>
  );
}
