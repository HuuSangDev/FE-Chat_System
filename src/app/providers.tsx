import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import { Toaster } from 'sonner';
import { queryClient } from '../lib/queryClient';
import i18n from '../i18n';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { useUiStore, applyThemeToDocument } from '../stores/uiStore';
import { useAuthStore } from '../stores/authStore';

interface ProvidersProps {
  children: React.ReactNode;
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  const theme = useUiStore((s) => s.theme);
  const initAuth = useAuthStore((s) => s.initAuth);

  React.useEffect(() => {
    void initAuth();
  }, [initAuth]);

  React.useEffect(() => {
    applyThemeToDocument(theme);

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => {
        applyThemeToDocument('system');
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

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
