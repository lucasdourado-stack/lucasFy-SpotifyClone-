import { useEffect, useRef, useState } from 'react';
import { usePlayback } from '../../contexts/PlaybackContext';
import { AudioVisualizer } from '../../services/AudioVisualizer';

function MockSpectrum() {
  const container = useRef(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations = [...container.current.children].map((bar, index) =>
      bar.animate(
        [
          { transform: 'scaleY(.3)' },
          { transform: 'scaleY(1)' },
          { transform: 'scaleY(.5)' },
          { transform: 'scaleY(.8)' },
          { transform: 'scaleY(.3)' },
        ],
        { duration: 650 + index * 130, delay: -index * 210, iterations: Infinity },
      ),
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, []);
  return (
    <span ref={container} className="flex h-5 w-6 items-end justify-center gap-0.5">
      {['h-2', 'h-4', 'h-5', 'h-3'].map((height, index) => (
        <span
          key={index}
          className={`w-0.5 origin-bottom rounded-t-sm bg-spotify-green ${height}`}
        />
      ))}
    </span>
  );
}

function Spectrum({ audioRef }) {
  const container = useRef(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let analyzer;
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled)
          analyzer = AudioVisualizer.create(container.current, audioRef.current);
      })
      .catch(() => {
        if (!cancelled) setUnavailable(true);
      });
    return () => {
      cancelled = true;
      analyzer?.destroy();
    };
  }, [audioRef]);
  return unavailable || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? (
    <MockSpectrum />
  ) : (
    <span
      ref={container}
      className="block h-5 w-6 overflow-hidden [&_canvas]:block [&_canvas]:size-full"
    />
  );
}

export default function NowPlayingIndicator({ trackId, playlistId, className = '' }) {
  const playback = usePlayback();
  const active =
    playback.playing &&
    (trackId
      ? playback.currentSong?.id === trackId
      : playlistId && playback.playlistId === playlistId);
  if (!active) return null;
  return (
    <span
      role="img"
      aria-label="Now playing"
      className={`pointer-events-none inline-flex h-5 w-6 shrink-0 items-end text-spotify-green ${className}`}
    >
      {playback.currentSong?.audioUrl ? (
        <Spectrum audioRef={playback.audioRef} />
      ) : (
        <MockSpectrum />
      )}
    </span>
  );
}
