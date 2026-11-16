import { Link } from 'react-router-dom';
import ActionButton from './ActionButton';

export default function EmptyState({
  title = 'Nothing here yet',
  message,
  onRetry,
  back = true,
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-lg bg-spotify-dark p-6 text-center">
      <h2 className="text-2xl font-bold text-spotify-silver">{title}</h2>
      <p className="max-w-sm text-sm leading-relaxed text-spotify-silver">{message}</p>
      {onRetry && <ActionButton onClick={onRetry}>Try again</ActionButton>}
      {back && (
        <Link
          to="/"
          className="text-sm font-semibold text-spotify-silver underline underline-offset-4"
        >
          Back to home
        </Link>
      )}
    </div>
  );
}
