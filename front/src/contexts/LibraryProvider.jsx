import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';
import { LibraryContext } from './LibraryContext';
import { useEffect, useRef, useState } from 'react';
import { apiEnabled, libraryService } from '../services/services';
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
  const [stored, setStored] = useState(() =>
    apiEnabled ? null : repository.read(user?.id),
  );
  const [loading, setLoading] = useState(apiEnabled && Boolean(user));
  const version = useRef(0);
  const userId = user?.id;
  useEffect(() => {
    if (!apiEnabled || !userId) return;
    const controller = new AbortController();
    const current = version.current;
    libraryService
      .load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted && current === version.current) setStored(data);
      })
      .catch((error) => {
        if (error.name !== 'AbortError' && error.status !== 401)
          toast.error(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [userId]);
  async function remote(action, message) {
    const current = ++version.current;
    try {
      const result = await action();
      const next = await libraryService.load();
      if (current === version.current) setStored(next);
      if (message) toast.success(message);
      return result;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }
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
  async function createPlaylist(fields) {
    if (apiEnabled)
      return remote(() => libraryService.create(fields), 'Playlist created.');
    const playlist = repository.create(user, fields, catalog);
    persist({ ...library, playlists: [...library.playlists, playlist] });
    toast.success('Playlist created.');
    return playlist;
  }
  async function togglePlaylist(playlist) {
    if (apiEnabled)
      return remote(() =>
        libraryService.togglePlaylist(
          playlist,
          playlists.some((item) => item.id === playlist.id),
          user.id,
        ),
      );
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
  async function toggleLiked(trackId) {
    if (apiEnabled)
      return remote(() =>
        libraryService.toggleLiked(trackId, library.likedTrackIds.includes(trackId)),
      );
    const ids = library.likedTrackIds;
    persist({
      ...library,
      likedTrackIds: ids.includes(trackId)
        ? ids.filter((id) => id !== trackId)
        : [...ids, trackId],
    });
  }
  async function addTrackToPlaylist(playlistId, trackId) {
    if (apiEnabled)
      return remote(
        () => libraryService.addTrack(playlistId, trackId),
        'Song saved to playlist.',
      );
    persist(repository.addTrack(user, library, playlistId, trackId, catalog));
    toast.success('Song saved to playlist.');
  }
  async function updatePlaylistCover(playlistId, coverUrl) {
    if (apiEnabled)
      return remote(
        () => libraryService.setCover(playlistId, coverUrl),
        'Playlist cover updated.',
      );
    persist(repository.setCover(user, library, playlistId, coverUrl, catalog));
    toast.success('Playlist cover updated.');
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
        loading,
        likedTrackIds: library.likedTrackIds,
        createPlaylist,
        togglePlaylist,
        toggleLiked,
        openCreate,
        addTrackToPlaylist,
        updatePlaylistCover,
      }}
    >
      {children}
      {dialogOpen && <CreatePlaylistDialog onClose={() => setDialogOpen(false)} />}
    </LibraryContext>
  );
}
