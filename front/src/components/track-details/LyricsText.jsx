export default function LyricsText({ lyrics }) {
  return lyrics.split(/\n\s*\n/).map((stanza, index) => (
    <p
      key={index}
      className="whitespace-pre-line text-base leading-8 text-spotify-silver md:text-lg"
    >
      {stanza}
    </p>
  ));
}
