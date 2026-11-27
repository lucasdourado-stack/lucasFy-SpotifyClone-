export default function ScrollArea({
  as: Element = 'div',
  className = '',
  children,
  ...props
}) {
  return (
    <Element
      className={`min-h-0 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:var(--color-spotify-font-gray)_transparent] supports-[selector(::-webkit-scrollbar)]:[scrollbar-width:auto] supports-[selector(::-webkit-scrollbar)]:[scrollbar-color:auto] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar]:bg-transparent [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-spotify-font-gray [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-button]:size-0 ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
