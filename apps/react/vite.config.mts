import { defineConfig, mergeConfig } from 'vite';
import { reactConfig } from '@nativescript/vite/react';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';
  const reactDir = path.dirname(require.resolve('react/package.json'));
  const reactDomDir = path.dirname(require.resolve('react-dom/package.json'));
  const reactTarget = path.resolve(
    reactDir,
    isDev ? 'cjs/react.development.js' : 'cjs/react.production.js'
  );
  const reactDomTarget = path.resolve(
    reactDomDir,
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
