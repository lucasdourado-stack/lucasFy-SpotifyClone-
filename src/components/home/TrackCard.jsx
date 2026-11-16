import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';
import { Link } from 'react-router-dom';

import ButtonPlayGreen from '../button/ButtonPlayGreen';
import ArtistLinks from '../catalog/ArtistLinks';
import NowPlayingIndicator from '../audio/NowPlayingIndicator';

export default function TrackCard({ track, queue }) {
  const { play } = usePlayback();
  return (
    <div className="group relative flex w-full flex-col gap-1 overflow-hidden rounded-md p-2 transition-colors hover:bg-spotify-card">
      <Link
        to={track.path}
        className="relative z-10 mb-2 block aspect-square w-full overflow-hidden rounded-md shadow-md group-hover:shadow-xl"
      >
        <Artwork
          src={track.cover}
          alt={`Cover of ${track.name}`}
          className="size-full object-cover"
          loading="lazy"
        />
      </Link>
      <div className="flex min-w-0 items-center justify-between gap-2">
        <Link
          to={track.path}
          className="truncate text-sm font-bold text-spotify-silver hover:underline"
        >
          {track.name}
        </Link>
        <NowPlayingIndicator trackId={track.id} />
      </div>
      <ArtistLinks track={track} className="truncate text-xs text-spotify-font-gray" />
      <div className="absolute right-4 bottom-16 z-20 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100">
        <ButtonPlayGreen
          onClick={() => play(track, queue)}
          label={`Play ${track.name}`}
        />
      </div>
    </div>
  );
}
