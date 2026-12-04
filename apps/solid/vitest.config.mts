import { defineConfig } from 'vitest/config';
import { solidAliases } from './solid.config.mts';

export default defineConfig({
  resolve: { alias: solidAliases(false) },
  test: {
    environment: 'node',
    server: {
      deps: { inline: ['@nativescript-community/solid-js', '@solidjs/universal'] },
    },
    include: ['app/**/*.test.ts'],
  },
});
