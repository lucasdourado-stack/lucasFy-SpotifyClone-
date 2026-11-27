import { usePlayback } from '../../contexts/PlaybackContext';

import ButtonPlayGreen from '../button/ButtonPlayGreen';
import SongLyrics from './SongLyrics';
import AddSongButton from '../shared/AddSongButton';
export default function InfoContent({ track }) {
  const { play } = usePlayback();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <ButtonPlayGreen label={`Play ${track.name}`} onClick={() => play(track)} />
        <AddSongButton track={track} large />
      </div>
      <SongLyrics key={track.id} lyrics={track.lyrics} track={track} />
    </div>
  );
}
