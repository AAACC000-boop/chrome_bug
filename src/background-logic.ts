import { ContentType, CaptureItem, SelectionInfo, SelectionSource } from './types';

export function buildSelectionInfo(source: SelectionSource, context: string = ''): SelectionInfo {
  if (source.mediaType === 'image' && source.srcUrl) {
    return {
      type: ContentType.IMAGE,
      content: source.srcUrl,
      context: source.linkUrl || ''
    };
  }

  if (source.linkUrl) {
    return {
      type: ContentType.LINK,
      content: source.linkUrl,
      context: source.selectionText || ''
    };
  }

  if (source.selectionText) {
    return {
      type: ContentType.TEXT,
      content: source.selectionText,
      context
    };
  }

  throw new Error('无法识别的内容类型');
}

export function extractSurroundingContextFromSelection(doc: Document = document): string {
  const selection = doc.getSelection();
  if (!selection || selection.rangeCount === 0) {
    return '';
  }

  const range = selection.getRangeAt(0);
  const container = range.commonAncestorContainer;
  const element = container.nodeType === Node.TEXT_NODE
    ? container.parentElement
    : container as Element | null;

  if (!element) {
    return '';
  }

  const blockElements = ['P', 'DIV', 'ARTICLE', 'SECTION', 'LI', 'TD', 'TH', 'BLOCKQUOTE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'];
  let contextElement: Element | null = element;
  
  while (contextElement && !blockElements.includes(contextElement.tagName)) {
    contextElement = contextElement.parentElement;
  }

  return contextElement?.textContent?.trim() || element.textContent?.trim() || '';
}

export function prependCapture(items: CaptureItem[], item: CaptureItem): CaptureItem[] {
  const isDuplicate = items.some(existing =>
    existing.type === item.type &&
    normalizeContent(existing.content) === normalizeContent(item.content) &&
    existing.url === item.url &&
    normalizeContent(existing.context) === normalizeContent(item.context)
  );

  if (isDuplicate) {
    throw new Error('内容已存在');
  }

  return [item, ...items];
}

function normalizeContent(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}