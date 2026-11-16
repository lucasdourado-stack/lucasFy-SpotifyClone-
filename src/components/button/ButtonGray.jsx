const ButtonGray = ({ label }) => {
  return (
    <div>
      <button className="bg-spotify-silver/10 hover:bg-spotify-silver/20 text-spotify-silver px-4 py-1.5 rounded-full hover:scale-105 transition-transform cursor-pointer">
        {label}
      </button>
    </div>
  );
};

export default ButtonGray;
