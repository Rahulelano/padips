import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

const MAX = 8;

export function useRecentlyViewed() {
  const [slugs, setSlugs] = useLocalStorage<string[]>('padips:recent', []);
  const track = useCallback(
    (slug: string) => setSlugs((prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, MAX)),
    [setSlugs],
  );
  return { slugs, track };
}
