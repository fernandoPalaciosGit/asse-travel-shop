import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createFetchHttpClient, type HttpClient } from './HttpClient.js';

const BffContext = createContext<HttpClient | null>(null);

// Resolved once at bundle time by the consuming MFE's Vite build.
const DEFAULT_BFF_URL = import.meta.env['VITE_BFF_URL'] ?? 'http://localhost:3003';

function createDefaultQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

interface BffProviderProps {
  children: ReactNode;
  /** Override the BFF base URL — useful in tests. Defaults to VITE_BFF_URL. */
  baseUrl?: string;
  /** Override the QueryClient — useful in tests. */
  queryClient?: QueryClient;
}

export function BffProvider({ baseUrl = DEFAULT_BFF_URL, children, queryClient }: BffProviderProps) {
  const client = useMemo(() => createFetchHttpClient(baseUrl), [baseUrl]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const qc = useMemo(() => queryClient ?? createDefaultQueryClient(), [queryClient]);

  return (
    <QueryClientProvider client={qc}>
      <BffContext.Provider value={client}>{children}</BffContext.Provider>
    </QueryClientProvider>
  );
}

export function useBffClient(): HttpClient {
  const client = useContext(BffContext);
  if (!client) throw new Error('useBffClient must be used inside <BffProvider>');
  return client;
}
