import { useAuth } from '../contexts/AuthContext';
import { useCatalog } from '../contexts/CatalogContext';
import { useLibrary } from '../contexts/LibraryContext';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import PlaylistCoverDialog from '../components/side-bar/PlaylistCoverDialog';

import CollectionHero from '../components/catalog/CollectionHero';
import CollectionActions from '../components/catalog/CollectionActions';
import TrackList from '../components/catalog/TrackList';
import EmptyState from '../components/shared/EmptyState';
import { formatDuration, formatDate } from '../services/time';

import ActionButton from '../components/shared/ActionButton';

export default function PlaylistDetails() {
  const { playlistId } = useParams();
  const [coverOpen, setCoverOpen] = useState(false);
  const { catalog } = useCatalog();
  const { playlists, togglePlaylist } = useLibrary();
  const { user } = useAuth();
  const saved = playlists.some((item) => item.id === playlistId);
  const playlist =
    playlists.find((item) => item.id === playlistId) ?? catalog.findPlaylist(playlistId);
  if (!playlist)
    return (
      <EmptyState
        title="Playlist not found"
        message="This playlist is not in your library."
      />
    );
  const tracks = playlist.getTracks(catalog.tracks);
  return (
    <article className="min-h-full overflow-hidden rounded-lg bg-spotify-dark text-white">
      <CollectionHero
        kind="Playlist"
        title={playlist.title}
        image={playlist.coverUrl}
        description={playlist.description}
        color={playlist.color}
      >
        <strong>{playlist.owner}</strong>
        <span>·</span>
        <span>{tracks.length} songs</span>
        <span>·</span>
        <span>
          {formatDuration(tracks.reduce((total, track) => total + track.duration, 0))}
        </span>
      </CollectionHero>
      <div className="px-4 pb-8 @min-[540px]:px-6">
        <CollectionActions
          tracks={tracks}
          label={playlist.title}
          playlistId={playlist.id}
        />
        {user && (
          <div className="mb-5 flex flex-wrap gap-3">
            <ActionButton
              variant="secondary"
              onClick={() => togglePlaylist(playlist).catch(() => {})}
            >
              {saved ? 'Remove from library' : 'Save to your library'}
            </ActionButton>
            {String(playlist.ownerId) === String(user.id) && (
              <ActionButton variant="secondary" onClick={() => setCoverOpen(true)}>
                Change cover
              </ActionButton>
            )}
          </div>
        )}
        <TrackList
          tracks={tracks}
          label={`${playlist.title} songs`}
          playlistId={playlist.id}
        />
        {playlist.createdAt && (
          <p className="mt-8 text-xs text-spotify-silver">
            Created {formatDate(playlist.createdAt)}
          </p>
        )}
      </div>
      {coverOpen && (
        <PlaylistCoverDialog
          key={playlist.id}
          playlist={playlist}
          onClose={() => setCoverOpen(false)}
        />
      )}
    </article>
  );
}
