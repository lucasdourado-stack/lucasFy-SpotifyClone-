import { useCatalog } from '../../contexts/CatalogContext';
import { useLibrary } from '../../contexts/LibraryContext';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Modal from '../shared/Modal';
import FormField from '../auth/FormField';
import ActionButton from '../shared/ActionButton';
import PlaylistTrackPicker from './PlaylistTrackPicker';

export default function CreatePlaylistDialog({ onClose }) {
  const { createPlaylist } = useLibrary();
  const { catalog } = useCatalog();
  const navigate = useNavigate();
  const [fields, setFields] = useState({ title: '', description: '', trackIds: [] });
  const [error, setError] = useState('');
  function submit(event) {
    event.preventDefault();
    try {
      const playlist = createPlaylist(fields);
      onClose();
      navigate(playlist.path);
    } catch (failure) {
      setError(failure.message);
    }
  }
  return (
    <Modal title="Create playlist" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5" noValidate>
        {['title', 'description'].map((name) => (
          <FormField
            key={name}
            id={`playlist-${name}`}
            label={name === 'title' ? 'Name' : 'Description'}
            value={fields[name]}
            maxLength={name === 'title' ? 100 : 300}
            onChange={(event) =>
              setFields((previous) => ({ ...previous, [name]: event.target.value }))
            }
          />
        ))}
        <PlaylistTrackPicker
          tracks={catalog.tracks}
          selected={fields.trackIds}
          onToggle={(id) =>
            setFields((previous) => ({
              ...previous,
              trackIds: previous.trackIds.includes(id)
                ? previous.trackIds.filter((item) => item !== id)
                : [...previous.trackIds, id],
            }))
          }
        />
        {error && (
          <p role="alert" className="text-sm">
            {error}
          </p>
        )}
        <ActionButton type="submit" className="w-full">
          Create playlist
        </ActionButton>
      </form>
    </Modal>
  );
}
