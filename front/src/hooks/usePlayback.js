import {
  useCallback,
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
} from 'react';
import { toast } from 'sonner';
import {
  createPlaybackState,
  playbackReducer,
  PlaybackSessionStore,
} from '../services/playback';
import { AudioVisualizer } from '../services/AudioVisualizer';

export default function usePlaybackController(tracks, initialTrackId, accountId) {
  const [state, dispatch] = useReducer(playbackReducer, tracks, createPlaybackState);
  const audioRef = useRef(null);
  const currentSong = state.queue[state.index] ?? null;
  const initialized = useRef(false);
  const [session] = useState(
    () => new PlaybackSessionStore(accountId ? localStorage : null, accountId),
  );
  useEffect(() => {
    const media = audioRef.current;
    return () => AudioVisualizer.release(media);
  }, []);

  useEffect(() => {
    if (!tracks.length || initialized.current) return;
    initialized.current = true;
    dispatch({ type: 'restore', state: session.restore(tracks, initialTrackId) });
  }, [tracks, initialTrackId, session]);

  useEffect(() => {
    session.save(state);
  }, [state, session]);

  useEffect(() => {
    if (!state.playing || currentSong?.audioUrl) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      dispatch({ type: 'tick', elapsed: (now - previous) / 1000 });
      previous = now;
    }, 250);
    return () => window.clearInterval(timer);
  }, [state.playing, currentSong?.id, currentSong?.audioUrl]);

  const synchronizeAudio = useEffectEvent(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.audioUrl) return;
    let cancelled = false;
    audio.currentTime = state.position;
    if (!state.playing) {
      audio.pause();
      return;
    }
    audio.play().catch((error) => {
      if (cancelled || error.name === 'AbortError') return;
      dispatch({ type: 'pause' });
      if (error.name === 'NotAllowedError') {
        toast.info('Your song is ready. Press play to continue.');
      } else {
        toast.error('This audio could not be played. Please try again.');
      }
    });
    return () => {
      cancelled = true;
      audio.pause();
    };
  });

  useEffect(
    () => synchronizeAudio(),
    [currentSong?.id, currentSong?.audioUrl, state.playing, state.revision],
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = state.volume / 100;
    audio.muted = state.muted;
    audio.loop = state.repeat === 'one';
  }, [state.volume, state.muted, state.repeat]);

  const play = useCallback(
    (track, queue = tracks, { playlistId } = {}) => {
      dispatch({ type: 'select', track, queue, playlistId });
    },
    [tracks],
  );

  function seek(position) {
    if (currentSong?.audioUrl && audioRef.current)
      audioRef.current.currentTime = position;
    dispatch({ type: 'seek', position });
  }

  return { ...state, currentSong, play, dispatch, audioRef, seek };
}
