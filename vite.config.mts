import { defineConfig, mergeConfig } from 'vite';
import { reactConfig } from '@nativescript/vite/react';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';
  const reactTarget = path.resolve(
    import.meta.dirname,
    'node_modules/react',
    isDev ? 'cjs/react.development.js' : 'cjs/react.production.js'
  );
  const reactDomTarget = path.resolve(
    import.meta.dirname,
    'node_modules/react-dom',
    isDev ? 'cjs/react-dom.development.js' : 'cjs/react-dom.production.js'
  );

  return mergeConfig(reactConfig({ mode }), {
    resolve: {
      alias: [
        { find: /^react$/, replacement: reactTarget },
        { find: /^react-dom$/, replacement: reactDomTarget },
      ],
    },
  });
});
