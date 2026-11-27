import { usePlayback } from '../../contexts/PlaybackContext';

import NextIcon from '../icons/NextIcon';
import PreviousIcon from '../icons/PreviousIcon';
import PauseIcon from '../icons/PauseIcon';
import PlayIcon from '../icons/PlayIcon';
import PlayerIcon from '../icons/PlayerIcon';
import IconButton from '../shared/IconButton';

export default function PlayerTransport({ expanded = false, compact = false }) {
  const { currentSong, playing, shuffled, repeat, dispatch, queue } = usePlayback();
  const send = (type) => () => dispatch({ type });
  const activeDot =
    'after:absolute after:-bottom-1 after:size-1 after:rounded-full after:bg-current';
  return (
    <div
      className={`flex items-center justify-center ${compact ? 'gap-1' : expanded ? 'gap-7' : 'gap-3 md:gap-5'}`}
    >
      {!compact && (
        <IconButton
          visibility={expanded ? 'always' : 'desktop'}
          className={shuffled ? activeDot : ''}
          active={shuffled}
          onClick={send('shuffle')}
          aria-label="Shuffle"
          aria-pressed={shuffled}
          title="Shuffle"
        >
          <PlayerIcon name="shuffle" />
        </IconButton>
      )}
      <IconButton
        visibility={expanded || compact ? 'always' : 'wide-phone'}
        aria-label="Previous track"
        onClick={send('previous')}
        disabled={!currentSong}
      >
        <PreviousIcon />
      </IconButton>
      <button
        className={`grid ${expanded ? 'size-14 bg-white' : 'size-8 bg-spotify-silver'} shrink-0 cursor-pointer place-items-center rounded-full text-spotify-black hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-spotify-green disabled:opacity-40`}
        disabled={!queue.length}
        aria-label={playing ? 'Pause' : 'Play'}
        onClick={send('toggle')}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <IconButton aria-label="Next track" onClick={send('next')} disabled={!queue.length}>
        <NextIcon />
      </IconButton>
      {!compact && (
        <IconButton
          visibility={expanded ? 'always' : 'desktop'}
          className={repeat !== 'off' ? activeDot : ''}
          active={repeat !== 'off'}
          onClick={send('repeat')}
          aria-label={`Repeat: ${repeat}`}
          aria-pressed={repeat !== 'off'}
          title={`Repeat: ${repeat}`}
        >
          <PlayerIcon name="repeat" />
          {repeat === 'one' && (
            <span className="absolute top-2 left-[11px] bg-spotify-black text-[9px] leading-[10px] font-bold">
              1
            </span>
          )}
        </IconButton>
      )}
    </div>
  );
}
