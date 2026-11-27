import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';
import { PlaybackContext } from './PlaybackContext';
import usePlaybackController from '../hooks/usePlayback';

import { useNavigate } from 'react-router-dom';

export default function PlaybackProvider({ children }) {
  const { catalog } = useCatalog();
  const { user } = useAuth();
  const navigate = useNavigate();
  const playback = usePlaybackController(catalog.tracks, user?.featuredTrackId, user?.id);
  function play(track, queue, options) {
    if (!user) {
      navigate('/login');
      return;
    }
    playback.play(track, queue, options);
  }
  return <PlaybackContext value={{ ...playback, play }}>{children}</PlaybackContext>;
}
