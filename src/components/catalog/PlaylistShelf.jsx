import { Link } from 'react-router-dom';
import Artwork from '../shared/Artwork';
import SectionHeading from '../shared/SectionHeading';
import Carousel from '../shared/Carousel';
import NowPlayingIndicator from '../audio/NowPlayingIndicator';

function PlaylistTile({ playlist }) {
  return (
    <Link
      to={playlist.path}
      className="block w-40 shrink-0 rounded-lg p-2 transition-colors hover:bg-spotify-card @min-[600px]:w-[180px]"
    >
      <Artwork
        src={playlist.coverUrl}
        alt=""
        className="mb-3 aspect-square w-full rounded-md object-cover shadow-lg"
      />
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-sm font-bold ">{playlist.title}</h3>
        <NowPlayingIndicator playlistId={playlist.id} />
      </div>
      <p className="mt-1 line-clamp-2 text-xs leading-5 text-spotify-font-gray">
        {playlist.description || `By ${playlist.owner}`}
      </p>
    </Link>
  );
}

export default function PlaylistShelf({ title, playlists }) {
  return (
    <section className="py-2 @min-[480px]:p-4">
      <SectionHeading title={title} />
      <Carousel>
        {playlists.map((playlist) => (
          <PlaylistTile key={playlist.id} playlist={playlist} />
        ))}
      </Carousel>
    </section>
  );
}
