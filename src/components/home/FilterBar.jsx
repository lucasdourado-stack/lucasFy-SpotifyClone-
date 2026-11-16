export default function FilterBar({ value, onChange }) {
  return (
    <div className="flex gap-2 text-sm font-semibold" aria-label="Content filters">
      {['All', 'Music', 'Podcasts'].map((label) => (
        <button
          key={label}
          type="button"
          aria-pressed={value === label}
          onClick={() => onChange(label)}
          className={`cursor-pointer rounded-full px-4 py-1.5 transition-colors ${value === label ? 'bg-spotify-silver text-spotify-black' : 'bg-spotify-highlight text-spotify-silver hover:bg-spotify-gray'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
