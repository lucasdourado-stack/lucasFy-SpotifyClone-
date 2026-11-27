import { useAuth } from '../../contexts/AuthContext';
import { ProfilePhotoService } from '../../services/AccountService';
import { useRef, useState } from 'react';

import Modal from '../shared/Modal';
import ActionButton from '../shared/ActionButton';
import Avatar from '../header/profile/Avatar';

const photos = new ProfilePhotoService();

export default function ProfilePhotoDialog({ onClose }) {
  const { user, updateProfilePhoto } = useAuth();
  const input = useRef(null);
  const [draft, setDraft] = useState(user.photoUrl ?? null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function select(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPending(true);
    setError('');
    try {
      setDraft(await photos.read(file));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
      event.target.value = '';
    }
  }
  async function save() {
    if (pending) return;
    setPending(true);
    try {
      await updateProfilePhoto(draft);
      onClose();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <Modal title="Profile photo" onClose={onClose}>
      <div className="flex flex-col items-center gap-5">
        <Avatar imgUrl={draft} size="large" />
        <p className="text-center text-sm text-spotify-font-gray">
          Choose a JPG, PNG or WebP image up to 5 MB.
        </p>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Choose profile photo"
          className="sr-only"
          onChange={select}
          disabled={pending}
        />
        <ActionButton
          variant="secondary"
          disabled={pending}
          onClick={() => input.current.click()}
        >
          {pending ? 'Preparing photo…' : 'Choose photo'}
        </ActionButton>
        <button
          type="button"
          className="cursor-pointer text-sm underline disabled:opacity-40"
          disabled={!draft || pending}
          onClick={() => setDraft(null)}
        >
          Remove photo
        </button>
        {error && (
          <p role="alert" className="text-sm">
            {error}
          </p>
        )}
        <ActionButton
          className="w-full"
          disabled={pending || draft === (user.photoUrl ?? null)}
          onClick={save}
        >
          Save photo
        </ActionButton>
      </div>
    </Modal>
  );
}
