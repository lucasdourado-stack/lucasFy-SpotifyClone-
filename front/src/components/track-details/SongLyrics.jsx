import { useState } from 'react';
import LyricsDialog from './LyricsDialog';
import ActionButton from '../shared/ActionButton';
import LyricsText from './LyricsText';

const SongLyrics = ({ lyrics = '', track, maxCharacters = 320 }) => {
  const [expanded, setExpanded] = useState(false);
  const shortened = lyrics.length > maxCharacters;
  const preview = shortened ? `${lyrics.slice(0, maxCharacters - 1).trimEnd()}…` : lyrics;
  return (
    <section aria-label="Lyrics" className="flex w-full flex-col gap-5 break-words">
      <h2 className="font-bold text-2xl">Lyrics</h2>
      {lyrics ? (
        <LyricsText lyrics={preview} />
      ) : (
        <p className="text-spotify-font-gray">Lyrics are not available for this track.</p>
      )}
      <div className="flex flex-wrap gap-3">
        {shortened && (
          <ActionButton variant="secondary" onClick={() => setExpanded(true)}>
            Show more
          </ActionButton>
        )}
      </div>
      {expanded && track && (
        <LyricsDialog track={track} onClose={() => setExpanded(false)} />
      )}
    </section>
  );
};

export default SongLyrics;
