import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PageLayout } from '@asse/ui-design';
import './globals.css';
import ResultsPage from './ResultsPage';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <PageLayout>
      <ResultsPage />
    </PageLayout>
  </StrictMode>
);
