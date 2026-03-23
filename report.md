# Bug Fix Report

## Summary

Fixed 4 bugs in the Chrome "Quick Note" extension. All tests now pass.

---

## Bug 1: Selection Context Extraction

**File**: [src/background-logic.ts](src/background-logic.ts)

**Test**: `tests/context.behavior.test.ts`

**Problem**: 
When text selection starts inside nested formatting (e.g., `<strong>`), the function `extractSurroundingContextFromSelection` only returned the text content of the inner element, not the full paragraph.

**Root Cause**:
The function used `range.startContainer.parentElement` which returned the immediate parent (`<strong>`), not the block-level ancestor (`<p>`).

**Fix**:
- Changed to use `range.commonAncestorContainer` for better range coverage
- Added logic to traverse up the DOM tree to find the nearest block-level element
- Block elements include: `P`, `DIV`, `ARTICLE`, `SECTION`, `LI`, `TD`, `TH`, `BLOCKQUOTE`, `PRE`, `H1-H6`

**Code Change**:
```typescript
// Before
const container = range.startContainer;
const element = container.nodeType === Node.TEXT_NODE
  ? container.parentElement
  : container as Element | null;
return element?.textContent?.trim() || '';

// After
const container = range.commonAncestorContainer;
const element = container.nodeType === Node.TEXT_NODE
  ? container.parentElement
  : container as Element | null;

const blockElements = ['P', 'DIV', 'ARTICLE', 'SECTION', 'LI', 'TD', 'TH', 'BLOCKQUOTE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'];
let contextElement: Element | null = element;

while (contextElement && !blockElements.includes(contextElement.tagName)) {
  contextElement = contextElement.parentElement;
}

return contextElement?.textContent?.trim() || element.textContent?.trim() || '';
```

---

## Bug 2: Duplicate Detection Logic

**File**: [src/background-logic.ts](src/background-logic.ts)

**Test**: `tests/duplicates.behavior.test.ts`

**Problem**:
The `prependCapture` function incorrectly rejected records with the same `content` but different `context` values as duplicates.

**Root Cause**:
The duplicate check only compared `type`, `content`, and `url`, but ignored the `context` field.

**Fix**:
Added `context` comparison to the duplicate detection logic.

**Code Change**:
```typescript
// Before
const isDuplicate = items.some(existing =>
  existing.type === item.type &&
  normalizeContent(existing.content) === normalizeContent(item.content) &&
  existing.url === item.url
);

// After
const isDuplicate = items.some(existing =>
  existing.type === item.type &&
  normalizeContent(existing.content) === normalizeContent(item.content) &&
  existing.url === item.url &&
  normalizeContent(existing.context) === normalizeContent(item.context)
);
```

---

## Bug 3: Image Open Target

**File**: [src/popup-logic.ts](src/popup-logic.ts)

**Test**: `tests/open-target.behavior.test.ts`

**Problem**:
When reopening an image capture, the `getOpenTarget` function returned the image CDN URL instead of the original page URL.

**Root Cause**:
For `ContentType.IMAGE`, the function returned `item.content` (the image URL) instead of `item.url` (the source page URL).

**Fix**:
Changed to return `item.url` for image captures, so users are taken back to the original page.

**Code Change**:
```typescript
// Before
if (item.type === ContentType.IMAGE) {
  return item.content;
}

// After
if (item.type === ContentType.IMAGE) {
  return item.url;
}
```

---

## Bug 4: Search Query Handling

**File**: [src/popup-logic.ts](src/popup-logic.ts)

**Test**: `tests/search.behavior.test.ts`

**Problem**:
Search queries with leading/trailing spaces (e.g., `"  alpha beta  "`) failed to find matching records.

**Root Cause**:
The `getVisibleItems` function did not trim the search input before processing.

**Fix**:
Added `.trim()` to the search string normalization.

**Code Change**:
```typescript
// Before
const normalizedSearch = currentSearch.toLowerCase();

// After
const normalizedSearch = currentSearch.trim().toLowerCase();
```

---

## Test Results

### Before Fix
```
Test Files  4 failed (4)
Tests       4 failed (4)
```

### After Fix
```
Test Files  4 passed (4)
Tests       4 passed (4)
```

---

## Files Modified

1. `src/background-logic.ts` - 2 bugs fixed
2. `src/popup-logic.ts` - 2 bugs fixed

---

## Verification

Run `npm test` to verify all fixes.
