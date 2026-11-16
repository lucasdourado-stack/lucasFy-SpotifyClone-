import Artwork from '../shared/Artwork';
import { Link } from 'react-router-dom';

export default function ArtistCard({ artist }) {
  return (
    <Link
      to={artist.path}
      className="group block min-w-0 rounded-lg p-3 transition-colors hover:bg-spotify-highlight focus-visible:outline-2 focus-visible:outline-spotify-green"
    >
      <Artwork
        src={artist.image}
        alt={artist.name}
        loading="lazy"
        className="aspect-square w-full rounded-full object-cover shadow-lg"
      />
      <h3 className="mt-4 truncate text-sm font-bold text-spotify-silver">
        {artist.name}
      </h3>
      <p className="mt-1 text-xs text-spotify-silver">Artist</p>
    </Link>
  );
}
