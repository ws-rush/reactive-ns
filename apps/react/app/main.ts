import { Application, Frame } from '@nativescript/core';
import { render } from '@nativescript-community/react';
import { document } from 'dominative';
import { onHmrUpdate } from '@nativescript/vite/hmr/shared/runtime/hooks';
import { installModuleNavigation, autoRegisterScreens, renderScreenToPage } from './lib/navigation';
import { App } from './app';

// Install NativeScript moduleName navigation for React <page> components
installModuleNavigation();

document.body.actionBarHidden = true;

// Mount App once — the root Frame remains persistent
render(App, document.body);

Application.run({
  create: () => document,
});

if (typeof __DEV__ !== 'undefined' && __DEV__) {
  onHmrUpdate(async (payload: any) => {
    try {
      const changed: string[] = payload?.changedIds || [];
      console.log('[ns-react-hmr] files changed:', changed);

      // Re-scan screens directory
      autoRegisterScreens();

      for (const id of changed) {
        const match = id.match(/(?:^|\/)screens\/(.+?)\.tsx$/);
        if (match) {
          const screenName = match[1];
          console.log(`[ns-react-hmr] reloading screen: ${screenName}`);

          const mod = await import(`./screens/${screenName}`);
          const Component =
            mod.default ||
            mod[screenName] ||
            mod[screenName.charAt(0).toUpperCase() + screenName.slice(1)] ||
            Object.values(mod).find((v) => typeof v === 'function');

          if (Component) {
            const topFrame = Frame.topmost() || (Frame.getFrameById('home') as Frame | undefined);
            if (topFrame) {
              topFrame.navigate({
                create: () => renderScreenToPage(Component, {}),
                clearHistory: true,
                animated: false,
              });
            }
          }
        }
      }
    } catch (err) {
      console.error('[ns-react-hmr] update error:', err);
    }
  }, 'react-root');
}
