import { useCatalog } from '../../contexts/CatalogContext';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';

export default function ArtistLinks({ track, className = '' }) {
  const { catalog } = useCatalog();
  const artists = track.artistIds.map((id) => catalog.findArtist(id)).filter(Boolean);
  return (
    <span className={className}>
      {artists.length
        ? artists.map((artist, index) => (
            <Fragment key={artist.id}>
              {index > 0 && ', '}
              <Link
                to={artist.path}
                className="hover:text-spotify-silver hover:underline"
              >
                {artist.name}
              </Link>
            </Fragment>
          ))
        : track.artist}
    </span>
  );
}
