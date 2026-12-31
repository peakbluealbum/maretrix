import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const drawerCss = readFileSync(
  resolve(process.cwd(), 'src/app/features/room/MembersDrawer.css.ts'),
  'utf8'
);
const srCss = readFileSync(resolve(process.cwd(), 'src/app/styles/scarlet-register.css'), 'utf8');

describe('MembersDrawer classic theme base (1.2.0-53)', () => {
  it('keeps Scarlet Register microtype out of the classic base', () => {
    expect(drawerCss).not.toMatch(/textTransform:\s*'uppercase'/);
    expect(drawerCss).not.toMatch(/letterSpacing/);
    expect(drawerCss).not.toMatch(/['"]0\.(5|56|62)rem['"]/);
    expect(drawerCss).not.toMatch(/--sr-f-mono/);
  });

  it('gives classic themes style hooks for the panel sections', () => {
    for (const name of [
      'ChannelTopic',
      'ChannelEncryption',
      'Count',
      'Pin',
      'PinMeta',
      'PinBody',
      'CallStatus',
      'SideEmpty',
      'TitleBlock',
      'TitleBlockCell',
      'TitleBlockLabel',
      'TitleBlockValue',
    ]) {
      expect(drawerCss).toMatch(new RegExp(`export const ${name} = style\\(`));
    }
  });

  it('keeps the Scarlet Register microtype in the scoped register rules', () => {
    expect(srCss).toMatch(
      /\[data-part='panel'\] \[data-part='status-label'\],[^{]*\{[^}]*font-family:\s*var\(--sr-f-mono\)[^}]*font-size:\s*0\.5rem[^}]*text-transform:\s*uppercase/
    );
    expect(srCss).toMatch(
      /\[data-part='panel'\] \[data-part='status-value'\],[^{]*\{[^}]*font-size:\s*0\.62rem[^}]*letter-spacing:\s*0\.04em/
    );
    expect(srCss).toMatch(
      /\[data-part='panel'\] \[data-part='call-join'\],[^{]*\{[^}]*height:\s*28px[^}]*padding:\s*0 14px[^}]*text-transform:\s*uppercase/
    );
  });
});
