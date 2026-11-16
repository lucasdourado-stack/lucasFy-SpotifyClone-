import Artwork from '../shared/Artwork';
import { Link } from 'react-router-dom';
import NowPlayingIndicator from '../audio/NowPlayingIndicator';
export default function PlaylistCard({ playlist }) {
  return (
    <Link
      to={playlist.path}
      className="flex h-13 w-full min-w-0 items-center overflow-hidden rounded-md bg-spotify-card transition-colors hover:bg-spotify-highlight"
    >
      <Artwork
        src={playlist.coverUrl}
        alt=""
        className="h-full w-16 shrink-0 object-cover"
      />
      <span className="min-w-0 flex-1 truncate p-2 text-sm font-bold text-spotify-silver">
        {playlist.title}
      </span>
      <NowPlayingIndicator playlistId={playlist.id} className="mr-3" />
    </Link>
  );
}
