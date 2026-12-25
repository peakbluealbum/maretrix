import { as, Chip, IconButton } from 'folds';
import classNames from 'classnames';
import { CaretDown, CaretRight, chipCaretIcon } from '$components/icons/phosphor';
import * as css from './styles.css';

export const RoomNavCategoryButton = as<'button', { closed?: boolean }>(
  ({ className, closed, children, ...props }, ref) => {
    if (children)
      return (
        <Chip
          className={classNames(css.CategoryButton, className)}
          data-part="category-button"
          variant="Background"
          radii="400"
          after={
            <span className={css.CategoryButtonIcon}>
              {chipCaretIcon(closed ? CaretRight : CaretDown)}
            </span>
          }
          {...props}
          ref={ref}
        >
          {children && (
            <>
              <span data-part="category-label">{children}</span>
              <i data-part="category-rule" />
            </>
          )}
        </Chip>
      );
    return (
      <IconButton
        className={classNames(css.CategoryButton, className)}
        data-part="category-button"
        variant="Background"
        radii="400"
        {...props}
        style={{ padding: '0' }}
        ref={ref}
      >
        <span className={css.CategoryButtonIcon} style={{ padding: '0' }}>
          {chipCaretIcon(closed ? CaretRight : CaretDown)}
        </span>
      </IconButton>
    );
  }
);
