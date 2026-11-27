import { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

export default function LoginWaveform() {
  const strip = useRef(null);
  useEffect(() => {
    const color = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-spotify-green')
      .trim();
    const sections = Array.from({ length: 8 }, () => ({
      peaks: Array.from({ length: 64 }, () => 0.08 + Math.random() ** 2 * 0.92),
      frames: Array.from({ length: 13 }, () => ({
        transform: `scaleY(${0.35 + Math.random() * 0.65})`,
      })),
      duration: 1800 + Math.random() * 2400,
      delay: -Math.random() * 4000,
    }));
    sections.forEach((section) => section.frames.push(section.frames[0]));
    const containers = Array.from(strip.current.children);
    const waves = containers.map((container, index) =>
      WaveSurfer.create({
        container,
        height: container.clientHeight,
        waveColor: color,
        progressColor: color,
        peaks: [sections[index % sections.length].peaks],
        duration: 24,
        barWidth: 4,
        barGap: 3,
        barRadius: 2,
        barMinHeight: 2,
        normalize: true,
        interact: false,
        cursorWidth: 0,
        autoplay: false,
        hideScrollbar: true,
      }),
    );
    const observer = new ResizeObserver(() =>
      waves.forEach((wave) => wave.setOptions({ height: containers[0].clientHeight })),
    );
    observer.observe(containers[0]);
    const animations = [];
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animations.push(
        strip.current.animate(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }],
          { duration: 24000, iterations: Infinity, easing: 'linear' },
        ),
      );
      containers.forEach((element, index) => {
        const section = sections[index % sections.length];
        animations.push(
          element.animate(section.frames, {
            duration: section.duration,
            delay: section.delay,
            iterations: Infinity,
            easing: 'ease-in-out',
          }),
        );
      });
    }
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
      waves.forEach((wave) => wave.destroy());
    };
  }, []);
  return (
    <div
      aria-hidden="true"
      className="login-waveform pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[28dvh] overflow-hidden opacity-55 mask-t-from-0% mask-t-to-70%"
    >
      <div ref={strip} className="flex h-[56dvh] w-[200%]">
        {Array.from({ length: 16 }, (_, index) => (
          <div key={index} className="h-full w-[6.25%] shrink-0 origin-center" />
        ))}
      </div>
    </div>
  );
}
