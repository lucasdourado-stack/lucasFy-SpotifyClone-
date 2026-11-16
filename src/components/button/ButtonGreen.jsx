const ButtonGreen = ({ label }) => {
  return (
    <div>
      <button className="bg-spotify-green-bright text-spotify-black font-bold px-6 py-2 rounded-full hover:scale-105 hover:bg-spotify-green transition-transform cursor-pointer">
        {label}
      </button>
    </div>
  );
};

export default ButtonGreen;
