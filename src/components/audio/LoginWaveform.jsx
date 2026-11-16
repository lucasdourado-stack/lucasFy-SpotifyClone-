import { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

export default function LoginWaveform() {
  const container = useRef(null);
  useEffect(() => {
    const color = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-spotify-green')
      .trim();
    const wave = WaveSurfer.create({
      container: container.current,
      height: 'auto',
      waveColor: color,
      progressColor: color,
      barWidth: 3,
      barGap: 3,
      barRadius: 2,
      barMinHeight: 2,
      normalize: true,
      interact: false,
      cursorWidth: 0,
      autoplay: false,
      hideScrollbar: true,
    });
    wave.load('/mock/audio/22.wav').catch((error) => {
      if (error.name !== 'AbortError')
        container.current?.setAttribute('data-waveform', 'unavailable');
    });
    return () => wave.destroy();
  }, []);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[50dvh] overflow-hidden opacity-45 mask-b-from-65% mask-b-to-100%"
    >
      <div ref={container} className="h-full w-full" />
    </div>
  );
}
