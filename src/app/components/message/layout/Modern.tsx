import type { ReactNode } from 'react';
import { Box, as } from 'folds';
import * as css from './layout.css';

type ModernLayoutProps = {
  before?: ReactNode;
};

export const ModernLayout = as<'div', ModernLayoutProps>(
  ({ before, children, ...props }, ref) => (
    <Box gap="300" data-part="row" {...props} ref={ref}>
      <Box className={css.ModernBefore} shrink="No" data-part="before">
        {before}
      </Box>
      <Box grow="Yes" direction="Column" data-part="hold">
        {children}
      </Box>
    </Box>
  )
);
