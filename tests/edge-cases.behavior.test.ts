// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';

import { prependCapture } from '../src/background-logic';
import { getVisibleItems } from '../src/popup-logic';
import { CaptureItem, ContentType } from '../src/types';

describe('edge cases verification', () => {
  describe('prependCapture duplicate detection', () => {
    it('considers different case variations as duplicates', () => {
      const existing: CaptureItem = {
        id: 'old',
        type: ContentType.TEXT,
        title: 'Test',
        url: 'https://example.com/page',
        content: 'Hello World',
        context: 'Some context',
        timestamp: 10
      };

      const incoming: CaptureItem = {
        id: 'new',
        type: ContentType.TEXT,
        title: 'Test',
        url: 'https://example.com/page',
        content: 'hello world',
        context: 'Some context',
        timestamp: 20
      };

      expect(() => prependCapture([existing], incoming)).toThrow('内容已存在');
    });

    it('considers extra whitespace variations as duplicates', () => {
      const existing: CaptureItem = {
        id: 'old',
        type: ContentType.TEXT,
        title: 'Test',
        url: 'https://example.com/page',
        content: 'Hello   World',
        context: 'Context with   spaces',
        timestamp: 10
      };

      const incoming: CaptureItem = {
        id: 'new',
        type: ContentType.TEXT,
        title: 'Test',
        url: 'https://example.com/page',
        content: 'Hello World',
        context: 'Context with spaces',
        timestamp: 20
      };

      expect(() => prependCapture([existing], incoming)).toThrow('内容已存在');
    });

    it('allows same content on different URLs', () => {
      const existing: CaptureItem = {
        id: 'old',
        type: ContentType.TEXT,
        title: 'Test',
        url: 'https://example.com/page1',
        content: 'Hello World',
        context: 'Some context',
        timestamp: 10
      };

      const incoming: CaptureItem = {
        id: 'new',
        type: ContentType.TEXT,
        title: 'Test',
        url: 'https://example.com/page2',
        content: 'Hello World',
        context: 'Some context',
        timestamp: 20
      };

      expect(prependCapture([existing], incoming)).toEqual([incoming, existing]);
    });
  });

  describe('getVisibleItems search edge cases', () => {
    const items: CaptureItem[] = [
      {
        id: '1',
        type: ContentType.TEXT,
        title: 'First Post',
        url: 'https://example.com/post1',
        content: 'The quick brown fox jumps',
        context: 'Animal facts',
        timestamp: 1
      },
      {
        id: '2',
        type: ContentType.LINK,
        title: 'Second Post',
        url: 'https://example.com/post2',
        content: 'https://test.com',
        context: 'Over the lazy dog',
        timestamp: 2
      },
      {
        id: '3',
        type: ContentType.IMAGE,
        title: 'Image Post',
        url: 'https://example.com/post3',
        content: 'https://cdn.com/img.png',
        context: 'Fox and hound story',
        timestamp: 3
      }
    ];

    it('searches across title, content and context fields', () => {
      const result1 = getVisibleItems(items, 'all', 'fox');
      const result2 = getVisibleItems(items, 'all', 'dog');
      const result3 = getVisibleItems(items, 'all', 'post');

      expect(result1).toHaveLength(2);
      expect(result2).toHaveLength(1);
      expect(result3).toHaveLength(3);
    });

    it('handles empty search string correctly', () => {
      const result = getVisibleItems(items, 'all', '');
      expect(result).toHaveLength(3);
    });

    it('handles whitespace-only search string correctly', () => {
      const result1 = getVisibleItems(items, 'all', '   ');
      const result2 = getVisibleItems(items, 'all', '\n\t');
      expect(result1).toHaveLength(3);
      expect(result2).toHaveLength(3);
    });

    it('filters by content type correctly', () => {
      const textItems = getVisibleItems(items, ContentType.TEXT, '');
      const linkItems = getVisibleItems(items, ContentType.LINK, '');
      const imageItems = getVisibleItems(items, ContentType.IMAGE, '');

      expect(textItems).toHaveLength(1);
      expect(linkItems).toHaveLength(1);
      expect(imageItems).toHaveLength(1);
    });

    it('combines filter and search correctly', () => {
      const result = getVisibleItems(items, ContentType.TEXT, 'fox');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('is case insensitive in search', () => {
      const result1 = getVisibleItems(items, 'all', 'FOX');
      const result2 = getVisibleItems(items, 'all', 'Fox');
      const result3 = getVisibleItems(items, 'all', 'fox');

      expect(result1).toHaveLength(2);
      expect(result2).toHaveLength(2);
      expect(result3).toHaveLength(2);
    });
  });
});
