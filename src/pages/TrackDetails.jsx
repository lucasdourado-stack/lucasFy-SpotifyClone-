import { useCatalog } from '../contexts/CatalogContext';
import { useLocation, useParams } from 'react-router-dom';

import InfoContent from '../components/track-details/InfoContent';
import CollectionHero from '../components/catalog/CollectionHero';
import ArtistLinks from '../components/catalog/ArtistLinks';
import ArtistGrid from '../components/catalog/ArtistGrid';
import EmptyState from '../components/shared/EmptyState';
import { formatDate, formatTime } from '../services/time';

export default function TrackDetails() {
  const { trackId } = useParams();
  const location = useLocation();
  const { catalog } = useCatalog();
  const track = catalog.findTrack(trackId ?? location.state?.track?.id);
  if (!track)
    return (
      <EmptyState
        title="Song not found"
        message="This song is not in the current catalog."
      />
    );
  const artists = track.artistIds.map((id) => catalog.findArtist(id)).filter(Boolean);
  return (
    <article className="min-h-full overflow-hidden rounded-lg bg-spotify-dark text-white">
      <CollectionHero
        kind="Song"
        title={track.name}
        image={track.cover}
        color={track.color}
      >
        <ArtistLinks track={track} className="font-bold text-white" />
        <span>·</span>
        <span>{formatTime(track.duration)}</span>
        {track.releasedAt && (
          <>
            <span>·</span>
            <span>{formatDate(track.releasedAt)}</span>
          </>
        )}
      </CollectionHero>
      <div className="p-4 md:p-6">
        <InfoContent track={track} />
        <section className="mt-10">
          <h2 className="mb-4 text-2xl font-bold ">Artists</h2>
          <div className="max-w-lg">
            <ArtistGrid artists={artists} />
          </div>
        </section>
      </div>
    </article>
  );
}
