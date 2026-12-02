import { Button, Icon, Message } from '@uigovpe/components';

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export function ErrorState({
  title = 'Não foi possível carregar',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="feedback-stack" role="alert">
      <Message severity="error" summary={title} text={message} />
      {onRetry && (
        <div>
          <Button
            label="Tentar novamente"
            icon={<Icon icon="refresh" />}
            outlined
            type="button"
            onClick={onRetry}
          />
        </div>
      )}
    </div>
  );
}
