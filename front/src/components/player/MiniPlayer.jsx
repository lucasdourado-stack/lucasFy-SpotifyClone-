import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';
import PlayerTransport from './PlayerTransport';
import ProgressBar from './ProgressBar';

export default function MiniPlayer() {
  const { currentSong, position, seek } = usePlayback();
  if (!currentSong) return null;
  return (
    <aside
      aria-label="Mini player"
      className="relative z-10 mx-auto mb-5 w-[calc(100%-32px)] max-w-lg shrink-0 space-y-3 rounded-xl border border-spotify-highlight bg-spotify-dark/95 p-3 shadow-xl md:mb-8 md:p-4"
    >
      <div className="flex items-center gap-3">
        <Artwork
          src={currentSong.cover}
          alt={currentSong.name + ' cover'}
          className="size-11 shrink-0 rounded-md object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-white">{currentSong.name}</p>
          <p className="truncate text-xs text-spotify-silver">{currentSong.artist}</p>
        </div>
        <PlayerTransport compact />
      </div>
      <ProgressBar
        expanded
        position={position}
        duration={currentSong.duration}
        onSeek={seek}
      />
    </aside>
  );
}
