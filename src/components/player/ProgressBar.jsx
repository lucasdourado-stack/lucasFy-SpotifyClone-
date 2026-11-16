import { formatTime } from '../../services/time';
import RangeInput from './RangeInput';
export default function ProgressBar({ position, duration, onSeek }) {
  return (
    <div className="absolute bottom-0 left-2 flex w-[calc(100%-16px)] items-center gap-2 text-[11px] text-spotify-silver tabular-nums md:static md:w-full">
      <span className="hidden min-w-8 text-center md:block">{formatTime(position)}</span>
      <RangeInput
        label="Playback position"
        value={position}
        max={duration}
        disabled={!duration}
        valueText={`${formatTime(position)} of ${formatTime(duration)}`}
        onChange={onSeek}
      />
      <span className="hidden min-w-8 text-center md:block">{formatTime(duration)}</span>
    </div>
  );
}
