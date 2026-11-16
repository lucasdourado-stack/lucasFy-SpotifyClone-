import { AuthContext } from './AuthContext';
import { ProfilePhotoRepository } from '../services/AccountService';
import { useState } from 'react';
import { toast } from 'sonner';

import { authService, sessionStore } from '../services/services';

const profilePhotos = new ProfilePhotoRepository(window.localStorage);

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(() => sessionStore.read());
  function continueAsGuest() {
    sessionStore.clear();
    setSession(null);
  }
  async function authenticate(mode, fields) {
    try {
      const next = await authService.authenticate(mode, fields);
      next.user.photoUrl = profilePhotos.read(next.user.id);
      sessionStore.save(next);
      setSession(next);
      toast.success(`Welcome${mode === 'signup' ? '' : ' back'}, ${next.user.name}.`);
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }
  function signOut() {
    continueAsGuest();
    toast.success('You are logged out.');
  }
  function updateProfilePhoto(photoUrl) {
    if (!session?.user) throw new Error('Log in to change your profile photo.');
    try {
      const next = { ...session, user: { ...session.user, photoUrl } };
      profilePhotos.save(session.user.id, photoUrl);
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
