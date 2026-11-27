import { useAuth } from '../../../contexts/AuthContext';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import ProfileBadge from './ProfileBadge';
import ProfilePhotoDialog from '../../profile/ProfilePhotoDialog';

export default function AccountMenu() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const menu = useRef(null);
  const [editing, setEditing] = useState(false);
  return (
    <>
      <details ref={menu} className="relative w-fit">
        <summary
          aria-label="Account menu"
          className="cursor-pointer list-none rounded-full focus-visible:outline-2 focus-visible:outline-spotify-green"
        >
          <ProfileBadge name={user.name} photoUrl={user.photoUrl} />
        </summary>
        <div className="absolute top-full left-0 mt-2 w-60 rounded-lg bg-spotify-gray p-2 shadow-xl">
          <p className="px-3 pt-2 text-sm font-bold">{user.name}</p>
          <p className="truncate px-3 py-2 text-xs text-spotify-font-gray">
            {user.email}
          </p>
          <button
            className="w-full cursor-pointer rounded p-3 text-left text-sm hover:bg-spotify-highlight"
            onClick={() => {
              menu.current.open = false;
              setEditing(true);
            }}
          >
            Change profile photo
          </button>
          <button
            className="w-full cursor-pointer rounded p-3 text-left text-sm hover:bg-spotify-highlight"
            onClick={async () => {
              await signOut();
              navigate('/preview');
            }}
          >
            Log out
          </button>
        </div>
      </details>
      {editing && <ProfilePhotoDialog onClose={() => setEditing(false)} />}
    </>
  );
}
