import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const styles = readFileSync(
  resolve(process.cwd(), 'src/app/features/room/message/styles.css.ts'),
  'utf8'
);
const messageTsx = readFileSync(
  resolve(process.cwd(), 'src/app/features/room/message/Message.tsx'),
  'utf8'
);

const hoverMxidStyle = styles.match(/export const HoverMxid = style\(\{([\s\S]*?)\n\}\);/)?.[1];

describe('hover MXID inline in the message header, no width at rest (1.2.0-55/56)', () => {
  it('takes no layout width at rest in the base styles (display: none, out of the flex row)', () => {
    expect(hoverMxidStyle).toBeDefined();
    expect(hoverMxidStyle).toMatch(/display: 'none'/);
    expect(hoverMxidStyle).not.toMatch(/visibility:/);
    expect(hoverMxidStyle).not.toMatch(/opacity:/);
    expect(hoverMxidStyle).not.toMatch(/position: 'absolute'/);
    expect(hoverMxidStyle).not.toMatch(/bottom: '100%'/);
  });

  it('reveals the MXID on message hover, forced hover and focus-within (bubble expands)', () => {
    for (const selector of [
      /'\[data-part="message"\]:hover &': \{\s*display: 'inline'/,
      /'\[data-part="message"\]\[data-hover="true"\] &': \{\s*display: 'inline'/,
      /'\[data-part="message"\]:focus-within &': \{\s*display: 'inline'/,
    ]) {
      expect(hoverMxidStyle).toMatch(selector);
    }
  });

  it('renders it inline right after the username, desktop only', () => {
    expect(messageTsx).toMatch(
      /<\/Username>\s*\{\/\*[\s\S]*?\*\/\}\s*\{!isMobileOrTablet\(\) && \(\s*<span data-part="hover-mxid" className=\{css\.HoverMxid\}>/
    );
    // no longer an overlay in the tools tray above the bubble
    expect(messageTsx).not.toMatch(/isDesktopHover && \(\s*<span data-part="hover-mxid"/);
  });
});
