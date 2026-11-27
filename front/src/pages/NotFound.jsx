import { Link, useNavigate } from 'react-router-dom';
import ActionButton from '../components/shared/ActionButton';
import MiniPlayer from '../components/player/MiniPlayer';
import { useAuth } from '../contexts/AuthContext';
import LoginWaveform from '../components/audio/LoginWaveform';
import Brand from '../components/shared/Brand';
import ScrollArea from '../components/shared/ScrollArea';

export default function NotFound() {
  const { user } = useAuth();
  const navigate = useNavigate();
  function goBack() {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(user ? '/' : '/preview', { replace: true });
  }
  return (
    <ScrollArea className="relative isolate flex h-dvh flex-col bg-linear-to-b from-spotify-gray to-spotify-black to-65% text-spotify-silver">
      <LoginWaveform />
      <header className="relative z-10 shrink-0 bg-spotify-black px-5 py-5 md:px-10">
        <Brand />
      </header>
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-lg rounded-2xl bg-spotify-dark/90 px-6 py-10 text-center md:px-10">
          <p
            className="text-[clamp(90px,20vw,150px)] leading-none font-extrabold tracking-tight text-spotify-green-bright"
            aria-hidden="true"
          >
            404
          </p>
          <h1 className="mt-6 text-3xl font-extrabold text-white md:text-4xl">
            Page not found
          </h1>
          <p className="mx-auto mt-4 max-w-xs text-sm leading-6">
            The page you're looking for doesn't exist or has moved.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ActionButton variant="secondary" onClick={goBack}>
              Go back
            </ActionButton>
            <Link
              to={user ? '/' : '/preview'}
              className="rounded-full bg-spotify-green-bright px-6 py-3 text-sm font-bold text-spotify-black transition-colors hover:bg-spotify-green focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-spotify-green"
            >
              Go home
            </Link>
            {!user && (
              <Link
                to="/login"
                className="rounded-full border border-spotify-font-gray px-6 py-3 text-sm font-bold transition-colors hover:border-spotify-silver focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-spotify-green"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </main>
      {user && <MiniPlayer />}
    </ScrollArea>
  );
}
