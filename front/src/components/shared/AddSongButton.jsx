import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/LibraryContext';
import Modal from './Modal';
import IconButton from './IconButton';
import Artwork from './Artwork';
import PlayerIcon from '../icons/PlayerIcon';

function PlaylistChoice({ playlist, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-3 text-left hover:bg-spotify-highlight focus-visible:outline-2 focus-visible:outline-spotify-green"
    >
      <Artwork
        src={playlist.coverUrl}
        alt=""
        className="size-12 shrink-0 rounded object-cover"
      />
      <span className="min-w-0 flex-1">
        <strong className="block truncate text-sm">{playlist.title}</strong>
        <span className="text-xs text-spotify-font-gray">
          {selected ? 'Already added' : playlist.trackIds.length + ' songs'}
        </span>
      </span>
      <PlayerIcon name={selected ? 'check' : 'add'} />
    </button>
  );
}

export default function AddSongButton({ track, large = false }) {
  const { user } = useAuth();
  const { playlists, likedTrackIds, toggleLiked, addTrackToPlaylist, loading } =
    useLibrary();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const owned = playlists.filter(
    (playlist) => user && String(playlist.ownerId) === String(user.id),
  );
  const liked = likedTrackIds.includes(track?.id);
  async function choose() {
    if (!user) {
      navigate('/login');
      return;
    }
    setError('');
    if (owned.length) setOpen(true);
    else if (!liked) {
      try {
        await toggleLiked(track.id);
        toast.success('Added to liked songs.');
      } catch {
        /* The library reports storage errors. */
      }
    } else toast.info('This song is already in liked songs.');
  }
  async function save(playlist) {
    if (playlist.trackIds.includes(track.id)) {
      setOpen(false);
      return;
    }
    try {
      await addTrackToPlaylist(playlist.id, track.id);
      setOpen(false);
    } catch (failure) {
      setError(failure.message);
    }
  }
  async function like() {
    try {
      await toggleLiked(track.id);
      setOpen(false);
    } catch (failure) {
      setError(failure.message);
    }
  }
  return (
    <>
      <IconButton
        disabled={!track || loading}
        onClick={choose}
        aria-label="Add song"
        title="Add to playlist or liked songs"
        className={large ? 'size-10 [&_svg]:size-7' : ''}
      >
        <PlayerIcon name="add" />
      </IconButton>
      {open && (
        <Modal title="Add song" onClose={() => setOpen(false)}>
          <p className="mb-4 truncate text-sm text-spotify-silver">
            {track.name} · {track.artist}
          </p>
          <button
            type="button"
            onClick={like}
            className="mb-2 flex w-full cursor-pointer items-center justify-between rounded-lg bg-spotify-dark p-4 text-left text-sm font-bold"
          >
            <span>Liked songs</span>
            <PlayerIcon name={liked ? 'check' : 'add'} />
          </button>
          {owned.map((playlist) => (
            <PlaylistChoice
              key={playlist.id}
              playlist={playlist}
              selected={playlist.trackIds.includes(track.id)}
              onSelect={() => save(playlist)}
            />
          ))}
          {error && (
            <p role="alert" className="mt-3 text-sm">
              {error}
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
