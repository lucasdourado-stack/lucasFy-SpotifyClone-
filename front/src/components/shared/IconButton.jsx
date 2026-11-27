export default function IconButton({
  children,
  active = false,
  visibility = 'always',
  className = '',
  ...props
}) {
  const display = {
    always: 'inline-flex',
    desktop: 'hidden md:inline-flex',
    'wide-phone': 'hidden min-[400px]:inline-flex',
  }[visibility];
  return (
    <button
      type="button"
      className={`relative size-7 shrink-0 cursor-pointer items-center justify-center rounded p-1 transition-colors hover:text-spotify-green focus-visible:outline-2 focus-visible:outline-spotify-green disabled:cursor-default disabled:opacity-35 ${display} ${active ? 'text-spotify-green-bright' : 'text-spotify-silver'} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
