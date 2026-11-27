import { useAuth } from '../contexts/AuthContext';

import CatalogProvider from '../contexts/CatalogProvider';
import LibraryProvider from '../contexts/LibraryProvider';
import PlaybackProvider from '../contexts/PlaybackProvider';
import { Outlet } from 'react-router-dom';
import AudioPlayback from './player/AudioPlayback';

export default function AccountLayout() {
  const { user } = useAuth();
  return (
    <CatalogProvider key={user?.id ?? 'guest'}>
      <LibraryProvider>
        <PlaybackProvider>
          <AudioPlayback />
          <Outlet />
        </PlaybackProvider>
      </LibraryProvider>
    </CatalogProvider>
  );
}
