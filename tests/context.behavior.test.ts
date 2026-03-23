// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';

import { extractSurroundingContextFromSelection } from '../src/background-logic';

describe('selection context behavior', () => {
  it('captures the full paragraph even when the selected text starts inside nested formatting', () => {
    document.body.innerHTML = `
      <article>
        <p id="target">Intro <strong>selected</strong> text tail.</p>
        <p>Other paragraph</p>
      </article>
    `;

    const strongText = document.querySelector('strong')?.firstChild;
    const paragraphTail = document.getElementById('target')?.lastChild;
    const selection = window.getSelection();
    const range = document.createRange();

    if (!strongText || !paragraphTail || !selection) {
      throw new Error('Test setup failed');
    }

    range.setStart(strongText, 0);
    range.setEnd(paragraphTail, paragraphTail.textContent?.length || 0);
    selection.removeAllRanges();
    selection.addRange(range);

    expect(extractSurroundingContextFromSelection(document)).toBe('Intro selected text tail.');
  });
});