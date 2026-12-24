import { style } from '@vanilla-extract/css';
import { toRem } from 'folds';

/**
 * The composer picker's mobile bottom sheet is fixed to the viewport bottom at
 * `min(max(50% of the viewport, 280px), 100dvh)` (see `MessageMobileOptionsContainerPicker` in
 * `src/app/features/room/message/styles.css.ts`). Without a spacer the sheet covers the composer
 * and the bottom of the timeline, so a just-sent GIF or sticker lands out of sight.
 *
 * Reserving the sheet's height below the composer lifts the composer to sit on the sheet's top
 * edge and shrinks the timeline above it. The 28px subtraction is the following-readers row
 * (`RoomViewFollowing`), which sits below the composer in the same bottom block and stays behind
 * the sheet.
 */
export const MobilePickerLift = style({
  height: `calc(min(max(calc(100dvh * 0.5), ${toRem(280)}), 100dvh) - ${toRem(28)})`,
  flexShrink: 0,
  pointerEvents: 'none',
});
