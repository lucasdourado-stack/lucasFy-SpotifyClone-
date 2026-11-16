import Artwork from '../shared/Artwork';
export default function CollectionHero({
  kind,
  title,
  image,
  description,
  color = 'spotify-highlight',
  round = false,
  children,
}) {
  const backgrounds = {
    'spotify-dark': 'var(--color-spotify-dark)',
    'spotify-gray': 'var(--color-spotify-gray)',
    'spotify-highlight': 'var(--color-spotify-highlight)',
  };
  const background = /^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(color)
    ? color
    : (backgrounds[color] ?? backgrounds['spotify-highlight']);
  return (
    <header
      className="relative flex flex-col gap-5 bg-linear-to-b from-(--hero-color) to-(--hero-color)/40 p-4 @min-[540px]:flex-row @min-[540px]:items-end @min-[540px]:gap-6 @min-[540px]:p-6"
      style={{ '--hero-color': background }}
    >
      <Artwork
        src={image}
        alt={title}
        className={`aspect-square w-[clamp(120px,28cqi,232px)] shrink-0 object-cover shadow-2xl ${round ? 'rounded-full' : 'rounded'}`}
      />
      <div className="min-w-0 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-spotify-silver/90">
          {kind}
        </p>
        <h1 className="text-[clamp(2rem,7cqi,5.5rem)] leading-[1.05] font-extrabold tracking-tight wrap-anywhere">
          {title}
        </h1>
        {description && (
          <p className="max-w-xl text-sm leading-relaxed text-spotify-silver/75">
            {description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-spotify-silver/85">
          {children}
        </div>
      </div>
    </header>
  );
}
