import { toast } from 'sonner';
import { usePlayback } from '../../contexts/PlaybackContext';

export default function AudioPlayback() {
  const { currentSong, position, audioRef, dispatch } = usePlayback();
  return (
    <audio
      ref={audioRef}
      src={currentSong?.audioUrl || undefined}
      preload="metadata"
      crossOrigin="anonymous"
      className="hidden"
      aria-label="Audio playback"
      onLoadedMetadata={(event) => {
        event.currentTarget.currentTime = Math.min(
          position,
          event.currentTarget.duration || 0,
        );
      }}
      onTimeUpdate={(event) =>
        currentSong?.audioUrl &&
        dispatch({ type: 'sync', position: event.currentTarget.currentTime })
      }
      onEnded={() => dispatch({ type: 'ended' })}
      onError={() => {
        if (!currentSong?.audioUrl) return;
        dispatch({ type: 'pause' });
        toast.error('This audio is unavailable. Try another song.');
      }}
    />
  );
}
