import { Link } from 'react-router-dom';
import ActionButton from '../shared/ActionButton';

export default function LibraryEmptyState({ user, onCreate }) {
  return (
    <div className="rounded-lg bg-spotify-gray p-4 text-sm">
      <h2 className="font-bold">Create your first playlist</h2>
      <p className="mt-2 mb-5 font-normal leading-relaxed">
        {user
          ? 'Keep your favorites together. Make it yours.'
          : 'It’s easy. We’ll help you.'}
      </p>
      {user ? (
        <ActionButton onClick={onCreate}>Create playlist</ActionButton>
      ) : (
        <Link
          to="/login"
          className="inline-flex rounded-full bg-spotify-silver px-4 py-2 font-bold text-spotify-black"
        >
          Create playlist
        </Link>
      )}
    </div>
  );
}
