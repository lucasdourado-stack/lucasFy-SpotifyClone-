import { AuthContext } from './AuthContext';
import { ProfilePhotoRepository } from '../services/AccountService';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { imageForm } from '../services/ApiLibraryRepository';
import { authService, sessionStore, apiEnabled, apiClient } from '../services/services';

const profilePhotos = new ProfilePhotoRepository(window.localStorage);

export default function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [session, setSession] = useState(() => sessionStore.read());
  useEffect(() => {
    function expireSession() {
      setSession(null);
      toast.error('Your session has expired. Please log in again.');
      navigate('/login', { replace: true, state: { from: pathname } });
    }
    window.addEventListener('lucasfy:session-expired', expireSession);
    return () => window.removeEventListener('lucasfy:session-expired', expireSession);
  }, [navigate, pathname]);

  function continueAsGuest() {
    sessionStore.clear();
    setSession(null);
  }
  async function authenticate(mode, fields) {
    try {
      const next = await authService.authenticate(mode, fields);
      if (!apiEnabled) next.user.photoUrl = profilePhotos.read(next.user.id);
      sessionStore.save(next);
      setSession(next);
      toast.success(`Welcome${mode === 'signup' ? '' : ' back'}, ${next.user.name}.`);
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }
  async function signOut() {
    try {
      if (apiEnabled) await apiClient.request('/logout', { method: 'POST' });
    } catch (error) {
      if (error.status !== 401) toast.error(error.message);
    } finally {
      continueAsGuest();
      toast.success('You are logged out.');
    }
  }
  async function updateProfilePhoto(photoUrl) {
    if (!session?.user) throw new Error('Log in to change your profile photo.');
    try {
      let user = { ...session.user, photoUrl };
      if (apiEnabled) {
        const response = await apiClient.request('/me/photo', {
          method: photoUrl ? 'POST' : 'DELETE',
          ...(photoUrl ? { body: await imageForm('photo', photoUrl) } : {}),
        });
        user = response.data;
      } else profilePhotos.save(session.user.id, photoUrl);
      const next = { ...session, user };
      sessionStore.save(next);
      setSession(next);
      toast.success(photoUrl ? 'Profile photo updated.' : 'Profile photo removed.');
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }
  return (
    <AuthContext
      value={{
        user: session?.user ?? null,
        continueAsGuest,
        authenticate,
        signOut,
        updateProfilePhoto,
      }}
    >
      {children}
    </AuthContext>
  );
}
