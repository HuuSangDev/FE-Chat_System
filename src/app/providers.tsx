import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import { Toaster } from 'sonner';
import { queryClient } from '../lib/queryClient';
import i18n from '../i18n';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { useUiStore } from '../stores/uiStore';

interface ProvidersProps {
  children: React.ReactNode;
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  const theme = useUiStore((s) => s.theme);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            theme={theme === 'dark' ? 'dark' : 'light'}
          />
        </I18nextProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};
