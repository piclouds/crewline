import react from '@vitejs/plugin-react';
import { defineProject, mergeConfig } from 'vitest/config';
import { sharedConfig } from '../../vitest.shared.js';

export default mergeConfig(
  sharedConfig,
  defineProject({
    plugins: [react()],
    test: { name: '@crewline/web', environment: 'jsdom' },
  }),
);
