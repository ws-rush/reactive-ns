import './lib/svg';
import { Application, Frame } from '@nativescript/core';
import { onHmrUpdate } from '@nativescript/vite/hmr/shared/runtime/hooks';
import {
  refreshCurrentScreen, registerScreen, setupNavigation,
  type ScreenModule,
} from '@nativescript-community/solid-js';

const screens = import.meta.glob('./screens/**/*.tsx', { eager: true }) as Record<string, ScreenModule>;
const loaders = import.meta.glob<ScreenModule>('./screens/**/*.tsx');
const moduleName = (path: string) => path.replace(/^\.\//, '').replace(/\.tsx$/, '');
for (const [path, module] of Object.entries(screens)) registerScreen(moduleName(path), module);

const frame = new Frame();
frame.id = 'root-frame';
setupNavigation(frame);
Application.run({ create: () => frame });
frame.navigate({ moduleName: 'screens/feed', animated: false });

if (typeof __DEV__ !== 'undefined' && __DEV__) {
  onHmrUpdate(async () => {
    try {
      for (const [path, load] of Object.entries(loaders)) registerScreen(moduleName(path), await load());
      refreshCurrentScreen(frame);
    } catch (error) {
      console.error('[ns-solid-hmr] update error:', error);
    }
  }, 'solid-root');
}
