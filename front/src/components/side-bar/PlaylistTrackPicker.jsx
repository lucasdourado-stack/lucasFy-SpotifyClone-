import ScrollArea from '../shared/ScrollArea';
import Artwork from '../shared/Artwork';

function TrackChoice({ track, selected, onToggle }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-spotify-highlight">
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-spotify-green"
        checked={selected}
        onChange={() => onToggle(track.id)}
      />
      <Artwork src={track.cover} alt="" className="size-9 rounded object-cover" />
      <span className="min-w-0">
        <strong className="block truncate text-sm text-white">{track.name}</strong>
        <span className="block truncate text-xs text-spotify-font-gray">
          {track.artist}
        </span>
      </span>
    </label>
  );
}

export default function PlaylistTrackPicker({ tracks, selected, onToggle }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">Add songs</legend>
      <ScrollArea className="max-h-52 rounded-lg bg-spotify-dark p-1">
        {tracks.map((track) => (
          <TrackChoice
            key={track.id}
            track={track}
            selected={selected.includes(track.id)}
            onToggle={onToggle}
          />
        ))}
      </ScrollArea>
      <p className="mt-2 text-xs text-spotify-font-gray">{selected.length} selected</p>
    </fieldset>
  );
}
