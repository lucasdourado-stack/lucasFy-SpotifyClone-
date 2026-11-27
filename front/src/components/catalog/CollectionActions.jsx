import { usePlayback } from '../../contexts/PlaybackContext';

import ButtonPlayGreen from '../button/ButtonPlayGreen';

export default function CollectionActions({ tracks, label, playlistId }) {
  const { play } = usePlayback();
  return (
    <div className="flex items-center gap-4 py-5 md:py-6">
      <ButtonPlayGreen
        label={`Play ${label}`}
        disabled={!tracks.length}
        onClick={() => tracks[0] && play(tracks[0], tracks, { playlistId })}
      />
      <span className="text-sm text-spotify-silver">
        {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
      </span>
    </div>
  );
}
