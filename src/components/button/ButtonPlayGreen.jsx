import PlayIcon from '../icons/PlayIcon';
export default function ButtonPlayGreen({
  onClick,
  label = 'Play song',
  disabled = false,
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-spotify-green text-spotify-black shadow-lg transition-transform hover:scale-105 hover:bg-spotify-green-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-spotify-silver disabled:cursor-default disabled:opacity-40 motion-reduce:transition-none"
    >
      <PlayIcon />
    </button>
  );
}
