import Artwork from '../shared/Artwork';
import { Link } from 'react-router-dom';
export default function AboutArtist({ artist }) {
  return (
    <section className="overflow-hidden rounded-lg bg-spotify-card text-white">
      <Link to={artist.path} className="relative block">
        <Artwork
          src={artist.image}
          alt={artist.name}
          className="h-60 w-full object-cover"
        />
        <h3 className="absolute top-4 left-4 text-base font-bold text-white  drop-shadow-md">
          About the artist
        </h3>
      </Link>
      <div className="p-4">
        <Link to={artist.path} className="text-xl font-bold hover:underline">
          {artist.name}
        </Link>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-spotify-font-gray">
          {artist.biography}
        </p>
        <Link
          to={artist.path}
          className="mt-4 inline-block text-sm font-bold hover:underline"
        >
          View artist
        </Link>
      </div>
    </section>
  );
}
