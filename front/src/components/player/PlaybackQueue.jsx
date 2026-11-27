import { useState } from 'react';
import { toast } from 'sonner';
import ScrollArea from '../shared/ScrollArea';
import Artwork from '../shared/Artwork';
import { usePlayback } from '../../contexts/PlaybackContext';
import { useCatalog } from '../../contexts/CatalogContext';
import PlayerIcon from '../icons/PlayerIcon';
import IconButton from '../shared/IconButton';
import ActionButton from '../shared/ActionButton';
import QueueTrack from './QueueTrack';

function NextSongChoice({ track, onChoose }) {
  return (
    <button
      type="button"
      onClick={onChoose}
      className="flex w-full cursor-pointer items-center gap-3 rounded p-2 text-left hover:bg-spotify-highlight"
    >
      <Artwork
        src={track.cover}
        alt=""
        className="size-9 shrink-0 rounded object-cover"
      />
      <span className="min-w-0 flex-1">
        <strong className="block truncate text-sm">{track.name}</strong>
        <span className="block truncate text-xs text-spotify-font-gray">
          {track.artist}
        </span>
      </span>
      <span className="shrink-0 text-xs font-bold text-spotify-green">Play next</span>
    </button>
  );
}

export default function PlaybackQueue({ onClose }) {
  const { currentSong, queue, index, dispatch } = usePlayback();
  const { catalog } = useCatalog();
  const [choosing, setChoosing] = useState(false);
  const [query, setQuery] = useState('');
  const matches = catalog.tracks.filter((track) =>
    (track.name + ' ' + track.artist).toLowerCase().includes(query.trim().toLowerCase()),
  );
  function addNext(track) {
    dispatch({ type: 'enqueue-next', track });
    toast.success(track.name + ' will play next.');
    setChoosing(false);
    setQuery('');
  }
  return (
    <ScrollArea
      as="section"
      id="playback-queue"
      className="absolute right-2 bottom-[calc(100%+8px)] max-h-[min(600px,calc(100dvh-140px))] w-[min(440px,calc(100vw-16px))] rounded-lg bg-spotify-card px-3 py-5 shadow-2xl"
      aria-label="Playback queue"
    >
      <div className="flex items-center justify-between px-2">
        <h2 className="text-xl font-bold">Queue</h2>
        <IconButton onClick={onClose} aria-label="Close queue">
          <PlayerIcon name="close" />
        </IconButton>
      </div>
      <div className="my-3 px-2">
        <ActionButton
          variant="secondary"
          aria-expanded={choosing}
          onClick={() => setChoosing((value) => !value)}
        >
          Add next
        </ActionButton>
      </div>
      {choosing && (
        <div className="mb-4 space-y-2 rounded-lg bg-spotify-dark p-2">
          <label className="block text-xs font-bold" htmlFor="queue-song-search">
            Search songs for queue
          </label>
          <input
            id="queue-song-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search songs or artists"
            className="w-full rounded border border-spotify-font-gray bg-transparent px-3 py-2 text-sm focus:outline-2 focus:outline-spotify-green"
          />
          <ScrollArea className="max-h-52">
            {matches.map((track) => (
              <NextSongChoice
                key={track.id}
                track={track}
                onChoose={() => addNext(track)}
              />
            ))}
          </ScrollArea>
          {!matches.length && (
            <p className="p-2 text-sm text-spotify-font-gray">No songs found.</p>
          )}
        </div>
      )}
      <p className="mx-2 mt-4 mb-3 text-sm text-spotify-silver">
        {currentSong ? 'Now playing and up next' : 'Ready when you are'}
      </p>
      <ol>
        {queue.slice(Math.max(0, index)).map((track, offset) => (
          <QueueTrack
            key={track.id + '-' + (Math.max(0, index) + offset)}
            track={track}
            queueIndex={Math.max(0, index) + offset}
          />
        ))}
      </ol>
    </ScrollArea>
  );
}
