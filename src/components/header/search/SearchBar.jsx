import SearchIcon from '../../icons/SearchIcon';

const SearchBar = () => {
  return (
    <div className="flex-1 flex justify-center min-w-0">
      <div className="w-full max-w-md bg-spotify-gray h-12 rounded-full hover:bg-spotify-highlight focus-within:bg-spotify-highlight  transition-transform duration-200 flex items-center p-3 text-spotify-font-gray">
        <label htmlFor="search-input" className="cursor-pointer">
          <SearchIcon />
        </label>
        <input
          id="search-input"
          aria-label="Search music"
          type="search"
          placeholder="What do you want to play?"
          className="w-full bg-transparent border-none outline-none font-bold ml-2 text-spotify-silver placeholder-spotify-font-gray text-sm truncate"
        />
      </div>
    </div>
  );
};

export default SearchBar;
