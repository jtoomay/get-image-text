import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './styles.css';
import { applyStoredAccent } from './accent';
import { applyStoredTheme } from './theme';

applyStoredTheme();
applyStoredAccent();

const queryClient = new QueryClient({
  defaultOptions: {
    // The work is local, so it must run with or without a network connection.
    mutations: { networkMode: 'always', retry: false },
    queries: { networkMode: 'always' },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
