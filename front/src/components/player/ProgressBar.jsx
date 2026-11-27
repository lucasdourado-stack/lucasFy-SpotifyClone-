import { formatTime } from '../../services/time';
import RangeInput from './RangeInput';
export default function ProgressBar({ position, duration, onSeek, expanded = false }) {
  return (
    <div
      className={`flex items-center gap-2 text-[11px] text-spotify-silver tabular-nums ${expanded ? 'static w-full' : 'absolute bottom-0 left-2 w-[calc(100%-16px)] md:static md:w-full'}`}
    >
      <span className={`${expanded ? 'block' : 'hidden md:block'} min-w-8 text-center`}>
        {formatTime(position)}
      </span>
      <RangeInput
        label="Playback position"
        value={position}
        max={duration}
        disabled={!duration}
        valueText={`${formatTime(position)} of ${formatTime(duration)}`}
        onChange={onSeek}
      />
      <span className={`${expanded ? 'block' : 'hidden md:block'} min-w-8 text-center`}>
        {formatTime(duration)}
      </span>
    </div>
  );
}
