const TextButton = ({ label }) => {
  return (
    <div>
      <button className="text-spotify-font-gray font-bold hover:text-spotify-silver hover:scale-105 transition-all cursor-pointer">
        {label}
      </button>
    </div>
  );
};

export default TextButton;
