import react from '@vitejs/plugin-react';
import { defaultClientConditions, defineConfig } from 'vite';

export default defineConfig({
  envDir: '../..',
  plugins: [react()],
  resolve: { conditions: ['@crewline/source', ...defaultClientConditions] },
  server: { port: 5173, strictPort: true },
});
