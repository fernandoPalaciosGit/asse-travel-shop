import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ResultsPage from './ResultsPage';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <ResultsPage />
  </StrictMode>,
);
