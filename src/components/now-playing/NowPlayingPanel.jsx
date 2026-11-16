import ScrollArea from '../shared/ScrollArea';
import { usePlayback } from '../../contexts/PlaybackContext';
import { Link } from 'react-router-dom';

import NowPlaying from './NowPlaying';

export default function NowPlayingPanel() {
  const { currentSong } = usePlayback();
  return (
    <ScrollArea
      as="aside"
      className="h-full w-full rounded-lg bg-spotify-dark p-4"
      aria-label="Now playing"
    >
      {currentSong ? (
        <NowPlaying />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-6 px-5 text-center">
          <h2 className="max-w-48 text-2xl leading-tight font-bold">
            Find something to listen to
          </h2>
          <Link
            to="/artists"
            className="rounded-full bg-spotify-green-bright px-5 py-2 text-sm font-bold text-spotify-black"
          >
            Explore music
          </Link>
        </div>
      )}
    </ScrollArea>
  );
}
