import { CatalogContext } from './CatalogContext';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Catalog } from '../models/Catalog';
import { catalogRepository } from '../services/services';

export default function CatalogProvider({ children }) {
  const [catalog, setCatalog] = useState(() => new Catalog({}));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback((signal) => {
    return catalogRepository
      .load(signal)
      .then((result) => {
        if (!signal?.aborted) setCatalog(result);
      })
      .catch((failure) => {
        if (failure.name === 'AbortError') return;
        setError(failure.message);
        toast.error(failure.message);
      })
      .finally(() => {
        if (!signal?.aborted) setLoading(false);
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  function retry() {
    setLoading(true);
    setError('');
    load();
  }
  return (
    <CatalogContext value={{ catalog, loading, error, retry }}>{children}</CatalogContext>
  );
}
