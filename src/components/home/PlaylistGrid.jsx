import PlaylistCard from './PlaylistCard';
export default function PlaylistGrid({ playlists }) {
  return (
    <div className="grid grid-cols-2 gap-2 @min-[480px]:mx-4 @min-[480px]:gap-3 @min-[800px]:grid-cols-4">
      {playlists.map((playlist) => (
        <PlaylistCard key={playlist.id} playlist={playlist} />
      ))}
    </div>
  );
}
