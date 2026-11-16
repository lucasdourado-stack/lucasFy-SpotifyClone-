import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';
import { Link } from 'react-router-dom';

import { formatTime } from '../../services/time';
import ArtistLinks from './ArtistLinks';
import PlayIcon from '../icons/PlayIcon';

export default function TrackRow({ track, number, queue, playlistId }) {
  const { currentSong, playing, play } = usePlayback();
  const active = currentSong?.id === track.id;
  return (
    <tr className="group h-18 border-b border-spotify-silver/[.03] text-sm hover:bg-spotify-silver/5">
      <td className="w-10 pl-2 md:pl-4">
        <button
          aria-label={`Play ${track.name}`}
          onClick={() => play(track, queue, { playlistId })}
          className={`grid size-8 cursor-pointer place-items-center rounded focus-visible:outline-2 focus-visible:outline-spotify-green ${active ? 'text-spotify-green-bright' : 'text-spotify-silver'}`}
        >
          <span className="group-hover:hidden group-focus-within:hidden">
            {active && playing ? '♫' : number}
          </span>
          <span className="hidden group-hover:block group-focus-within:block">
            <PlayIcon />
          </span>
        </button>
      </td>
      <td className="py-2 pr-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link to={track.path} className="shrink-0">
            <Artwork src={track.cover} alt="" className="size-10 rounded object-cover" />
          </Link>
          <div className="min-w-0">
            <Link
              to={track.path}
              className={`block truncate font-medium hover:underline ${active ? 'text-spotify-green-bright' : 'text-spotify-silver'}`}
            >
              {track.name}
            </Link>
            <ArtistLinks
              track={track}
              className="block truncate text-xs text-spotify-silver"
            />
          </div>
        </div>
      </td>
      <td className="hidden truncate pr-3 text-spotify-silver @min-[600px]:table-cell">
        {track.album}
      </td>
      <td className="w-16 pr-2 text-right text-xs text-spotify-silver tabular-nums md:pr-4">
        {formatTime(track.duration)}
      </td>
    </tr>
  );
}
