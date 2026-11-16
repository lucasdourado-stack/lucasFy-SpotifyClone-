import { useCatalog } from '../../contexts/CatalogContext';
import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';
import { Link } from 'react-router-dom';

import ButtonPlayGreen from '../button/ButtonPlayGreen';
import NowPlayingIndicator from '../audio/NowPlayingIndicator';

export default function LibraryPlaylistCard({
  playlist,
  expanded,
  collapsed,
  onNavigate,
}) {
  const { catalog } = useCatalog();
  const { play } = usePlayback();
  function playPlaylist() {
    const queue = playlist.getTracks(catalog.tracks);
    if (queue.length) play(queue[0], queue, { playlistId: playlist.id });
  }
  return (
    <div
      className={`group relative min-w-0 rounded-md transition-colors hover:bg-spotify-highlight ${expanded ? 'bg-spotify-card p-2.5 md:p-3' : 'p-2'}`}
    >
      <Link
        to={playlist.path}
        onClick={onNavigate}
        aria-label={`Open ${playlist.title}`}
        title={playlist.title}
        className={`flex min-w-0 gap-3 ${expanded ? 'flex-col items-stretch' : 'items-center'}`}
      >
        <span
          className={`relative block shrink-0 ${expanded ? 'aspect-square w-full' : 'size-12'}`}
        >
          <Artwork
            src={playlist.coverUrl}
            alt=""
            className="absolute inset-0 size-full rounded object-cover"
          />
        </span>
        {!collapsed && (
          <span className="block min-w-0 flex-1">
            <span className="block truncate">{playlist.title}</span>
            <span
              className={`block truncate text-xs font-normal text-spotify-silver ${expanded ? 'mt-1.5' : ''}`}
            >
              {expanded ? playlist.description : `Playlist · ${playlist.owner}`}
            </span>
          </span>
        )}
        {!expanded && !collapsed && <NowPlayingIndicator playlistId={playlist.id} />}
      </Link>
      {expanded && (
        <NowPlayingIndicator
          playlistId={playlist.id}
          className="absolute top-5 right-5"
        />
      )}
      {expanded && (
        <div className="absolute right-5 bottom-20 hidden translate-y-1 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none md:block">
          <ButtonPlayGreen label={`Play ${playlist.title}`} onClick={playPlaylist} />
        </div>
      )}
    </div>
  );
}
