import type { ComponentProps } from 'react';
import { Dialog, UiProvider } from '@uigovpe/components';

type AppDialogProps = ComponentProps<typeof Dialog>;

function joinClassNames(...classNames: Array<string | undefined>) {
  return classNames.filter(Boolean).join(' ');
}

/**
 * Dialog padrão: mantém o componente oficial do DS e concentra as regras de
 * responsividade, foco e bloqueio do scroll da página.
 */
export function AppDialog({
  className,
  maskClassName,
  contentClassName,
  blockScroll = true,
  dismissableMask = true,
  closeOnEscape = true,
  draggable = false,
  ...props
}: AppDialogProps) {
  return (
    <UiProvider hideOverlaysOnDocumentScrolling={false}>
      <Dialog
        {...props}
        className={joinClassNames('app-dialog', className)}
        maskClassName={joinClassNames('app-dialog-mask', maskClassName)}
        contentClassName={joinClassNames('app-dialog-content', contentClassName)}
        blockScroll={blockScroll}
        dismissableMask={dismissableMask}
        closeOnEscape={closeOnEscape}
        draggable={draggable}
      />
    </UiProvider>
  );
}
