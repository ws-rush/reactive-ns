import { defineConfig, mergeConfig } from 'vite';
import { baseConfig } from '@nativescript/vite/base';
import babel from '@rolldown/plugin-babel';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { nativeScriptIcons } from '@reactive-ns/icons/vite';

const appDir = path.dirname(fileURLToPath(import.meta.url));
import { solidAliases, solidCompilerOptions } from './solid.config.mts';

// @nativescript/vite/solid currently configures Solid 1. Use its native base
// with the Solid 2 compiler instead; browser refresh/devtools are not needed.
export default defineConfig(async ({ mode }) => mergeConfig(
  baseConfig({ mode, flavor: 'solid' }),
  {
    resolve: { alias: solidAliases(mode === 'development') },
    plugins: [
      nativeScriptIcons({
        'vuesax-linear': path.resolve(appDir, 'app/assets/icons/vuesax/linear'),
        'vuesax-bold': path.resolve(appDir, 'app/assets/icons/vuesax/bold'),
      }, { framework: 'solid' }),
      await babel({
        include: /\.[jt]sx$/,
        presets: ['@babel/preset-typescript'],
        plugins: [['@solidjs/babel-plugin', solidCompilerOptions]],
      }),
    ],
  },
));
