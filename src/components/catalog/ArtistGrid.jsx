import ArtistCard from './ArtistCard';

export default function ArtistGrid({ artists }) {
  return (
    <div className="grid grid-cols-2 gap-2 @min-[500px]:grid-cols-3 @min-[850px]:grid-cols-4">
      {artists.map((artist) => (
        <ArtistCard key={artist.id} artist={artist} />
      ))}
    </div>
  );
}
