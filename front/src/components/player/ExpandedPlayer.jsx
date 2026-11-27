import { useEffect, useRef } from 'react';
import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';
import PanelExpandButton from '../shared/PanelExpandButton';
import ArtistLinks from '../catalog/ArtistLinks';
import PlayerTransport from './PlayerTransport';
import ProgressBar from './ProgressBar';

export default function ExpandedPlayer({ expanded, onClose }) {
  const { currentSong, position, seek } = usePlayback();
  const closeButton = useRef(null);

  useEffect(() => {
    if (expanded) closeButton.current?.focus();
  }, [expanded]);

  const color = /^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(currentSong?.color)
    ? currentSong.color
    : 'var(--color-spotify-dark)';

  return (
    <section
      id="expanded-player"
      aria-label="Expanded player"
      role="dialog"
      aria-modal={expanded ? true : undefined}
      aria-hidden={!expanded}
      inert={!expanded}
      className={`fixed inset-x-0 bottom-0 z-100 overflow-hidden bg-spotify-dark transition-[height,visibility] duration-350 ease-in-out motion-reduce:transition-none ${expanded ? 'visible h-dvh' : 'invisible h-0'}`}
      style={{ '--track-color': color }}
    >
      <div className="flex h-full flex-col bg-linear-to-b from-(--track-color) to-spotify-dark p-4 md:p-6">
        <header className="flex shrink-0 items-center justify-between gap-4">
          <h2 className="text-sm font-bold text-white">Now playing</h2>
          <PanelExpandButton
            ref={closeButton}
            expanded
            onClick={onClose}
            aria-controls="expanded-player"
            aria-label="Restore player"
            title="Restore player"
          />
        </header>
        {currentSong && (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 py-3 text-center">
            <Artwork
              src={currentSong.cover}
              alt={`${currentSong.name} cover`}
              className="aspect-square min-h-0 w-auto max-w-full shrink object-contain rounded-lg shadow-2xl"
              style={{ maxHeight: 'min(52dvh, 70vw)' }}
              fetchPriority="high"
            />
            <div className="w-full shrink-0 space-y-1">
              <h3 className="truncate text-2xl font-bold text-white md:text-4xl">
                {currentSong.name}
              </h3>
              <ArtistLinks track={currentSong} className="text-sm text-white/80" />
            </div>
            <div className="flex w-full max-w-md shrink-0 flex-col gap-5 pt-2">
              <ProgressBar
                position={position}
                duration={currentSong.duration}
                onSeek={seek}
                expanded
              />
              <PlayerTransport expanded />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
