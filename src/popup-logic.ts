import { CaptureItem, ContentType } from './types';

export function getVisibleItems(items: CaptureItem[], currentFilter: string, currentSearch: string): CaptureItem[] {
  const normalizedSearch = currentSearch.trim().toLowerCase();

  return items.filter(item => {
    const matchesFilter = currentFilter === 'all' || item.type === currentFilter;
    const haystack = [item.title, item.content, item.context]
      .join('\n')
      .toLowerCase();
    const matchesSearch = normalizedSearch === '' || haystack.includes(normalizedSearch);

    return matchesFilter && matchesSearch;
  });
}

export function getOpenTarget(item: CaptureItem): string | null {
  if (item.type === ContentType.TEXT) {
    return null;
  }

  if (item.type === ContentType.IMAGE) {
    return item.url;
  }

  return item.content;
}