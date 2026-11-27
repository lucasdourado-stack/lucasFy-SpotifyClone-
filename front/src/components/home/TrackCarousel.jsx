import TrackCard from './TrackCard';
import SectionHeading from '../shared/SectionHeading';
import Carousel from '../shared/Carousel';

export default function TrackCarousel({ title, tracks }) {
  return (
    <section className="track-carousel min-w-0 w-full py-2 @min-[480px]:p-4">
      <SectionHeading title={title} />
      <Carousel>
        {tracks.map((track) => (
          <div key={track.id} className="w-[148px] shrink-0 @min-[480px]:w-[180px]">
            <TrackCard track={track} queue={tracks} />
          </div>
        ))}
      </Carousel>
    </section>
  );
}
