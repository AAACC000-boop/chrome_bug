import { describe, expect, it } from 'vitest';

import { getOpenTarget } from '../src/popup-logic';
import { CaptureItem, ContentType } from '../src/types';

describe('open action behavior', () => {
  it('returns to the original page when an image capture is reopened', () => {
    const item: CaptureItem = {
      id: 'img-1',
      type: ContentType.IMAGE,
      title: 'Gallery entry',
      url: 'https://example.com/gallery/post-7',
      content: 'https://cdn.example.com/assets/post-7.png',
      context: 'cover image',
      timestamp: 1
    };

    expect(getOpenTarget(item)).toBe('https://example.com/gallery/post-7');
  });
});