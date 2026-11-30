import swc from 'unplugin-swc';
import { defineProject, mergeConfig } from 'vitest/config';
import { sharedConfig } from '../../vitest.shared.js';

// NestJS DI needs decorator metadata, which esbuild does not emit; SWC does.
export default mergeConfig(
  sharedConfig,
  defineProject({
    plugins: [swc.vite({ module: { type: 'es6' } })],
    test: { name: '@crewline/worker' },
  }),
);
