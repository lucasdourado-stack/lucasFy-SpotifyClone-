import { useLibrary } from '../../contexts/LibraryContext';
import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import ArtistLinks from '../catalog/ArtistLinks';
import ProgressBar from './ProgressBar';
import PlayerTransport from './PlayerTransport';
import VolumeControl from './VolumeControl';
import PlaybackQueue from './PlaybackQueue';
import PlayerIcon from '../icons/PlayerIcon';
import IconButton from '../shared/IconButton';

export default function Player() {
  const { currentSong, position, queue, audioRef, seek, dispatch } = usePlayback();
  const [queueOpen, setQueueOpen] = useState(false);
  const { likedTrackIds, toggleLiked } = useLibrary();
  const saved = likedTrackIds.includes(currentSong?.id);
  function toggleSaved() {
    if (!currentSong) return;
    toggleLiked(currentSong.id);
  }
  return (
    <footer
      className="player relative z-40 grid h-19 shrink-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 bg-spotify-black px-3 pt-2 pb-3.5 md:h-22 md:grid-cols-[minmax(0,1fr)_minmax(260px,42%)_minmax(140px,1fr)] md:gap-4 md:px-4 md:py-2 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(280px,40%)_minmax(0,1fr)] min-[1100px]:gap-6"
      aria-label="Music player"
    >
      <audio
        ref={audioRef}
        src={currentSong?.audioUrl || undefined}
        preload="metadata"
        crossOrigin="anonymous"
        className="hidden"
        aria-label="Audio playback"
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
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        {currentSong && (
          <Link to={currentSong.path} className="shrink-0">
            <Artwork
              src={currentSong.cover}
              alt={`${currentSong.name} cover`}
              className="size-11 rounded object-cover md:size-14"
            />
          </Link>
        )}
        <div className="flex min-w-0 flex-col gap-0.5 text-xs text-spotify-silver">
          {currentSong ? (
            <>
              <Link
                to={currentSong.path}
                className="player-track-name truncate text-[13px] font-medium text-spotify-silver hover:underline md:text-sm"
              >
                {currentSong.name}
              </Link>
              <ArtistLinks
                track={currentSong}
                className="truncate text-[11px] md:text-xs"
              />
            </>
          ) : (
            <span>Choose a song</span>
          )}
        </div>
        <IconButton
          visibility="desktop"
          active={saved}
          onClick={toggleSaved}
          disabled={!currentSong}
          aria-label={saved ? 'Remove from liked songs' : 'Save to liked songs'}
          aria-pressed={saved}
        >
          <PlayerIcon name={saved ? 'check' : 'add'} />
        </IconButton>
      </div>
      <div className="flex min-w-0 flex-col items-center gap-[7px] md:w-full">
        <PlayerTransport />
        <ProgressBar
          position={position}
          duration={currentSong?.duration ?? 0}
          onSeek={seek}
        />
      </div>
      <div className="flex min-w-0 items-center justify-end gap-0 md:gap-2">
        {currentSong && (
          <Link
            className="hidden size-7 items-center justify-center text-spotify-silver hover:text-spotify-silver min-[1100px]:inline-flex"
            to={currentSong.path}
            aria-label="Open lyrics"
            title="Lyrics"
          >
            <PlayerIcon name="lyrics" />
          </Link>
        )}
        <IconButton
          active={queueOpen}
          aria-label="Queue"
          aria-expanded={queueOpen}
          aria-controls="playback-queue"
          onClick={() => setQueueOpen((value) => !value)}
          title="Queue"
          disabled={!queue.length}
        >
          <PlayerIcon name="queue" />
        </IconButton>
        <VolumeControl />
      </div>
      {queueOpen && <PlaybackQueue onClose={() => setQueueOpen(false)} />}
    </footer>
  );
}
