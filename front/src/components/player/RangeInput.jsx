export default function RangeInput({
  label,
  value,
  max,
  onChange,
  disabled = false,
  valueText,
}) {
  return (
    <input
      type="range"
      aria-label={label}
      aria-valuetext={valueText}
      min="0"
      max={max || 1}
      step="1"
      value={Math.floor(value)}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
      style={{ '--range-progress': `${max ? (value / max) * 100 : 0}%` }}
      className="my-1.5 h-1 w-full min-w-0 cursor-pointer appearance-none rounded-full bg-[linear-gradient(to_right,var(--range-color)_var(--range-progress),var(--color-spotify-highlight)_var(--range-progress))] [--range-color:var(--color-spotify-silver)] hover:[--range-color:var(--color-spotify-green-bright)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-spotify-green disabled:cursor-default disabled:opacity-50 [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-spotify-silver [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-spotify-silver"
    />
  );
}
