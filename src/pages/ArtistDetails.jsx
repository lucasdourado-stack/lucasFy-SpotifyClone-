import { useCatalog } from '../contexts/CatalogContext';
import { useParams } from 'react-router-dom';

import CollectionHero from '../components/catalog/CollectionHero';
import CollectionActions from '../components/catalog/CollectionActions';
import TrackList from '../components/catalog/TrackList';
import EmptyState from '../components/shared/EmptyState';
import ArtistFact from '../components/catalog/ArtistFact';

export default function ArtistDetails() {
  const { artistId } = useParams();
  const { catalog } = useCatalog();
  const artist = catalog.findArtist(artistId);
  if (!artist)
    return (
      <EmptyState
        title="Artist not found"
        message="This artist is not in the current catalog."
      />
    );
  const tracks = artist.getTracks(catalog.tracks);
  return (
    <article className="min-h-full overflow-hidden rounded-lg bg-spotify-dark">
      <CollectionHero
        kind={artist.role}
        title={artist.name}
        image={artist.image}
        color="spotify-gray"
        round
      >
        <span>
          {tracks.length} {tracks.length === 1 ? 'song' : 'songs'} available
        </span>
      </CollectionHero>
      <div className="px-4 pb-8 @min-[540px]:px-6">
        <CollectionActions tracks={tracks} label={artist.name} />
        <h2 className="mb-3 text-2xl font-bold">All songs</h2>
        <TrackList tracks={tracks} label={`${artist.name} songs`} />
        <section
          className="mt-10 max-w-3xl rounded-lg bg-spotify-silver/[.03] p-5 md:p-6"
          aria-label="About the artist"
        >
          <h2 className="mb-4 text-2xl font-bold">About {artist.name}</h2>
          <p className="text-sm leading-7 text-spotify-silver">
            {artist.biography ||
              'More information about this artist will be available soon.'}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3">
            <ArtistFact label="Role">{artist.role}</ArtistFact>
            {artist.location && <ArtistFact label="From">{artist.location}</ArtistFact>}
            {!!artist.genres.length && (
              <ArtistFact label="Genres">{artist.genres.join(' · ')}</ArtistFact>
            )}
            <ArtistFact label="In your catalog">
              {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
            </ArtistFact>
          </dl>
        </section>
      </div>
    </article>
  );
}
