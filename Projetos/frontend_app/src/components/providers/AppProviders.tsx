'use client';

import { GovBar, LayoutProvider, UiProvider } from '@uigovpe/components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { useInputModality } from './useInputModality';

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Listas de variáveis/tabelas mudam raramente: mantém em cache durante a sessão.
        staleTime: 30 * 60 * 1000,
        gcTime: 60 * 60 * 1000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  useInputModality();

  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>
        <LayoutProvider template="backoffice" breakpoint={1024} storageKey="explorador-sidebar">
          <UiProvider hideOverlaysOnDocumentScrolling>
            <ToastProvider>
              <a className="skip-link" href="#main-content">
                Ir para o conteúdo principal
              </a>
              <div className="app-govbar">
                {/* O ThemeController do DS 1.1.39 viola ARIA (role=switch + aria-pressed). */}
                <GovBar
                  showCookies={false}
                  showFontSizeController
                  showThemeController={false}
                  ui={{ fontSizeContainer: { className: 'app-govbar__font-size' } }}
                />
              </div>
              {children}
            </ToastProvider>
          </UiProvider>
        </LayoutProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  );
}
