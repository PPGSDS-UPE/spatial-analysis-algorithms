import '@uigovpe/styles';
import '@fontsource-variable/inter';
import './globals.css';
import type { Metadata } from 'next';
import { AppProviders } from '@/components/providers/AppProviders';

const APP_NAME = process.env.APP_NAME ?? 'Explorador de Dados Espaciais';

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description:
    'Consulta e mapeamento dos casos de doença de Chagas (e-SUS Notifica e SINAN) por município e estado.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
