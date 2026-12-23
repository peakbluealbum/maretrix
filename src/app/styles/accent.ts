import type { CSSProperties } from 'react';

/**
 * Scarlet accent tokens for interactive chrome — action icons and notification
 * badges. The halo comes from `--mrx-accent-glow`, so a theme can tune or drop
 * it without touching any call site.
 */
export const accentIconStyle: CSSProperties = {
  color: 'var(--mrx-primary-main)',
  filter: 'var(--mrx-accent-glow)',
};

/** Just the halo, for icons that already take their colour from a `color` prop. */
export const accentGlowStyle: CSSProperties = {
  filter: 'var(--mrx-accent-glow)',
};

/** Solid accent pill for notification-count badges, replacing the blue-grey. */
export const accentBadgeStyle: CSSProperties = {
  backgroundColor: 'var(--mrx-primary-main)',
  color: 'var(--mrx-primary-on-main)',
};
