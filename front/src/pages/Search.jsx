import { useSearchParams } from 'react-router-dom';
import { useCatalog } from '../contexts/CatalogContext';
import { useLibrary } from '../contexts/LibraryContext';
import TrackList from '../components/catalog/TrackList';
import ArtistGrid from '../components/catalog/ArtistGrid';
import PlaylistShelf from '../components/catalog/PlaylistShelf';
import EmptyState from '../components/shared/EmptyState';

export default function Search() {
  const [params] = useSearchParams();
  const { catalog } = useCatalog();
  const { playlists } = useLibrary();
  const query = (params.get('q') ?? '').slice(0, 200).trim();
  const results = catalog.search(query, playlists);
  const count = results.tracks.length + results.artists.length + results.playlists.length;
  return (
    <article className="min-h-full space-y-8 rounded-lg bg-spotify-dark p-3 text-spotify-silver @min-[480px]:p-6">
      <header>
        <h1 className="text-2xl font-bold text-white md:text-3xl">Search</h1>
        {query && (
          <p className="mt-2 break-words text-sm text-spotify-font-gray" role="status">
            {count} {count === 1 ? 'result' : 'results'} for “{query}”
          </p>
        )}
      </header>
      {!query ? (
        <EmptyState
          title="What do you want to play?"
          message="Search songs, artists and playlists, including your library."
          back={false}
        />
      ) : !count ? (
        <EmptyState
          title="No results found"
          message="Try another song, artist or playlist name."
          back={false}
        />
      ) : (
        <>
          {!!results.tracks.length && (
            <section>
              <h2 className="mb-3 text-xl font-bold text-white">Songs</h2>
              <TrackList tracks={results.tracks} label="Search songs" />
            </section>
          )}
          {!!results.artists.length && (
            <section>
              <h2 className="mb-3 text-xl font-bold text-white">Artists</h2>
              <ArtistGrid artists={results.artists} />
            </section>
          )}
          {!!results.playlists.length && (
            <PlaylistShelf title="Playlists" playlists={results.playlists} />
          )}
        </>
      )}
    </article>
  );
}
