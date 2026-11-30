import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.js';
import { loadWebConfig } from './config.js';
import { i18nReady } from './i18n/index.js';

// Fails fast on a bad build-time environment before anything renders.
loadWebConfig();

const root = document.getElementById('root');
if (!root) throw new Error('#root element missing from index.html');

await i18nReady;
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
