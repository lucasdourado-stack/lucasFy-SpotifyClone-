import { useAuth } from '../contexts/AuthContext';

import CatalogProvider from '../contexts/CatalogProvider';
import LibraryProvider from '../contexts/LibraryProvider';
import PlaybackProvider from '../contexts/PlaybackProvider';
import Layout from './Layout';

export default function AccountLayout() {
  const { user } = useAuth();
  return (
    <CatalogProvider key={user?.id ?? 'guest'}>
      <LibraryProvider>
        <PlaybackProvider>
          <Layout />
        </PlaybackProvider>
      </LibraryProvider>
    </CatalogProvider>
  );
}
