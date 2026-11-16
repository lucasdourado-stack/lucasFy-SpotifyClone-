import { useCatalog } from '../../contexts/CatalogContext';

import CatalogSkeleton from '../shared/CatalogSkeleton';
import EmptyState from '../shared/EmptyState';

export default function CatalogBoundary({ children }) {
  const { loading, error, retry } = useCatalog();
  if (loading) return <CatalogSkeleton />;
  if (error)
    return (
      <EmptyState
        title="Your music could not be loaded"
        message={error}
        onRetry={retry}
        back={false}
      />
    );
  return children;
}
