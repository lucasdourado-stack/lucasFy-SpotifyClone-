function SkeletonBlock({ className }) {
  return <div className={`rounded-md bg-spotify-silver/10 ${className}`} />;
}

export default function CatalogSkeleton({ compact = false }) {
  return (
    <div
      role="status"
      aria-label="Loading music"
      className={`animate-pulse motion-reduce:animate-none ${compact ? 'space-y-4' : 'space-y-8 rounded-lg bg-spotify-dark p-4 md:p-6'}`}
    >
      <span className="sr-only">Loading music…</span>
      <SkeletonBlock className="h-7 w-40" />
      {!compact && <SkeletonBlock className="h-40 w-full" />}
      <div className={compact ? 'space-y-4' : 'grid grid-cols-2 gap-4 lg:grid-cols-3'}>
        {[1, 2, 3, 4].map((id) => (
          <div key={id} className={compact ? 'flex items-center gap-3' : 'space-y-3'}>
            <SkeletonBlock
              className={compact ? 'size-12 shrink-0' : 'aspect-square w-full'}
            />
            <SkeletonBlock className={compact ? 'h-4 w-24' : 'h-4 w-3/4'} />
          </div>
        ))}
      </div>
    </div>
  );
}
