import { createContext, useContext } from 'react';

export const PlaybackContext = createContext(null);
export function usePlayback() {
  return useContext(PlaybackContext);
}
