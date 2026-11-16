export default function Greeting({ name }) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return (
    <h1 className="font-bold text-spotify-silver">
      {greeting}, {name}
    </h1>
  );
}
