import { useCatalog } from '../../contexts/CatalogContext';
import { usePlayback } from '../../contexts/PlaybackContext';
import Artwork from '../shared/Artwork';
import { Link } from 'react-router-dom';

import ArtistLinks from '../catalog/ArtistLinks';
import AboutArtist from './AboutArtist';

export default function NowPlaying() {
  const { currentSong: track } = usePlayback();
  const { catalog } = useCatalog();
  const artist = catalog.findArtist(track.artistIds[0]);
  return (
    <div className="mt-4 flex flex-col gap-2 text-white">
      <Artwork
        src={track.cover}
        alt={`${track.name} cover`}
        className="aspect-square w-full rounded-lg object-cover"
      />
      <div className="mb-6">
        <Link to={track.path}>
          <h2 className="text-3xl font-bold wrap-anywhere hover:underline">
            {track.name}
          </h2>
        </Link>
        <ArtistLinks track={track} className="text-xs font-bold text-spotify-white" />
      </div>
      {artist && <AboutArtist artist={artist} />}
    </div>
  );
}
