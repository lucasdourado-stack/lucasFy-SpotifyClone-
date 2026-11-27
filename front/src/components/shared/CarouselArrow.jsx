export default function CarouselArrow({ direction, disabled, onClick }) {
  return (
    <button
      type="button"
      aria-label={`Scroll ${direction}`}
      disabled={disabled}
      onClick={onClick}
      className={`absolute top-[42%] z-20 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-spotify-gray text-spotify-silver shadow-lg transition-opacity hover:bg-spotify-highlight focus-visible:outline-2 focus-visible:outline-spotify-green disabled:pointer-events-none disabled:opacity-0 motion-reduce:transition-none ${direction === 'left' ? 'left-1' : 'right-1'}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d={direction === 'left' ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'} />
      </svg>
    </button>
  );
}
