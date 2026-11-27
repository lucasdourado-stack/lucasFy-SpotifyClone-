import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import SearchIcon from '../../icons/SearchIcon';

export default function SearchBar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const query = pathname === '/search' ? (params.get('q') ?? '') : '';
  function search(value) {
    navigate(
      {
        pathname: '/search',
        search: value ? '?' + new URLSearchParams({ q: value }).toString() : '',
      },
      { replace: pathname === '/search' },
    );
  }
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        search(query);
      }}
      className="flex min-w-0 flex-1 justify-center"
    >
      <div className="flex h-12 w-full max-w-md items-center rounded-full bg-spotify-gray p-3 text-spotify-font-gray transition-colors hover:bg-spotify-highlight focus-within:bg-spotify-highlight">
        <label htmlFor="search-input" className="cursor-pointer">
          <SearchIcon />
        </label>
        <input
          id="search-input"
          aria-label="Search music"
          type="search"
          placeholder="What do you want to play?"
          value={query}
          onChange={(event) => search(event.target.value)}
          maxLength={200}
          className="ml-2 w-full min-w-0 truncate border-none bg-transparent text-sm font-bold text-spotify-silver outline-none placeholder:text-spotify-font-gray"
        />
      </div>
    </form>
  );
}
