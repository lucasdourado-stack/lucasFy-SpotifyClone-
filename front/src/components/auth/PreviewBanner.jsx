import { Link } from 'react-router-dom';

export default function PreviewBanner() {
  return (
    <footer className="mx-2 mb-2 flex shrink-0 flex-col gap-3 rounded-lg bg-linear-to-r from-spotify-green to-spotify-gray px-5 py-3 text-spotify-silver sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-bold">Preview of Lucasfy</p>
        <p className="mt-1 text-xs sm:text-sm">
          Sign up to save your music, build your library and keep listening.
        </p>
      </div>
      <Link
        to="/signup"
        className="shrink-0 self-start rounded-full bg-spotify-silver px-6 py-3 text-sm font-bold text-spotify-black sm:self-auto"
      >
        Sign up free
      </Link>
    </footer>
  );
}
