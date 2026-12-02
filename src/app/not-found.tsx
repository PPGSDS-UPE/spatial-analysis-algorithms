import { TextLink } from '@uigovpe/components';
import { EmptyState } from '@/components/feedback/EmptyState';

export default function NotFound() {
  return (
    <main className="standalone-page">
      <EmptyState
        icon="location_off"
        title="Página não encontrada"
        description="O endereço acessado não existe ou foi movido."
      >
        <TextLink href="/">Voltar ao início</TextLink>
      </EmptyState>
    </main>
  );
}
