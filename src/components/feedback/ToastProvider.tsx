'use client';

import type { ToastRef } from '@uigovpe/components';
import { Toast } from '@uigovpe/components';
import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useMemo, useRef } from 'react';

type ToastSeverity = 'success' | 'info' | 'warn' | 'error';

type ToastOptions = {
  summary: string;
  detail?: string;
  severity?: ToastSeverity;
};

type ToastContextValue = {
  showToast: (options: ToastOptions) => void;
  success: (summary: string, detail?: string) => void;
  error: (summary: string, detail?: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const toastRef = useRef<ToastRef>(null);

  const showToast = useCallback(({ summary, detail, severity = 'info' }: ToastOptions) => {
    toastRef.current?.show({ severity, summary, detail, life: 5000 });
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (summary, detail) => showToast({ severity: 'success', summary, detail }),
      error: (summary, detail) => showToast({ severity: 'error', summary, detail }),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={value}>
      <Toast ref={toastRef} position="top-right" />
      {children}
    </ToastContext.Provider>
  );
}

export function useAppToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useAppToast deve ser usado dentro de ToastProvider.');
  return context;
}
