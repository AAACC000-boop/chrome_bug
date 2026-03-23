import { describe, expect, it } from 'vitest';

import { getVisibleItems } from '../src/popup-logic';
import { CaptureItem, ContentType } from '../src/types';

describe('search behavior', () => {
  it('still finds a record when the user pastes a query with extra spaces around it', () => {
    const items: CaptureItem[] = [
      {
        id: '1',
        type: ContentType.TEXT,
        title: 'Alpha notes',
        url: 'https://example.com/post',
        content: 'Alpha beta reference',
        context: 'Seen during interview prep',
        timestamp: 1
      }
    ];

    const visible = getVisibleItems(items, 'all', '  alpha beta  ');

    expect(visible).toHaveLength(1);
  });
});