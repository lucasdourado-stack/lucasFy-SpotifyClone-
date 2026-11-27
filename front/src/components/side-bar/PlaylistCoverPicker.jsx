import { useRef, useState } from 'react';
import { ImageUploadService } from '../../services/AccountService';
import Artwork from '../shared/Artwork';
import ActionButton from '../shared/ActionButton';
const images = new ImageUploadService();

export default function PlaylistCoverPicker({ value, onChange, onPendingChange }) {
  const input = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function select(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setPending(true);
    onPendingChange?.(true);
    try {
      onChange(await images.read(file, 512));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
      onPendingChange?.(false);
      event.target.value = '';
    }
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <Artwork
          src={value}
          alt="Playlist cover preview"
          className="size-24 rounded-lg object-cover"
        />
        <div className="space-y-2">
          <ActionButton
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() => input.current?.click()}
          >
            {pending ? 'Opening image…' : 'Choose cover'}
          </ActionButton>
          {value && (
            <button
              type="button"
              disabled={pending}
              onClick={() => onChange(null)}
              className="block cursor-pointer text-sm text-spotify-silver underline disabled:opacity-40"
            >
              Remove cover
            </button>
          )}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={select}
        aria-label="Choose playlist cover"
        className="hidden"
      />
      <p className="text-xs text-spotify-font-gray">JPG, PNG or WebP, up to 5 MB.</p>
      {error && (
        <p role="alert" className="text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
