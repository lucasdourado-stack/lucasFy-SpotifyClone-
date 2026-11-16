import { usePlayback } from '../../contexts/PlaybackContext';

import PlayerIcon from '../icons/PlayerIcon';
import IconButton from '../shared/IconButton';
import RangeInput from './RangeInput';

export default function VolumeControl() {
  const { muted, volume, dispatch } = usePlayback();
  return (
    <div className="hidden w-24 items-center gap-1 md:flex min-[1100px]:w-30">
      <IconButton
        aria-label={muted || volume === 0 ? 'Unmute' : 'Mute'}
        onClick={() => dispatch({ type: 'mute' })}
      >
        <PlayerIcon name={muted || volume === 0 ? 'muted' : 'volume'} />
      </IconButton>
      <RangeInput
        label="Volume"
        value={muted ? 0 : volume}
        max={100}
        onChange={(value) => dispatch({ type: 'volume', volume: value })}
      />
    </div>
  );
}
