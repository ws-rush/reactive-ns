import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import type { Alias } from 'vite';

const require = createRequire(import.meta.url);

// Exact aliases keep subpaths (solid-js/internal, etc.) intact and prevent
// NativeScript's Node resolution from selecting Solid's non-reactive SSR build.
export function solidAliases(development: boolean): Alias[] {
  const root = (name: string) => dirname(require.resolve(name + '/package.json'));
  return [
    { find: /^solid-js$/, replacement: resolve(root('solid-js'), 'dist', development ? 'solid.dev.js' : 'solid.js') },
    { find: /^@solidjs\/signals$/, replacement: resolve(root('@solidjs/signals'), 'dist', development ? 'dev.js' : 'prod/index.js') },
    { find: /^@solidjs\/universal$/, replacement: resolve(dirname(require.resolve('@solidjs/universal')), development ? 'universal.dev.js' : 'universal.js') },
  ];
}

export const solidCompilerOptions = {
  generate: 'universal',
  hydratable: false,
  moduleName: '@nativescript-community/solid-js',
};
