import { Link } from 'react-router-dom';

export default function Brand() {
  return (
    <Link
      to="/login"
      className="inline-flex items-center gap-2.5 text-[25px] font-extrabold tracking-tight"
      aria-label="Lucasfy"
    >
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="currentColor" />
        <path
          d="M8 12c5-2 12-1.5 16 1M9 17c4-1.6 9-1.2 13 1M10 22c3-1.2 7-1 10 .5"
          className="stroke-spotify-dark"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <span>Lucasfy</span>
    </Link>
  );
}
