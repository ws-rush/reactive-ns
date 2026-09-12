import './lib/svg';
import { Application } from '@nativescript/core';
import { document } from 'dominative';
import {
  refreshModuleFrames,
  render,
} from '@nativescript-community/react';
import { onHmrUpdate } from '@nativescript/vite/hmr/shared/runtime/hooks';
import { App } from './app';

type ScreenModule = { default?: unknown };
type ScreenLoader = () => Promise<ScreenModule>;

const screenModules = import.meta.glob('./screens/**/*.tsx', {
  eager: true,
}) as Record<string, ScreenModule>;
const screenLoaders = import.meta.glob('./screens/**/*.tsx') as Record<
  string,
  ScreenLoader
>;

function registerScreen(path: string, module: ScreenModule) {
  if (typeof module.default !== 'function') {
    throw new Error(
      `[navigation] ${path} must default-export a React screen component.`,
    );
  }

  const moduleName = path.replace(/^\.\//, '').replace(/\.tsx$/, '');
  (globalThis as any).registerModule(moduleName, () => module);
}

for (const [path, module] of Object.entries(screenModules)) {
  registerScreen(path, module);
}

let dispose: (() => void) | undefined;

function mount() {
  dispose?.();
  dispose = undefined;

  while (document.body?.firstChild) {
    document.body.removeChild(document.body.firstChild);
  }

  if (document.body) {
    document.body.actionBarHidden = true;
  }
  dispose = render(App, document.body);
}

try {
  Application.run({
    create: () => {
      mount();
      return document;
    },
  });
} catch (error) {
  console.warn('[ns-react] Application was already running:', error);
}

if (typeof __DEV__ !== 'undefined' && __DEV__) {
  onHmrUpdate(async () => {
    try {
      const updates = await Promise.all(
        Object.entries(screenLoaders).map(async ([path, load]) => [
          path,
          await load(),
        ] as const)
      );
      for (const [path, module] of updates) {
        registerScreen(path, module);
      }
      refreshModuleFrames();
    } catch (error) {
      console.error('[ns-react-hmr] update error:', error);
    }
  }, 'react-root');
}
