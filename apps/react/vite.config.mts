import { defineConfig, mergeConfig } from 'vite';
import { reactConfig } from '@nativescript/vite/react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import babel from '@rolldown/plugin-babel';
import { nativeScriptIcons } from '@reactive-ns/icons/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(async ({ mode }) => {
  const reactCompiler = await babel({
    plugins: ['babel-plugin-react-compiler'],
  });

  return mergeConfig(reactConfig({ mode }), {
    plugins: [
      reactCompiler,
      nativeScriptIcons({
        'vuesax-linear': path.resolve(__dirname, 'app/assets/icons/vuesax/linear'),
        'vuesax-bold': path.resolve(__dirname, 'app/assets/icons/vuesax/bold'),
      }),
    ],
  });
});
