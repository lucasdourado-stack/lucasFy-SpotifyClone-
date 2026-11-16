export default function FormField({ label, id, trailing, ...props }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`w-full min-w-0 rounded border border-spotify-font-gray bg-transparent px-3.5 py-3 text-[15px] text-spotify-silver placeholder:text-spotify-silver hover:border-spotify-silver focus:outline-2 focus:-outline-offset-2 focus:outline-spotify-silver ${trailing ? 'pr-12' : ''}`}
          {...props}
        />
        {trailing && (
          <span className="absolute top-1/2 right-2 -translate-y-1/2">{trailing}</span>
        )}
      </div>
    </div>
  );
}
