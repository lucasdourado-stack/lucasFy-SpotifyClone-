import { useCatalog } from '../contexts/CatalogContext';

import ArtistGrid from '../components/catalog/ArtistGrid';
import SectionHeading from '../components/shared/SectionHeading';

export default function Artists() {
  const { catalog } = useCatalog();
  return (
    <section className="min-h-full rounded-lg bg-spotify-dark p-4 md:p-6 ">
      <SectionHeading title="Artists" />
      <ArtistGrid artists={catalog.artists} />
    </section>
  );
}
