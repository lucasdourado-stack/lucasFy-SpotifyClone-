import artwork from '../../assets/artwork.json';

const fallback = '/mock/covers/fallback.svg';

export default function Artwork({ src, alt = '', className = '', ...props }) {
  return (
    <img
      src={artwork[src] || src || fallback}
      decoding="async"
      alt={alt}
      className={`bg-spotify-gray ${className}`}
      {...props}
      onError={(event) => {
        if (!event.currentTarget.src.endsWith(fallback))
          event.currentTarget.src = fallback;
      }}
    />
  );
}
