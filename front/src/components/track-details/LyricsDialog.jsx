import Modal from '../shared/Modal';
import Artwork from '../shared/Artwork';
import LyricsText from './LyricsText';

export default function LyricsDialog({ track, onClose }) {
  return (
    <Modal title="Lyrics" onClose={onClose}>
      <div className="mb-5 flex items-center gap-4 rounded-lg bg-spotify-dark p-3">
        <Artwork
          src={track.cover}
          alt={`${track.name} cover`}
          className="size-16 shrink-0 rounded-md object-cover"
        />
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-white">{track.name}</h3>
          <p className="truncate text-sm text-spotify-silver">{track.artist}</p>
        </div>
      </div>
      <div className="flex flex-col gap-5">
        <LyricsText lyrics={track.lyrics} />
      </div>
    </Modal>
  );
}
