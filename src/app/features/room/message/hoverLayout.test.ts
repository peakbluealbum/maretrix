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

describe('hover MXID inline in the message header (1.2.0-55)', () => {
  it('keeps the MXID in flow and invisible at rest in the base styles', () => {
    expect(hoverMxidStyle).toBeDefined();
    expect(hoverMxidStyle).toMatch(/visibility: 'hidden'/);
    expect(hoverMxidStyle).toMatch(/opacity: 0/);
    expect(hoverMxidStyle).not.toMatch(/position: 'absolute'/);
    expect(hoverMxidStyle).not.toMatch(/bottom: '100%'/);
  });

  it('reveals the MXID on message hover, forced hover and focus-within', () => {
    expect(hoverMxidStyle).toMatch(/'\[data-part="message"\]:hover &'/);
    expect(hoverMxidStyle).toMatch(/'\[data-part="message"\]\[data-hover="true"\] &'/);
    expect(hoverMxidStyle).toMatch(/'\[data-part="message"\]:focus-within &'/);
  });

  it('renders it inline right after the username, desktop only', () => {
    expect(messageTsx).toMatch(
      /<\/Username>\s*\{\/\*[\s\S]*?\*\/\}\s*\{!isMobileOrTablet\(\) && \(\s*<span data-part="hover-mxid" className=\{css\.HoverMxid\}>/
    );
    // no longer an overlay in the tools tray above the bubble
    expect(messageTsx).not.toMatch(/isDesktopHover && \(\s*<span data-part="hover-mxid"/);
  });
});
