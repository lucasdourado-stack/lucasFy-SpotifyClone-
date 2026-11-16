export default function ArtistFact({ label, children }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-spotify-silver">{label}</dt>
      <dd className="mt-2 text-sm font-semibold">{children}</dd>
    </div>
  );
}
