import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import AuthProvider from './contexts/AuthProvider';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AccountLayout from './components/AccountLayout';
import TrackDetails from './pages/TrackDetails';
import ArtistDetails from './pages/ArtistDetails';
import Artists from './pages/Artists';
import PlaylistDetails from './pages/PlaylistDetails';
import Home from './pages/Home';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import EmptyState from './components/shared/EmptyState';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          theme="dark"
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                'flex items-center gap-3 rounded-lg border border-spotify-highlight bg-spotify-card p-4 text-sm text-spotify-silver shadow-xl',
              title: 'font-semibold',
              description: 'text-spotify-font-gray',
              error: 'border-spotify-font-gray',
              success: 'border-spotify-green',
            },
          }}
          position="top-center"
        />
        <Routes>
          <Route path="/login" element={<SignIn />} />
          <Route path="/signin" element={<Navigate to="/login" replace />} />
          <Route path="/signup" element={<SignUp />} />
          <Route element={<AccountLayout />}>
            <Route path="preview" element={<Home />} />
            <Route element={<ProtectedRoute />}>
              <Route index element={<Home />} />
            </Route>
            <Route path="artists/:artistId" element={<ArtistDetails />} />
            <Route path="artists" element={<Artists />} />
            <Route path="playlists/:playlistId" element={<PlaylistDetails />} />
            <Route path="tracks/:trackId" element={<TrackDetails />} />
            <Route path="track" element={<TrackDetails />} />
            <Route
              path="*"
              element={
                <EmptyState
                  title="Page not found"
                  message="That page is no longer available."
                />
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
