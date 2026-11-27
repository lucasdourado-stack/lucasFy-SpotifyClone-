import Avatar from './Avatar';
export default function ProfileBadge({ name = 'Guest', photoUrl }) {
  return (
    <div className="flex min-w-0 items-center gap-4 font-semibold text-spotify-font-gray transition-colors hover:text-spotify-silver">
      <Avatar imgUrl={photoUrl} />
      <span className="hidden truncate min-[1100px]:block">{name}</span>
    </div>
  );
}
