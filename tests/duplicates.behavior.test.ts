import { describe, expect, it } from 'vitest';

import { prependCapture } from '../src/background-logic';
import { CaptureItem, ContentType } from '../src/types';

describe('capture behavior', () => {
  it('keeps both records when the same excerpt is saved with different surrounding notes', () => {
    const existing: CaptureItem = {
      id: 'old',
      type: ContentType.TEXT,
      title: 'Design doc',
      url: 'https://example.com/spec',
      content: 'Retry budget',
      context: 'Section about worker saturation',
      timestamp: 10
    };

    const incoming: CaptureItem = {
      id: 'new',
      type: ContentType.TEXT,
      title: 'Design doc',
      url: 'https://example.com/spec',
      content: 'Retry budget',
      context: 'Footer note about circuit breakers',
      timestamp: 20
    };

    expect(prependCapture([existing], incoming)).toEqual([incoming, existing]);
  });
});