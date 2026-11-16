import ScrollArea from '../shared/ScrollArea';
import { usePlayback } from '../../contexts/PlaybackContext';

import PlayerIcon from '../icons/PlayerIcon';
import IconButton from '../shared/IconButton';
import QueueTrack from './QueueTrack';

export default function PlaybackQueue({ onClose }) {
  const { currentSong, queue, index } = usePlayback();
  return (
    <ScrollArea
      as="section"
      id="playback-queue"
      className="absolute right-2 bottom-[calc(100%+8px)] max-h-[min(560px,calc(100dvh-160px))] w-[min(360px,calc(100vw-16px))] rounded-lg bg-spotify-card px-3 py-5 shadow-2xl"
      aria-label="Playback queue"
    >
      <div className="flex items-center justify-between px-2">
        <h2 className="text-xl font-bold">Queue</h2>
        <IconButton onClick={onClose} aria-label="Close queue">
          <PlayerIcon name="close" />
        </IconButton>
      </div>
      <p className="mx-2 mt-4 mb-3 text-sm text-spotify-silver">
        {currentSong ? 'Now playing and up next' : 'Ready when you are'}
      </p>
      <ol>
        {queue.slice(Math.max(0, index)).map((track) => (
          <QueueTrack key={track.id} track={track} queue={queue} />
        ))}
      </ol>
    </ScrollArea>
  );
}
