import { Link } from 'react-router-dom';

export default function SectionHeading({ title, to }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 className="text-2xl font-bold text-spotify-silver">{title}</h2>
      {to && (
        <Link
          to={to}
          className="shrink-0 text-xs font-bold text-spotify-silver hover:underline"
        >
          Show all
        </Link>
      )}
    </div>
  );
}
