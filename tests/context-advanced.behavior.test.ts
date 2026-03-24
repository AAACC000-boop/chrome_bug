// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';

import { extractSurroundingContextFromSelection } from '../src/background-logic';

describe('advanced selection context behavior', () => {
  it('captures the full paragraph even when selection spans multiple nested elements', () => {
    document.body.innerHTML = `
      <article>
        <p id="target">The <em>quick</em> brown fox <strong>jumps over</strong> the lazy dog.</p>
        <p>Other paragraph</p>
      </article>
    `;

    const emText = document.querySelector('em')?.firstChild;
    const strongText = document.querySelector('strong')?.firstChild;
    const selection = window.getSelection();
    const range = document.createRange();

    if (!emText || !strongText || !selection) {
      throw new Error('Test setup failed');
    }

    range.setStart(emText, 0);
    range.setEnd(strongText, 4);
    selection.removeAllRanges();
    selection.addRange(range);

    expect(extractSurroundingContextFromSelection(document)).toBe('The quick brown fox jumps over the lazy dog.');
  });

  it('finds the parent paragraph when selection is inside a deeply nested span', () => {
    document.body.innerHTML = `
      <div class="post">
        <p id="para1">First paragraph with <span class="hl">some <span class="nested">highlighted</span> text</span> inside.</p>
        <p id="para2">Second paragraph should not be included.</p>
      </div>
    `;

    const nestedSpan = document.querySelectorAll('span')[1]?.firstChild;
    const selection = window.getSelection();
    const range = document.createRange();

    if (!nestedSpan || !selection) {
      throw new Error('Test setup failed');
    }

    range.setStart(nestedSpan, 0);
    range.setEnd(nestedSpan, 5);
    selection.removeAllRanges();
    selection.addRange(range);

    expect(extractSurroundingContextFromSelection(document)).toBe('First paragraph with some highlighted text inside.');
  });

  it('extracts context from the correct paragraph when multiple paragraphs exist', () => {
    document.body.innerHTML = `
      <div>
        <p>First unrelated paragraph.</p>
        <p id="target-paragraph">This is the <b>target paragraph</b> that contains our selection.</p>
        <p>Third unrelated paragraph.</p>
      </div>
    `;

    const boldText = document.querySelector('b')?.firstChild;
    const selection = window.getSelection();
    const range = document.createRange();

    if (!boldText || !selection) {
      throw new Error('Test setup failed');
    }

    range.setStart(boldText, 0);
    range.setEnd(boldText, 6);
    selection.removeAllRanges();
    selection.addRange(range);

    const result = extractSurroundingContextFromSelection(document);
    expect(result).toBe('This is the target paragraph that contains our selection.');
    expect(result).not.toContain('First unrelated');
    expect(result).not.toContain('Third unrelated');
  });

  it('handles selection across multiple sibling elements within same paragraph', () => {
    document.body.innerHTML = `
      <p>Start <code>inline code</code> and <a href="#">a link</a> end.</p>
    `;

    const codeText = document.querySelector('code')?.firstChild;
    const linkText = document.querySelector('a')?.firstChild;
    const selection = window.getSelection();
    const range = document.createRange();

    if (!codeText || !linkText || !selection) {
      throw new Error('Test setup failed');
    }

    range.setStart(codeText, 0);
    range.setEnd(linkText, 1);
    selection.removeAllRanges();
    selection.addRange(range);

    expect(extractSurroundingContextFromSelection(document)).toBe('Start inline code and a link end.');
  });

  it('works correctly when commonAncestorContainer is the document itself', () => {
    document.body.innerHTML = `
      <p>Single paragraph with <i>some</i> formatting.</p>
    `;

    const italicText = document.querySelector('i')?.firstChild;
    const selection = window.getSelection();
    const range = document.createRange();

    if (!italicText || !selection) {
      throw new Error('Test setup failed');
    }

    range.setStart(italicText, 0);
    range.setEnd(italicText, 4);
    selection.removeAllRanges();
    selection.addRange(range);

    const result = extractSurroundingContextFromSelection(document);
    expect(result).toBe('Single paragraph with some formatting.');
  });
});
