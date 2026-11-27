import { useState } from 'react';
import { useLibrary } from '../../contexts/LibraryContext';
import Modal from '../shared/Modal';
import ActionButton from '../shared/ActionButton';
import PlaylistCoverPicker from './PlaylistCoverPicker';

export default function PlaylistCoverDialog({ playlist, onClose }) {
  const { updatePlaylistCover } = useLibrary();
  const [cover, setCover] = useState(playlist.coverUrl);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function save() {
    if (pending) return;
    if (cover === playlist.coverUrl) {
      onClose();
      return;
    }
    setPending(true);
    try {
      await updatePlaylistCover(playlist.id, cover?.startsWith('data:') ? cover : null);
      onClose();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <Modal title="Playlist cover" onClose={onClose}>
      <div className="space-y-5">
        <PlaylistCoverPicker
          value={cover}
          onChange={setCover}
          onPendingChange={setPending}
        />
        {error && (
          <p role="alert" className="text-sm">
            {error}
          </p>
        )}
        <ActionButton disabled={pending} onClick={save}>
          Save cover
        </ActionButton>
      </div>
    </Modal>
  );
}
