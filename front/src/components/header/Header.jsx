import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import SearchBar from './search/SearchBar';
import ProfileBadge from './profile/ProfileBadge';
import AccountMenu from './profile/AccountMenu';
import HomeIcon from '../icons/HomeIcon';

export default function Header({
  libraryExpanded,
  onToggleLibrary,
  mobileButton,
  inert = false,
}) {
  const { user } = useAuth();
  return (
    <header
      inert={inert}
      className="relative z-50 flex min-h-14 shrink-0 items-center gap-2 bg-spotify-black px-2 pt-2 md:gap-5"
    >
      <div className="min-w-0 shrink-0 md:flex-1">
        {user ? (
          <AccountMenu />
        ) : (
          <Link to="/login" aria-label="Account">
            <ProfileBadge name="Guest" />
          </Link>
        )}
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2 md:max-w-[560px] md:flex-2">
        <Link
          to={user ? '/' : '/preview'}
          aria-label="Home"
          title="Home"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-spotify-gray hover:bg-spotify-highlight md:size-12"
        >
          <HomeIcon />
        </Link>
        <SearchBar />
      </div>
      <button
        ref={mobileButton}
        className="shrink-0 rounded-full bg-spotify-gray px-2.5 py-2.5 text-xs font-bold md:hidden"
        onClick={onToggleLibrary}
        aria-expanded={libraryExpanded}
        aria-controls="library"
      >
        {libraryExpanded ? 'Close' : 'Library'}
      </button>
      <div className="hidden flex-1 items-center justify-end gap-4 whitespace-nowrap md:flex">
        {!user && (
          <>
            <Link
              to="/signup"
              className="hidden font-bold text-spotify-silver min-[1100px]:block"
            >
              Sign up
            </Link>
            <Link
              to="/login"
              className="rounded-full bg-spotify-silver px-6 py-3 font-bold text-spotify-black"
            >
              Log in
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
