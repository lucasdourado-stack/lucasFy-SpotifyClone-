import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';
import IconButton from '../shared/IconButton';
import PlayerIcon from '../icons/PlayerIcon';
import { formatTime } from '../../services/time';

export default function QueueTrack({ track, queueIndex }) {
  const { index, queue, dispatch } = usePlayback();
  const current = queueIndex === index;
  const upcoming = queueIndex > index;
  return (
    <li className="flex items-center gap-1 rounded hover:bg-spotify-highlight">
      <button
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded p-2 text-left"
        aria-label={'Play ' + track.name}
        onClick={() => dispatch({ type: 'queue-jump', index: queueIndex })}
      >
        <Artwork
          src={track.cover}
          alt=""
          className="size-10 shrink-0 rounded object-cover"
        />
        <span className="min-w-0 flex-1">
          <strong
            className={
              'block truncate text-sm font-medium ' +
              (current ? 'text-spotify-green-bright' : '')
            }
          >
            {track.name}
          </strong>
          <small className="block truncate text-xs text-spotify-silver">
            {track.artist}
          </small>
        </span>
        <span className="shrink-0 text-xs text-spotify-silver">
          {formatTime(track.duration)}
        </span>
      </button>
      {upcoming && (
        <div className="flex shrink-0 items-center">
          <IconButton
            aria-label={'Move ' + track.name + ' up'}
            title="Move up"
            disabled={queueIndex <= index + 1}
            onClick={() =>
              dispatch({ type: 'queue-move', from: queueIndex, to: queueIndex - 1 })
            }
          >
            ↑
          </IconButton>
          <IconButton
            aria-label={'Move ' + track.name + ' down'}
            title="Move down"
            disabled={queueIndex === queue.length - 1}
            onClick={() =>
              dispatch({ type: 'queue-move', from: queueIndex, to: queueIndex + 1 })
            }
          >
            ↓
          </IconButton>
          <IconButton
            aria-label={'Remove ' + track.name + ' from queue'}
            title="Remove from queue"
            onClick={() => dispatch({ type: 'queue-remove', index: queueIndex })}
          >
            <PlayerIcon name="close" />
          </IconButton>
        </div>
      )}
    </li>
  );
}
