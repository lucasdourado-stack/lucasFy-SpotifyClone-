import { useRef } from 'react';

export default function ResizeHandle({ panel, value, onResize, className = '' }) {
  const drag = useRef(null);
  const direction = panel === 'library' ? 1 : -1;
  return (
    <div
      role="separator"
      aria-label={`Resize ${panel === 'library' ? 'library' : 'now playing'}`}
      aria-orientation="vertical"
      aria-valuemin={240}
      aria-valuemax={520}
      aria-valuenow={value}
      tabIndex={0}
      className={`absolute inset-y-0 z-35 hidden w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-3 after:left-[3px] after:w-0.5 after:rounded after:bg-transparent hover:after:bg-spotify-silver focus-visible:after:bg-spotify-green ${className}`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = event.clientX;
      }}
      onPointerMove={(event) => {
        if (drag.current === null) return;
        onResize(panel, (event.clientX - drag.current) * direction);
        drag.current = event.clientX;
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onKeyDown={(event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        onResize(panel, (event.key === 'ArrowRight' ? 20 : -20) * direction);
      }}
    />
  );
}
