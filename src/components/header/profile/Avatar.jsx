import Artwork from '../../shared/Artwork';
import images from '../../../assets/images.png';
export default function Avatar({ imgUrl, size = 'small' }) {
  return (
    <Artwork
      src={imgUrl || images}
      alt="Profile"
      className={`rounded-full border-2 border-spotify-silver object-cover ${size === 'large' ? 'size-36' : 'size-8 md:size-10'}`}
    />
  );
}
