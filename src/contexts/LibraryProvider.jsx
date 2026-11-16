import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';
import { LibraryContext } from './LibraryContext';
import { useState } from 'react';
import { toast } from 'sonner';

import { LibraryRepository } from '../services/LibraryRepository';
import { useNavigate } from 'react-router-dom';
import CreatePlaylistDialog from '../components/side-bar/CreatePlaylistDialog';

const repository = new LibraryRepository(window.localStorage);

export default function LibraryProvider({ children }) {
  const { user } = useAuth();
  const { catalog } = useCatalog();
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [stored, setStored] = useState(() => repository.read(user?.id));
  const library = stored ?? repository.initial(user, catalog);
  const playlists = library.playlists.map((record) =>
    repository.resolvePlaylist(record, catalog),
  );
  function persist(next) {
    try {
      repository.save(user?.id, next);
      setStored(next);
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }
  function createPlaylist(fields) {
    const playlist = repository.create(user, fields, catalog);
    persist({ ...library, playlists: [...library.playlists, playlist] });
    toast.success('Playlist created.');
    return playlist;
  }
  function togglePlaylist(playlist) {
    const exists = playlists.some((item) => item.id === playlist.id);
    persist({
      ...library,
      playlists: exists
        ? library.playlists.filter((item) => item.id !== playlist.id)
        : [...library.playlists, playlist],
    });
    toast.success(
      exists ? 'Playlist removed from your library.' : 'Playlist saved to your library.',
    );
  }
  function toggleLiked(trackId) {
    const ids = library.likedTrackIds;
    persist({
      ...library,
      likedTrackIds: ids.includes(trackId)
        ? ids.filter((id) => id !== trackId)
        : [...ids, trackId],
    });
  }
  function openCreate() {
    if (!user) {
      navigate('/login');
      return;
    }
    setDialogOpen(true);
  }
  return (
    <LibraryContext
      value={{
        playlists,
        likedTrackIds: library.likedTrackIds,
        createPlaylist,
        togglePlaylist,
        toggleLiked,
        openCreate,
      }}
    >
      {children}
      {dialogOpen && <CreatePlaylistDialog onClose={() => setDialogOpen(false)} />}
    </LibraryContext>
  );
}
