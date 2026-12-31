import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const styles = readFileSync(
  resolve(process.cwd(), 'src/app/features/room/message/styles.css.ts'),
  'utf8'
);
const layout = readFileSync(
  resolve(process.cwd(), 'src/app/components/message/layout/layout.css.ts'),
  'utf8'
);
const messageTsx = readFileSync(
  resolve(process.cwd(), 'src/app/features/room/message/Message.tsx'),
  'utf8'
);
const modernTsx = readFileSync(
  resolve(process.cwd(), 'src/app/components/message/layout/Modern.tsx'),
  'utf8'
);

describe('message hover path is layout-neutral in every theme (1.2.0-53)', () => {
  it('positions the hover MXID out of flow in the base styles (not only Scarlet Register)', () => {
    expect(styles).toMatch(/export const HoverMxid = style\(\{[^}]*position: 'absolute'/);
    expect(styles).toMatch(/export const HoverMxid = style\(\{[^}]*bottom: '100%'/);
  });

  it('makes the Modern hold the single positioning context', () => {
    expect(layout).toMatch(/export const ModernHold = style\(\{\s*position: 'relative'/);
    expect(modernTsx).toMatch(/className=\{css\.ModernHold\}[^>]*data-part="hold"/);
  });

  it('renders the hover MXID with the base class', () => {
    expect(messageTsx).toMatch(/data-part="hover-mxid" className=\{css\.HoverMxid\}/);
  });
});
