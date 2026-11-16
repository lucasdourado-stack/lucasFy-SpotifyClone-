import { useAuth } from '../contexts/AuthContext';
import { useCatalog } from '../contexts/CatalogContext';
import { useLibrary } from '../contexts/LibraryContext';
import { useState } from 'react';

import PlaylistGrid from '../components/home/PlaylistGrid';
import FilterBar from '../components/home/FilterBar';
import TrackCarousel from '../components/home/TrackCarousel';
import ArtistGrid from '../components/catalog/ArtistGrid';
import PlaylistShelf from '../components/catalog/PlaylistShelf';
import SectionHeading from '../components/shared/SectionHeading';
import LibraryEmptyState from '../components/side-bar/LibraryEmptyState';
import EmptyState from '../components/shared/EmptyState';

export default function Home() {
  const { catalog } = useCatalog();
  const { user } = useAuth();
  const { playlists, likedTrackIds, openCreate } = useLibrary();
  const [filter, setFilter] = useState('All');
  const likedTracks = catalog.tracks.filter((track) => likedTrackIds.includes(track.id));
  return (
    <div className="flex min-h-full min-w-0 flex-col gap-6 rounded-lg bg-linear-to-b to-spotify-dark from-spotify-green-bright/70 to-10% p-3 @min-[480px]:p-6">
      {user ? (
        <>
          <FilterBar value={filter} onChange={setFilter} />
          {filter === 'Podcasts' ? (
            <EmptyState
              title="Podcasts are coming soon"
              message="Your music is ready to play. Explore your playlists while we add more to the catalog."
              back={false}
            />
          ) : (
            <>
              {playlists.length ? (
                <PlaylistGrid playlists={playlists.slice(0, 8)} />
              ) : (
                <LibraryEmptyState user={user} onCreate={openCreate} />
              )}
              {playlists.length > 0 && (
                <PlaylistShelf title="Your playlists" playlists={playlists} />
              )}
              {likedTracks.length > 0 && (
                <TrackCarousel title="Your liked songs" tracks={likedTracks} />
              )}
              {catalog.sections.map((section) => (
                <TrackCarousel
                  key={section.id}
                  title={section.title}
                  tracks={catalog.getSectionTracks(section)}
                />
              ))}
            </>
          )}
        </>
      ) : (
        <>
          <TrackCarousel
            title="Trending songs"
            tracks={catalog.getSectionTracks(catalog.sections[0] ?? { trackIds: [] })}
          />
          <section className="py-2 @min-[480px]:p-4">
            <SectionHeading title="Popular artists" to="/artists" />
            <ArtistGrid artists={catalog.artists.slice(0, 8)} />
          </section>
          <PlaylistShelf title="Playlists to explore" playlists={catalog.playlists} />
        </>
      )}
    </div>
  );
}
